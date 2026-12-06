"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/validations/booking";
import { ACTIVE_STATUSES, hasOverlap } from "@/lib/data/bookings";
import { BookingStatus, ListingStatus, Prisma } from "@/generated/prisma/client";
import { requireHost, requireUser } from "@/lib/session";
import { countNights, MAX_NIGHTS } from "@/features/bookings/availability";

export type BookingState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
};

const idSchema = z.number().int().positive();
const TRANSACTION_ATTEMPTS = 3;

class OverlapError extends Error {}

function isSerializationFailure(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034";
}

export async function createBooking(
  listingId: number,
  prevState: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const user = await requireUser();
  if (!idSchema.safeParse(listingId).success) {
    return { message: "To ogłoszenie jest niedostępne." };
  }

  const result = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) {
    return {
      errors: z.flattenError(result.error).fieldErrors,
      message: "Popraw błędy w formularzu.",
    };
  }

  const { guests, message } = result.data;
  const startDate = new Date(`${result.data.startDate}T00:00:00Z`);
  const endDate = new Date(`${result.data.endDate}T00:00:00Z`);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (startDate < today) {
    return { message: "Nie można rezerwować dat z przeszłości." };
  }

  const nights = countNights(startDate, endDate);
  if (nights > MAX_NIGHTS) {
    return { message: `Maksymalnie ${MAX_NIGHTS} nocy.` };
  }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.status !== ListingStatus.ACTIVE) {
    return { message: "To ogłoszenie jest niedostępne." };
  }
  if (listing.ownerId === user.id) {
    return { message: "Nie możesz zarezerwować własnego ogłoszenia." };
  }
  if (guests > listing.maxGuests) {
    return { errors: { guests: [`Maksymalnie ${listing.maxGuests} gości.`] } };
  }

  const totalPrice = nights * listing.pricePerNight + listing.cleaningFee;

  for (let attempt = 1; attempt <= TRANSACTION_ATTEMPTS; attempt++) {
    try {
      await prisma.$transaction(
        async (tx) => {
          if (await hasOverlap(listingId, startDate, endDate, tx)) {
            throw new OverlapError();
          }
          await tx.booking.create({
            data: {
              listingId,
              guestId: user.id,
              startDate,
              endDate,
              guests,
              totalPrice,
              message: message || null,
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
      break;
    } catch (error) {
      if (error instanceof OverlapError) {
        return { message: "Te daty są już zajęte. Wybierz inne." };
      }
      if (isSerializationFailure(error) && attempt < TRANSACTION_ATTEMPTS) {
        continue;
      }
      return { message: "Nie udało się utworzyć rezerwacji. Spróbuj ponownie." };
    }
  }

  revalidatePath("/account/bookings");
  revalidatePath(`/listings/${listingId}`);
  redirect("/account/bookings");
}

export async function cancelBooking(id: number) {
  const user = await requireUser();
  if (!idSchema.safeParse(id).success) return;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  await prisma.booking.updateMany({
    where: {
      id,
      guestId: user.id,
      status: { in: ACTIVE_STATUSES },
      startDate: { gt: today },
    },
    data: { status: BookingStatus.CANCELLED },
  });

  revalidatePath("/account/bookings");
  revalidatePath("/host");
}

async function respondToBooking(id: number, status: BookingStatus) {
  const user = await requireHost();
  if (!idSchema.safeParse(id).success) return;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  await prisma.booking.updateMany({
    where: {
      id,
      status: BookingStatus.PENDING,
      startDate: { gte: today },
      listing: { ownerId: user.id },
    },
    data: { status },
  });

  revalidatePath("/host");
  revalidatePath("/account/bookings");
}

export async function confirmBooking(id: number) {
  await respondToBooking(id, BookingStatus.CONFIRMED);
}

export async function rejectBooking(id: number) {
  await respondToBooking(id, BookingStatus.REJECTED);
}

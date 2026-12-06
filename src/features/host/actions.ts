"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { listingSchema } from "@/lib/validations/listing";
import { ListingStatus } from "@/generated/prisma/client";
import { requireHost, requireUser } from "@/lib/session";
import { ACTIVE_STATUSES } from "@/lib/data/bookings";
import { DEMO_READ_ONLY_MESSAGE, isDemoUser } from "@/lib/demo";

export type ActionState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
  values?: Record<string, string | string[]>;
};

const idSchema = z.number().int().positive();

function parseListingForm(formData: FormData) {
  const values = {
    ...Object.fromEntries(formData),
    amenities: formData.getAll("amenities"),
    images: formData.getAll("images"),
  } as Record<string, string | string[]>;
  return { values, result: listingSchema.safeParse(values) };
}

function revalidateListing(id?: number) {
  revalidatePath("/search");
  revalidatePath("/host");
  if (id) revalidatePath(`/listings/${id}`);
}

export async function createListing(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireHost();
  const { values, result } = parseListingForm(formData);

  if (isDemoUser(user)) {
    return { message: DEMO_READ_ONLY_MESSAGE, values };
  }
  if (!result.success) {
    return {
      errors: z.flattenError(result.error).fieldErrors,
      message: "Popraw błędy w formularzu.",
      values,
    };
  }

  try {
    await prisma.listing.create({ data: { ...result.data, ownerId: user.id } });
  } catch {
    return { message: "Nie udało się zapisać ogłoszenia.", values };
  }

  revalidateListing();
  redirect("/host");
}

export async function updateListing(
  id: number,
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireHost();
  const { values, result } = parseListingForm(formData);

  if (isDemoUser(user)) {
    return { message: DEMO_READ_ONLY_MESSAGE, values };
  }
  if (!idSchema.safeParse(id).success) {
    return { message: "Nie znaleziono ogłoszenia." };
  }
  if (!result.success) {
    return {
      errors: z.flattenError(result.error).fieldErrors,
      message: "Popraw błędy w formularzu.",
      values,
    };
  }

  try {
    const { count } = await prisma.listing.updateMany({
      where: { id, ownerId: user.id },
      data: result.data,
    });
    if (count === 0) {
      return { message: "Nie znaleziono ogłoszenia." };
    }
  } catch {
    return { message: "Nie udało się zapisać ogłoszenia.", values };
  }

  revalidateListing(id);
  redirect("/host");
}

export async function hideListing(id: number) {
  const user = await requireHost();
  if (isDemoUser(user) || !idSchema.safeParse(id).success) return;

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  await prisma.listing.updateMany({
    where: {
      id,
      ownerId: user.id,
      bookings: { none: { status: { in: ACTIVE_STATUSES }, endDate: { gt: today } } },
    },
    data: { status: ListingStatus.HIDDEN },
  });
  revalidateListing(id);
}

export async function restoreListing(id: number) {
  const user = await requireHost();
  if (isDemoUser(user) || !idSchema.safeParse(id).success) return;

  await prisma.listing.updateMany({
    where: { id, ownerId: user.id },
    data: { status: ListingStatus.ACTIVE },
  });
  revalidateListing(id);
}

export async function becomeHost() {
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { isHost: true } });
  revalidatePath("/host");
  redirect("/host");
}

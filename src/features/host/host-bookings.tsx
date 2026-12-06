import Link from "next/link";
import { requireHost } from "@/lib/session";
import { getHostBookings } from "@/lib/data/bookings";
import { confirmBooking, rejectBooking } from "@/features/bookings/actions";
import { formatBookingDate } from "@/lib/dates";
import { ListingStatus } from "@/generated/prisma/client";

type HostBooking = Awaited<ReturnType<typeof getHostBookings>>[number];

function BookingRow({ booking, actions }: { booking: HostBooking; actions: boolean }) {
  return (
    <li className="flex flex-col gap-4 rounded-card border border-border bg-card p-4 sm:flex-row sm:items-center">
      <div className="flex flex-1 flex-col gap-1">
        {booking.listing.status === ListingStatus.ACTIVE ? (
          <Link href={`/listings/${booking.listing.id}`} className="font-bold hover:text-primary">
            {booking.listing.title}
          </Link>
        ) : (
          <span className="font-bold">{booking.listing.title}</span>
        )}
        <span className="text-[15px] text-muted-foreground">
          {booking.guest.name} · {formatBookingDate(booking.startDate)} – {formatBookingDate(booking.endDate)}{" "}
          · {booking.guests} {booking.guests === 1 ? "gość" : "gości"} · {booking.totalPrice} zł
        </span>
        {booking.message && (
          <p className="mt-1 rounded-xl bg-subtle px-3 py-2 text-[15px] italic">„{booking.message}”</p>
        )}
      </div>

      {actions && (
        <div className="flex gap-2.5">
          <form action={confirmBooking.bind(null, booking.id)}>
            <button
              type="submit"
              className="h-10 rounded-xl bg-primary px-4 text-[15px] font-bold text-primary-foreground hover:bg-[#663D22]"
            >
              Potwierdź
            </button>
          </form>
          <form action={rejectBooking.bind(null, booking.id)}>
            <button
              type="submit"
              className="h-10 rounded-xl border border-border px-4 text-[15px] font-bold hover:border-destructive hover:text-destructive"
            >
              Odrzuć
            </button>
          </form>
        </div>
      )}
    </li>
  );
}

export async function HostBookings() {
  const user = await requireHost();
  const bookings = await getHostBookings(user.id);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const pending = bookings.filter((b) => b.status === "PENDING" && b.startDate >= today);
  const confirmed = bookings.filter((b) => b.status === "CONFIRMED");

  return (
    <>
      <section className="flex flex-col gap-3.5">
        <h2 className="text-[22px]">Prośby o rezerwację{pending.length > 0 && ` (${pending.length})`}</h2>
        {pending.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {pending.map((b) => (
              <BookingRow key={b.id} booking={b} actions />
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">Brak nowych próśb.</p>
        )}
      </section>

      <section className="flex flex-col gap-3.5">
        <h2 className="text-[22px]">Nadchodzący goście</h2>
        {confirmed.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {confirmed.map((b) => (
              <BookingRow key={b.id} booking={b} actions={false} />
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">Brak potwierdzonych rezerwacji.</p>
        )}
      </section>
    </>
  );
}

"use client";

import { createContext, use, useState } from "react";
import Link from "next/link";
import type { DateRange } from "react-day-picker";
import { pl } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { formatShortDate, pluralNights, toLocalDateString } from "@/lib/dates";
import { plural } from "@/lib/plural";
import { useAvailability, type BookedRange } from "@/features/bookings/use-availability";
import { countNights, initialRange, isDayDisabled } from "@/features/bookings/availability";

type ContextValue = {
  range: DateRange | undefined;
  setRange: (range: DateRange | undefined) => void;
  booked: BookedRange[];
  isFetching: boolean;
  isError: boolean;
};

const BookingContext = createContext<ContextValue | null>(null);

function useListingBooking() {
  const value = use(BookingContext);
  if (!value) throw new Error("useListingBooking must be used inside ListingBookingProvider");
  return value;
}

type ProviderProps = {
  listingId: number;
  initialBooked: BookedRange[];
  initialFrom?: string;
  initialTo?: string;
  children: React.ReactNode;
};

export function ListingBookingProvider({
  listingId,
  initialBooked,
  initialFrom,
  initialTo,
  children,
}: ProviderProps) {
  const { data: booked, isFetching, isError } = useAvailability(listingId, initialBooked);
  const [range, setRange] = useState<DateRange | undefined>(() =>
    initialRange(initialFrom, initialTo, initialBooked),
  );

  return <BookingContext value={{ range, setRange, booked, isFetching, isError }}>{children}</BookingContext>;
}

export function AvailabilityCalendar() {
  const { range, setRange, booked, isFetching, isError } = useListingBooking();
  const choosingCheckout = Boolean(range?.from && !range.to);

  return (
    <section id="dostepnosc" className="flex scroll-mt-24 flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-[22px]">Dostępność</h2>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm bg-primary" aria-hidden="true" />
            Twój pobyt
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm bg-subtle" aria-hidden="true" />
            Zajęte
          </span>
        </div>
      </div>
      <Calendar
        mode="range"
        min={1}
        locale={pl}
        numberOfMonths={2}
        selected={range}
        onSelect={setRange}
        disabled={(day) => isDayDisabled(day, range, booked)}
        className="w-fit max-w-full rounded-card border border-border bg-card p-4"
      />
      <div className="flex min-h-5 flex-wrap items-center gap-4 text-sm">
        {isFetching && <span className="text-muted-foreground">Sprawdzam dostępność…</span>}
        {choosingCheckout && <span className="text-muted-foreground">Teraz wybierz datę wyjazdu.</span>}
        {range?.from && (
          <button
            type="button"
            onClick={() => setRange(undefined)}
            className="font-bold text-muted-foreground hover:text-foreground"
          >
            Wyczyść daty
          </button>
        )}
        {isError && <span className="text-destructive">Nie udało się odświeżyć dostępności.</span>}
      </div>
    </section>
  );
}

type WidgetProps = {
  listingId: number;
  pricePerNight: number;
  cleaningFee: number;
  maxGuests: number;
  initialGuests?: number;
};

export function BookingWidget({
  listingId,
  pricePerNight,
  cleaningFee,
  maxGuests,
  initialGuests,
}: WidgetProps) {
  const { range } = useListingBooking();
  const [guests, setGuests] = useState(String(Math.min(initialGuests ?? 1, maxGuests)));

  const from = range?.from;
  const to = range?.to;
  const nights = from && to ? countNights(from, to) : 0;
  const total = nights * pricePerNight + cleaningFee;

  const bookHref = (() => {
    const params = new URLSearchParams({ guests });
    if (from && to) {
      params.set("from", toLocalDateString(from));
      params.set("to", toLocalDateString(to));
    }
    return `/listings/${listingId}/book?${params}`;
  })();

  const dateBox = "flex flex-col gap-0.5 px-3.5 py-2.5 text-left";
  const dateLabel = "text-[11px] font-extrabold tracking-wide uppercase";

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[26px] font-extrabold">
        {pricePerNight} zł
        <span className="text-[15px] font-medium text-muted-foreground"> / noc</span>
      </p>

      <div className="overflow-hidden rounded-xl border border-field">
        <a
          href="#dostepnosc"
          className="grid grid-cols-2 border-b border-field text-foreground hover:bg-subtle hover:text-foreground"
        >
          <span className={`${dateBox} border-r border-field`}>
            <span className={dateLabel}>Przyjazd</span>
            <span className={from ? "text-[15px]" : "text-[15px] text-muted-foreground"}>
              {from ? formatShortDate(from) : "Dodaj datę"}
            </span>
          </span>
          <span className={dateBox}>
            <span className={dateLabel}>Wyjazd</span>
            <span className={to ? "text-[15px]" : "text-[15px] text-muted-foreground"}>
              {to ? formatShortDate(to) : "Dodaj datę"}
            </span>
          </span>
        </a>
        <label className={dateBox}>
          <span className={dateLabel}>Goście</span>
          <select
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="cursor-pointer bg-transparent text-[15px] outline-none"
          >
            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {plural(n, "gość", "gości", "gości")}
              </option>
            ))}
          </select>
        </label>
      </div>

      {nights > 0 ? (
        <Link
          href={bookHref}
          className="flex h-13 items-center justify-center rounded-[14px] bg-primary text-base font-extrabold text-primary-foreground hover:bg-[#663D22] hover:text-primary-foreground"
        >
          Zarezerwuj
        </Link>
      ) : (
        <a
          href="#dostepnosc"
          className="flex h-13 items-center justify-center rounded-[14px] bg-primary text-base font-extrabold text-primary-foreground hover:bg-[#663D22] hover:text-primary-foreground"
        >
          Wybierz daty
        </a>
      )}
      <p className="text-center text-[13px] text-muted-foreground">Nie pobieramy jeszcze opłaty</p>

      {nights > 0 && (
        <dl className="flex flex-col gap-2.5 border-t border-border pt-4 text-[15px]">
          <div className="flex justify-between">
            <dt>
              {pricePerNight} zł × {nights} {pluralNights(nights)}
            </dt>
            <dd>{nights * pricePerNight} zł</dd>
          </div>
          <div className="flex justify-between">
            <dt>Sprzątanie</dt>
            <dd>{cleaningFee} zł</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-2.5 font-extrabold">
            <dt>Razem</dt>
            <dd>{total} zł</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

type MobileBarProps = {
  listingId: number;
  pricePerNight: number;
  cleaningFee: number;
  guests?: number;
};

export function MobileBookingBar({ listingId, pricePerNight, cleaningFee, guests }: MobileBarProps) {
  const { range } = useListingBooking();
  const from = range?.from;
  const to = range?.to;
  const nights = from && to ? countNights(from, to) : 0;

  const params = new URLSearchParams();
  if (guests) params.set("guests", String(guests));
  if (from && to) {
    params.set("from", toLocalDateString(from));
    params.set("to", toLocalDateString(to));
  }
  const query = params.toString();
  const bookHref = `/listings/${listingId}/book${query ? `?${query}` : ""}`;
  const buttonClass =
    "flex h-12 shrink-0 items-center rounded-xl bg-primary px-5 text-[15px] font-extrabold text-primary-foreground hover:bg-[#663D22] hover:text-primary-foreground";

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-page items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col">
          <span className="text-lg font-extrabold">
            {pricePerNight} zł <span className="text-sm font-medium text-muted-foreground">/ noc</span>
          </span>
          <span className="truncate text-[13px] text-muted-foreground">
            {nights > 0 && from && to
              ? `${formatShortDate(from)} – ${formatShortDate(to)} · ${nights * pricePerNight + cleaningFee} zł`
              : "Wybierz daty pobytu"}
          </span>
        </div>
        {nights > 0 ? (
          <Link href={bookHref} className={buttonClass}>
            Zarezerwuj
          </Link>
        ) : (
          <a href="#dostepnosc" className={buttonClass}>
            Wybierz daty
          </a>
        )}
      </div>
    </div>
  );
}

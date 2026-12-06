import type { BookingStatus } from "../generated/prisma/enums";

export const DEMO_NAMES = {
  guest: "Anna Kowalska",
  host: "Marek Nowak",
  admin: "Administrator",
} as const;

type DemoListing = { id: number; pricePerNight: number; cleaningFee: number; maxGuests: number };

type DemoBookingPlan = {
  listing: number;
  start: number;
  nights: number;
  guests: number;
  status: BookingStatus;
  message?: string;
};

const DEMO_BOOKING_PLAN: DemoBookingPlan[] = [
  { listing: 0, start: 1, nights: 3, guests: 2, status: "CONFIRMED", message: "Przyjedziemy około 16:00" },
  { listing: 1, start: 5, nights: 2, guests: 1, status: "PENDING" },
  {
    listing: 2,
    start: 10,
    nights: 5,
    guests: 4,
    status: "CANCELLED",
    message: "Niestety zmieniły się plany.",
  },
  { listing: 3, start: 15, nights: 7, guests: 2, status: "CONFIRMED" },
  { listing: 4, start: 20, nights: 3, guests: 1, status: "PENDING" },
  { listing: 5, start: 25, nights: 4, guests: 3, status: "CONFIRMED" },
  { listing: 6, start: 30, nights: 2, guests: 2, status: "REJECTED" },
  { listing: 0, start: 10, nights: 3, guests: 2, status: "CONFIRMED" },
];

function daysFromToday(days: number) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

export function buildDemoBookings(listings: DemoListing[], guestId: string) {
  return DEMO_BOOKING_PLAN.flatMap((plan) => {
    const listing = listings[plan.listing];
    if (!listing) return [];
    return [
      {
        listingId: listing.id,
        guestId,
        startDate: daysFromToday(plan.start),
        endDate: daysFromToday(plan.start + plan.nights),
        guests: Math.min(plan.guests, listing.maxGuests),
        totalPrice: plan.nights * listing.pricePerNight + listing.cleaningFee,
        status: plan.status,
        message: plan.message ?? null,
      },
    ];
  });
}

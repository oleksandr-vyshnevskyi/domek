import type { BookingStatus } from "../generated/prisma/enums";

export const DEMO_NAMES = {
  guest: "Anna Kowalska",
  host: "Marek Nowak",
  admin: "Administrator",
} as const;

export const DEMO_EXTRA_GUESTS = [
  { key: "piotr", name: "Piotr Wiśniewski", email: "piotr.wisniewski@example.com" },
  { key: "kasia", name: "Katarzyna Zielińska", email: "katarzyna.zielinska@example.com" },
  { key: "tomek", name: "Tomasz Lewandowski", email: "tomasz.lewandowski@example.com" },
] as const;

export type DemoGuestKey = "demo" | (typeof DEMO_EXTRA_GUESTS)[number]["key"];

type DemoListing = { id: number; pricePerNight: number; cleaningFee: number; maxGuests: number };

type DemoBookingPlan = {
  guest: DemoGuestKey;
  listing: number;
  start: number;
  nights: number;
  guests: number;
  status: BookingStatus;
  message?: string;
};

const DEMO_BOOKING_PLAN: DemoBookingPlan[] = [
  { guest: "demo", listing: 5, start: -30, nights: 4, guests: 2, status: "CONFIRMED" },
  { guest: "demo", listing: 2, start: -12, nights: 2, guests: 2, status: "CONFIRMED" },
  {
    guest: "demo",
    listing: 0,
    start: 1,
    nights: 3,
    guests: 2,
    status: "CONFIRMED",
    message: "Przyjedziemy około 16:00.",
  },
  { guest: "demo", listing: 1, start: 5, nights: 2, guests: 1, status: "PENDING" },
  { guest: "demo", listing: 2, start: 10, nights: 5, guests: 4, status: "CANCELLED" },
  { guest: "demo", listing: 3, start: 15, nights: 7, guests: 2, status: "CONFIRMED" },
  {
    guest: "demo",
    listing: 4,
    start: 20,
    nights: 3,
    guests: 1,
    status: "PENDING",
    message: "Czy jest miejsce na rower?",
  },
  { guest: "demo", listing: 5, start: 25, nights: 4, guests: 3, status: "CONFIRMED" },
  { guest: "demo", listing: 6, start: 30, nights: 2, guests: 2, status: "REJECTED" },
  {
    guest: "piotr",
    listing: 7,
    start: 3,
    nights: 2,
    guests: 1,
    status: "PENDING",
    message: "Czy mogę zameldować się wcześniej, około 12:00?",
  },
  {
    guest: "kasia",
    listing: 8,
    start: 6,
    nights: 4,
    guests: 3,
    status: "PENDING",
    message: "Przyjedziemy z dzieckiem, czy jest łóżeczko?",
  },
  { guest: "tomek", listing: 9, start: 12, nights: 3, guests: 2, status: "CONFIRMED" },
  { guest: "kasia", listing: 10, start: 18, nights: 5, guests: 2, status: "CONFIRMED" },
  { guest: "piotr", listing: 11, start: -14, nights: 3, guests: 4, status: "CONFIRMED" },
  { guest: "tomek", listing: 3, start: 40, nights: 2, guests: 2, status: "PENDING" },
];

function daysFromToday(days: number) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

export function buildDemoBookings(listings: DemoListing[], guestIds: Partial<Record<DemoGuestKey, string>>) {
  return DEMO_BOOKING_PLAN.flatMap((plan) => {
    const listing = listings[plan.listing];
    const guestId = guestIds[plan.guest];
    if (!listing || !guestId) return [];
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

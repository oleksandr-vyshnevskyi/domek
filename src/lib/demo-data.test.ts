import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { buildDemoBookings } from "@/lib/demo-data";

const listings = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  pricePerNight: 200,
  cleaningFee: 50,
  maxGuests: 2,
}));

describe("buildDemoBookings", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-01T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("daty liczone od dzisiaj, cena i liczba gości z ogłoszenia", () => {
    const bookings = buildDemoBookings(listings, { demo: "anna" });
    const first = bookings.find((booking) => booking.listingId === 1);
    expect(first?.startDate.toISOString().slice(0, 10)).toBe("2027-01-02");
    expect(first?.endDate.toISOString().slice(0, 10)).toBe("2027-01-05");
    expect(first?.totalPrice).toBe(3 * 200 + 50);
    expect(bookings.every((booking) => booking.guests <= 2)).toBe(true);
  });

  test("brak gościa lub ogłoszenia z planu → rezerwacja pominięta", () => {
    const onlyDemo = buildDemoBookings(listings, { demo: "anna" });
    expect(onlyDemo.every((booking) => booking.guestId === "anna")).toBe(true);

    const fewListings = buildDemoBookings(listings.slice(0, 2), { demo: "anna", piotr: "piotr" });
    expect(fewListings.every((booking) => booking.listingId <= 2)).toBe(true);
  });

  test("są rezerwacje zakończone i nadchodzące", () => {
    const bookings = buildDemoBookings(listings, { demo: "anna", piotr: "p", kasia: "k", tomek: "t" });
    const today = new Date("2027-01-01T00:00:00Z");
    expect(bookings.some((booking) => booking.endDate < today)).toBe(true);
    expect(bookings.some((booking) => booking.startDate > today)).toBe(true);
  });
});

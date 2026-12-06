import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { buildDemoBookings } from "@/lib/demo-data";

const listing = (id: number) => ({ id, pricePerNight: 200, cleaningFee: 50, maxGuests: 2 });

describe("buildDemoBookings", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-01T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("daty liczone od dzisiaj, cena i liczba gości z ogłoszenia", () => {
    const [first] = buildDemoBookings([listing(1)], "guest");
    expect(first.startDate.toISOString().slice(0, 10)).toBe("2027-01-02");
    expect(first.endDate.toISOString().slice(0, 10)).toBe("2027-01-05");
    expect(first.totalPrice).toBe(3 * 200 + 50);
    expect(first.guests).toBeLessThanOrEqual(2);
  });

  test("brak ogłoszenia z planu → rezerwacja pominięta", () => {
    const bookings = buildDemoBookings([listing(1), listing(2)], "guest");
    expect(bookings.every((booking) => booking.listingId === 1 || booking.listingId === 2)).toBe(true);
    expect(bookings).toHaveLength(3);
  });
});

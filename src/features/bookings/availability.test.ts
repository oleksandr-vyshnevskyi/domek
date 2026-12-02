import { describe, expect, test } from "vitest";
import { overlapsBooked } from "@/features/bookings/availability";

const booked = [{ from: "2027-01-10", to: "2027-01-15" }];

describe("overlapsBooked", () => {
  test("daty przed rezerwacją → brak konfliktu", () => {
    expect(overlapsBooked("2027-01-05", "2027-01-08", booked)).toBe(false);
  });
  test("daty w trakcie rezerwacją → konflikt", () => {
    expect(overlapsBooked("2027-01-08", "2027-01-12", booked)).toBe(true);
  });
  test("daty w trakcie rezerwacją → konflikt", () => {
    expect(overlapsBooked("2027-01-11", "2027-01-13", booked)).toBe(true);
  });
//   стык (выезд = заезд брони)
  test("daty na granicy rezerwacją → brak konfliktu", () => {
    expect(overlapsBooked("2027-01-05", "2027-01-10", booked)).toBe(false);
  });
//   нет броней
  test("brak rezerwacji → brak konfliktu", () => {
    expect(overlapsBooked("2027-01-11", "2027-01-13", [])).toBe(false);
  });
});
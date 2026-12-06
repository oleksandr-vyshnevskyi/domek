import { describe, expect, test } from "vitest";
import { isValidDateString, nightsBetween } from "@/lib/dates";

describe("isValidDateString", () => {
  test("poprawna data → true", () => {
    expect(isValidDateString("2027-01-05")).toBe(true);
  });
  test("nieistniejący dzień (30 lutego) → false", () => {
    expect(isValidDateString("2027-02-30")).toBe(false);
  });
  test("niepoprawny format → false", () => {
    expect(isValidDateString("05-01-2027")).toBe(false);
  });
  test("brak parametru → false", () => {
    expect(isValidDateString(undefined)).toBe(false);
  });
});

describe("nightsBetween", () => {
  test("zwykły przypadek → poprawna liczba nocy", () => {
    expect(nightsBetween("2027-01-05", "2027-01-08")).toBe(3);
  });
  test("zmiana na czas letni → 2 noce", () => {
    expect(nightsBetween("2027-03-27", "2027-03-29")).toBe(2);
  });
});

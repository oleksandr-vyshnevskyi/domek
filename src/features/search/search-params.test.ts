import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { parseSearchParams, buildSearchUrl } from "@/features/search/search-params";

describe("parseSearchParams", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-01T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });
  
  test("pusty URL → wartości domyślne", () => {
    const filters = parseSearchParams({});
    expect(filters.sort).toBe("recommended");
    expect(filters.page).toBe(1);
  });
  test("minPrice > maxPrice → zamiana", () => {
    const filters = parseSearchParams({ minPrice: "500", maxPrice: "100" });
    expect(filters.minPrice).toBe(100);
    expect(filters.maxPrice).toBe(500);
  });
  test("goście > 16 → 16", () => {
    const filters = parseSearchParams({ guests: "99" });
    expect(filters.guests).toBe(16);
  });
  test("nieznany typ → odfiltrowany", () => {
    const filters = parseSearchParams({ type: ["APARTMENT", "CASTLE"] });
    expect(filters.types).toEqual(["APARTMENT"]);
  });
  test("daty w przeszłości → odrzucone", () => {
    const filters = parseSearchParams({ from: "2026-12-01", to: "2026-12-05" });
    expect(filters.from).toBeUndefined();
    expect(filters.to).toBeUndefined();
  });
});

describe("buildSearchUrl", () => {
  test("brak parametrów → /search", () => {
    const url = buildSearchUrl({});
    expect(url).toBe("/search");
  });
  test("puste wartości pomijane", () => {
    const url = buildSearchUrl({ city: "Rzeszów", guests: undefined, from: "" });
    expect(url).toBe("/search?city=Rzesz%C3%B3w");
  });
  test("tablica → powtórzone klucze", () => {
    const url = buildSearchUrl({ type: ["HOUSE", "STUDIO"] });
    expect(url).toBe("/search?type=HOUSE&type=STUDIO");
  });
});
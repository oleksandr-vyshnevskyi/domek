import { describe, expect, test } from "vitest";
import { listingSchema } from "@/lib/validations/listing";

const valid = {
  title: "a".repeat(60),
  description: "a".repeat(60),
  type: "APARTMENT",
  city: "City",
  address: "Address",
  rules: "Rules",
  pricePerNight: 200,
  cleaningFee: 0,
  maxGuests: 2,
  bedrooms: 1,
  bathrooms: 1,
  amenities: [],
  checkInFrom: "15:00",
  checkOutUntil: "11:00",
  images: ["https://images.unsplash.com/photo-1"],
};

describe("listingSchema", () => {
  test("poprawne dane → success", () => {
    const result = listingSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  test("zdjęcie z obcego hosta → błąd", () => {
    const result = listingSchema.safeParse({ ...valid, images: ["https://evil.com/a.jpg"] });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["images", 0]);
  });
  test("brak zdjęć → błąd", () => {
    const result = listingSchema.safeParse({ ...valid, images: [] });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["images"]);
  });
  test("zła godzina → błąd", () => {
    const result = listingSchema.safeParse({ ...valid, checkInFrom: "25:00" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["checkInFrom"]);
  });
});

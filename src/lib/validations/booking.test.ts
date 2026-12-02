import { describe, expect, test } from "vitest";
import { bookingSchema } from "@/lib/validations/booking";

const valid = { startDate: "2027-01-05", endDate: "2027-01-08", guests: 2 };

describe("bookingSchema", () => {
  test("poprawne dane → success", () => {
    const result = bookingSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  test("wyjazd w dniu przyjazdu → błąd na endDate", () => {
    const result = bookingSchema.safeParse({ ...valid, endDate: "2027-01-05" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["endDate"]);
  });
//   Название	Что меняешь в valid	Что проверяешь
// guests: 0 → błąd	guests: 0	success = false, path = ["guests"]
// "2" → liczba 2	guests: "2"	success = true, result.data?.guests = 2
// wiadomość > 500 znaków → błąd	message: "a".repeat(501)	success = false
  test("goście: 0 → błąd na guests", () => {
    const result = bookingSchema.safeParse({ ...valid, guests: 0 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["guests"]);
  });
  test("goście: \"2\" → liczba 2", () => {
    const result = bookingSchema.safeParse({ ...valid, guests: "2" });
    expect(result.success).toBe(true);
    expect(result.data?.guests).toEqual(2);
  });
  test("wiadomość > 500 znaków → błąd", () => {
    const result = bookingSchema.safeParse({ ...valid, message: "a".repeat(501) });
    expect(result.success).toBe(false);
   
  });
});
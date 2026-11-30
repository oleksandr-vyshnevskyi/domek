import type { DateRange } from "react-day-picker";
import { toLocalDateString } from "@/lib/dates";
import type { BookedRange } from "@/features/bookings/use-availability";

export const MAX_NIGHTS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

export function parseLocalDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function countNights(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS);
}

export function overlapsBooked(fromKey: string, toKey: string, booked: BookedRange[]) {
  return booked.some((r) => r.from < toKey && r.to > fromKey);
}

export function isDayDisabled(day: Date, range: DateRange | undefined, booked: BookedRange[]) {
  if (day < startOfToday()) return true;
  const key = toLocalDateString(day);
  const from = range?.from;

  if (from && !range?.to) {
    const fromKey = toLocalDateString(from);
    if (key < fromKey) return true;
    if (key === fromKey) return false;
    if (countNights(from, day) > MAX_NIGHTS) return true;
    return overlapsBooked(fromKey, key, booked);
  }

  return booked.some((r) => r.from <= key && key < r.to);
}

export function initialRange(from: string | undefined, to: string | undefined, booked: BookedRange[]) {
  if (!from || !to || to <= from) return undefined;
  const fromDate = parseLocalDate(from);
  const toDate = parseLocalDate(to);
  if (fromDate < startOfToday() || countNights(fromDate, toDate) > MAX_NIGHTS) return undefined;
  if (overlapsBooked(from, to, booked)) return undefined;
  return { from: fromDate, to: toDate };
}

import { plural } from "@/lib/plural";

export function toDateString(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function toLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatShortDate(date: Date) {
  return date.toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
}

export function pluralNights(count: number) {
  return plural(count, "noc", "noce", "nocy");
}

export function formatBookingDate(date: Date) {
  return date.toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDayMonth(date: Date) {
  return date.toLocaleDateString("pl-PL", { day: "numeric", month: "short", timeZone: "UTC" });
}

export function fromDateString(value: string) {
  return new Date(`${value}T00:00:00Z`);
}

export function isValidDateString(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toDateString(fromDateString(value)) === value;
}

export function nightsBetween(from: string, to: string) {
  return Math.round((fromDateString(to).getTime() - fromDateString(from).getTime()) / 86_400_000);
}

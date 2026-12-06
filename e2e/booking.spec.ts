import { expect, test } from "@playwright/test";
import { formatBookingDate } from "@/lib/dates";

function dateFromToday(days: number) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

test("gość rezerwuje nocleg i anuluje rezerwację", async ({ page }) => {
  const offset = 200 + Math.floor(Math.random() * 150);
  const from = dateFromToday(offset);
  const to = dateFromToday(offset + 2);
  const dates = `${formatBookingDate(new Date(from))} – ${formatBookingDate(new Date(to))}`;

  await page.goto("/login");
  await page.getByRole("button", { name: "Wejdź jako gość" }).click();
  await expect(page).toHaveURL(/\/account\/bookings/);

  await page.goto(`/search?from=${from}&to=${to}`);
  await page.getByRole("link", { name: "Zobacz szczegóły" }).first().click();
  await expect(page).toHaveURL(/\/listings\/\d+/);
  await page.getByRole("link", { name: "Zarezerwuj" }).click();
  await expect(page).toHaveURL(/\/book/);

  await page.getByRole("button", { name: "Zarezerwuj" }).click();
  await expect(page).toHaveURL(/\/account\/bookings/);

  const pending = page
    .getByRole("listitem")
    .filter({ hasText: dates })
    .filter({ hasText: "Oczekuje na potwierdzenie" });
  await expect(pending).toHaveCount(1);

  await pending.getByRole("button", { name: "Anuluj" }).click();
  await expect(pending).toHaveCount(0);
});

import { prisma } from "@/lib/prisma";
import { ACTIVE_STATUSES, hasOverlap } from "@/lib/data/bookings";
import { buildDemoBookings, DEMO_NAMES } from "@/lib/demo-data";

export const DEMO_READ_ONLY_MESSAGE =
  "Konto demo: dodawanie i edycja ogłoszeń są wyłączone. Zarejestruj się, żeby dodać własne ogłoszenie.";

function demoEmails() {
  return [process.env.DEMO_GUEST_EMAIL, process.env.DEMO_HOST_EMAIL, process.env.DEMO_ADMIN_EMAIL].filter(
    (email): email is string => Boolean(email),
  );
}

export function isDemoUser(user: { email: string }) {
  return demoEmails().includes(user.email);
}

export async function resetDemoData() {
  const guestEmail = process.env.DEMO_GUEST_EMAIL;
  const hostEmail = process.env.DEMO_HOST_EMAIL;
  const adminEmail = process.env.DEMO_ADMIN_EMAIL;
  if (!guestEmail || !hostEmail) return { reset: false, reason: "Demo accounts are not configured" };

  const [guest, host] = await Promise.all([
    prisma.user.findUnique({ where: { email: guestEmail } }),
    prisma.user.findUnique({ where: { email: hostEmail } }),
  ]);
  if (!guest || !host) return { reset: false, reason: "Demo accounts not found" };

  await prisma.user.update({ where: { id: guest.id }, data: { name: DEMO_NAMES.guest, isHost: false } });
  await prisma.user.update({ where: { id: host.id }, data: { name: DEMO_NAMES.host, isHost: true } });
  if (adminEmail) {
    await prisma.user.updateMany({ where: { email: adminEmail }, data: { name: DEMO_NAMES.admin } });
  }

  await prisma.booking.deleteMany({ where: { guestId: guest.id } });

  const listings = await prisma.listing.findMany({ where: { ownerId: host.id }, orderBy: { id: "asc" } });
  const planned = buildDemoBookings(listings, guest.id);

  let created = 0;
  for (const booking of planned) {
    const active = ACTIVE_STATUSES.some((status) => status === booking.status);
    if (active && (await hasOverlap(booking.listingId, booking.startDate, booking.endDate))) continue;
    await prisma.booking.create({ data: booking });
    created += 1;
  }

  return { reset: true, bookings: created };
}

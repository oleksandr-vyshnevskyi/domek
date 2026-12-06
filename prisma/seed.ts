import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "../src/generated/prisma/client";
import { buildDemoBookings, DEMO_EXTRA_GUESTS, DEMO_NAMES, type DemoGuestKey } from "../src/lib/demo-data";
import { LISTINGS } from "./seed-data";
import { generateListings } from "./generate-listings";
import { pickImages } from "./seed-images";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, autoSignIn: false },
});

const DEMO_EMAILS = [
  process.env.DEMO_GUEST_EMAIL!,
  process.env.DEMO_ADMIN_EMAIL!,
  process.env.DEMO_HOST_EMAIL!,
];

async function createDemoUser(name: string, email: string, data: { role?: Role; isHost?: boolean }) {
  const { user } = await auth.api.signUpEmail({
    body: { name, email, password: process.env.DEMO_PASSWORD! },
  });
  return prisma.user.update({ where: { id: user.id }, data });
}
async function main() {
  await prisma.booking.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.user.deleteMany({
    where: { email: { in: [...DEMO_EMAILS, ...DEMO_EXTRA_GUESTS.map((extra) => extra.email)] } },
  });

  const guest = await createDemoUser(DEMO_NAMES.guest, process.env.DEMO_GUEST_EMAIL!, { role: Role.USER });
  const admin = await createDemoUser(DEMO_NAMES.admin, process.env.DEMO_ADMIN_EMAIL!, { role: Role.ADMIN });
  const host = await createDemoUser(DEMO_NAMES.host, process.env.DEMO_HOST_EMAIL!, {
    role: Role.USER,
    isHost: true,
  });

  await prisma.listing.createMany({
    data: [...LISTINGS, ...generateListings(13)].map((listing, i) => ({
      ...listing,
      ownerId: host.id,
      images: pickImages(listing.type, i),
    })),
  });

  const extraGuests = await Promise.all(
    DEMO_EXTRA_GUESTS.map((extra) => prisma.user.create({ data: { name: extra.name, email: extra.email } })),
  );
  const guestIds: Partial<Record<DemoGuestKey, string>> = { demo: guest.id };
  DEMO_EXTRA_GUESTS.forEach((extra, i) => {
    guestIds[extra.key] = extraGuests[i].id;
  });

  const listings = await prisma.listing.findMany({ orderBy: { id: "asc" } });
  await prisma.booking.createMany({ data: buildDemoBookings(listings, guestIds) });

  console.log("listings:", await prisma.listing.count());
  console.log("bookings:", await prisma.booking.count());
  console.log("users:", { guest: guest.email, host: host.email, admin: admin.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

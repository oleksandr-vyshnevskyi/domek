# Domek

Apartment booking marketplace in Polish. Guests browse and book places to stay, hosts publish and manage their listings, an admin moderates the catalogue.

**Live demo:** https://domek-six.vercel.app

Use the quick demo buttons on the login page to sign in as a guest or a host. No registration needed.

## Features

- Home page with search, popular listings and destinations
- Search by city, dates and number of guests, with filters (price, type, amenities), sorting and pagination
- Listings booked on the selected dates are hidden from results
- Listing page with live availability calendar and booking widget
- Booking flow: pick dates, the server checks for overlaps in a serializable transaction, the host confirms or rejects
- Guest bookings page with cancellation and booking history
- Sign in with email and password or with Google, one-click demo accounts (guest, host)
- Any user can become a host: create, edit and hide listings, upload photos (Vercel Blob)
- Admin panel: all listings across hosts, hide or restore any of them
- Ownership and roles checked on the server in every action, not only in the UI
- Nothing is hard-deleted: listings are hidden, bookings get a status
- Loading skeletons, error boundaries and empty states on every page

## Stack

- Next.js 16 (App Router, Server Components, Server Actions)
- TypeScript
- Tailwind CSS v4, shadcn/ui
- Prisma 7 + PostgreSQL (Neon)
- Better Auth
- Zod
- TanStack Query
- Vercel Blob
- Vercel

## Project structure

```
src/
  app/
    (home)/      home page
    (public)/    search, listing page
    (auth)/      login, register
    (private)/   pages for signed-in users: host, admin, account
  components/
    layout/      header, footer, nav, logo, site shell
    ui/          shadcn components
  features/      code grouped by feature: auth, bookings, host, admin, listings, search
  lib/           auth, session, Prisma client, data access, validation
prisma/          schema, seed
```

## Running locally

```bash
git clone https://github.com/oleksandr-vyshnevskyi/domek.git
cd domek
npm install
```

Create `.env` with:

```
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
DEMO_PASSWORD=
DEMO_GUEST_EMAIL=
DEMO_HOST_EMAIL=
DEMO_ADMIN_EMAIL=
BLOB_READ_WRITE_TOKEN=
```

Then:

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Open http://localhost:3000.

## Author

Oleksandr Vyshnevskyi · [vyshnevsky.com](https://vyshnevsky.com) · [LinkedIn](https://www.linkedin.com/in/oleksandr-vyshnevskyi-dev)

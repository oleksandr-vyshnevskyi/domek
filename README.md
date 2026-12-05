# Domek

[![CI](https://github.com/oleksandr-vyshnevskyi/domek/actions/workflows/ci.yml/badge.svg)](https://github.com/oleksandr-vyshnevskyi/domek/actions/workflows/ci.yml)

Apartment booking marketplace in Polish. Guests browse and book places to stay, hosts publish and manage their listings, an admin moderates the catalogue.

**Live demo:** https://domek-six.vercel.app

Use the quick demo buttons on the login page to sign in as a guest or a host. No registration needed.

![Home page](docs/screenshots/home.webp)

## Screenshots

| Search with filters | Listing page with availability |
| --- | --- |
| ![Search](docs/screenshots/search.webp) | ![Listing](docs/screenshots/listing.webp) |

| Guest bookings | Host dashboard |
| --- | --- |
| ![Guest bookings](docs/screenshots/bookings.webp) | ![Host dashboard](docs/screenshots/host.webp) |

<p>
  <img src="docs/screenshots/mobile-home.webp" alt="Home page on mobile" width="260">
  <img src="docs/screenshots/mobile-search.webp" alt="Search on mobile" width="260">
</p>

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
- Responsive layout for mobile and desktop

## Technical decisions

- **No double bookings.** The overlap check and the insert run in one serializable transaction, so two guests cannot book the same dates at the same time. Ranges are half-open: a guest can check in on the day another one checks out.
- **Security on the server.** Every server action validates input with Zod and checks the session, role and ownership before touching the database.
- **Soft delete.** Listings are hidden and bookings change status, so history and host statistics stay correct.
- **Server first.** Pages are Server Components that read data directly; TanStack Query is used only where data changes on the client (availability calendar after a booking).
- **Search state in the URL.** Filters, sorting and pagination live in query params, so every search can be shared and survives a refresh. Params are validated and cleaned on the server.

## Stack

- Next.js 16 (App Router, Server Components, Server Actions)
- TypeScript
- Tailwind CSS v4, shadcn/ui
- Prisma 7 + PostgreSQL (Neon)
- Better Auth
- Zod
- TanStack Query
- Vercel Blob
- Vitest, React Testing Library
- GitHub Actions, Vercel

## Tests

36 unit and component tests (Vitest + React Testing Library):

- Booking logic: date overlap, nights count, date validation, Polish plural forms
- Validation schemas: booking and listing (Zod)
- Search params: parsing, cleaning and building search URLs
- Components: search form and sorting, tested the way a user interacts with them

CI runs lint, type check and all tests on every push.

```bash
npm test           # watch mode
npm run test:run   # single run
```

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
.github/
  workflows/     CI
```

## Running locally

Requires Node.js 22.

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

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type check |
| `npm test` | Tests in watch mode |
| `npm run test:run` | Tests, single run |

## Author

Oleksandr Vyshnevskyi · [vyshnevsky.com](https://vyshnevsky.com) · [LinkedIn](https://www.linkedin.com/in/oleksandr-vyshnevskyi-dev) · [GitHub](https://github.com/oleksandr-vyshnevskyi)

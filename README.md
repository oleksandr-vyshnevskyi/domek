# Domek — apartment booking marketplace

A full-stack booking service for short stays in Poland. Guests search and book apartments and houses, hosts publish listings and confirm requests, an admin moderates the catalogue. The interface is in Polish.

**[Live demo](https://domek-six.vercel.app)** · Sign in with one click as a demo guest or host on the login page · Design and development by [Oleksandr Vyshnevskyi](https://vyshnevsky.com)

[![CI](https://github.com/oleksandr-vyshnevskyi/domek/actions/workflows/ci.yml/badge.svg)](https://github.com/oleksandr-vyshnevskyi/domek/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-4-3E67B1?logo=zod&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-38%20tests-6E9F18?logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-e2e-2EAD33?logo=playwright&logoColor=white)
![Vercel](https://img.shields.io/badge/deployed%20on-Vercel-000000?logo=vercel&logoColor=white)
![Lighthouse](https://img.shields.io/badge/Lighthouse%20mobile-96%E2%80%9398%20%2F%20100%20%2F%20100%20%2F%20100-F44B21?logo=lighthouse&logoColor=white)

![Home page](docs/screenshots/home.jpg)

| Search with filters                                                           | Listing page                                                                  |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| ![Search results for Zakopane with filters](docs/screenshots/search.jpg)      | ![Listing page with gallery and booking widget](docs/screenshots/listing.jpg) |
| **Booking**                                                                   | **Guest bookings**                                                            |
| ![Booking page with calendar and price summary](docs/screenshots/booking.jpg) | ![Guest bookings with statuses](docs/screenshots/guest-bookings.jpg)          |

**Host dashboard**

![Host dashboard with booking requests](docs/screenshots/host-dashboard.jpg)

**On a phone**

![Home, search, listing, availability calendar and bookings on a 390 px wide phone](docs/screenshots/mobile.jpg)

## Highlights

- Complete booking flow: search, availability calendar, booking, host confirmation, cancellation
- No double bookings: the overlap check and the insert run in one serializable transaction
- Three roles (guest, host, admin) checked on the server in every action, not only in the UI
- Search state in the URL: every search can be shared and survives a refresh
- Tested on three levels: unit, component and end-to-end, with CI on every push

## What it does

**For guests**

- Search by city, dates and number of guests, with filters (price, type, amenities), sorting and pagination
- Listings booked on the selected dates are hidden from the results
- Listing page with a photo gallery, amenities, house rules and a live availability calendar
- Booking widget with nights, cleaning fee and total calculated as the dates change
- Bookings page with statuses, cancellation and history

**For hosts**

- Any user can become a host
- Create and edit listings, upload photos (Vercel Blob), hide a listing and restore it later
- A listing with upcoming bookings cannot be hidden, so no guest is left with a booking for a page that disappeared
- Dashboard with booking requests to confirm or reject, upcoming guests and own listings

**For admins**

- All listings across hosts, hide or restore any of them

**Everywhere**

- Sign in with email and password or with Google, one-click demo accounts
- Loading skeletons, error boundaries and empty states on every page
- Responsive layout for phones and desktops

## Technical decisions

- **No double bookings.** Two guests can open the same dates at the same time. The server checks for overlapping bookings and creates the new one inside a single serializable transaction, so only one of them succeeds. Date ranges are half-open: a guest can check in on the day the previous one checks out.
- **Security on the server.** Every server action validates its input with Zod and checks the session, role and ownership before it touches the database. Hiding a button in the UI is never the only protection.
- **Nothing is hard-deleted.** Listings are hidden and bookings change status, so booking history and host data stay consistent.
- **Server first.** Pages are React Server Components that read data directly through a small data layer. TanStack Query is used only where data changes on the client: the availability calendar refreshes after a booking.
- **A public demo that stays clean.** Demo accounts can browse everything and make bookings, but cannot edit listings or upload files. A daily Vercel Cron job resets the demo guest's bookings, so the dates in the demo always stay in the future.
- **Retries on write conflicts.** If PostgreSQL aborts a serializable transaction because of a concurrent write, the booking is retried before an error is shown.
- **Search state in the URL.** Filters, dates, sorting and pagination live in query parameters, are validated on the server and cleaned of invalid values (past dates, unknown types, prices out of order).

## Testing

| Level      | Tools                 | What is covered                                                                                                  |
| ---------- | --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Unit       | Vitest                | Date overlap, nights count, date validation, Polish plural forms, search params parsing and URL building         |
| Validation | Vitest + Zod          | Booking and listing schemas, including edge cases (same-day checkout, 501-character message, foreign image host) |
| Component  | React Testing Library | Search form and sorting, tested the way a user interacts with them                                               |
| End-to-end | Playwright            | A guest signs in, books a stay and cancels it                                                                    |

The end-to-end test runs against a production build and a separate [Neon database branch](https://neon.tech/docs/introduction/branching), so real data is never touched.

[GitHub Actions](.github/workflows/ci.yml) runs format check, lint, type check and all unit and component tests on every push.

## Performance and accessibility

Lighthouse, mobile, production build:

| Page    | Performance | Accessibility | Best Practices | SEO |
| ------- | ----------- | ------------- | -------------- | --- |
| Home    | 96          | 100           | 100            | 100 |
| Search  | 98          | 100           | 100            | 100 |
| Listing | 98          | 100           | 100            | 100 |
| Login   | 98          | 100           | 100            | 100 |

Largest Contentful Paint 0.9–2.0 s, Cumulative Layout Shift 0 on every page.

Images go through `next/image` with responsive sizes, and the hero image and first listing cards load with priority.

## Stack

- [Next.js 16](https://nextjs.org/) with App Router, Server Components and Server Actions
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/) and [shadcn/ui](https://ui.shadcn.com/)
- [Prisma 7](https://www.prisma.io/) with [PostgreSQL on Neon](https://neon.tech/)
- [Better Auth](https://www.better-auth.com/) for email, Google and session handling
- [Zod](https://zod.dev/) for validation on the server
- [TanStack Query](https://tanstack.com/query) for client-side availability
- [React Day Picker](https://daypicker.dev/) for the calendars
- [Vercel Blob](https://vercel.com/docs/vercel-blob) for listing photos
- [Vitest](https://vitest.dev/), [React Testing Library](https://testing-library.com/) and [Playwright](https://playwright.dev/) for tests
- [GitHub Actions](https://github.com/features/actions) for CI, [Vercel](https://vercel.com/) for hosting

## Project structure

```
src/
  app/
    (home)/        home page
    (public)/      search, listing page, booking, footer pages
    (auth)/        login, register
    (private)/     signed-in pages: account, host, admin
  components/
    layout/        header, footer, navigation
    ui/            shadcn components
  features/        code grouped by feature: auth, bookings, host, admin, listings, search
  lib/             auth, session, Prisma client, data access, validation, dates
prisma/            schema, migrations, seed
e2e/               Playwright tests
.github/workflows/ CI
```

## Running locally

Requires Node.js 22 and a PostgreSQL database (a free [Neon](https://neon.tech/) project works).

```bash
git clone https://github.com/oleksandr-vyshnevskyi/domek.git
cd domek
npm install
```

Create `.env`:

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
E2E_DATABASE_URL=
CRON_SECRET=
```

`E2E_DATABASE_URL` is only needed for the end-to-end test. Point it to a separate database branch. `CRON_SECRET` protects the daily demo reset endpoint.

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Open http://localhost:3000.

## Scripts

```bash
npm run dev         # development server
npm run build       # production build
npm run start       # run the production build
npm run lint        # ESLint
npm run typecheck   # TypeScript type check
npm run format      # Prettier
npm test            # unit and component tests, watch mode
npm run test:run    # unit and component tests, single run
npm run test:e2e    # build, start and run the Playwright test
```

The first end-to-end run needs a browser: `npx playwright install chromium`.

## Author

Oleksandr Vyshnevskyi · [vyshnevsky.com](https://vyshnevsky.com) · [LinkedIn](https://www.linkedin.com/in/oleksandr-vyshnevskyi-dev) · [GitHub](https://github.com/oleksandr-vyshnevskyi)

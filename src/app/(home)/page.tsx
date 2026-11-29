import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCityStats, getPopularListings } from "@/lib/data/listings";
import { ListingCard } from "@/features/listings/listing-card";
import { HeroSearchForm } from "@/features/search/hero-search-form";
import { buildSearchUrl } from "@/features/search/search-params";
import { plural } from "@/lib/plural";

const container = "mx-auto w-full max-w-page px-4 sm:px-6 lg:px-8";

function SectionHeader({ title, href, linkLabel }: { title: string; href: string; linkLabel: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-4">
      <h2 className="text-2xl sm:text-[30px]">{title}</h2>
      <Link href={href} className="flex items-center gap-1.5 text-[15px] font-bold hover:text-primary">
        {linkLabel}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function CardsSkeleton({ count, aspect }: { count: number; aspect: string }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Ładowanie">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex flex-col gap-3 motion-safe:animate-pulse">
          <div className={`${aspect} rounded-card bg-subtle`} />
          <div className="h-5 w-2/3 rounded bg-subtle" />
          <div className="h-4 w-1/3 rounded bg-subtle" />
        </li>
      ))}
    </ul>
  );
}

async function PopularListings() {
  const listings = await getPopularListings(4);

  if (listings.length === 0) {
    return <p className="text-muted-foreground">Wkrótce pojawią się tu pierwsze oferty.</p>;
  }

  return (
    <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {listings.map((listing) => (
        <li key={listing.id}>
          <ListingCard listing={listing} />
        </li>
      ))}
    </ul>
  );
}

async function PopularCities() {
  const cities = (await getCityStats()).slice(0, 6);

  if (cities.length === 0) return null;

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {cities.map(({ city, count, image }) => (
        <li key={city}>
          <Link
            href={buildSearchUrl({ city })}
            className="group relative flex aspect-3/4 flex-col justify-end overflow-hidden rounded-card bg-subtle p-4 text-white hover:text-white"
          >
            {image && (
              <Image
                src={image}
                alt=""
                fill
                sizes="(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw"
                className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
              />
            )}
            <span className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
            <span className="relative text-lg font-extrabold">{city}</span>
            <span className="relative text-sm text-white/85">
              {count} {plural(count, "oferta", "oferty", "ofert")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-dark text-white">
        <Image
          src="/hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-[rgba(30,20,14,0.58)]" />
        <div className={`${container} flex flex-col gap-6 py-16 sm:py-24 lg:pt-28 lg:pb-24`}>
          <p className="text-sm font-bold tracking-[0.08em] text-gold uppercase">Noclegi w całej Polsce</p>
          <h1 className="max-w-[760px] text-4xl leading-[1.06] sm:text-5xl lg:text-[60px]">
            Znajdź swój domek na weekend i na dłużej
          </h1>
          <p className="max-w-[600px] text-[17px] leading-relaxed text-on-dark sm:text-[19px]">
            Mieszkania i domy od gospodarzy. Sprawdzasz wolne terminy, rezerwujesz w kilka minut.
          </p>
          <div className="mt-4">
            <HeroSearchForm />
          </div>
        </div>
      </section>

      <section className={`${container} flex flex-col gap-6 pt-14 pb-6 sm:pt-16`}>
        <SectionHeader title="Popularne wśród podróżnych" href="/search" linkLabel="Zobacz więcej" />
        <Suspense fallback={<CardsSkeleton count={4} aspect="aspect-4/3" />}>
          <PopularListings />
        </Suspense>
      </section>

      <section className={`${container} flex flex-col gap-6 py-12`}>
        <SectionHeader title="Popularne kierunki" href="/search" linkLabel="Zobacz wszystkie" />
        <Suspense fallback={<CardsSkeleton count={6} aspect="aspect-3/4" />}>
          <PopularCities />
        </Suspense>
      </section>

      <section className={`${container} pb-16`}>
        <div className="flex flex-col items-start justify-between gap-6 rounded-block bg-secondary p-8 sm:flex-row sm:items-center sm:p-10">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl text-secondary-foreground sm:text-[28px]">Masz mieszkanie do wynajęcia?</h2>
            <p className="text-[17px] text-secondary-foreground/85">
              Dodaj ogłoszenie za darmo i zarządzaj rezerwacjami w jednym miejscu.
            </p>
          </div>
          <Link
            href="/host/listings/new"
            className="flex h-12 shrink-0 items-center rounded-xl bg-primary px-6 text-[15px] font-extrabold text-primary-foreground hover:bg-[#663D22] hover:text-primary-foreground"
          >
            Dodaj ogłoszenie
          </Link>
        </div>
      </section>
    </>
  );
}

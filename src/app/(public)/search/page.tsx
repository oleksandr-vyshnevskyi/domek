import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { searchListings } from "@/lib/data/listings";
import { AMENITIES } from "@/lib/amenities";
import { formatDayMonth, fromDateString, nightsBetween } from "@/lib/dates";
import { plural } from "@/lib/plural";
import { TYPE_LABELS } from "@/features/listings/listing-card";
import { FiltersPanel } from "@/features/search/filters-panel";
import { SortSelect } from "@/features/search/sort-select";
import { SearchResultCard } from "@/features/search/search-result-card";
import {
  buildSearchUrl,
  filtersToParams,
  parseSearchParams,
  type RawSearchParams,
  type SearchFilters,
} from "@/features/search/search-params";

type Props = { searchParams: Promise<RawSearchParams> };

function listingHref(id: number, filters: SearchFilters) {
  const params = new URLSearchParams();
  if (filters.from && filters.to) {
    params.set("from", filters.from);
    params.set("to", filters.to);
  }
  if (filters.guests) params.set("guests", String(filters.guests));
  const query = params.toString();
  return query ? `/listings/${id}?${query}` : `/listings/${id}`;
}

function activeChips(filters: SearchFilters) {
  const chips: { label: string; href: string }[] = [];
  const without = (overrides: Partial<SearchFilters>) =>
    buildSearchUrl(filtersToParams(filters, { ...overrides, page: 1 }));

  if (filters.guests) {
    chips.push({
      label: `${filters.guests}+ ${plural(filters.guests, "gość", "gości", "gości")}`,
      href: without({ guests: undefined }),
    });
  }
  if (filters.minPrice)
    chips.push({ label: `od ${filters.minPrice} zł`, href: without({ minPrice: undefined }) });
  if (filters.maxPrice)
    chips.push({ label: `do ${filters.maxPrice} zł`, href: without({ maxPrice: undefined }) });
  for (const type of filters.types) {
    chips.push({
      label: TYPE_LABELS[type],
      href: without({ types: filters.types.filter((t) => t !== type) }),
    });
  }
  for (const key of filters.amenities) {
    chips.push({
      label: AMENITIES[key],
      href: without({ amenities: filters.amenities.filter((a) => a !== key) }),
    });
  }
  return chips;
}

function Pagination({ filters, pageCount }: { filters: SearchFilters; pageCount: number }) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <nav aria-label="Strony wyników" className="mt-2 flex flex-wrap justify-center gap-2">
      {pages.map((page) => {
        const current = page === filters.page;
        return (
          <Link
            key={page}
            href={buildSearchUrl(filtersToParams(filters, { page }))}
            aria-current={current ? "page" : undefined}
            className={`flex size-11 items-center justify-center rounded-xl font-bold ${
              current
                ? "bg-primary text-primary-foreground hover:text-primary-foreground"
                : "border border-field hover:border-primary"
            }`}
          >
            {page}
          </Link>
        );
      })}
    </nav>
  );
}

function ResultsSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Ładowanie wyników">
      <div className="h-9 w-56 rounded-lg bg-subtle motion-safe:animate-pulse" />
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="h-52 rounded-card bg-subtle motion-safe:animate-pulse" />
      ))}
    </div>
  );
}

async function SearchResults({ filters }: { filters: SearchFilters }) {
  const { items, total, pageCount } = await searchListings(filters);
  const nights = filters.from && filters.to ? nightsBetween(filters.from, filters.to) : undefined;
  const chips = activeChips(filters);

  const summary = [
    filters.from && filters.to
      ? `${formatDayMonth(fromDateString(filters.from))} – ${formatDayMonth(fromDateString(filters.to))}`
      : null,
    filters.guests ? `${filters.guests} ${plural(filters.guests, "gość", "gości", "gości")}` : null,
    `${total} ${plural(total, "oferta", "oferty", "ofert")}`,
  ]
    .filter(Boolean)
    .join(" · ");

  const resetHref = buildSearchUrl({ city: filters.city });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] leading-tight">{filters.city ?? "Wszystkie noclegi"}</h1>
          <p className="text-[15px] text-muted-foreground">{summary}</p>
        </div>
        <SortSelect filters={filters} />
      </div>

      {chips.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li key={chip.label}>
              <Link
                href={chip.href}
                className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-[13px] font-semibold text-secondary-foreground hover:bg-[#EAD9C8] hover:text-secondary-foreground"
                aria-label={`Usuń filtr: ${chip.label}`}
              >
                {chip.label}
                <X className="size-3.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-card border border-border bg-card p-10 text-center">
          <p className="text-lg font-bold">
            {filters.page > 1 && total > 0 ? "Ta strona jest pusta" : "Nie znaleźliśmy ofert"}
          </p>
          <p className="text-muted-foreground">
            {filters.page > 1 && total > 0
              ? "Wróć do pierwszej strony wyników."
              : "Spróbuj zmienić daty, liczbę gości albo usunąć część filtrów."}
          </p>
          <Link
            href={
              filters.page > 1 && total > 0
                ? buildSearchUrl(filtersToParams(filters, { page: 1 }))
                : resetHref
            }
            className="font-bold text-primary hover:underline"
          >
            {filters.page > 1 && total > 0 ? "Pierwsza strona" : "Wyczyść filtry"}
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((listing, index) => (
            <li key={listing.id}>
              <SearchResultCard
                listing={listing}
                href={listingHref(listing.id, filters)}
                nights={nights}
                priority={index < 2}
              />
            </li>
          ))}
        </ul>
      )}

      <Pagination filters={filters} pageCount={pageCount} />
    </>
  );
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { city } = parseSearchParams(await searchParams);
  return {
    title: city ? `Noclegi: ${city}` : "Wyszukiwanie noclegów",
    alternates: { canonical: "/search" },
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const filters = parseSearchParams(await searchParams);

  return (
    <div className="flex flex-col gap-6 py-8 sm:py-10 lg:flex-row lg:items-start lg:gap-8">
      <FiltersPanel filters={filters} />
      <section className="flex min-w-0 flex-1 flex-col gap-5">
        <Suspense key={JSON.stringify(filters)} fallback={<ResultsSkeleton />}>
          <SearchResults filters={filters} />
        </Suspense>
      </section>
    </div>
  );
}

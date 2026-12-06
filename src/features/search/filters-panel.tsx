"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { AMENITIES, type AmenityKey } from "@/lib/amenities";
import { TYPE_LABELS } from "@/features/listings/listing-card";
import {
  LISTING_TYPES,
  buildSearchUrl,
  filtersToParams,
  type SearchFilters,
} from "@/features/search/search-params";

const MAIN_AMENITIES: AmenityKey[] = ["wifi", "kitchen", "parking", "balcony", "washer", "pets"];
const MORE_AMENITIES = (Object.keys(AMENITIES) as AmenityKey[]).filter(
  (key) => !MAIN_AMENITIES.includes(key),
);

const checkboxClass = "size-[18px] shrink-0 accent-primary";
const numberClass =
  "w-full rounded-[10px] border border-field bg-card px-3 py-2.5 text-[15px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function countActive(filters: SearchFilters) {
  return (
    filters.types.length + filters.amenities.length + (filters.minPrice ? 1 : 0) + (filters.maxPrice ? 1 : 0)
  );
}

export function FiltersPanel({ filters }: { filters: SearchFilters }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const active = countActive(filters);

  const clearHref = buildSearchUrl(
    filtersToParams(filters, { minPrice: undefined, maxPrice: undefined, types: [], amenities: [], page: 1 }),
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const minPrice = Number(data.get("minPrice")) || undefined;
    const maxPrice = Number(data.get("maxPrice")) || undefined;
    const types = data.getAll("type").map(String) as SearchFilters["types"];
    const amenities = data.getAll("amenities").map(String) as SearchFilters["amenities"];
    setOpen(false);
    router.push(buildSearchUrl(filtersToParams(filters, { minPrice, maxPrice, types, amenities, page: 1 })));
  }

  const renderAmenity = (key: AmenityKey) => (
    <label key={key} className="flex items-center gap-2.5 text-[15px]">
      <input
        type="checkbox"
        name="amenities"
        value={key}
        defaultChecked={filters.amenities.includes(key)}
        className={checkboxClass}
      />
      {AMENITIES[key]}
    </label>
  );

  return (
    <aside className="w-full lg:sticky lg:top-24 lg:w-[280px] lg:shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="search-filters"
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card text-[15px] font-bold lg:hidden"
      >
        {open ? (
          <X className="size-4" aria-hidden="true" />
        ) : (
          <SlidersHorizontal className="size-4" aria-hidden="true" />
        )}
        {open ? "Zamknij filtry" : "Filtry"}
        {active > 0 && !open && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
            {active}
          </span>
        )}
      </button>

      <form
        id="search-filters"
        key={JSON.stringify(filters)}
        onSubmit={handleSubmit}
        className={`${open ? "flex" : "hidden"} mt-3 flex-col gap-6 rounded-card border border-border bg-card p-6 lg:mt-0 lg:flex`}
      >
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg">Filtry</h2>
          {active > 0 && (
            <Link href={clearHref} className="text-sm font-semibold hover:text-primary">
              Wyczyść
            </Link>
          )}
        </div>

        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-sm font-bold">Cena za noc (zł)</legend>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[13px] text-muted-foreground">
              od
              <input
                type="number"
                name="minPrice"
                min={0}
                step={10}
                inputMode="numeric"
                placeholder="0"
                defaultValue={filters.minPrice}
                className={numberClass}
              />
            </label>
            <label className="flex flex-col gap-1 text-[13px] text-muted-foreground">
              do
              <input
                type="number"
                name="maxPrice"
                min={0}
                step={10}
                inputMode="numeric"
                placeholder="bez limitu"
                defaultValue={filters.maxPrice}
                className={numberClass}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-sm font-bold">Typ</legend>
          {LISTING_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2.5 text-[15px]">
              <input
                type="checkbox"
                name="type"
                value={type}
                defaultChecked={filters.types.includes(type)}
                className={checkboxClass}
              />
              {TYPE_LABELS[type]}
            </label>
          ))}
        </fieldset>

        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-sm font-bold">Udogodnienia</legend>
          {MAIN_AMENITIES.map(renderAmenity)}
          <details className="group" open={filters.amenities.some((key) => MORE_AMENITIES.includes(key))}>
            <summary className="cursor-pointer list-none text-sm font-bold text-primary hover:underline">
              <span className="group-open:hidden">Pokaż więcej</span>
              <span className="hidden group-open:inline">Pokaż mniej</span>
            </summary>
            <div className="mt-2.5 flex flex-col gap-2.5">{MORE_AMENITIES.map(renderAmenity)}</div>
          </details>
        </fieldset>

        <button
          type="submit"
          className="h-11 rounded-xl bg-primary text-[15px] font-bold text-primary-foreground transition-colors hover:bg-[#663D22]"
        >
          Pokaż wyniki
        </button>
      </form>
    </aside>
  );
}

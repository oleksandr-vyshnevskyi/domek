import { AMENITIES, type AmenityKey } from "@/lib/amenities";
import { isValidDateString, toDateString } from "@/lib/dates";

export const LISTING_TYPES = ["APARTMENT", "HOUSE", "STUDIO"] as const;
export const SORT_OPTIONS = [
  { value: "recommended", label: "Polecane" },
  { value: "price_asc", label: "Cena rosnąco" },
  { value: "price_desc", label: "Cena malejąco" },
] as const;
export const MAX_GUESTS = 16;

export type ListingTypeValue = (typeof LISTING_TYPES)[number];
export type SortValue = (typeof SORT_OPTIONS)[number]["value"];
export type RawSearchParams = Record<string, string | string[] | undefined>;
export type UrlParams = Record<string, string | string[] | undefined>;

export type SearchValues = {
  city?: string;
  from?: string;
  to?: string;
  guests?: string;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function all(value: string | string[] | undefined) {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function positiveInt(value: string | undefined) {
  if (!value) return undefined;
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : undefined;
}

function isListingType(value: string): value is ListingTypeValue {
  return (LISTING_TYPES as readonly string[]).includes(value);
}

function isAmenity(value: string): value is AmenityKey {
  return Object.hasOwn(AMENITIES, value);
}

function isSort(value: string | undefined): value is SortValue {
  return SORT_OPTIONS.some((option) => option.value === value);
}

export function parseSearchParams(raw: RawSearchParams) {
  const city = first(raw.city)?.trim().slice(0, 60) || undefined;

  const today = toDateString(new Date());
  const rawFrom = first(raw.from);
  const rawTo = first(raw.to);
  const datesValid =
    isValidDateString(rawFrom) && isValidDateString(rawTo) && rawFrom >= today && rawTo > rawFrom;
  const from = datesValid ? rawFrom : undefined;
  const to = datesValid ? rawTo : undefined;

  const guestsValue = positiveInt(first(raw.guests));
  const guests = guestsValue ? Math.min(guestsValue, MAX_GUESTS) : undefined;

  let minPrice = positiveInt(first(raw.minPrice));
  let maxPrice = positiveInt(first(raw.maxPrice));
  if (minPrice && maxPrice && minPrice > maxPrice) [minPrice, maxPrice] = [maxPrice, minPrice];

  const types = [...new Set(all(raw.type).filter(isListingType))];
  const amenities = [...new Set(all(raw.amenities).filter(isAmenity))];
  const sortValue = first(raw.sort);
  const sort: SortValue = isSort(sortValue) ? sortValue : "recommended";
  const page = positiveInt(first(raw.page)) ?? 1;

  return { city, from, to, guests, minPrice, maxPrice, types, amenities, sort, page };
}

export type SearchFilters = ReturnType<typeof parseSearchParams>;

export function filtersToParams(filters: SearchFilters, overrides: Partial<SearchFilters> = {}): UrlParams {
  const f = { ...filters, ...overrides };
  return {
    city: f.city,
    from: f.from,
    to: f.to,
    guests: f.guests?.toString(),
    minPrice: f.minPrice?.toString(),
    maxPrice: f.maxPrice?.toString(),
    type: f.types,
    amenities: f.amenities,
    sort: f.sort === "recommended" ? undefined : f.sort,
    page: f.page > 1 ? f.page.toString() : undefined,
  };
}

export function buildSearchUrl(values: UrlParams) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    for (const item of all(value)) {
      const trimmed = item.trim();
      if (trimmed) params.append(key, trimmed);
    }
  }
  const query = params.toString();
  return query ? `/search?${query}` : "/search";
}

import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { ListingStatus, Prisma } from "@/generated/prisma/client";
import { ACTIVE_STATUSES } from "@/lib/data/bookings";
import { fromDateString } from "@/lib/dates";
import type { SearchFilters } from "@/features/search/search-params";

const MAX_INT = 2147483647;

function parseId(id: string) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1 || numericId > MAX_INT) {
    return null;
  }
  return numericId;
}

export async function getHostListingById(id: string, ownerId: string) {
  const numericId = parseId(id);
  if (!numericId) return null;
  return prisma.listing.findFirst({ where: { id: numericId, ownerId } });
}

export async function getHostListings(ownerId: string) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  return prisma.listing.findMany({
    where: { ownerId },
    orderBy: { id: "desc" },
    include: {
      _count: {
        select: { bookings: { where: { status: { in: ACTIVE_STATUSES }, endDate: { gt: today } } } },
      },
    },
  });
}

export async function getListings() {
  return prisma.listing.findMany({
    where: { status: ListingStatus.ACTIVE },
    orderBy: { id: "asc" },
  });
}

export const getListingById = cache(async (id: string) => {
  const numericId = parseId(id);
  if (!numericId) return null;
  const listing = await prisma.listing.findUnique({ where: { id: numericId } });
  if (!listing || listing.status !== ListingStatus.ACTIVE) return null;
  return listing;
});

export async function getAllListings() {
  return prisma.listing.findMany({
    include: { owner: { select: { name: true, email: true } } },
    orderBy: { id: "desc" },
  });
}

export async function getPopularListings(limit = 4) {
  return prisma.listing.findMany({
    where: { status: ListingStatus.ACTIVE },
    orderBy: [{ bookings: { _count: "desc" } }, { id: "asc" }],
    take: limit,
  });
}

export async function getCityStats() {
  const listings = await prisma.listing.findMany({
    where: { status: ListingStatus.ACTIVE },
    select: { city: true, images: true },
    orderBy: { id: "asc" },
  });

  const stats = new Map<string, { city: string; count: number; image: string | null }>();
  for (const listing of listings) {
    const current = stats.get(listing.city);
    if (current) {
      current.count += 1;
      current.image ??= listing.images[0] ?? null;
    } else {
      stats.set(listing.city, {
        city: listing.city,
        count: 1,
        image: listing.images[0] ?? null,
      });
    }
  }

  return [...stats.values()].sort((a, b) => b.count - a.count || a.city.localeCompare(b.city, "pl"));
}

export const SEARCH_PAGE_SIZE = 8;

const SEARCH_ORDER: Record<SearchFilters["sort"], Prisma.ListingOrderByWithRelationInput[]> = {
  recommended: [{ bookings: { _count: "desc" } }, { id: "asc" }],
  price_asc: [{ pricePerNight: "asc" }, { id: "asc" }],
  price_desc: [{ pricePerNight: "desc" }, { id: "asc" }],
};

export async function searchListings(filters: SearchFilters) {
  const conditions: Prisma.ListingWhereInput[] = [{ status: ListingStatus.ACTIVE }];

  if (filters.city) conditions.push({ city: { contains: filters.city, mode: "insensitive" } });
  if (filters.guests) conditions.push({ maxGuests: { gte: filters.guests } });
  if (filters.minPrice) conditions.push({ pricePerNight: { gte: filters.minPrice } });
  if (filters.maxPrice) conditions.push({ pricePerNight: { lte: filters.maxPrice } });
  if (filters.types.length > 0) conditions.push({ type: { in: filters.types } });
  if (filters.amenities.length > 0) conditions.push({ amenities: { hasEvery: filters.amenities } });
  if (filters.from && filters.to) {
    conditions.push({
      bookings: {
        none: {
          status: { in: ACTIVE_STATUSES },
          startDate: { lt: fromDateString(filters.to) },
          endDate: { gt: fromDateString(filters.from) },
        },
      },
    });
  }

  const where: Prisma.ListingWhereInput = { AND: conditions };

  const [items, total] = await prisma.$transaction([
    prisma.listing.findMany({
      where,
      orderBy: SEARCH_ORDER[filters.sort],
      skip: (filters.page - 1) * SEARCH_PAGE_SIZE,
      take: SEARCH_PAGE_SIZE,
    }),
    prisma.listing.count({ where }),
  ]);

  return { items, total, pageCount: Math.max(1, Math.ceil(total / SEARCH_PAGE_SIZE)) };
}

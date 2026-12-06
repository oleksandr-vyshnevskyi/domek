"use client";

import { useRouter } from "next/navigation";
import {
  SORT_OPTIONS,
  buildSearchUrl,
  filtersToParams,
  type SearchFilters,
  type SortValue,
} from "@/features/search/search-params";

export function SortSelect({ filters }: { filters: SearchFilters }) {
  const router = useRouter();

  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      Sortuj
      <select
        value={filters.sort}
        onChange={(e) =>
          router.push(
            buildSearchUrl(filtersToParams(filters, { sort: e.target.value as SortValue, page: 1 })),
          )
        }
        className="cursor-pointer rounded-[10px] border border-field bg-card px-3 py-2.5 text-[15px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

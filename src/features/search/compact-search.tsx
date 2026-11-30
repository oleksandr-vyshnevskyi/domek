"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { toLocalDateString } from "@/lib/dates";
import { buildSearchUrl } from "@/features/search/search-params";

type Values = { city: string; from: string; to: string; guests: string };

function addDays(value: string, days: number) {
  const [year, month, day] = value.split("-").map(Number);
  return toLocalDateString(new Date(year, month - 1, day + days));
}

const segmentClass = "flex items-center gap-2 px-3.5 py-1.5";
const labelClass = "text-[13px] font-bold";
const inputClass = "bg-transparent text-sm text-foreground outline-none";

function CompactSearchForm({ initial }: { initial: Values }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [values, setValues] = useState(initial);

  const today = toLocalDateString(new Date());
  const minTo = addDays(values.from || today, 1);

  function update(key: keyof Values, value: string) {
    setValues((current) => {
      const next = { ...current, [key]: value };
      if (key === "from" && value && next.to && next.to <= value) next.to = addDays(value, 1);
      return next;
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const hasDates = Boolean(values.from && values.to);

    if (pathname === "/search") {
      const params = new URLSearchParams(searchParams);
      const set = (key: string, value: string) => (value ? params.set(key, value) : params.delete(key));
      set("city", values.city.trim());
      set("from", hasDates ? values.from : "");
      set("to", hasDates ? values.to : "");
      set("guests", values.guests);
      params.delete("page");
      const query = params.toString();
      router.push(query ? `/search?${query}` : "/search");
      return;
    }

    router.push(
      buildSearchUrl({
        city: values.city,
        from: hasDates ? values.from : undefined,
        to: hasDates ? values.to : undefined,
        guests: values.guests,
      }),
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Szukaj noclegu"
      className="hidden items-center rounded-full border border-border bg-card py-1 pr-1 pl-2 lg:flex"
    >
      <label className={`${segmentClass} border-r border-subtle`}>
        <span className={labelClass}>Gdzie</span>
        <input
          value={values.city}
          onChange={(e) => update("city", e.target.value)}
          placeholder="Miasto"
          autoComplete="off"
          className={`${inputClass} w-24`}
        />
      </label>
      <div className={`${segmentClass} border-r border-subtle`}>
        <span className={labelClass} id="compact-dates">
          Kiedy
        </span>
        <input
          type="date"
          aria-label="Przyjazd"
          value={values.from}
          min={today}
          onChange={(e) => update("from", e.target.value)}
          className={`${inputClass} w-[7.6rem]`}
          suppressHydrationWarning
        />
        <span aria-hidden="true" className="text-muted-foreground">
          –
        </span>
        <input
          type="date"
          aria-label="Wyjazd"
          value={values.to}
          min={minTo}
          onChange={(e) => update("to", e.target.value)}
          className={`${inputClass} w-[7.6rem]`}
          suppressHydrationWarning
        />
      </div>
      <label className={segmentClass}>
        <span className={labelClass}>Goście</span>
        <select
          value={values.guests}
          onChange={(e) => update("guests", e.target.value)}
          className={`${inputClass} cursor-pointer`}
        >
          <option value="">–</option>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        aria-label="Szukaj"
        className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-[#663D22]"
      >
        <Search className="size-4" aria-hidden="true" />
      </button>
    </form>
  );
}

export function CompactSearch() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const onSearch = pathname === "/search";

  const initial: Values = {
    city: onSearch ? (searchParams.get("city") ?? "") : "",
    from: onSearch ? (searchParams.get("from") ?? "") : "",
    to: onSearch ? (searchParams.get("to") ?? "") : "",
    guests: onSearch ? (searchParams.get("guests") ?? "") : "",
  };

  return <CompactSearchForm key={`${pathname}?${searchParams.toString()}`} initial={initial} />;
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { toLocalDateString } from "@/lib/dates";
import { buildSearchUrl, type SearchValues } from "@/features/search/search-params";

const GUEST_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 1);

function addDays(value: string, days: number) {
  const [year, month, day] = value.split("-").map(Number);
  return toLocalDateString(new Date(year, month - 1, day + days));
}

const fieldClass =
  "flex flex-col gap-1 rounded-2xl px-5 py-3 focus-within:bg-subtle md:rounded-none md:border-r md:border-subtle md:focus-within:bg-transparent";
const labelClass = "text-[13px] font-bold";
const inputClass =
  "w-full bg-transparent p-0 text-base text-foreground outline-none placeholder:text-muted-foreground";

export function HeroSearchForm({ defaultValues = {} }: { defaultValues?: SearchValues }) {
  const router = useRouter();
  const [city, setCity] = useState(defaultValues.city ?? "");
  const [from, setFrom] = useState(defaultValues.from ?? "");
  const [to, setTo] = useState(defaultValues.to ?? "");
  const [guests, setGuests] = useState(defaultValues.guests ?? "");

  const today = toLocalDateString(new Date());
  const minTo = addDays(from || today, 1);

  function handleFromChange(value: string) {
    setFrom(value);
    if (value && to && to <= value) setTo(addDays(value, 1));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const hasDates = from && to;
    router.push(
      buildSearchUrl({
        city,
        from: hasDates ? from : undefined,
        to: hasDates ? to : undefined,
        guests,
      }),
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="grid grid-cols-1 gap-1 rounded-[20px] bg-card p-2 text-foreground shadow-[0_16px_40px_rgba(0,0,0,0.25)] sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:gap-0"
    >
      <label className={`${fieldClass} sm:col-span-2 md:col-span-1`}>
        <span className={labelClass}>Dokąd jedziesz?</span>
        <input
          name="city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Miasto, np. Kraków"
          autoComplete="off"
          className={inputClass}
        />
      </label>
      <label className={fieldClass}>
        <span className={labelClass}>Przyjazd</span>
        <input
          type="date"
          name="from"
          value={from}
          min={today}
          onChange={(e) => handleFromChange(e.target.value)}
          className={inputClass}
          suppressHydrationWarning
        />
      </label>
      <label className={fieldClass}>
        <span className={labelClass}>Wyjazd</span>
        <input
          type="date"
          name="to"
          value={to}
          min={minTo}
          onChange={(e) => setTo(e.target.value)}
          className={inputClass}
          suppressHydrationWarning
        />
      </label>
      <label className={`${fieldClass} sm:col-span-2 md:col-span-1 md:border-r-0`}>
        <span className={labelClass}>Goście</span>
        <select
          name="guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className={`${inputClass} cursor-pointer`}
        >
          <option value="">Dowolnie</option>
          {GUEST_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "gość" : "gości"}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="flex min-h-14 items-center justify-center gap-2 rounded-[14px] bg-primary px-7 text-base font-bold text-primary-foreground transition-colors hover:bg-[#663D22] sm:col-span-2 md:col-span-1"
      >
        <Search className="size-[18px]" aria-hidden="true" />
        Szukaj
      </button>
    </form>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/generated/prisma/client";
import { AMENITIES } from "@/lib/amenities";
import { pluralNights } from "@/lib/dates";
import { plural } from "@/lib/plural";
import { TYPE_LABELS } from "@/features/listings/listing-card";

type Props = {
  listing: Listing;
  href: string;
  nights?: number;
  priority?: boolean;
};

function amenityLabel(key: string) {
  return AMENITIES[key as keyof typeof AMENITIES] ?? key;
}

export function SearchResultCard({ listing, href, nights, priority = false }: Props) {
  const facts = [
    `${listing.maxGuests} ${plural(listing.maxGuests, "gość", "gości", "gości")}`,
    listing.bedrooms > 0
      ? `${listing.bedrooms} ${plural(listing.bedrooms, "sypialnia", "sypialnie", "sypialni")}`
      : "studio",
    `${listing.bathrooms} ${plural(listing.bathrooms, "łazienka", "łazienki", "łazienek")}`,
  ].join(" · ");
  const total = nights ? nights * listing.pricePerNight + listing.cleaningFee : null;

  return (
    <article className="grid gap-4 rounded-card border border-border bg-card p-3 sm:grid-cols-[220px_minmax(0,1fr)] sm:p-4 lg:grid-cols-[240px_minmax(0,1fr)_auto] lg:gap-6">
      <Link
        href={href}
        className="relative aspect-4/3 overflow-hidden rounded-xl bg-subtle sm:aspect-auto sm:min-h-44"
        tabIndex={-1}
        aria-hidden="true"
      >
        {listing.images[0] && (
          <Image
            src={listing.images[0]}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 640px) 240px, 100vw"
            className="object-cover"
          />
        )}
      </Link>

      <div className="flex min-w-0 flex-col gap-2 sm:py-1">
        <Link href={href} className="text-lg leading-snug font-extrabold hover:text-primary sm:text-xl">
          {listing.title}
        </Link>
        <p className="text-sm text-muted-foreground">
          {TYPE_LABELS[listing.type]} · {listing.city}
        </p>
        <p className="text-sm text-muted-foreground">{facts}</p>
        {listing.description && (
          <p className="line-clamp-2 text-[15px] leading-relaxed">{listing.description}</p>
        )}
        {listing.amenities.length > 0 && (
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {listing.amenities.slice(0, 4).map((key) => (
              <li key={key} className="rounded-full border border-field px-2.5 py-1 text-xs font-semibold">
                {amenityLabel(key)}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-end justify-between gap-3 border-t border-border pt-3 sm:col-span-2 lg:col-span-1 lg:flex-col lg:border-0 lg:py-1 lg:pt-1 lg:text-right">
        {nights ? (
          <span className="hidden rounded-full bg-success-soft px-2.5 py-1 text-[13px] font-bold text-success lg:inline">
            Dostępne
          </span>
        ) : (
          <span className="hidden lg:block" />
        )}
        <div className="flex flex-col gap-0.5">
          <span className="text-[22px] font-extrabold">
            {listing.pricePerNight} zł
            <span className="text-sm font-medium text-muted-foreground"> / noc</span>
          </span>
          {total && nights && (
            <span className="text-[13px] text-muted-foreground">
              {total} zł za {nights} {pluralNights(nights)} ze sprzątaniem
            </span>
          )}
        </div>
        <Link
          href={href}
          className="shrink-0 rounded-xl bg-primary px-4 py-3 text-[15px] font-bold whitespace-nowrap text-primary-foreground hover:bg-[#663D22] hover:text-primary-foreground"
        >
          Zobacz szczegóły
        </Link>
      </div>
    </article>
  );
}

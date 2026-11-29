import Image from "next/image";
import Link from "next/link";
import { BedDouble, Users } from "lucide-react";
import type { Listing } from "@/generated/prisma/client";

export const TYPE_LABELS = {
  APARTMENT: "Mieszkanie",
  HOUSE: "Dom",
  STUDIO: "Studio",
} as const;

type Props = {
  listing: Pick<
    Listing,
    "id" | "title" | "city" | "type" | "images" | "maxGuests" | "bedrooms" | "pricePerNight"
  >;
  priority?: boolean;
};

export function ListingCard({ listing, priority = false }: Props) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group flex h-full flex-col gap-2.5 text-foreground hover:text-foreground"
    >
      <div className="relative aspect-4/3 overflow-hidden rounded-card bg-subtle">
        {listing.images[0] && (
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
          />
        )}
        <span className="absolute top-3 left-3 rounded-full bg-card/95 px-2.5 py-1 text-xs font-bold">
          {TYPE_LABELS[listing.type]}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="line-clamp-1 text-base leading-snug group-hover:text-primary">
          {listing.title}
        </h3>
        <p className="text-sm text-muted-foreground">{listing.city}</p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Users className="size-4" aria-hidden="true" />
            {listing.maxGuests} gości
          </span>
          <span className="flex items-center gap-1.5">
            <BedDouble className="size-4" aria-hidden="true" />
            {listing.bedrooms} syp.
          </span>
        </div>
        <p className="mt-1 text-[15px]">
          <b className="font-extrabold">od {listing.pricePerNight} zł</b>
          <span className="text-muted-foreground"> / noc</span>
        </p>
      </div>
    </Link>
  );
}

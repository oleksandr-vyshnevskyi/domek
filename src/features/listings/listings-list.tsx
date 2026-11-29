import { getListings } from "@/lib/data/listings";
import { ListingCard } from "@/features/listings/listing-card";

export default async function ListingsList() {
  const listings = await getListings();

  if (listings.length === 0) {
    return (
      <div className="rounded-card border border-border bg-card p-10 text-center text-muted-foreground">
        Brak dostępnych ofert.
      </div>
    );
  }

  return (
    <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <li key={listing.id}>
          <ListingCard listing={listing} />
        </li>
      ))}
    </ul>
  );
}

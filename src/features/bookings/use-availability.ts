import { useQuery } from "@tanstack/react-query";

export type BookedRange = { from: string; to: string };

export function availabilityKey(listingId: number) {
  return ["availability", listingId] as const;
}

async function fetchAvailability(listingId: number): Promise<BookedRange[]> {
  const response = await fetch(`/api/listings/${listingId}/availability`);
  if (!response.ok) throw new Error("Nie udało się pobrać dostępności.");
  const data: { booked: BookedRange[] } = await response.json();
  return data.booked;
}

export function useAvailability(listingId: number, initialData: BookedRange[]) {
  return useQuery({
    queryKey: availabilityKey(listingId),
    queryFn: () => fetchAvailability(listingId),
    initialData,
  });
}

export type SearchValues = {
  city?: string;
  from?: string;
  to?: string;
  guests?: string;
};

export function buildSearchUrl(values: SearchValues) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    const trimmed = value?.trim();
    if (trimmed) params.set(key, trimmed);
  }
  const query = params.toString();
  return query ? `/search?${query}` : "/search";
}

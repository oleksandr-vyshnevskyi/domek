import type { MetadataRoute } from "next";
import { getListings } from "@/lib/data/listings";

export const revalidate = 3600;

const baseUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = await getListings();
  const pages = ["", "/search", "/kontakt", "/regulamin", "/prywatnosc"].map((path) => ({
    url: `${baseUrl}${path}`,
  }));

  return [
    ...pages,
    ...listings.map((listing) => ({
      url: `${baseUrl}/listings/${listing.id}`,
      lastModified: listing.updatedAt,
    })),
  ];
}

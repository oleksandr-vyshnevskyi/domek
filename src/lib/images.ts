export const MAX_IMAGES = 10;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const ALLOWED_HOSTS = ["images.unsplash.com", "plus.unsplash.com"];

export function isAllowedImageUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (url.hostname.endsWith(".public.blob.vercel-storage.com") || ALLOWED_HOSTS.includes(url.hostname))
    );
  } catch {
    return false;
  }
}

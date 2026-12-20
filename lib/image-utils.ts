/**
 * Checks whether an image URL matches Next.js configured remotePatterns
 * or is a local asset path, enabling Next.js <Image /> automatic optimization.
 */
export function isConfiguredImageSource(src?: string | null): boolean {
  if (!src) return false;
  const clean = src.trim();
  if (clean.startsWith("/") || clean.startsWith("./")) return true;
  if (clean.startsWith("data:") || clean.startsWith("blob:")) return false;

  try {
    const parsed = new URL(clean);
    const host = parsed.hostname.toLowerCase();
    const allowedHosts = [
      "images.unsplash.com",
      "images.pexels.com",
      "cdn.pixabay.com",
      "upload.wikimedia.org",
      "res.cloudinary.com",
      "img.youtube.com",
      "i.ytimg.com",
    ];
    return allowedHosts.some((h) => host === h || host.endsWith(".googleusercontent.com"));
  } catch {
    return false;
  }
}

/**
 * Normalizes any image URL so Next.js <Image /> never throws on empty, relative
 * (missing leading slash), or malformed URLs during server rendering.
 */
export function resolveSafeImageSrc(
  src?: string | null,
  fallback = "/hero-ganesha-marble.jpg"
): string {
  if (typeof src !== "string") return fallback;
  const clean = src.trim();
  if (!clean) return fallback;
  if (clean.startsWith("/") || clean.startsWith("data:") || clean.startsWith("blob:")) {
    return clean;
  }
  if (clean.startsWith("./")) {
    return clean.slice(1);
  }
  try {
    const parsed = new URL(clean);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return clean;
    }
  } catch {
    // Malformed URL
  }
  return fallback;
}

/**
 * Checks whether a user-typed image URL looks complete enough to request
 * a preview without spamming 400s on partial keystrokes (e.g. "/f", "/fest").
 */
export function isPreviewableImageUrl(src?: string | null): boolean {
  if (typeof src !== "string") return false;
  const clean = src.trim();
  if (!clean) return false;
  if (clean.startsWith("data:image/") || clean.startsWith("blob:")) return true;
  if (clean.startsWith("/api/media/")) return clean.length > "/api/media/".length + 3;
  if (clean.startsWith("/")) {
    return /\.(jpg|jpeg|png|webp|avif|gif|svg)(\?.*)?$/i.test(clean);
  }
  try {
    const parsed = new URL(clean);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

import type { PageCreativeBanner } from "./cms-types";
import type { Locale } from "./i18n";

export type CreativeLocalizedKey =
  | "badge"
  | "hindiBadge"
  | "teluguBadge"
  | "tamilBadge"
  | "title"
  | "hindiTitle"
  | "teluguTitle"
  | "tamilTitle"
  | "subtitle"
  | "hindiSubtitle"
  | "teluguSubtitle"
  | "tamilSubtitle"
  | "ctaText"
  | "hindiCtaText"
  | "teluguCtaText"
  | "tamilCtaText";

export const CREATIVE_BASE_FIELDS = ["badge", "title", "subtitle", "ctaText"] as const;
export type CreativeBaseField = (typeof CREATIVE_BASE_FIELDS)[number];

export const CREATIVE_FIELD_MAP: Record<CreativeBaseField, Record<Locale, CreativeLocalizedKey>> = {
  badge: {
    en: "badge",
    hi: "hindiBadge",
    te: "teluguBadge",
    ta: "tamilBadge",
  },
  title: {
    en: "title",
    hi: "hindiTitle",
    te: "teluguTitle",
    ta: "tamilTitle",
  },
  subtitle: {
    en: "subtitle",
    hi: "hindiSubtitle",
    te: "teluguSubtitle",
    ta: "tamilSubtitle",
  },
  ctaText: {
    en: "ctaText",
    hi: "hindiCtaText",
    te: "teluguCtaText",
    ta: "tamilCtaText",
  },
};

export function detectTextScriptLocale(text: string): Locale | null {
  const clean = text.trim();
  if (!clean) return null;
  if (/[\u0900-\u097F]/.test(clean)) return "hi";
  if (/[\u0C00-\u0C7F]/.test(clean)) return "te";
  if (/[\u0B80-\u0BFF]/.test(clean)) return "ta";
  if (/[A-Za-z]/.test(clean)) return "en";
  return null;
}

export function resolveCreativeSourceLocale(
  banner: PageCreativeBanner,
  preferredTab: Locale
): Locale {
  const checkOrder: Locale[] = [
    preferredTab,
    ...(["en", "hi", "te", "ta"] as const).filter((l) => l !== preferredTab),
  ];

  // Prefer the locale whose primary copy (title / subtitle / badge) is populated
  for (const loc of checkOrder) {
    const t = String(banner[CREATIVE_FIELD_MAP.title[loc]] || "").trim();
    const s = String(banner[CREATIVE_FIELD_MAP.subtitle[loc]] || "").trim();
    const b = String(banner[CREATIVE_FIELD_MAP.badge[loc]] || "").trim();
    const combined = `${t} ${s} ${b}`.trim();
    if (combined) {
      return detectTextScriptLocale(combined) || loc;
    }
  }

  for (const loc of checkOrder) {
    const c = String(banner[CREATIVE_FIELD_MAP.ctaText[loc]] || "").trim();
    if (c) {
      return detectTextScriptLocale(c) || loc;
    }
  }

  return preferredTab;
}

export function pickLocalizedField(
  locale: Locale,
  en?: string,
  hi?: string,
  te?: string,
  ta?: string
): string {
  if (locale === "hi") return (hi || en || te || ta || "").trim();
  if (locale === "te") return (te || en || hi || ta || "").trim();
  if (locale === "ta") return (ta || en || hi || te || "").trim();
  return (en || hi || te || ta || "").trim();
}

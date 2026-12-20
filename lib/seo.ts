import type { Pooja, Temple } from "./data";
import type { BlogPost } from "./blog-data";
import { SITE_CONFIG, getWhatsAppUrl } from "./config";

/** Public origin. Set SITE_URL in production; falls back to the known domain
 * so sitemap.xml / robots.txt / canonical URLs are correct out of the box. */
export const SITE_URL = SITE_CONFIG.siteUrl;

const SITE_DESCRIPTION =
  "India's trusted digital spiritual platform for booking certified pandits online — Satyanarayan Katha, Rudrabhishek, Griha Pravesh, Shani Dev Pooja and more, with HD video recordings of every ritual.";

export function organizationLd() {
  const contactPoint: Record<string, unknown> = {
    "@type": "ContactPoint",
    email: SITE_CONFIG.contact.email,
    contactType: "customer service",
    availableLanguage: ["Hindi", "English", "Telugu", "Tamil"],
  };

  if (SITE_CONFIG.contact.phoneRaw && !SITE_CONFIG.contact.phoneRaw.includes("9621014155")) {
    contactPoint.telephone = `+${SITE_CONFIG.contact.countryCode}-${SITE_CONFIG.contact.phoneRaw}`;
  }

  const sameAs = [
    SITE_CONFIG.social.instagram,
    SITE_CONFIG.social.facebook,
    SITE_CONFIG.social.youtube,
    getWhatsAppUrl(),
  ].filter((url): url is string => Boolean(url && !url.includes("example")));

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.brandName,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.jpeg`,
    description: SITE_DESCRIPTION,
    contactPoint,
    sameAs,
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.brandName,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: ["hi", "en"],
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/book?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** FAQPage schema for the home page's frequently-asked questions. */
export function faqPageLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** ItemList of every bookable pooja — gives Google a machine-readable catalog. */
export function itemListLd(poojas: Pooja[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Poojas & Rituals at templepujasewa",
    numberOfItems: poojas.length,
    itemListElement: poojas.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.title,
      url: `${SITE_URL}/puja/${p.slug}`,
    })),
  };
}

/** Service schema for a single pooja detail page — the core ranking entity. */
export function serviceLd(pooja: Pooja, canonicalUrl?: string) {
  const url = canonicalUrl || `${SITE_URL}/puja/${pooja.slug}`;
  const image = pooja.imageUrl
    ? pooja.imageUrl.startsWith("http")
      ? pooja.imageUrl
      : `${SITE_URL}${pooja.imageUrl}`
    : `${SITE_URL}/hero-ganesha-marble.jpg`;

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: pooja.seoTitle || `${pooja.title} Online Booking`,
    description: pooja.seoDescription || pooja.description,
    url,
    image,
    serviceType: "Vedic Ritual Services / Online Puja Booking",
    category: pooja.category || "Religious Services",
    provider: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.jpeg`,
    },
    areaServed: { "@type": "Country", name: "India" },
    offers: {
      "@type": "Offer",
      price: String(pooja.price),
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url,
      description: `${pooja.title} performed by verified pandits, with live gotra sankalp and consecrated prasad delivery.`,
      seller: {
        "@type": "Organization",
        name: SITE_CONFIG.brandName,
      },
    },
  };
}

/** FAQPage schema for individual puja page frequently-asked questions. */
export function pujaFaqLd(faqs: { question: string; answer: string }[]) {
  const safeFaqs = Array.isArray(faqs)
    ? faqs.filter((f) => f && f.question && f.answer)
    : [];
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: safeFaqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}

/** HinduTemple schema for temple detail pages */
export function templeLd(temple: Temple) {
  const addressObj: Record<string, string> = {
    "@type": "PostalAddress",
    addressLocality: temple.city,
    addressRegion: temple.state,
    addressCountry: temple.country || "India",
  };
  if (temple.pincode) addressObj.postalCode = temple.pincode;
  if (temple.address) addressObj.streetAddress = temple.address;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "HinduTemple",
    name: temple.name,
    description: temple.description,
    url: `${SITE_URL}/temples/${temple.slug}`,
    image: temple.image || `${SITE_URL}/logo.jpeg`,
    address: addressObj,
    isAccessibleForFree: true,
  };

  if (temple.hindiName) schema.alternateName = temple.hindiName;
  if (temple.timings) schema.openingHours = temple.timings;
  if (temple.contactPhone) schema.telephone = temple.contactPhone;
  if (temple.mapUrl) schema.hasMap = temple.mapUrl;

  return schema;
}

/** BreadcrumbList schema for navigation breadcrumbs */
export function breadcrumbListLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http")
        ? item.url
        : `${SITE_URL}${item.url.startsWith("/") ? "" : "/"}${item.url}`,
    })),
  };
}

/** BlogPosting schema for individual article pages */
export function blogPostingLd(post: BlogPost, canonicalUrl?: string) {
  const url = canonicalUrl || post.canonicalUrl || `${SITE_URL}/blog/${post.slug}`;
  const safeTags = Array.isArray(post.tags) ? post.tags : [];
  const safeDate = post.publishedAt || new Date().toISOString().split("T")[0];
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription || post.excerpt || post.title,
    image: post.imageUrl || `${SITE_URL}/hero-ganesha-marble.jpg`,
    datePublished: safeDate,
    dateModified: post.updatedAt || safeDate,
    author: {
      "@type": "Person",
      name: post.author || "TemplePujaSewa Editorial",
      jobTitle: post.authorRole || "Vedic Spiritual Desk",
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.jpeg`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    keywords: safeTags.join(", "),
  };
}


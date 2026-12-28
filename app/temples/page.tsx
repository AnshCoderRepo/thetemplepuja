import type { Metadata } from "next";
import { JsonLd } from "@/components/common";
import { getResolvedCatalog } from "@/lib/server-store";
import { isTempleActive } from "@/lib/data";
import { SITE_URL, breadcrumbListLd } from "@/lib/seo";
import TemplesListingClient from "./TemplesListingClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sacred Temples of India | Darshan Timings, History & Sevas | templepujasewa",
  description:
    "Explore ancient consecrated Hindu temples across India. Discover divine histories, darshan timings, sacred traditions, and book authentic Vedic rituals directly at holy shrines.",
  alternates: {
    canonical: `${SITE_URL}/temples`,
  },
  openGraph: {
    title: "Sacred Temples of India | templepujasewa",
    description:
      "Explore ancient consecrated temples across India. Discover divine histories, darshan timings, sacred traditions, and book authentic rituals directly at holy shrines.",
    url: `${SITE_URL}/temples`,
    siteName: "templepujasewa",
    images: [{ url: "/logo.jpeg", alt: "Sacred Temples | templepujasewa" }],
  },
};

export default async function TemplesPage() {
  const catalog = await getResolvedCatalog();
  const activeTemples = catalog.temples.filter(isTempleActive);

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Sacred Temples", url: "/temples" },
  ];

  const templeItemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Sacred Consecrated Temples in India",
    itemListElement: activeTemples.map((t, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: t.name,
      url: `${SITE_URL}/temples/${t.slug}`,
    })),
  };

  return (
    <>
      <JsonLd data={[breadcrumbListLd(breadcrumbs), templeItemListLd]} />
      <TemplesListingClient
        initialTemples={activeTemples}
        initialCreatives={catalog.siteContent?.pageCreatives?.temples}
      />
    </>
  );
}

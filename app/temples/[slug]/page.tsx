import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/common";
import { getResolvedCatalog } from "@/lib/server-store";
import { isTempleActive, type Temple } from "@/lib/data";
import { SITE_URL, templeLd, breadcrumbListLd, pujaFaqLd } from "@/lib/seo";
import { getTempleFaqs } from "@/lib/temple-content";
import TempleDetailClient from "./TempleDetailClient";

interface Params {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

async function resolveTemple(slug: string): Promise<Temple | null> {
  const catalog = await getResolvedCatalog();
  const normalized = slug.toLowerCase().trim();
  const temple = catalog.temples.find((t) => t.slug.toLowerCase().trim() === normalized);
  return temple && isTempleActive(temple) ? temple : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const temple = await resolveTemple(slug);

  if (!temple) {
    return {
      title: "Temple Not Found | templepujasewa",
      description: "The requested temple could not be found or is currently not listed.",
      robots: { index: false, follow: false },
    };
  }

  const title = temple.seoTitle || `${temple.name} (${temple.city}) — History, Timings & Sacred Poojas | templepujasewa`;
  const description =
    temple.seoDescription ||
    (temple.description.length > 160
      ? `${temple.description.slice(0, 157)}...`
      : temple.description);
  const canonicalUrl = `${SITE_URL}/temples/${temple.slug}`;
  const bannerImage = temple.image || `${SITE_URL}/logo.jpeg`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
      images: [{ url: bannerImage, alt: temple.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [bannerImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function TemplePage({ params }: Params) {
  const { slug } = await params;
  const temple = await resolveTemple(slug);

  if (!temple) {
    notFound();
  }

  const catalog = await getResolvedCatalog();
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Sacred Temples", url: "/temples" },
    { name: temple.name, url: `/temples/${temple.slug}` },
  ];

  const faqs = getTempleFaqs(temple);
  const structuredData = [
    templeLd(temple),
    breadcrumbListLd(breadcrumbs),
    ...(faqs.length > 0 ? [pujaFaqLd(faqs)] : []),
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <TempleDetailClient
        initialTemple={temple}
        initialPoojas={catalog.poojas}
        initialTemples={catalog.temples}
        initialBlogs={catalog.blogs}
      />
    </>
  );
}

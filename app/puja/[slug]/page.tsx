import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/common";
import { getResolvedCatalog } from "@/lib/server-store";
import { isPoojaActive, resolvePoojaTemple, type Pooja } from "@/lib/data";
import { serviceLd, pujaFaqLd, breadcrumbListLd, SITE_URL } from "@/lib/seo";
import {
  resolvePoojaBySlug,
  getPujaContent,
  getRelatedPujas,
  getRelatedTemples,
  getRelatedBlogs,
} from "@/lib/puja-content";
import { PujaDetailView } from "@/features/catalog";

interface Params {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

/**
 * Metadata generation for individual Puja pages.
 * Emits unique SEO title, meta description, canonical, OG, Twitter, and robots tags.
 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getResolvedCatalog();
  const pooja = resolvePoojaBySlug(slug, catalog.poojas);

  if (!pooja || !isPoojaActive(pooja)) {
    return {
      title: "Puja Not Found | templepujasewa",
      description: "The requested sacred ritual could not be found or is currently inactive.",
      robots: { index: false, follow: false },
    };
  }

  const content = getPujaContent(pooja);
  const canonicalUrl = `${SITE_URL}/puja/${pooja.slug}`;
  const bannerImage = pooja.imageUrl
    ? pooja.imageUrl.startsWith("http")
      ? pooja.imageUrl
      : `${SITE_URL}${pooja.imageUrl}`
    : `${SITE_URL}/hero-ganesha-marble.jpg`;

  return {
    title: content.seoTitle,
    description: content.seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: content.seoTitle,
      description: content.seoDescription,
      url: canonicalUrl,
      type: "website",
      images: [
        {
          url: bannerImage,
          width: 1200,
          height: 630,
          alt: pooja.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: content.seoTitle,
      description: content.seoDescription,
      images: [bannerImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

/**
 * Individual Puja Page Server Component.
 * Server renders all rich spiritual, vidhi, samagri, and FAQ sections for SEO,
 * while seamlessly connecting to the existing booking and payment flow.
 */
export default async function PujaPage({ params }: Params) {
  const { slug } = await params;
  const catalog = await getResolvedCatalog();
  const pooja = resolvePoojaBySlug(slug, catalog.poojas);

  if (!pooja || !isPoojaActive(pooja)) {
    notFound();
  }

  const content = getPujaContent(pooja);
  const temple = resolvePoojaTemple(pooja, catalog.temples);
  const canonicalUrl = `${SITE_URL}/puja/${pooja.slug}`;

  // Related Content
  const relatedPujas = getRelatedPujas(pooja, catalog.poojas, 3);
  const relatedTemples = getRelatedTemples(pooja, catalog.temples, 2);
  const relatedBlogs = getRelatedBlogs(pooja, catalog.blogs, 2);

  // Schema.org Structured Data
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Sacred Pujas", url: "/book" },
    { name: pooja.title, url: `/puja/${pooja.slug}` },
  ];

  const structuredData = [
    serviceLd(pooja, canonicalUrl),
    breadcrumbListLd(breadcrumbs),
    ...(content.faqs && content.faqs.length > 0
      ? [pujaFaqLd(content.faqs)]
      : []),
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <PujaDetailView
        pooja={pooja}
        content={content}
        temple={temple}
        relatedPujas={relatedPujas}
        relatedTemples={relatedTemples}
        relatedBlogs={relatedBlogs}
      />
    </>
  );
}

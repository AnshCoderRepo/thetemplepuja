import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Footer } from "@/components/layout";
import { JsonLd } from "@/components/common";
import { SITE_CONFIG } from "@/lib/config";
import { getActiveAddons, getResolvedCatalog } from "@/lib/server-store";
import {
  getChadhavaSlug,
  getOfferingsForSradhaArpan,
  getSradhaArpanCampaignSlug,
  resolveChadhavaBySlug,
  resolveSradhaArpanCampaignBySlug,
  type Addon,
  type ChadhavaOffering,
} from "@/lib/data";
import { breadcrumbListLd, SITE_URL } from "@/lib/seo";
import { SradhaArpanDetailView } from "@/features/catalog";

interface Params {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

function toOffering(addon: Addon): Addon & ChadhavaOffering {
  return {
    ...addon,
    id: addon.id || addon._id,
    emoji: addon.emoji || "🌸",
  };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  if (!SITE_CONFIG.features.showSradhaArpan) {
    return {
      title: "templepujasewa",
      robots: { index: false, follow: false },
    };
  }
  const { slug } = await params;
  const [addons, catalog] = await Promise.all([
    getActiveAddons(),
    getResolvedCatalog(),
  ]);

  const activeCampaigns = (catalog.sradhaArpanCampaigns || []).filter(
    (c) => c.active !== false
  );
  const matchedCampaign = resolveSradhaArpanCampaignBySlug(slug, activeCampaigns);

  if (matchedCampaign) {
    const canonicalSlug = getSradhaArpanCampaignSlug(matchedCampaign);
    const canonicalUrl = `${SITE_URL}/sradha-arpan/${canonicalSlug}`;
    const seoTitle = `${matchedCampaign.title} | Sradha Arpan | templepujasewa`;
    const seoDesc =
      matchedCampaign.description ||
      `Offer ${matchedCampaign.title} through Sradha Arpan with personalized Name & Gotra Sankalp.`;
    const ogImg = matchedCampaign.image?.trim()
      ? matchedCampaign.image.startsWith("http")
        ? matchedCampaign.image
        : `${SITE_URL}${matchedCampaign.image}`
      : `${SITE_URL}/hero-ganesha-marble.jpg`;

    return {
      title: seoTitle,
      description: seoDesc,
      alternates: { canonical: canonicalUrl },
      openGraph: {
        title: seoTitle,
        description: seoDesc,
        url: canonicalUrl,
        type: "website",
        images: [{ url: ogImg, width: 1200, height: 630, alt: matchedCampaign.title }],
      },
      robots: { index: true, follow: true },
    };
  }

  const matched = resolveChadhavaBySlug(slug, addons);

  if (!matched || matched.active === false) {
    return {
      title: "Sradha Arpan Offering Not Found | templepujasewa",
      description: "The requested Sradha Arpan offering could not be found.",
      robots: { index: false, follow: false },
    };
  }

  const canonicalSlug = getChadhavaSlug(matched);
  const canonicalUrl = `${SITE_URL}/sradha-arpan/${canonicalSlug}`;
  const seoTitle = `${matched.name} | Sradha Arpan | templepujasewa`;
  const seoDesc =
    matched.description ||
    `Offer ${matched.name} through Sradha Arpan with personalized Name & Gotra Sankalp at consecrated temples.`;
  const ogImg = matched.image?.trim()
    ? matched.image.startsWith("http")
      ? matched.image
      : `${SITE_URL}${matched.image}`
    : `${SITE_URL}/hero-ganesha-marble.jpg`;

  return {
    title: seoTitle,
    description: seoDesc,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      url: canonicalUrl,
      type: "website",
      images: [{ url: ogImg, width: 1200, height: 630, alt: matched.name }],
    },
    robots: { index: true, follow: true },
  };
}

export default async function SradhaArpanDetailPage({ params }: Params) {
  if (!SITE_CONFIG.features.showSradhaArpan) {
    redirect("/");
  }
  const { slug } = await params;
  const [addons, catalog] = await Promise.all([
    getActiveAddons(),
    getResolvedCatalog(),
  ]);

  const activeOfferings = addons
    .filter((a) => a.active !== false && (a.type === "chadhava" || !a.type))
    .map(toOffering);

  const activeCampaigns = (catalog.sradhaArpanCampaigns || []).filter(
    (c) => c.active !== false
  );
  const matchedCampaign = resolveSradhaArpanCampaignBySlug(slug, activeCampaigns);

  if (matchedCampaign) {
    const childOfferings = getOfferingsForSradhaArpan(
      matchedCampaign,
      activeOfferings
    ).map(toOffering);
    const currentSlug = getSradhaArpanCampaignSlug(matchedCampaign);
    const breadcrumbs = [
      { name: "Home", url: "/" },
      { name: "Sradha Arpan", url: "/sradha-arpan" },
      { name: matchedCampaign.title, url: `/sradha-arpan/${currentSlug}` },
    ];

    return (
      <>
        <JsonLd data={[breadcrumbListLd(breadcrumbs)]} />
        <SradhaArpanDetailView
          campaign={matchedCampaign}
          campaignOfferings={childOfferings}
        />
        <Footer />
      </>
    );
  }

  const matched =
    resolveChadhavaBySlug(slug, activeOfferings) ||
    resolveChadhavaBySlug(slug, addons.filter((a) => a.active !== false).map(toOffering));

  if (!matched) {
    notFound();
  }

  const currentSlug = getChadhavaSlug(matched);
  const relatedOfferings = activeOfferings
    .filter((o) => getChadhavaSlug(o) !== currentSlug)
    .slice(0, 3);

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Sradha Arpan", url: "/sradha-arpan" },
    { name: matched.name, url: `/sradha-arpan/${currentSlug}` },
  ];

  return (
    <>
      <JsonLd data={[breadcrumbListLd(breadcrumbs)]} />
      <SradhaArpanDetailView
        offering={matched}
        relatedOfferings={relatedOfferings}
      />
      <Footer />
    </>
  );
}

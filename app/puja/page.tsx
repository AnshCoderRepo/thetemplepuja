import type { Metadata } from "next";
import { JsonLd, PageCreativeHeader } from "@/components/common";
import { PoojaCatalog } from "@/features/catalog";
import { activePoojas } from "@/lib/data";
import { getResolvedCatalog } from "@/lib/server-store";
import { breadcrumbListLd, itemListLd, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sacred Pujas | Online Puja Booking | templepujasewa",
  description:
    "Browse authentic Vedic pujas — Satyanarayan Katha, Rudrabhishek, Griha Pravesh, Shani Dev Pooja, Navgraha Shanti and more. Book certified pandits online.",
  alternates: {
    canonical: `${SITE_URL}/puja`,
  },
  openGraph: {
    title: "Sacred Pujas | Online Puja Booking | templepujasewa",
    description:
      "Browse authentic Vedic pujas and book certified pandits online with personalized Gotra Sankalp.",
    url: `${SITE_URL}/puja`,
    siteName: "templepujasewa",
    type: "website",
  },
};

export default async function PujaListingPage() {
  const catalog = await getResolvedCatalog();
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Puja", url: "/puja" },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbListLd(breadcrumbs),
          itemListLd(activePoojas(catalog.poojas)),
        ]}
      />
      <PageCreativeHeader
        page="puja"
        srHeading="Book Sacred Vedic Pujas"
        initialCreatives={catalog.siteContent?.pageCreatives?.puja}
      />
      <section id="pooja-catalog" className="section-pad bg-cream pt-4 sm:pt-6 pb-24 md:pb-24">
        <PoojaCatalog />
      </section>
    </>
  );
}

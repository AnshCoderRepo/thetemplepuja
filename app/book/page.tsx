import type { Metadata } from "next";
import { JsonLd, PageCreativeHeader } from "@/components/common";
import { PoojaCatalog } from "@/features/catalog";
import { activePoojas } from "@/lib/data";
import { getResolvedCatalog } from "@/lib/server-store";
import { itemListLd, breadcrumbListLd, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Pooja Online | templepujasewa",
  description:
    "Choose from 50+ poojas — Satyanarayan Katha, Rudrabhishek, Griha Pravesh, Shani Dev Pooja, Navgraha Shanti and more. Book certified pandits online with secure payment.",
  alternates: {
    canonical: `${SITE_URL}/book`,
  },
  openGraph: {
    title: "Book Pooja Online | templepujasewa",
    description:
      "Choose from 50+ poojas — Satyanarayan Katha, Rudrabhishek, Griha Pravesh, Shani Dev Pooja, Navgraha Shanti and more. Book certified pandits online with secure payment.",
    url: `${SITE_URL}/book`,
    siteName: "templepujasewa",
    type: "website",
  },
};

export default async function BookPage() {
  const catalog = await getResolvedCatalog();
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Book Puja Online", url: "/book" },
  ];

  return (
    <>
      <JsonLd data={[breadcrumbListLd(breadcrumbs), itemListLd(activePoojas(catalog.poojas))]} />
      <PageCreativeHeader
        page="puja"
        srHeading="Book Pooja Online"
        initialCreatives={catalog.siteContent?.pageCreatives?.puja}
      />
      <section id="pooja-catalog" className="section-pad bg-cream pt-4 sm:pt-6 pb-24 md:pb-24">
        <PoojaCatalog />
      </section>
    </>
  );
}

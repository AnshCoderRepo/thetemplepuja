import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Footer } from "@/components/layout";
import { JsonLd } from "@/components/common";
import { SradhaArpanSection } from "@/features/catalog";
import { SITE_CONFIG } from "@/lib/config";
import { breadcrumbListLd, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sradha Arpan | Sacred Temple Chadhava Offerings | templepujasewa",
  description:
    "Offer pure sacred chadhava (Sradha Arpan) at consecrated Hindu temples with your personalized Gotra Sankalp.",
  alternates: {
    canonical: `${SITE_URL}/sradha-arpan`,
  },
  openGraph: {
    title: "Sradha Arpan | Sacred Temple Chadhava Offerings | templepujasewa",
    description:
      "Offer pure sacred chadhava (Sradha Arpan) at consecrated Hindu temples with your personalized Gotra Sankalp.",
    url: `${SITE_URL}/sradha-arpan`,
    siteName: "templepujasewa",
    type: "website",
  },
  ...(SITE_CONFIG.features.showSradhaArpan
    ? {}
    : { robots: { index: false, follow: false } }),
};

export default function SradhaArpanPage() {
  if (!SITE_CONFIG.features.showSradhaArpan) {
    redirect("/");
  }

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Sradha Arpan", url: "/sradha-arpan" },
  ];

  return (
    <>
      <JsonLd data={[breadcrumbListLd(breadcrumbs)]} />
      <main className="min-h-screen bg-cream">
        <SradhaArpanSection headingAs="h1" />
      </main>
      <Footer />
    </>
  );
}

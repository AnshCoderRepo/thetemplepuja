import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Footer } from "@/components/layout";
import { JsonLd, ContinueBookingSection } from "@/components/common";
import { Hero, WhyChooseUs, HowOnlinePujaWorks } from "@/features/home";
import { PoojaCatalog, PujaVidhiAndSamagri, PujaBookingSteps } from "@/features/catalog";
import HomeCatalogHeader from "@/components/home/HomeCatalogHeader";

const OurGallerySection = dynamic(
  () => import("@/features/home").then((m) => m.OurGallerySection)
);
const Testimonials = dynamic(
  () => import("@/features/home").then((m) => m.Testimonials)
);
const FAQ = dynamic(
  () => import("@/features/home").then((m) => m.FAQ)
);
const ShareFeedbackSection = dynamic(
  () => import("@/components/home/ShareFeedbackSection")
);
import { faqs } from "@/lib/data";
import { faqPageLd, organizationLd, websiteLd, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Online Puja Booking | Verified Pandit Ji & Temple Puja – TemplePujaSewa",
  description:
    "Online puja book karein verified panditji se. Rudrabhishek, Satyanarayan Katha, Mahamrityunjay Jaap aur temple puja booking. Ghar baithe authentic Vedic rituals aur live gotra sankalp.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Online Puja Booking | Verified Pandit Ji & Temple Puja – TemplePujaSewa",
    description:
      "Online puja book karein verified panditji se. Rudrabhishek, Satyanarayan Katha, Mahamrityunjay Jaap aur temple puja booking. Ghar baithe authentic Vedic rituals aur live gotra sankalp.",
    url: SITE_URL,
    type: "website",
    siteName: "TemplePujaSewa",
    images: [
      {
        url: `${SITE_URL}/hero-ganesha-marble.jpg`,
        width: 1200,
        height: 630,
        alt: "Online Puja Booking | Verified Pandit Ji & Temple Puja – TemplePujaSewa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Online Puja Booking | Verified Pandit Ji & Temple Puja – TemplePujaSewa",
    description:
      "Online puja book karein verified panditji se. Rudrabhishek, Satyanarayan Katha, Mahamrityunjay Jaap aur temple puja booking.",
    images: [`${SITE_URL}/hero-ganesha-marble.jpg`],
  },
};

export default function Home() {
  return (
    <>
      <JsonLd
        data={[organizationLd(), websiteLd(), faqPageLd(faqs)]}
      />
      <main>
        <Hero />

        {/* Incomplete Booking Persistence & Resume Payment ("Your Seva Awaits" - Top 4 on Home, Rest on Profile) */}
        <ContinueBookingSection limit={4} />
        
        {/* Sacred Poojas Catalog on Landing Page (Shows top 8 with View All link) */}
        <section id="poojas" className="scroll-mt-24 pt-12 pb-12 bg-cream">
          <HomeCatalogHeader />
          <PoojaCatalog limit={8} showViewAll={true} viewAllHref="/puja" />
        </section>

        <HowOnlinePujaWorks />
        <div className="bg-[#FFFDF9] py-10 sm:py-14">
          <div className="container-px mx-auto max-w-6xl space-y-12 sm:space-y-16">
            <PujaVidhiAndSamagri />
            <PujaBookingSteps />
          </div>
        </div>
        <WhyChooseUs />
        <OurGallerySection />
        <Testimonials />
        <FAQ />

        {/* Share Your Feedback Section */}
        <ShareFeedbackSection />
      </main>
      <Footer />
    </>
  );
}

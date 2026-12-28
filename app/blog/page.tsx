import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/layout";
import { JsonLd, PageCreativeHeader } from "@/components/common";
import { activeBlogPosts } from "@/lib/blog-data";
import { getResolvedCatalog } from "@/lib/server-store";
import { SITE_URL, breadcrumbListLd } from "@/lib/seo";
import BlogListingClient from "./BlogListingClient";

export const dynamic = "force-dynamic";
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Online Puja & Vedic Ritual Guides | Spiritual Blog – TemplePujaSewa",
  description:
    "Explore authentic Vedic astrology articles, muhurat guides, puja vidhi, samagri checklists, and spiritual insights for family harmony and divine protection.",
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: "Online Puja & Vedic Ritual Guides | Spiritual Blog – TemplePujaSewa",
    description:
      "Explore authentic Vedic astrology articles, muhurat guides, puja vidhi, samagri checklists, and spiritual insights for family harmony and divine protection.",
    url: `${SITE_URL}/blog`,
    siteName: "templepujasewa",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE_URL}/hero-ganesha-marble.jpg`,
        width: 1200,
        height: 630,
        alt: "Vedic Spiritual Blog & Puja Guides – TemplePujaSewa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Online Puja & Vedic Ritual Guides | Spiritual Blog – TemplePujaSewa",
    description:
      "Explore authentic Vedic astrology articles, muhurat guides, puja vidhi, samagri checklists, and spiritual insights for family harmony and divine protection.",
    images: [`${SITE_URL}/hero-ganesha-marble.jpg`],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function BlogListingPage() {
  const catalog = await getResolvedCatalog();
  const publishedPosts = activeBlogPosts(catalog.blogs);

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Spiritual Blog", url: "/blog" },
  ];

  const blogItemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Vedic Ritual Guides & Spiritual Insights",
    numberOfItems: publishedPosts.length,
    itemListElement: publishedPosts.map((post, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: post.title,
      url: `${SITE_URL}/blog/${post.slug}`,
    })),
  };

  return (
    <>
      <JsonLd data={[breadcrumbListLd(breadcrumbs), blogItemListLd]} />
      <main className="bg-cream min-h-screen pb-20">
        {/* Creative Page Header Banners */}
        <PageCreativeHeader
          page="blog"
          srHeading="Vedic Ritual Guides & Sacred Puja Insights"
          initialCreatives={catalog.siteContent?.pageCreatives?.blog}
          containerClassName="pt-20 sm:pt-28 md:pt-36 lg:pt-40 pb-6 sm:pb-8 bg-cream"
        />

        {/* Interactive Filter Toolbar & Article Cards */}
        <section id="blog-grid" className="container-px max-w-7xl mx-auto scroll-mt-24">
          <BlogListingClient initialPosts={publishedPosts} />

          {/* Bottom Promotional CTA */}
          <div className="mt-16 rounded-3xl border border-saffron-200 bg-gradient-to-r from-saffron-500 to-saffron-600 p-8 sm:p-10 text-center text-white shadow-soft">
            <span className="inline-block text-3xl mb-2">🪔</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Ready to Book an Auspicious Vedic Puja?
            </h2>
            <p className="mt-2 text-sm text-amber-100 max-w-xl mx-auto leading-relaxed">
              Experience the spiritual power of authentic Vedic rituals performed on consecrated tithis with complete gotra sankalp, live video darshan, and sanctified prasad delivery.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-3.5 text-sm font-bold text-saffron-900 shadow-md transition-all hover:bg-amber-50 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Browse All Vedic Pujas</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/temples"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md hover:bg-white/20 transition-all"
              >
                <span>Explore Sacred Temples</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

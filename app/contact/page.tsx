import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronRight,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Package,
  Lock,
  FileCheck2,
} from "lucide-react";
import { Footer } from "@/components/layout";
import { JsonLd } from "@/components/common";
import { Contact } from "@/features/contact";
import { SITE_CONFIG } from "@/lib/config";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact Us | TemplePujaSewa — Spiritual Helpline & Devotee Care",
  description:
    "Connect with TemplePujaSewa spiritual coordinators for personalized Vedic puja guidance, auspicious muhurat consultations, gotra sankalp assistance, and booking inquiries.",
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: "Contact Us | TemplePujaSewa",
    description:
      "Reach out to our spiritual coordinators and verified pandits for puja bookings, gotra sankalp, and auspicious muhurat guidance.",
    url: `${SITE_URL}/contact`,
    siteName: "TemplePujaSewa",
    type: "website",
    images: [{ url: "/logo.png", alt: "TemplePujaSewa Contact Us" }],
  },
  twitter: {
    card: "summary",
    title: "Contact Us | TemplePujaSewa",
    description:
      "Reach out to our spiritual coordinators and verified pandits for puja bookings, gotra sankalp, and auspicious muhurat guidance.",
    images: ["/logo.png"],
  },
};

export default function ContactPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Contact Us",
            item: `${SITE_URL}/contact`,
          },
        ],
      },
      {
        "@type": "ContactPage",
        "@id": `${SITE_URL}/contact#webpage`,
        url: `${SITE_URL}/contact`,
        name: "Contact TemplePujaSewa Devotee Desk",
        description:
          "Official contact desk, email support, and WhatsApp helpline for TemplePujaSewa.",
        publisher: {
          "@type": "Organization",
          name: SITE_CONFIG.brandName,
          url: SITE_URL,
          logo: `${SITE_URL}/logo.png`,
          email: SITE_CONFIG.contact.email,
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-between">
      <JsonLd data={structuredData} />

      <main className="flex-1 pt-24 sm:pt-28 md:pt-32 pb-16">
        {/* Breadcrumb Navigation */}
        <div className="container-px mx-auto max-w-6xl mb-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-ink-soft">
            <Link href="/" className="hover:text-saffron-600 transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <span className="font-semibold text-ink">Contact Us</span>
          </nav>
        </div>

        {/* Page Header */}
        <div className="container-px mx-auto max-w-6xl mb-8">
          <div className="rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-white via-amber-50/40 to-saffron-50/30 p-6 sm:p-10 shadow-card">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-500/10 border border-saffron-300/60 px-3 py-1 text-xs font-bold text-saffron-800">
                <Sparkles className="h-3.5 w-3.5 text-saffron-600" />
                Devotee Support &amp; Spiritual Helpline
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Verified &amp; Dedicated Desk
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-4.5xl font-bold tracking-tight text-ink leading-tight">
              Get in Touch with TemplePujaSewa
            </h1>
            <p className="mt-3 text-sm sm:text-base text-ink-soft leading-relaxed max-w-3xl">
              Have questions about booking a Vedic puja, personalized Gotra Sankalp, or scheduling an authentic temple ritual? Our dedicated spiritual desk is available to assist you.
            </p>
          </div>
        </div>

        {/* Contact Feature Component */}
        <Contact />

        {/* ─── Frequently Referenced Devotee Policies ─── */}
        <div className="container-px mx-auto max-w-6xl mt-12">
          <div className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card">
            <div className="mb-6 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-700 block">
                Quick Devotee Guidance
              </span>
              <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
                Common Inquiries &amp; Official Policies
              </h2>
              <p className="text-xs text-ink-soft">
                Need immediate details regarding cancellations, rescheduling, prasad shipments, or data protection?
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                href="/refund-policy"
                className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-amber-50/40 p-4 hover:border-saffron-300 transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <RefreshCw className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-ink group-hover:text-saffron-700 transition-colors">
                    Cancellation &amp; Refund
                  </h3>
                  <p className="text-[11px] text-ink-soft leading-relaxed">
                    24-hour full refund policy, free rescheduling, and refund turnaround times.
                  </p>
                </div>
                <span className="mt-3 text-[11px] font-bold text-saffron-700 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Read Policy &rarr;
                </span>
              </Link>

              <Link
                href="/shipping-policy"
                className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-amber-50/40 p-4 hover:border-saffron-300 transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
                    <Package className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-ink group-hover:text-saffron-700 transition-colors">
                    Prasad Delivery
                  </h3>
                  <p className="text-[11px] text-ink-soft leading-relaxed">
                    Sanctified prasad packaging, dispatch in 24-48h, tracking, and transit times.
                  </p>
                </div>
                <span className="mt-3 text-[11px] font-bold text-saffron-700 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Read Policy &rarr;
                </span>
              </Link>

              <Link
                href="/privacy-policy"
                className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-amber-50/40 p-4 hover:border-saffron-300 transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-saffron-100 text-saffron-700">
                    <Lock className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-ink group-hover:text-saffron-700 transition-colors">
                    Privacy Policy
                  </h3>
                  <p className="text-[11px] text-ink-soft leading-relaxed">
                    How personal information, Gotra details, and family sankalpas are safeguarded.
                  </p>
                </div>
                <span className="mt-3 text-[11px] font-bold text-saffron-700 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Read Policy &rarr;
                </span>
              </Link>

              <Link
                href="/terms"
                className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-amber-50/40 p-4 hover:border-saffron-300 transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                    <FileCheck2 className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-ink group-hover:text-saffron-700 transition-colors">
                    Terms &amp; Conditions
                  </h3>
                  <p className="text-[11px] text-ink-soft leading-relaxed">
                    Devotee agreements, payment terms, and sacred ritual coordination standards.
                  </p>
                </div>
                <span className="mt-3 text-[11px] font-bold text-saffron-700 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Read Policy &rarr;
                </span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

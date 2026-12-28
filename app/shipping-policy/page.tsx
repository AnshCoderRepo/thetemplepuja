import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Package, Clock, Truck, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Footer } from "@/components/layout";
import { JsonLd } from "@/components/common";
import { SITE_CONFIG } from "@/lib/config";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Prasad Shipping & Delivery Policy | TemplePujaSewa",
  description:
    "Learn about how sacred temple prasad, energized yantras, and divine offerings are packaged and delivered to devotee doorsteps across India.",
  alternates: {
    canonical: `${SITE_URL}/shipping-policy`,
  },
  openGraph: {
    title: "Prasad Shipping & Delivery Policy | TemplePujaSewa",
    description:
      "Details on packaging, dispatch timelines, and pan-India delivery of consecrated temple prasad from holy shrines.",
    url: `${SITE_URL}/shipping-policy`,
    siteName: "TemplePujaSewa",
    type: "website",
  },
};

export default function ShippingPolicyPage() {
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
            name: "Prasad Shipping & Delivery Policy",
            item: `${SITE_URL}/shipping-policy`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-between">
      <JsonLd data={structuredData} />
      <main className="flex-1 pt-24 sm:pt-28 md:pt-32 pb-16">
        {/* Breadcrumb Navigation */}
        <div className="container-px mx-auto max-w-4xl mb-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-ink-soft">
            <Link href="/" className="hover:text-saffron-600 transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <span className="font-semibold text-ink">Prasad Shipping Policy</span>
          </nav>
        </div>

        {/* Document Header */}
        <div className="container-px mx-auto max-w-4xl mb-8">
          <div className="rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-white via-amber-50/40 to-saffron-50/30 p-6 sm:p-10 shadow-card">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-500/10 border border-saffron-300/60 px-3 py-1 text-xs font-bold text-saffron-800">
                <Package className="h-3.5 w-3.5 text-saffron-600" />
                Consecrated Prasad &amp; Offering Delivery
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                Effective: October 2026
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-4.5xl font-bold tracking-tight text-ink leading-tight">
              Prasad Shipping &amp; Delivery Policy
            </h1>
            <p className="mt-3 text-sm sm:text-base text-ink-soft leading-relaxed max-w-3xl">
              When you participate in an online temple puja on <strong>TemplePujaSewa</strong>, consecrated prasad blessed during your Gotra Sankalp is packaged with supreme reverence and dispatched directly to your residential address.
            </p>
          </div>
        </div>

        {/* Document Content */}
        <div className="container-px mx-auto max-w-4xl space-y-8 text-sm leading-relaxed text-slate-800">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-saffron-600" />
              <span>1. What is Included in the Sacred Prasad Box?</span>
            </h2>
            <p>
              Depending on the specific temple and puja package chosen, your prasad box typically includes:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5 text-slate-700">
              <li>Sacred <strong>Vibhuti / Bhasma</strong> (holy ash from temple dhuni or Jyotirlinga).</li>
              <li>Consecrated <strong>Kumkum and Roli</strong> from the deity&apos;s sanctum.</li>
              <li>Energised <strong>Moli / Raksha Sutra</strong> (protective sacred thread).</li>
              <li>Dry temple offering (Mishri, dry fruits, or energised cardamom/cloves).</li>
              <li>Consecrated <strong>Yantra / Sacred Coin</strong> where specified in package details.</li>
            </ul>
            <p className="mt-3 text-xs text-ink-soft italic">
              Note: To maintain purity and avoid transit spoilage, fresh perishable items (milk, wet sweets, flowers) are distributed locally at the temple to devotees and cows, while only non-perishable sanctified items are shipped.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3 flex items-center gap-2">
              <Clock className="h-5 w-5 text-saffron-600" />
              <span>2. Dispatch Timelines</span>
            </h2>
            <p>
              Following the completion of your ritual and Gotra Sankalp, temple priests sanctify the offerings. The prasad package is sealed in hygienic, tamper-proof packaging and dispatched from the temple city (Varanasi, Ujjain, Haridwar, etc.) within <strong>24 to 48 hours</strong> of puja completion.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3 flex items-center gap-2">
              <Truck className="h-5 w-5 text-saffron-600" />
              <span>3. Courier Partners &amp; Transit Duration</span>
            </h2>
            <p>
              We partner with trusted express logistics providers across India (India Post Speed Post, Blue Dart, DTDC, Delhivery). Approximate delivery transit timelines:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5 text-slate-700">
              <li><strong>Metro &amp; Tier-1 Cities:</strong> 3 to 5 business days from dispatch.</li>
              <li><strong>Rest of India / Regional Towns:</strong> 5 to 7 business days from dispatch.</li>
              <li><strong>Remote / Island Locations:</strong> 7 to 10 business days.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-saffron-600" />
              <span>4. Tracking Your Prasad</span>
            </h2>
            <p>
              As soon as your prasad package is handed over to the courier partner, an automated update containing the <strong>Tracking ID / AWB Number</strong> is delivered to you via WhatsApp and email. You can track the progress of your shipment in real time.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              5. Damaged or Undelivered Packages
            </h2>
            <p>
              In the rare event that a package is received damaged or is misplaced by the courier service, please contact our spiritual desk within 48 hours of delivery notification at{" "}
              <a href={`tel:+91${SITE_CONFIG.contact.phoneRaw}`} className="text-saffron-600 underline font-medium">
                {SITE_CONFIG.contact.phoneDisplay}
              </a>{" "}
              or{" "}
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-saffron-600 underline font-medium">
                {SITE_CONFIG.contact.email}
              </a>
              . We will arrange a fresh, consecrated replacement prasad package to be re-dispatched to your address at <strong>no additional charge</strong>.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

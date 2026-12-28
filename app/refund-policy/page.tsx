import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, RefreshCw, Clock, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
import { Footer } from "@/components/layout";
import { JsonLd } from "@/components/common";
import { SITE_CONFIG } from "@/lib/config";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy | TemplePujaSewa",
  description:
    "Official Cancellation, Rescheduling, and Refund Policy for online Vedic puja bookings and temple services on TemplePujaSewa.",
  alternates: {
    canonical: `${SITE_URL}/refund-policy`,
  },
  openGraph: {
    title: "Cancellation & Refund Policy | TemplePujaSewa",
    description:
      "Clear, transparent guidelines on rescheduling, cancelling, and receiving refunds for sacred puja services on TemplePujaSewa.",
    url: `${SITE_URL}/refund-policy`,
    siteName: "TemplePujaSewa",
    type: "website",
  },
};

export default function RefundPolicyPage() {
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
            name: "Cancellation & Refund Policy",
            item: `${SITE_URL}/refund-policy`,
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
            <span className="font-semibold text-ink">Cancellation &amp; Refund Policy</span>
          </nav>
        </div>

        {/* Document Header */}
        <div className="container-px mx-auto max-w-4xl mb-8">
          <div className="rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-white via-amber-50/40 to-saffron-50/30 p-6 sm:p-10 shadow-card">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-500/10 border border-saffron-300/60 px-3 py-1 text-xs font-bold text-saffron-800">
                <RefreshCw className="h-3.5 w-3.5 text-saffron-600" />
                Devotee Protection &amp; Fair Policies
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                Last Updated: October 2026
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-4.5xl font-bold tracking-tight text-ink leading-tight">
              Cancellation &amp; Refund Policy
            </h1>
            <p className="mt-3 text-sm sm:text-base text-ink-soft leading-relaxed max-w-3xl">
              At <strong>TemplePujaSewa</strong>, we understand that spiritual schedules and family circumstances can change. We maintain an honest, fair, and transparent cancellation and refund policy in accordance with Indian consumer protection and payment gateway standards.
            </p>
          </div>
        </div>

        {/* Document Content */}
        <div className="container-px mx-auto max-w-4xl space-y-8 text-sm leading-relaxed text-slate-800">
          {/* Section 1 */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3 flex items-center gap-2">
              <Clock className="h-5 w-5 text-saffron-600" />
              <span>1. Cancellation Windows &amp; Refund Eligibility</span>
            </h2>
            <div className="space-y-3 text-slate-700">
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50/60 border border-emerald-200/60 p-4">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-emerald-950 block">Cancellation 24+ Hours Before Scheduled Puja:</strong>
                  <span className="text-xs sm:text-sm text-emerald-900">
                    If you cancel at least 24 hours prior to the scheduled puja commencement time, you are eligible for a <strong>100% full refund</strong> of the booking amount, with zero cancellation fees.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-amber-50/60 border border-amber-200/60 p-4">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-amber-950 block">Cancellation Between 12 and 24 Hours Before Puja:</strong>
                  <span className="text-xs sm:text-sm text-amber-900">
                    A refund of <strong>80% of the total amount</strong> will be processed (20% is retained to cover pre-ordered perishable samagri and temple booking reservation fees).
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
                <AlertTriangle className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 block">Cancellation Under 12 Hours Before Puja:</strong>
                  <span className="text-xs sm:text-sm text-slate-700">
                    Because fresh puja flowers, fruits, hawan samagri, and panditji schedules are permanently locked within 12 hours of the ritual, cancellations made within this window cannot be refunded. However, <strong>free rescheduling is available</strong>.
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3 flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-saffron-600" />
              <span>2. Free Rescheduling Guarantee</span>
            </h2>
            <p>
              We always recommend rescheduling rather than cancelling. Devotees may postpone or reschedule their puja to any future date (within 6 months of original booking) at <strong>no additional cost</strong>, provided the rescheduling request is submitted at least 6 hours before the original scheduled time.
            </p>
          </section>

          {/* Section 3 */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-saffron-600" />
              <span>3. Unforeseen Events &amp; Temple Closures</span>
            </h2>
            <p>
              In the unlikely event that a temple ritual cannot be conducted due to temple administration closures, sudden security curbs, extreme weather, or pandit illness, TemplePujaSewa will immediately inform you and offer either:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5 text-slate-700">
              <li>A priority reschedule to the next most auspicious muhurat.</li>
              <li>A <strong>100% full refund</strong> processed immediately.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              4. Refund Processing Timeframes
            </h2>
            <p>
              All approved refunds are initiated through our secure payment gateway (Razorpay). Depending on your banking institution, funds will be credited to your original payment method within:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-700">
              <li><strong>UPI (GPay, PhonePe, Paytm):</strong> 24 to 48 hours</li>
              <li><strong>NetBanking / IMPS:</strong> 2 to 4 business days</li>
              <li><strong>Credit / Debit Cards:</strong> 5 to 7 business days</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              5. How to Initiate a Cancellation or Refund
            </h2>
            <p>
              To initiate a cancellation or refund request, please send your <strong>Booking ID</strong> and reason to:
            </p>
            <div className="mt-3 space-y-2 text-xs sm:text-sm">
              <p>
                📞 <strong>Helpline / WhatsApp:</strong>{" "}
                <a href={`tel:+91${SITE_CONFIG.contact.phoneRaw}`} className="text-saffron-600 underline font-medium">
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
              </p>
              <p>
                📧 <strong>Email:</strong>{" "}
                <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-saffron-600 underline font-medium">
                  {SITE_CONFIG.contact.email}
                </a>
              </p>
              <p>
                💬 <strong>Devotee Care:</strong> Reach us directly via our{" "}
                <Link href="/contact" className="text-saffron-600 underline font-medium hover:text-saffron-700">
                  Contact Us Desk
                </Link>
                .
              </p>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, FileText, ShieldCheck, Clock, AlertCircle } from "lucide-react";
import { Footer } from "@/components/layout";
import { JsonLd } from "@/components/common";
import { SITE_CONFIG } from "@/lib/config";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms and Conditions | TemplePujaSewa",
  description:
    "Official Terms and Conditions governing online puja bookings, sacred Gotra Sankalp rituals, pandit coordination, and services on TemplePujaSewa.",
  alternates: {
    canonical: `${SITE_URL}/terms`,
  },
  openGraph: {
    title: "Terms and Conditions | TemplePujaSewa",
    description:
      "Official Terms and Conditions governing online puja bookings, sacred Gotra Sankalp rituals, and pandit coordination on TemplePujaSewa.",
    url: `${SITE_URL}/terms`,
    siteName: "TemplePujaSewa",
    type: "website",
  },
};

export default function TermsPage() {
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
            name: "Terms & Conditions",
            item: `${SITE_URL}/terms`,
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
            <span className="font-semibold text-ink">Terms &amp; Conditions</span>
          </nav>
        </div>

        {/* Document Header */}
        <div className="container-px mx-auto max-w-4xl mb-8">
          <div className="rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-white via-amber-50/40 to-saffron-50/30 p-6 sm:p-10 shadow-card">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-500/10 border border-saffron-300/60 px-3 py-1 text-xs font-bold text-saffron-800">
                <FileText className="h-3.5 w-3.5 text-saffron-600" />
                Devotee Agreement &amp; Service Terms
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                Effective Date: October 2026
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-4.5xl font-bold tracking-tight text-ink leading-tight">
              Terms &amp; Conditions – TemplePujaSewa
            </h1>
            <p className="mt-3 text-sm sm:text-base text-ink-soft leading-relaxed max-w-3xl">
              Please read these Terms &amp; Conditions (&quot;Terms&quot;) carefully before using the{" "}
              <strong>TemplePujaSewa</strong> platform ({SITE_URL}) to schedule pujas, book certified pandits, or order temple seva offerings.
            </p>

            <div className="mt-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 p-3.5 text-xs text-amber-900 leading-relaxed flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                By accessing our website or completing a booking, you signify that you have read, understood, and agree to be bound by these Terms and our related policies.
              </span>
            </div>
          </div>
        </div>

        {/* Document Sections */}
        <div className="container-px mx-auto max-w-4xl space-y-8 text-sm leading-relaxed text-slate-800">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              1. Nature of Spiritual &amp; Ritual Services
            </h2>
            <p>
              TemplePujaSewa operates as an authorized devotional coordination platform connecting devotees with certified Gurukul-trained Pandits and consecrated temples across India. Our services include:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1.5 text-slate-700">
              <li>Facilitating authentic Vedic rituals performed in-person or via online sankalp.</li>
              <li>Arranging authorized temple priests to recite Gotra, Name, and Nakshatra sankalpas.</li>
              <li>Providing recorded video proof and photographic darshan of the ritual where specified.</li>
              <li>Procuring pure, authentic samagri and dispatching consecrated dry prasad.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              2. Gotra Sankalp &amp; Devotee Information
            </h2>
            <p>
              To ensure authentic Vedic alignment, devotees must provide accurate details (devotee full name, father/husband name, Gotra, birth star/Nakshatra, and current residential location) during the booking process. If you do not know your Gotra, the traditional default Gotra (Kashyapa Gotra) is invoked in accordance with Hindu Shastras.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              3. Pricing, Dakshina &amp; Secure Payments
            </h2>
            <p>
              All prices shown on the platform represent the total sacred Dakshina, which includes panditji dakshina, Vedic samagri preparation, temple coordination, and prasad packaging. Payments are processed securely via certified gateways (Razorpay, UPI QR). We do not store or process debit/credit card numbers or UPI PINs on our servers.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              4. Ritual Execution &amp; Video Delivery
            </h2>
            <p>
              Pujas are scheduled strictly on auspicious Vedic muhurats. For online temple pujas, an HD video recording of your specific Gotra Sankalp and ritual highlights will be made available in your Devotee Profile and shared via WhatsApp/email within 24 to 48 hours of puja completion.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              5. Consecrated Prasad &amp; Doorstep Delivery
            </h2>
            <p>
              Where applicable, sanctified temple prasad (vibhuti, kumkum, sacred thread, energized yantras, dry offerings) is carefully packaged in hygienic, tamper-proof packaging and dispatched through reputable couriers. Please refer to our{" "}
              <Link href="/shipping-policy" className="text-saffron-600 underline font-medium hover:text-saffron-700">
                Prasad Shipping Policy
              </Link>{" "}
              for complete delivery terms.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              6. Rescheduling &amp; Cancellations
            </h2>
            <p>
              Devotees may reschedule or cancel their rituals in accordance with our transparent guidelines. Please consult our official{" "}
              <Link href="/refund-policy" className="text-saffron-600 underline font-medium hover:text-saffron-700">
                Cancellation &amp; Refund Policy
              </Link>{" "}
              for timelines, Dakshina refund eligibility, and rescheduling procedures.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              7. Limitation of Liability &amp; Spiritual Faith
            </h2>
            <p>
              Religious pujas, hawans, and japas are acts of sacred faith conducted strictly according to traditional Vedic injunctions. While our Acharyas execute rituals with utmost devotion and scriptural fidelity, the ultimate spiritual outcome, grace, or material manifestation rests with divine will and individual karma. TemplePujaSewa does not claim to alter individual destiny or guarantee miraculous events.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="font-display text-xl font-bold text-ink mb-3">
              8. Contact &amp; Grievance Redressal
            </h2>
            <p>
              For questions regarding these Terms, please reach out to our legal and coordination desk at{" "}
              <a href={`tel:+91${SITE_CONFIG.contact.phoneRaw}`} className="text-saffron-600 underline font-medium">
                {SITE_CONFIG.contact.phoneDisplay}
              </a>{" "}
              or{" "}
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-saffron-600 underline font-medium">
                {SITE_CONFIG.contact.email}
              </a>{" "}
              or visit our{" "}
              <Link href="/contact" className="text-saffron-600 underline font-medium hover:text-saffron-700">
                Contact Page
              </Link>
              .
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

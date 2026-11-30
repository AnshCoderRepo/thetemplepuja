import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronRight,
  Sparkles,
  ShieldCheck,
  HeartHandshake,
  CheckCircle2,
  CalendarCheck2,
  MapPin,
  Home,
  MessageCircle,
  Mail,
  Flame,
  Award,
  Video,
  Package,
  BookOpen,
  ScrollText,
  Lock,
  FileCheck2,
  Languages,
} from "lucide-react";
import { Footer } from "@/components/layout";
import { JsonLd } from "@/components/common";
import { SITE_CONFIG, getWhatsAppUrl } from "@/lib/config";
import { SITE_URL } from "@/lib/seo";
import { VERIFIED_SCHOLARS, SACRED_KSHETRAS } from "@/lib/pandits";

export const metadata: Metadata = {
  title: "About Us | TemplePujaSewa — Sacred Vedic Rituals & Temple Seva",
  description:
    "Learn about TemplePujaSewa (आपकी आस्था, हमारी सेवा). Bridging devotees worldwide with authentic Vedic rituals, sacred temples, and verified Gurukul Acharyas.",
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: "About Us | TemplePujaSewa",
    description:
      "Bridging devotees worldwide with authentic Vedic rituals, sacred temples, and verified Gurukul Acharyas.",
    url: `${SITE_URL}/about`,
    siteName: "TemplePujaSewa",
    type: "website",
    images: [{ url: "/logo.png", alt: "TemplePujaSewa - आपकी आस्था, हमारी सेवा" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Us | TemplePujaSewa",
    description:
      "Bridging devotees worldwide with authentic Vedic rituals, sacred temples, and verified Gurukul Acharyas.",
    images: ["/logo.png"],
  },
};

export default function AboutPage() {
  const whatsappUrl = getWhatsAppUrl(
    "Namaste TemplePujaSewa, I would like to know more about your Temple and Home Puja sevas."
  );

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
            name: "About Us",
            item: `${SITE_URL}/about`,
          },
        ],
      },
      {
        "@type": "AboutPage",
        "@id": `${SITE_URL}/about#webpage`,
        url: `${SITE_URL}/about`,
        name: "About TemplePujaSewa",
        description:
          "Official information about TemplePujaSewa, our authentic Vedic scholar network, sacred tirtha partnerships, and devotee trust standards.",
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
        {/* ─── Breadcrumb Navigation ─── */}
        <div className="container-px mx-auto max-w-5xl mb-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-ink-soft">
            <Link href="/" className="hover:text-saffron-600 transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <span className="font-semibold text-ink">About Us</span>
          </nav>
        </div>

        {/* ─── Hero Banner Section ─── */}
        <div className="container-px mx-auto max-w-5xl mb-12">
          <div className="relative overflow-hidden rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-white via-amber-50/50 to-saffron-50/40 p-6 sm:p-10 md:p-12 shadow-card">
            {/* Background decorative aura */}
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-saffron-300/20 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -left-20 -bottom-20 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="max-w-2xl space-y-4 text-center md:text-left">
                <div className="inline-flex items-center gap-2 rounded-full border border-saffron-300 bg-saffron-100/80 px-3.5 py-1.5 text-xs font-bold text-saffron-900 shadow-2xs">
                  <Sparkles className="h-3.5 w-3.5 text-saffron-700" />
                  <span>आपकी आस्था, हमारी सेवा</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-ink leading-tight">
                  About <span className="text-saffron-600">TemplePujaSewa</span>
                </h1>

                <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                  Connecting devotees across the globe with India&apos;s sacred temples, Vedic traditions, and verified Gurukul Acharyas. Whether performed at a sacred tirtha kshetra or in the warmth of your residence, every ritual is executed with absolute scriptural purity, individual Gotra Sankalp, and earnest devotion.
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <Link
                    href="/#poojas"
                    className="inline-flex items-center gap-2 rounded-2xl bg-saffron-600 hover:bg-saffron-700 text-white font-bold px-6 py-3 text-xs sm:text-sm shadow-soft transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <span>Explore Sacred Pujas</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold px-5 py-3 text-xs sm:text-sm transition-all shadow-2xs"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    <span>Speak with Acharya</span>
                  </a>
                </div>
              </div>

              {/* Official Brand Logo Card */}
              <div className="shrink-0 flex flex-col items-center justify-center">
                <div className="rounded-3xl bg-white p-4 sm:p-5 shadow-card border border-saffron-200/90 transition-transform duration-300 hover:scale-105">
                  <Image
                    src="/logo.png"
                    alt="TemplePujaSewa"
                    width={280}
                    height={88}
                    className="h-16 sm:h-20 w-auto object-contain"
                    priority
                  />
                </div>
                <span className="mt-3 text-xs font-semibold text-amber-900/80">
                  Certified Vedic Ritual Platform
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Our Mission & Devotional Core ─── */}
        <div className="container-px mx-auto max-w-5xl mb-14">
          <div className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-10 shadow-card space-y-6">
            <div className="flex items-center gap-3 border-b border-saffron-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron-100 text-saffron-700">
                <ScrollText className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-700 block">
                  Our Sacred Mission
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
                  Bridging Ancient Shastras with Modern Devotee Needs
                </h2>
              </div>
            </div>

            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              In an era where families are dispersed across cities and continents, participating in traditional temple havans and ancient tirtha rituals often poses significant logistical challenges. <strong>TemplePujaSewa</strong> was founded to solve this dilemma with complete devotional integrity:
            </p>

            <div className="grid gap-4 sm:grid-cols-2 text-xs sm:text-sm text-ink-soft">
              <div className="rounded-2xl bg-amber-50/50 border border-amber-100 p-4 space-y-2">
                <strong className="text-ink block text-sm font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Pure Scriptural Vidhi
                </strong>
                <p>
                  No shortcuts or compromised samagri. Every mantra, ahuti, and stotra is recited in full by initiated scholars who have studied under traditional Gurukul lineages.
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50/50 border border-amber-100 p-4 space-y-2">
                <strong className="text-ink block text-sm font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Sacred Sankalp Integrity
                </strong>
                <p>
                  A puja is only as powerful as the personal Sankalp. Devotees provide their full names, Gotra, and Nakshatra, which are vocalized clearly before the sanctum.
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50/50 border border-amber-100 p-4 space-y-2">
                <strong className="text-ink block text-sm font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Video Proof &amp; Live Darshan
                </strong>
                <p>
                  Complete visual transparency. Devotees receive recorded video footage of their exact personalized Sankalp and ritual highlights directly via WhatsApp and account portal.
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50/50 border border-amber-100 p-4 space-y-2">
                <strong className="text-ink block text-sm font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Consecrated Prasad Logistics
                </strong>
                <p>
                  Holy vibhuti, kumkum, energized threads, and sanctified dry prasad are packed hygienically in tamper-proof boxes and delivered to your doorstep across India.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Verified Vedic Scholars & Acharyas (E-E-A-T Showcase) ─── */}
        <div className="container-px mx-auto max-w-5xl mb-14">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-saffron-100/80 px-3 py-1 text-xs font-bold text-saffron-900 border border-saffron-200">
              <Award className="h-3.5 w-3.5 text-saffron-700" />
              <span>Vetted &amp; Initiated Acharyas</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
              Meet Our Verified Vedic Scholars &amp; Acharyas
            </h2>
            <p className="text-xs sm:text-sm text-ink-soft">
              Every ritual on our platform is guided by accomplished scholars educated in authentic Gurukul traditions with verified decades of ritual mastery.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {VERIFIED_SCHOLARS.map((scholar) => (
              <div
                key={scholar.id}
                className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-7 shadow-card flex flex-col justify-between transition-all hover:border-saffron-400 hover:shadow-lg"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-saffron-500 to-amber-600 text-white font-bold text-xl shadow-soft">
                        {scholar.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-ink">
                          {scholar.name}
                        </h3>
                        <p className="text-xs font-medium text-saffron-700">
                          {scholar.role}
                        </p>
                        <p className="text-[11px] text-ink-soft font-hindi">
                          {scholar.hindiName} • {scholar.hindiRole}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                      {scholar.experienceYears}+ Yrs Exp
                    </span>
                  </div>

                  <p className="text-xs text-ink-soft leading-relaxed">
                    {scholar.bio}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-3.5 w-3.5 text-saffron-600 shrink-0 mt-0.5" />
                      <span className="text-ink-soft">
                        <strong className="text-ink">Kshetra:</strong> {scholar.kshetra}
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <BookOpen className="h-3.5 w-3.5 text-saffron-600 shrink-0 mt-0.5" />
                      <span className="text-ink-soft">
                        <strong className="text-ink">Tradition:</strong> {scholar.gurukul}
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <Languages className="h-3.5 w-3.5 text-saffron-600 shrink-0 mt-0.5" />
                      <span className="text-ink-soft">
                        <strong className="text-ink">Languages:</strong> {scholar.languages.join(", ")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 mt-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block mb-1.5">
                    Ritual Specializations
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {scholar.specializations.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-lg bg-cream px-2 py-0.5 text-[11px] font-medium text-amber-950 border border-amber-200/60"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── Sacred Tirtha Kshetras & Operational Transparency ─── */}
        <div className="container-px mx-auto max-w-5xl mb-14">
          <div className="rounded-3xl border border-saffron-200/90 bg-white p-6 sm:p-10 shadow-card space-y-6">
            <div className="flex items-center gap-3 border-b border-saffron-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block">
                  Sacred Tirtha Network
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
                  Consecrated Kshetras &amp; Operational Transparency
                </h2>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-ink-soft leading-relaxed">
              We coordinate sacred pujas, havans, and archana offerings across recognized ancient tirthas in India through authorized local initiate purohits. In strict adherence to truthfulness and legal transparency:
            </p>

            <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 p-4 text-xs text-amber-950 leading-relaxed space-y-2">
              <p>
                <strong>Operational Distinction:</strong> TemplePujaSewa acts as a dedicated devotional coordination bridge connecting devotees worldwide with authorized local priests at these historic kshetras. We do <strong>not</strong> claim administrative ownership, regulatory authority, or proprietary control over registered public temple trusts or government shrine boards.
              </p>
              <p className="text-ink-soft">
                All temple rituals are arranged through traditional hereditary tirth purohits who have longstanding religious authority to offer prayers, archana, and sankalp according to Kshetra traditions.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-2">
              {SACRED_KSHETRAS.map((kshetra) => (
                <div
                  key={kshetra.id}
                  className="rounded-2xl border border-slate-100 bg-cream/50 p-4 space-y-2 hover:border-saffron-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-saffron-700">
                      {kshetra.state}
                    </span>
                    <span className="text-xs">🛕</span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-ink">
                    {kshetra.name}
                  </h4>
                  <p className="text-[11px] text-ink-soft leading-relaxed">
                    {kshetra.description}
                  </p>
                  <div className="pt-2 border-t border-amber-100/70 text-[10px] text-ink-muted">
                    <strong>Rituals:</strong> {kshetra.ritualsFacilitated.join(" • ")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── Our Two Sacred Seva Formats ─── */}
        <div className="container-px mx-auto max-w-5xl mb-14">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
              Two Sacred Ways to Experience Divine Blessings
            </h2>
            <p className="text-xs sm:text-sm text-ink-soft">
              Designed with devotion for your spiritual journey, maintaining traditional Vedic Vidhi-Vidhan.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Temple Puja Card */}
            <div className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-8 shadow-card flex flex-col justify-between transition-all hover:border-saffron-400">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                    <MapPin className="h-6 w-6 text-saffron-700" />
                  </div>
                  <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800">
                    Online Kshetra Puja
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
                  Temple Puja (मंदिर पूजा)
                </h3>

                <p className="text-xs sm:text-sm text-ink-soft leading-relaxed">
                  Performed directly at consecrated mandirs and ancient tirtha kshetras (Kashi, Ujjain, Ayodhya, Haridwar, etc.) by presiding temple priests on your behalf.
                </p>

                <ul className="space-y-2.5 pt-2 text-xs sm:text-sm text-ink-muted">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Personalized Sankalp:</strong> Recited with your family Name, Gotra, and Nakshatra.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Video className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Live Video &amp; Recording:</strong> High-definition video recording of the ritual and divine darshan.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Package className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Doorstep Prasad:</strong> Sacred Vibhuti, Kumkum, and energised temple prasad dispatched to your residence.</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 border-t border-slate-100 mt-6">
                <Link
                  href="/#poojas"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold py-3 text-xs sm:text-sm transition-colors"
                >
                  <span>Browse Temple Pujas</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Home Puja Card */}
            <div className="rounded-3xl border border-orange-200 bg-white p-6 sm:p-8 shadow-card flex flex-col justify-between transition-all hover:border-orange-400">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-800">
                    <Home className="h-6 w-6 text-orange-700" />
                  </div>
                  <span className="rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-bold text-orange-800">
                    In-Person Pandit Ji
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
                  Home Puja (घर पर पूजा)
                </h3>

                <p className="text-xs sm:text-sm text-ink-soft leading-relaxed">
                  Our certified, Gurukul-trained Pandit Ji visits your doorstep in person to sanctify your home with authentic Vedic chants and complete Vidhi-Vidhan.
                </p>

                <ul className="space-y-2.5 pt-2 text-xs sm:text-sm text-ink-muted">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>In-Person Presence:</strong> Experienced Acharya arrives at your residence with sacred samagri.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Flame className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Complete Vedic Havan:</strong> Satyanarayan Katha, Griha Pravesh, Rudrabhishek, Navgraha Shanti, and festive rituals.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CalendarCheck2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Exact Muhurat Alignment:</strong> Auspicious timing calculated strictly by Vedic Panchang.</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 border-t border-slate-100 mt-6">
                <Link
                  href="/#poojas"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-900 font-bold py-3 text-xs sm:text-sm transition-colors"
                >
                  <span>Book Home Puja Pandit Ji</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Devotee Trust, Transparency & Official Policies ─── */}
        <div className="container-px mx-auto max-w-5xl mb-14">
          <div className="rounded-3xl border border-saffron-200/90 bg-white p-6 sm:p-10 shadow-card">
            <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                Our Devotee Trust &amp; Legal Framework
              </h2>
              <p className="text-xs sm:text-sm text-ink-soft">
                Transparency and devotee satisfaction guide every booking. Review our documented, customer-centric policies:
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                href="/privacy-policy"
                className="group rounded-2xl border border-slate-100 bg-amber-50/40 p-4 space-y-2 hover:border-saffron-300 hover:shadow-xs transition-all"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-saffron-100 text-saffron-700 group-hover:scale-105 transition-transform">
                  <Lock className="h-4 w-4" />
                </div>
                <h4 className="font-display text-sm font-bold text-ink group-hover:text-saffron-700 transition-colors">
                  Privacy Policy
                </h4>
                <p className="text-[11px] text-ink-soft leading-relaxed">
                  How we safeguard your personal data, Gotra details, and family Sankalp information per Indian IT laws.
                </p>
              </Link>

              <Link
                href="/refund-policy"
                className="group rounded-2xl border border-slate-100 bg-amber-50/40 p-4 space-y-2 hover:border-saffron-300 hover:shadow-xs transition-all"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <h4 className="font-display text-sm font-bold text-ink group-hover:text-saffron-700 transition-colors">
                  Cancellation &amp; Refund
                </h4>
                <p className="text-[11px] text-ink-soft leading-relaxed">
                  Transparent 24h 100% refund, 12h cancellation terms, and free rescheduling guarantee.
                </p>
              </Link>

              <Link
                href="/terms"
                className="group rounded-2xl border border-slate-100 bg-amber-50/40 p-4 space-y-2 hover:border-saffron-300 hover:shadow-xs transition-all"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700 group-hover:scale-105 transition-transform">
                  <FileCheck2 className="h-4 w-4" />
                </div>
                <h4 className="font-display text-sm font-bold text-ink group-hover:text-saffron-700 transition-colors">
                  Terms &amp; Conditions
                </h4>
                <p className="text-[11px] text-ink-soft leading-relaxed">
                  Clear terms governing electronic booking, Vedic ritual coordination, and payment processing.
                </p>
              </Link>

              <Link
                href="/shipping-policy"
                className="group rounded-2xl border border-slate-100 bg-amber-50/40 p-4 space-y-2 hover:border-saffron-300 hover:shadow-xs transition-all"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-700 group-hover:scale-105 transition-transform">
                  <Package className="h-4 w-4" />
                </div>
                <h4 className="font-display text-sm font-bold text-ink group-hover:text-saffron-700 transition-colors">
                  Prasad Delivery
                </h4>
                <p className="text-[11px] text-ink-soft leading-relaxed">
                  Packaging, 24-48h dispatch, tracking numbers, and pan-India doorstep delivery standards.
                </p>
              </Link>
            </div>
          </div>
        </div>

        {/* ─── Direct Leadership & Contact CTA ─── */}
        <div className="container-px mx-auto max-w-5xl">
          <div className="rounded-3xl border border-saffron-300 bg-gradient-to-br from-saffron-600 to-amber-700 p-8 sm:p-10 text-white shadow-card flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left max-w-xl">
              <h3 className="font-display text-xl sm:text-2xl font-bold">
                Have a Question or Special Prayer Request?
              </h3>
              <p className="text-xs sm:text-sm text-amber-100 leading-relaxed">
                Connect directly with our devotee care team or talk with our spiritual coordinators to find the auspicious muhurat for your family.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
              <Link
                href="/contact"
                className="w-full sm:w-auto text-center rounded-2xl bg-white text-saffron-800 hover:bg-amber-50 font-bold px-6 py-3 text-xs sm:text-sm shadow-soft transition-all hover:scale-105"
              >
                Contact Devotee Desk
              </Link>
              {SITE_CONFIG.contact.phoneRaw ? (
                <a
                  href={`tel:${SITE_CONFIG.contact.phoneRaw}`}
                  className="w-full sm:w-auto text-center rounded-2xl border border-white/40 bg-white/10 hover:bg-white/20 text-white font-bold px-5 py-3 text-xs sm:text-sm transition-all"
                >
                  Call: {SITE_CONFIG.contact.phoneDisplay}
                </a>
              ) : (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto text-center rounded-2xl border border-white/40 bg-white/10 hover:bg-white/20 text-white font-bold px-5 py-3 text-xs sm:text-sm transition-all inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Connect on WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

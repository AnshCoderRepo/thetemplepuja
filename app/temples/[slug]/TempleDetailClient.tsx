"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  Globe,
  Info,
  Mail,
  MapPin,
  Maximize2,
  Navigation,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
  BookOpen,
  HelpCircle,
  ChevronDown,
  ArrowRight,
  Award,
} from "lucide-react";
import {
  getLocalizedPoojaDescription,
  getLocalizedPoojaTitle,
  getLocalizedTempleDescription,
  getLocalizedTempleHistory,
  getLocalizedTempleName,
  getLocalizedTempleSignificance,
  getLocalizedTempleVisitorGuidance,
  getRelatedPoojasForTemple,
  type Pooja,
  type Temple,
} from "@/lib/data";
import { useCatalog } from "@/features/catalog";
import { useI18n, useBookingModal } from "@/components/providers";
import { PoojaImage, TempleImage } from "@/components/common";
import { formatINR } from "@/lib/format";
import { trackViewContent, trackBookingStart } from "@/lib/meta-pixel";
import { trackPujaView, trackBookingCtaClick } from "@/lib/gtag";
import {
  getTempleFestivals,
  getTempleFaqs,
  getRelatedTemplesForTemple,
  getRelatedBlogsForTemple,
} from "@/lib/temple-content";
import type { BlogPost } from "@/lib/blog-data";

interface TempleDetailClientProps {
  initialTemple: Temple;
  initialPoojas: Pooja[];
  initialTemples?: Temple[];
  initialBlogs?: BlogPost[];
}

export default function TempleDetailClient({
  initialTemple,
  initialPoojas,
  initialTemples,
  initialBlogs,
}: TempleDetailClientProps) {
  const { temples: catalogTemples, poojas: catalogPoojas } = useCatalog();
  const { t, locale } = useI18n();
  const { openBooking } = useBookingModal();

  // Pick live temple record if updated by admin in real-time, else fallback to initial
  const temple = useMemo(() => {
    if (catalogTemples && catalogTemples.length > 0) {
      const match = catalogTemples.find((t) => t.slug === initialTemple.slug);
      if (match) return match;
    }
    return initialTemple;
  }, [catalogTemples, initialTemple]);

  useEffect(() => {
    if (temple) {
      trackViewContent({
        content_name: temple.name,
        content_ids: [temple.slug],
        content_type: "temple",
      });
      trackPujaView({
        slug: temple.slug,
        title: temple.name,
        category: "Temple",
      });
    }
  }, [temple]);

  const allPoojas = useMemo(() => {
    if (catalogPoojas && catalogPoojas.length > 0) return catalogPoojas;
    return initialPoojas;
  }, [catalogPoojas, initialPoojas]);

  const relatedPoojas = useMemo(() => {
    return getRelatedPoojasForTemple(temple, allPoojas);
  }, [temple, allPoojas]);

  const festivals = useMemo(() => getTempleFestivals(temple), [temple]);
  const faqs = useMemo(() => getTempleFaqs(temple), [temple]);

  const poolTemples = useMemo(() => {
    if (catalogTemples && catalogTemples.length > 0) return catalogTemples;
    return initialTemples || [];
  }, [catalogTemples, initialTemples]);

  const relatedTemples = useMemo(() => {
    return getRelatedTemplesForTemple(temple, poolTemples, 2);
  }, [temple, poolTemples]);

  const relatedBlogs = useMemo(() => {
    return getRelatedBlogsForTemple(temple, initialBlogs || [], 2);
  }, [temple, initialBlogs]);

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const displayName = getLocalizedTempleName(temple, locale);
  const displayDesc = getLocalizedTempleDescription(temple, locale);
  const displayHistory = getLocalizedTempleHistory(temple, locale);
  const displaySignificance = getLocalizedTempleSignificance(temple, locale);
  const displayGuidance = getLocalizedTempleVisitorGuidance(temple, locale);

  const allImages = useMemo(() => {
    const list: string[] = [];
    if (temple.image && temple.image.trim()) list.push(temple.image.trim());
    if (temple.gallery && Array.isArray(temple.gallery)) {
      temple.gallery.forEach((img) => {
        if (img && img.trim() && !list.includes(img.trim())) {
          list.push(img.trim());
        }
      });
    }
    return list;
  }, [temple]);

  const handleBookPuja = (pujaSlug: string, pujaTitle: string, price: number) => {
    trackBookingStart({
      content_name: pujaTitle,
      content_ids: [pujaSlug],
      value: price,
      currency: "INR",
    });
    trackBookingCtaClick({
      slug: pujaSlug,
      title: pujaTitle,
      location: temple.name,
    });
    openBooking(pujaSlug);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pt-20 sm:pt-32 md:pt-40 lg:pt-44 pb-24">
      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-saffron-100/90 py-3">
        <div className="container-px mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-ink-soft">
            <Link href="/" className="hover:text-saffron-700 transition-colors">
              {t("service.breadcrumbHome") || "Home"}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <Link href="/temples" className="hover:text-saffron-700 transition-colors">
              {t("nav.temples") || "Temples"}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="font-semibold text-ink line-clamp-1">{displayName}</span>
          </nav>
        </div>
      </div>

      <div className="container-px mx-auto max-w-6xl mt-6 sm:mt-8 space-y-8">
        {/* Hero Section Banner */}
        <div className="rounded-3xl border border-saffron-200/90 bg-white overflow-hidden shadow-card">
          <div className="relative h-64 sm:h-96 w-full bg-slate-950 group">
            <TempleImage
              src={temple.image}
              alt={displayName}
              priority={true}
              className="h-full w-full"
              imgClassName="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent pointer-events-none" />

            {/* Top Badges */}
            <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-auto">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 backdrop-blur-md px-3 py-1 text-xs font-bold text-white border border-white/10 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-saffron-400" />
                <span>{t("temples.verifiedShrine") || "Verified Sacred Shrine"}</span>
              </div>

              {temple.image && (
                <button
                  type="button"
                  onClick={() => setPreviewImage(temple.image || null)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-bold text-white border border-white/20 shadow-xs hover:bg-white/30 transition-all cursor-pointer"
                  title="View Photo"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">View Photo</span>
                </button>
              )}
            </div>

            {/* Bottom Info Overlay */}
            <div className="absolute bottom-5 left-5 right-5 z-10 space-y-2 pointer-events-auto">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-saffron-500/90 text-white px-2.5 py-0.5 text-xs font-bold shadow-xs">
                  <Flame className="h-3 w-3" />
                  <span>{temple.deity}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/50 text-slate-200 backdrop-blur-xs px-2.5 py-0.5 text-xs font-medium">
                  <MapPin className="h-3 w-3 text-saffron-400" />
                  <span>
                    {temple.city}, {temple.state}
                  </span>
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-md">
                {displayName}
              </h1>

              {/* Alternative Language Names */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-amber-200/90">
                {temple.hindiName && locale !== "hi" && <span>हिन्दी: {temple.hindiName}</span>}
                {temple.teluguName && locale !== "te" && <span>తెలుగు: {temple.teluguName}</span>}
                {temple.tamilName && locale !== "ta" && <span>தமிழ்: {temple.tamilName}</span>}
              </div>
            </div>
          </div>

          {/* Quick Highlight Cards Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-saffron-100 bg-cream/40 border-t border-saffron-100">
            {/* 1. Darshan Timings */}
            <div className="p-4 sm:p-5 space-y-1">
              <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-saffron-600" />
                <span>{t("temples.timings") || "Darshan Timings"}</span>
              </span>
              <p className="text-xs sm:text-sm font-bold text-ink leading-tight">
                {temple.timings || "Open for Morning & Evening Aarti"}
              </p>
            </div>

            {/* 2. Visiting Days */}
            <div className="p-4 sm:p-5 space-y-1">
              <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-saffron-600" />
                <span>{t("temples.openingDays") || "Open Days"}</span>
              </span>
              <p className="text-xs sm:text-sm font-bold text-ink leading-tight">
                {temple.openingDays || "Open all 7 days"}
              </p>
            </div>

            {/* 3. Primary Deity */}
            <div className="p-4 sm:p-5 space-y-1">
              <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-saffron-600" />
                <span>{t("temples.deity") || "Principal Deity"}</span>
              </span>
              <p className="text-xs sm:text-sm font-bold text-ink leading-tight">
                {temple.deity}
              </p>
            </div>

            {/* 4. Directions Link */}
            <div className="p-4 sm:p-5 flex flex-col justify-center">
              {temple.mapUrl ? (
                <a
                  href={temple.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs py-2 px-3 shadow-xs transition-colors"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>{t("temples.getDirections") || "Get Directions"}</span>
                </a>
              ) : (
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-saffron-600" />
                    <span>{t("temples.location") || "Location"}</span>
                  </span>
                  <p className="text-xs font-bold text-ink leading-tight">
                    {temple.city}, {temple.state}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2-Column Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* ── Main Column (2/3 width) ── */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview & Spiritual Description */}
            <section className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-saffron-600" />
                <span>About {displayName}</span>
              </h2>
              <p className="text-xs sm:text-sm text-ink-soft leading-relaxed whitespace-pre-line">
                {displayDesc}
              </p>
            </section>

            {/* Temple History & Background */}
            {displayHistory && (
              <section className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card space-y-4">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-saffron-600" />
                  <span>{t("temples.history") || "Temple History & Antiquity"}</span>
                </h2>
                <div className="text-xs sm:text-sm text-ink-soft leading-relaxed whitespace-pre-line bg-amber-50/40 rounded-2xl p-4 sm:p-5 border border-amber-200/60">
                  {displayHistory}
                </div>
              </section>
            )}

            {/* Spiritual Significance & Traditions */}
            {displaySignificance && (
              <section className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card space-y-4">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
                  <Flame className="h-5 w-5 text-saffron-600" />
                  <span>{t("temples.significance") || "Religious Significance & Lore"}</span>
                </h2>
                <div className="text-xs sm:text-sm text-ink-soft leading-relaxed whitespace-pre-line bg-saffron-50/40 rounded-2xl p-4 sm:p-5 border border-saffron-200/60">
                  {displaySignificance}
                </div>
              </section>
            )}

            {/* Sacred Festivals Celebrated Here */}
            {festivals.length > 0 && (
              <section className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card space-y-4">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-saffron-600" />
                  <span>Sacred Festivals & Celebrations</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {festivals.map((fest, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-saffron-100 bg-saffron-50/30 p-3 text-xs sm:text-sm font-medium text-ink shadow-2xs"
                    >
                      <Sparkles className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <span className="leading-snug">{fest}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Devotee Visitor Guidance & Rules */}
            {displayGuidance && (
              <section className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card space-y-4">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
                  <Info className="h-5 w-5 text-saffron-600" />
                  <span>{t("temples.guidance") || "Visitor Guidance & Etiquette"}</span>
                </h2>
                <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200/80">
                  {displayGuidance}
                </div>
              </section>
            )}

            {/* Booking Information & Devotee Journey */}
            <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/40 via-white to-amber-50/30 p-6 sm:p-8 shadow-card space-y-4">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wider">
                <Award className="h-4 w-4 text-emerald-600" />
                <span>Sanctum Seva Guarantee</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                How Online Puja at {displayName} Works
              </h2>
              <p className="text-xs sm:text-sm text-ink-soft leading-relaxed">
                Devotees unable to travel to {temple.city} can experience authentic Vedic ceremonies performed inside this holy shrine. Authorized Shastri Ji invokes your family gotra and names in the sacred Sankalp, followed by live streaming / HD video proof and consecrated prasad delivery directly to your home.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl border border-emerald-100 bg-white p-3 text-xs text-ink font-medium shadow-2xs">
                  ✅ 100% Inside Sanctum Performance
                </div>
                <div className="rounded-xl border border-emerald-100 bg-white p-3 text-xs text-ink font-medium shadow-2xs">
                  ✅ Family Gotra & Name Sankalp
                </div>
                <div className="rounded-xl border border-emerald-100 bg-white p-3 text-xs text-ink font-medium shadow-2xs">
                  ✅ Sacred Prasad Shipped to Home
                </div>
              </div>
            </section>

            {/* Sacred Photo Gallery */}
            {allImages.length > 0 && (
              <section className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-ink flex items-center gap-2">
                    <Maximize2 className="h-5 w-5 text-saffron-600" />
                    <span>{t("temples.gallery") || "Temple Gallery"}</span>
                  </h2>
                  <span className="text-xs font-semibold text-ink-soft">
                    {allImages.length} Photographs
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {allImages.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      onClick={() => setPreviewImage(imgUrl)}
                      className="group/img relative h-36 sm:h-44 rounded-2xl overflow-hidden bg-slate-900 border border-saffron-100 cursor-pointer shadow-xs hover:shadow-md transition-all"
                    >
                      <TempleImage
                        src={imgUrl}
                        alt={`${displayName} - Photo ${idx + 1}`}
                        className="h-full w-full"
                        imgClassName="group-hover/img:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/30 transition-colors flex items-center justify-center">
                        <Maximize2 className="h-5 w-5 text-white opacity-0 group-hover/img:opacity-100 transition-opacity drop-shadow-md" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Frequently Asked Questions (FAQ) */}
            {faqs.length > 0 && (
              <section className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card space-y-4">
                <div className="flex items-center gap-2 text-saffron-800 font-bold text-xs uppercase tracking-wider">
                  <HelpCircle className="h-4 w-4 text-saffron-600" />
                  <span>Devotee Inquiries</span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Frequently Asked Questions About {displayName}
                </h2>
                <div className="space-y-3 pt-2">
                  {faqs.map((f, idx) => (
                    <details
                      key={idx}
                      className="group rounded-2xl border border-saffron-100 bg-saffron-50/20 p-4 transition-all open:bg-saffron-50/50 open:border-saffron-300"
                    >
                      <summary className="flex cursor-pointer items-center justify-between gap-3 font-bold text-sm text-slate-900 list-none select-none">
                        <span>{f.question}</span>
                        <ChevronDown className="h-4 w-4 text-saffron-600 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                      </summary>
                      <p className="mt-2.5 pt-2.5 border-t border-saffron-100 text-xs sm:text-sm text-ink-soft leading-relaxed">
                        {f.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Related Sacred Temples */}
            {relatedTemples.length > 0 && (
              <section className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-saffron-600" />
                    <span>Other Sacred Holy Kshetras</span>
                  </h2>
                  <Link
                    href="/temples"
                    className="text-xs font-bold text-saffron-700 hover:text-saffron-800 transition-colors flex items-center gap-1"
                  >
                    <span>View All Temples</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedTemples.map((rt) => (
                    <Link
                      key={rt.slug}
                      href={`/temples/${rt.slug}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-saffron-100 bg-cream/20 p-3 hover:border-saffron-400 hover:bg-saffron-50/50 transition-all"
                    >
                      <div className="relative h-16 w-16 rounded-xl overflow-hidden shrink-0 border border-saffron-200 bg-slate-900">
                        <TempleImage
                          src={rt.image}
                          alt={rt.name}
                          className="h-full w-full"
                          imgClassName="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold text-saffron-800 uppercase tracking-wider block">
                          {rt.city}, {rt.state}
                        </span>
                        <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-saffron-700 transition-colors truncate">
                          {rt.name}
                        </h3>
                        <span className="text-[11px] text-ink-soft block truncate mt-0.5">
                          {rt.deity}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Related Blog Guides */}
            {relatedBlogs.length > 0 && (
              <section className="rounded-3xl border border-saffron-200/80 bg-white p-6 sm:p-8 shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-saffron-600" />
                    <span>Devotional Guides & Articles</span>
                  </h2>
                  <Link
                    href="/blog"
                    className="text-xs font-bold text-saffron-700 hover:text-saffron-800 transition-colors flex items-center gap-1"
                  >
                    <span>Read Devotional Blog</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedBlogs.map((b) => (
                    <Link
                      key={b.slug}
                      href={`/blog/${b.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-saffron-100 bg-cream/20 p-4 hover:border-saffron-400 hover:bg-saffron-50/50 transition-all"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-saffron-800 uppercase tracking-wider block mb-1">
                          {b.category} • {b.readTime}
                        </span>
                        <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-saffron-700 transition-colors line-clamp-2 leading-snug">
                          {b.title}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-saffron-600 pt-3 border-t border-saffron-100 mt-3">
                        <span>Read Guide</span>
                        <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* ── Sidebar Column (1/3 width) ── */}
          <div className="space-y-6">
            {/* Contact & Location Card */}
            <div className="rounded-3xl border border-saffron-200/80 bg-white p-6 shadow-card space-y-4">
              <h3 className="font-display text-base font-bold text-ink pb-2 border-b border-saffron-100 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-saffron-600" />
                <span>Temple Location & Contact</span>
              </h3>

              <div className="space-y-3 text-xs">
                {temple.address && (
                  <div>
                    <span className="font-bold text-ink-soft block uppercase tracking-wider text-[10px]">
                      Full Address
                    </span>
                    <p className="font-medium text-ink mt-0.5">{temple.address}</p>
                    {temple.pincode && (
                      <span className="text-ink-soft text-[11px]">PIN: {temple.pincode}</span>
                    )}
                  </div>
                )}

                {temple.mapUrl && (
                  <div className="pt-1">
                    <a
                      href={temple.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-saffron-300 bg-saffron-50/70 hover:bg-saffron-100 text-saffron-800 font-bold text-xs py-2.5 transition-colors cursor-pointer"
                    >
                      <Navigation className="h-3.5 w-3.5 text-saffron-600" />
                      <span>{t("temples.getDirections") || "Get Directions"}</span>
                      <ExternalLink className="h-3 w-3 text-saffron-500" />
                    </a>
                  </div>
                )}

                {temple.contactPhone && (
                  <div className="pt-2 border-t border-saffron-100">
                    <span className="font-bold text-ink-soft block uppercase tracking-wider text-[10px]">
                      {t("temples.helpline") || "Temple Helpline"}
                    </span>
                    <a
                      href={`tel:${temple.contactPhone}`}
                      className="inline-flex items-center gap-1.5 font-bold text-saffron-700 hover:text-saffron-800 mt-0.5"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      <span>{temple.contactPhone}</span>
                    </a>
                  </div>
                )}

                {temple.contactEmail && (
                  <div className="pt-2 border-t border-saffron-100">
                    <span className="font-bold text-ink-soft block uppercase tracking-wider text-[10px]">
                      Email
                    </span>
                    <a
                      href={`mailto:${temple.contactEmail}`}
                      className="inline-flex items-center gap-1.5 font-medium text-saffron-700 hover:text-saffron-800 mt-0.5"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>{temple.contactEmail}</span>
                    </a>
                  </div>
                )}

                {temple.officialWebsite && (
                  <div className="pt-2 border-t border-saffron-100">
                    <span className="font-bold text-ink-soft block uppercase tracking-wider text-[10px]">
                      {t("temples.officialWebsite") || "Official Trust Website"}
                    </span>
                    <a
                      href={temple.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-saffron-700 hover:text-saffron-800 mt-0.5 break-all"
                    >
                      <Globe className="h-3.5 w-3.5 shrink-0" />
                      <span className="line-clamp-1">{temple.officialWebsite.replace(/^https?:\/\//, "")}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Sacred Pujas Performed Here Card */}
            <div className="rounded-3xl border border-saffron-200/80 bg-white p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-saffron-100">
                <h3 className="font-display text-base font-bold text-ink flex items-center gap-2">
                  <Flame className="h-4 w-4 text-saffron-600" />
                  <span>{t("temples.relatedPujas") || "Pujas Performed Here"}</span>
                </h3>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {relatedPoojas.length} Available
                </span>
              </div>

              {relatedPoojas.length === 0 ? (
                <div className="text-center py-4 space-y-3">
                  <p className="text-xs text-ink-soft">
                    Explore all available consecrated rituals in our full Vedic catalog.
                  </p>
                  <Link
                    href="/book"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-saffron-600 text-white font-bold text-xs py-2 px-4 shadow-sm hover:bg-saffron-700 transition-colors"
                  >
                    View All Pujas →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {relatedPoojas.map((puja) => {
                    const pTitle = getLocalizedPoojaTitle(puja, locale);
                    const pDesc = getLocalizedPoojaDescription(puja, locale);

                    return (
                      <div
                        key={puja.slug}
                        className="rounded-2xl border border-saffron-200/80 bg-cream/20 p-3.5 hover:bg-saffron-50/50 transition-all space-y-2.5"
                      >
                        <div className="flex items-start gap-3">
                          <Link
                            href={`/puja/${puja.slug}`}
                            aria-label={`View ${pTitle}`}
                            className="relative h-14 w-14 rounded-xl overflow-hidden shrink-0 border border-saffron-200 bg-slate-900 block cursor-pointer transition-transform hover:scale-105"
                          >
                            <PoojaImage
                              src={puja.imageUrl}
                              alt={pTitle}
                              className="h-full w-full"
                              fallbackSize="sm"
                              showBrandText={false}
                            />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <Link
                              href={`/puja/${puja.slug}`}
                              className="font-bold text-xs text-ink hover:text-saffron-700 line-clamp-2 leading-snug break-words block transition-colors"
                            >
                              {pTitle}
                            </Link>
                            <p className="text-[11px] text-ink-soft line-clamp-1 mt-0.5">
                              {pDesc}
                            </p>
                            <span className="text-xs font-extrabold text-saffron-700 block mt-1">
                              {formatINR(puja.price)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Link
                            href={`/puja/${puja.slug}`}
                            className="flex-1 inline-flex items-center justify-center rounded-xl border border-saffron-300 bg-white hover:bg-saffron-50 text-saffron-900 font-bold text-xs py-2 transition-all text-center"
                          >
                            Details
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleBookPuja(puja.slug, pTitle, puja.price)}
                            className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 hover:from-saffron-600 hover:to-saffron-700 text-white font-bold text-xs py-2 shadow-xs transition-all cursor-pointer"
                          >
                            <span>{t("temples.bookPuja") || "Book Now"}</span>
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Devotee Assurances Box */}
            <div className="rounded-3xl border border-emerald-200/80 bg-emerald-50/60 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Direct Sanctum Coordination</span>
              </div>
              <p className="text-[11px] text-emerald-900/80 leading-relaxed">
                All rituals are performed directly inside the sacred temple complex by verified local Vedic Pandits. Your Sankalp is recited with your family gotra and names.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Photo Preview Modal */}
      {previewImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn"
          onClick={() => setPreviewImage(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors cursor-pointer"
            aria-label="Close photo preview"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="relative h-[80vh] max-w-4xl w-full overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={previewImage}
              alt="Temple Full View"
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-contain rounded-2xl mx-auto"
              unoptimized
            />
          </div>
        </div>
      )}
    </div>
  );
}

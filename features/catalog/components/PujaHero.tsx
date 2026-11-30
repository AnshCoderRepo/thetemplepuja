"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Sparkles,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Clock,
  Video,
  MapPin,
  ExternalLink,
  Camera,
  Star,
  Users,
} from "lucide-react";
import { useBookingModal, useI18n } from "@/components/providers";
import { ImagePreviewModal, LanguageToggle, PoojaImage } from "@/components/common";
import {
  type Pooja,
  type Temple,
  getLocalizedPoojaTitle,
  getPoojaBannerImage,
  getPoojaSchedule,
  isPoojaLiveStreamAvailable,
  getLocalizedTempleName,
} from "@/lib/data";
import { formatINR } from "@/lib/format";
import { trackBookingStart } from "@/lib/meta-pixel";
import { trackBookingCtaClick } from "@/lib/gtag";
import type { PujaContentDetails } from "@/lib/puja-content";

interface PujaHeroProps {
  pooja: Pooja;
  content: PujaContentDetails;
  temple?: Temple | null;
}

export default function PujaHero({ pooja, content, temple }: PujaHeroProps) {
  const { locale, t } = useI18n();
  const { openBooking } = useBookingModal();
  const [previewOpen, setPreviewOpen] = useState(false);

  const locTitle = getLocalizedPoojaTitle(pooja, locale);
  const bannerImage = getPoojaBannerImage(pooja);
  const schedule = getPoojaSchedule(pooja);
  const hasLiveStream = isPoojaLiveStreamAvailable(pooja);
  const isHome = pooja.type === "home";

  const handleBookNow = () => {
    trackBookingStart({
      content_name: locTitle || pooja.title,
      content_ids: [pooja.slug],
      value: pooja.price,
      currency: "INR",
    });
    trackBookingCtaClick({
      slug: pooja.slug,
      title: locTitle || pooja.title,
      location: temple ? temple.name : "Vedic Seva",
    });
    openBooking(pooja.slug);
  };

  const customBadgeText =
    pooja.showBadge !== false && pooja.badge && pooja.badge.trim()
      ? pooja.badge.trim()
      : null;

  const headerBadge =
    customBadgeText ||
    (pooja.category
      ? pooja.category
      : isHome
      ? locale === "hi"
        ? "गृह पूजा"
        : "Home Puja"
      : locale === "hi"
      ? "वैदिक पूजा"
      : "Vedic Puja");

  return (
    <div className="relative overflow-hidden rounded-3xl border border-saffron-200/90 bg-gradient-to-b from-white via-saffron-50/20 to-white p-5 sm:p-8 lg:p-10 shadow-card">
      {/* Decorative divine glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-saffron-300/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />

      {/* Top Breadcrumb & Language Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-soft pb-6 border-b border-saffron-100/80">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-saffron-700 transition-colors font-medium">
            {t("service.breadcrumbHome") || "Home"}
          </Link>
          <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
          <Link href="/book" className="hover:text-saffron-700 transition-colors font-medium">
            {t("service.breadcrumbPoojas") || "Sacred Pujas"}
          </Link>
          <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
          <span className="font-bold text-ink truncate max-w-xs">{locTitle}</span>
        </nav>
        <LanguageToggle />
      </div>

      {/* Main Grid: Left Banner & Right Details */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* ── Left Column: Sacred Image & Live Badge ── */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-saffron-200/90 shadow-soft bg-slate-950 group">
            <PoojaImage
              src={bannerImage}
              alt={locTitle}
              priority={true}
              fallbackSize="lg"
              onClick={() => {
                if (bannerImage) setPreviewOpen(true);
              }}
              imgClassName="cursor-pointer transition-transform duration-500 group-hover:scale-[1.03]"
            />

            {/* Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />

            {/* Top Badges */}
            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white backdrop-blur border border-white/20">
                <Sparkles className="h-3 w-3 text-saffron-400" />
                <span>{headerBadge}</span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/60 hover:bg-black/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur border border-white/25 transition-all cursor-pointer"
                  title="View Photo"
                >
                  <Camera className="h-3.5 w-3.5 text-amber-300" />
                  <span>Gallery</span>
                </button>
                {hasLiveStream && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur shadow-xs">
                    <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                    <span>Live Darshan</span>
                  </span>
                )}
              </div>
            </div>

            {/* Bottom Info on Banner */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white space-y-1">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 text-base backdrop-blur border border-white/20">
                  {pooja.emoji || "🪔"}
                </span>
                <span className="text-[11px] font-bold text-amber-200 tracking-wide uppercase">
                  {isHome
                    ? locale === "hi"
                      ? "🏡 गृह पूजा • घर पर पुरोहित जी"
                      : "🏡 Home Puja • Devotee's Doorstep"
                    : getLocalizedTempleName(temple, locale)}
                </span>
              </div>
            </div>
          </div>

          {/* Live Stream Notice if Available */}
          {hasLiveStream && pooja.liveStreamUrl && (
            <a
              href={pooja.liveStreamUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold shadow-md shadow-red-600/20 hover:scale-[1.01] transition-all"
            >
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                </span>
                <span className="text-xs font-bold uppercase tracking-wider">
                  Live Ceremony Broadcast Link
                </span>
              </div>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}

          {/* Sacred Trust Guarantee Box */}
          <div className="rounded-2xl border border-saffron-200/90 bg-white p-4 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-saffron-100 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-900 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-saffron-600 shrink-0" />
                Vedic Seva Assurances
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                100% Certified
              </span>
            </div>
            <ul className="grid grid-cols-2 gap-2 text-xs text-ink font-medium">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Live Gotra Sankalp</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>HD Video Proof</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Blessed Prasad Delivery</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Verified Purohit</span>
              </li>
            </ul>
          </div>
        </div>

        {/* ── Right Column: Title, Details, Specs & Booking CTAs ── */}
        <div className="lg:col-span-7 space-y-6">
          {/* Eyebrow & Ratings */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-950">
              <Star className="h-3.5 w-3.5 text-amber-600 fill-amber-500" />
              <span>4.9 / 5.0 (500+ Devotee Reviews)</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full">
              <Users className="h-3.5 w-3.5 text-emerald-600" />
              <span>10,800+ Devotees Served</span>
            </span>
          </div>

          {/* Primary SEO H1 */}
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {content.h1Title}
          </h1>

          {/* Intro Description */}
          <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
            {content.intro}
          </p>

          {/* Quick Specifications Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {pooja.duration && (
              <div className="rounded-xl border border-saffron-100 bg-saffron-50/40 p-3">
                <span className="text-[11px] font-bold text-saffron-900 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-saffron-600" />
                  Duration
                </span>
                <span className="mt-1 block text-xs sm:text-sm font-semibold text-ink">
                  {pooja.duration}
                </span>
              </div>
            )}

            {pooja.bestMuhurat && (
              <div className="rounded-xl border border-saffron-100 bg-saffron-50/40 p-3">
                <span className="text-[11px] font-bold text-saffron-900 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-saffron-600" />
                  Best Muhurat
                </span>
                <span className="mt-1 block text-xs sm:text-sm font-semibold text-ink">
                  {pooja.bestMuhurat}
                </span>
              </div>
            )}

            <div className="rounded-xl border border-saffron-100 bg-saffron-50/40 p-3">
              <span className="text-[11px] font-bold text-saffron-900 flex items-center gap-1">
                {isHome ? <MapPin className="h-3.5 w-3.5 text-saffron-600" /> : <Video className="h-3.5 w-3.5 text-saffron-600" />}
                Seva Mode
              </span>
              <span className="mt-1 block text-xs sm:text-sm font-semibold text-ink">
                {isHome ? "Doorstep Visit" : "Online & Live Stream"}
              </span>
            </div>
          </div>

          {/* Price & Primary CTA Bar */}
          <div className="rounded-2xl border-2 border-saffron-300/80 bg-gradient-to-r from-saffron-50/60 via-amber-50/50 to-orange-50/40 p-5 sm:p-6 shadow-soft space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-saffron-800">
                  Starting Seva Dakshina
                </span>
                <div className="flex items-baseline gap-2.5 mt-0.5">
                  <span className="text-3xl sm:text-4xl font-extrabold text-saffron-950">
                    {formatINR(pooja.price)}
                  </span>
                  {pooja.originalPrice && pooja.originalPrice > pooja.price && (
                    <span className="text-sm font-medium text-ink-soft/60 line-through">
                      {formatINR(pooja.originalPrice)}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                    All Samagri Included
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleBookNow}
                  className="btn-primary text-sm sm:text-base font-bold py-3.5 px-7 shadow-md hover:shadow-lg transition-all text-center"
                >
                  {pooja.ctaText || "Book Puja Now"}
                </button>
                <a
                  href="#packages"
                  className="btn-ghost text-xs sm:text-sm font-bold py-3 px-4 text-center border border-saffron-300 hover:bg-saffron-100/50 rounded-xl transition-all"
                >
                  View Packages
                </a>
              </div>
            </div>

            <p className="text-[11px] text-ink-soft flex items-center gap-1.5 pt-1 border-t border-saffron-200/60">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>
                100% Secure Checkout via Razorpay • Full family Gotra & Name Sankalp included.
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Image Preview Modal */}
      {previewOpen && bannerImage && (
        <ImagePreviewModal
          isOpen={previewOpen}
          onClose={() => setPreviewOpen(false)}
          imageUrl={bannerImage}
          title={locTitle}
        />
      )}
    </div>
  );
}

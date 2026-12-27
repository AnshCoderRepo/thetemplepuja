"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Star, Sparkles, Clock, Calendar, CheckCircle2, ArrowRight } from "lucide-react";
import { useI18n } from "@/components/providers";
import { useCatalog } from "@/features/catalog";
import { useUpcomingFestivals } from "@/features/festivals";
import {
  getLocalizedFestivalBadge,
  getLocalizedFestivalCountdown,
  getLocalizedFestivalCta,
  getLocalizedFestivalName,
  getLocalizedFestivalSecondaryCta,
  getLocalizedFestivalSubtitle,
  getLocalizedFestivalTitle,
  getLocalizedPoojaTitle,
  getPoojaSchedule,
  isPoojaActive,
  isPoojaInHero,
  isPoojaInHeroCard,
  type FestivalEvent,
  type Pooja,
} from "@/lib/data";
import { getCatalogSiteContent } from "@/lib/catalog";

const TICKER_ITEMS_MAP: Record<string, { icon: string; label: string }[]> = {
  hi: [
    { icon: "🙏", label: "प्रामाणिक वैदिक पूजा सेवाएं" },
    { icon: "🪔", label: "प्रमाणित पंडित जी बुक करें" },
    { icon: "📅", label: "सुगम ऑनलाइन पूजा बुकिंग" },
    { icon: "🔔", label: "लाइव पूजा दर्शन" },
    { icon: "🛕", label: "पवित्र मंदिर दर्शन" },
    { icon: "📦", label: "प्रसाद होम डिलीवरी" },
    { icon: "📞", label: "बुकिंग सहायता" },
  ],
  te: [
    { icon: "🙏", label: "ప్రామాణిక వేద పూజా సేవలు" },
    { icon: "🪔", label: "ధృవీకరించబడిన పండితుల బుకింగ్" },
    { icon: "📅", label: "సులభమైన ఆన్‌లైన్ పూజా బుకింగ్" },
    { icon: "🔔", label: "లైవ్ పూజా దర్శనం" },
    { icon: "🛕", label: "పవిత్ర దేవాలయాలు" },
    { icon: "📦", label: "ప్రసాదం డెలివరీ" },
    { icon: "📞", label: "బుకింగ్ సహాయం" },
  ],
  ta: [
    { icon: "🙏", label: "வேத முறை பூசை சேவைகள்" },
    { icon: "🪔", label: "அங்கீகரிக்கப்பட்ட பண்டிதர் முன்பதிவு" },
    { icon: "📅", label: "எளிய ஆன்லைன் பூசை முன்பதிவு" },
    { icon: "🔔", label: "நேரலை பூசை தரிசனம்" },
    { icon: "🛕", label: "புனித திருத்தலங்கள்" },
    { icon: "📦", label: "பிரசாதம் விநியோகம்" },
    { icon: "📞", label: "முன்பதிவு உதவி" },
  ],
  en: [
    { icon: "🙏", label: "Authentic Vedic Puja Services" },
    { icon: "🪔", label: "Book Verified Panditji" },
    { icon: "📅", label: "Convenient Online Puja Booking" },
    { icon: "🔔", label: "Live Puja Access" },
    { icon: "🛕", label: "Explore Sacred Temples" },
    { icon: "📦", label: "Prasad Delivery" },
    { icon: "📞", label: "Booking Assistance" },
  ],
};

const PANDIT_STATUS: Record<string, string> = {
  hi: "प्रमाणित",
  te: "సర్టిఫైడ్",
  ta: "சான்றளிக்கப்பட்ட",
  en: "Certified",
};

const STATS_LABELS: Record<string, { devotees: string; pandits: string; temples: string; rating: string }> = {
  hi: {
    devotees: "व्यक्तिगत संकल्प",
    pandits: "प्रमाणित पंडित",
    temples: "सहयोगी मंदिर",
    rating: "औसत रेटिंग",
  },
  te: {
    devotees: "వ్యక్తిగత సంకల్పం",
    pandits: "ధృవీకరించబడిన పండితులు",
    temples: "భాగస్వామ్య దేవాలయాలు",
    rating: "సగటు రేటింగ్",
  },
  ta: {
    devotees: "தனிப்பயன் சங்கல்பம்",
    pandits: "சரிபார்க்கப்பட்ட பண்டிதர்கள்",
    temples: "இணைப்பு கோயில்கள்",
    rating: "சராசரி மதிப்பீடு",
  },
  en: {
    devotees: "Personalized Sankalp",
    pandits: "Verified Pandits",
    temples: "Partner Temples",
    rating: "Average Rating",
  },
};

export default function Hero() {
  const router = useRouter();
  const { festivals, hasFestivals, loaded } = useUpcomingFestivals();
  const { poojas, temples, testimonials } = useCatalog();
  const { locale, t } = useI18n();

  const [siteContent, setSiteContent] = useState(() => getCatalogSiteContent());

  useEffect(() => {
    const handleUpdate = () => {
      setSiteContent(getCatalogSiteContent());
    };
    window.addEventListener("catalog-updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("catalog-updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [, startTransition] = useTransition();

  // Reset index if festivals change
  useEffect(() => {
    if (currentIndex >= festivals.length && festivals.length > 0) {
      setCurrentIndex(0);
    }
  }, [festivals.length, currentIndex]);

  // Autoplay carousel every 7 seconds when not paused
  useEffect(() => {
    if (!hasFestivals || festivals.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      startTransition(() => {
        setCurrentIndex((prev) => (prev + 1) % festivals.length);
      });
    }, 7000);

    return () => clearInterval(interval);
  }, [hasFestivals, festivals.length, isPaused]);

  const activeFestival = hasFestivals ? festivals[currentIndex] : null;

  const handlePrev = () => {
    if (!hasFestivals || festivals.length <= 1) return;
    startTransition(() => {
      setCurrentIndex((prev) => (prev === 0 ? festivals.length - 1 : prev - 1));
    });
  };

  const handleNext = () => {
    if (!hasFestivals || festivals.length <= 1) return;
    startTransition(() => {
      setCurrentIndex((prev) => (prev + 1) % festivals.length);
    });
  };

  // Active pujas dynamically filtered by admin display placement settings
  const heroRitualPoojas: Pooja[] = poojas.filter(isPoojaInHero);
  const baseHeroCardPoojas: Pooja[] = poojas.filter(isPoojaInHeroCard);

  // If admin designated a featured puja for the hero, prioritize it at the top of hero cards
  const featuredPujaSlug = siteContent?.hero?.featuredPujaSlug;
  const featuredPooja = featuredPujaSlug
    ? poojas.find((p) => p.slug === featuredPujaSlug && isPoojaActive(p))
    : null;
  const heroCardPoojas: Pooja[] = featuredPooja
    ? [featuredPooja, ...baseHeroCardPoojas.filter((p) => p.slug !== featuredPooja.slug)]
    : baseHeroCardPoojas;

  const [heroCardIndex, setHeroCardIndex] = useState(0);

  // Reset card index if heroCardPoojas change
  useEffect(() => {
    if (heroCardIndex >= heroCardPoojas.length && heroCardPoojas.length > 0) {
      setHeroCardIndex(0);
    }
  }, [heroCardPoojas.length, heroCardIndex]);

  // Autoplay hero card cycling every 6 seconds if multiple pujas are enabled
  useEffect(() => {
    if (heroCardPoojas.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setHeroCardIndex((prev) => (prev + 1) % heroCardPoojas.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [heroCardPoojas.length, isPaused]);

  const currentHeroCardPooja =
    heroCardPoojas.length > 0
      ? heroCardPoojas[heroCardIndex] || heroCardPoojas[0]
      : null;
  const currentHeroCardSchedule = currentHeroCardPooja
    ? getPoojaSchedule(currentHeroCardPooja)
    : null;

  const handlePrimaryCta = () => {
    if (currentHeroCardPooja) {
      router.push(`/book/${currentHeroCardPooja.slug}`);
      return;
    }
    if (heroRitualPoojas[0]) {
      router.push(`/book/${heroRitualPoojas[0].slug}`);
      return;
    }
    const defaultPooja = poojas.find(isPoojaActive);
    if (defaultPooja) {
      router.push(`/book/${defaultPooja.slug}`);
      return;
    }
    router.push("/book");
  };

  // Background visual image: White Marble Lord Ganesha sanctum as the hero backdrop
  const heroBackground = "/hero-ganesha-marble.jpg";

  const tickerItems =
    siteContent?.announcementStrip?.items && siteContent.announcementStrip.items.length > 0
      ? siteContent.announcementStrip.items.map((item) => {
          const locText =
            locale === "hi"
              ? item.hindiLabel || item.label
              : locale === "te"
              ? item.teluguLabel || item.label
              : locale === "ta"
              ? item.tamilLabel || item.label
              : item.label;
          return {
            icon: item.icon || "🙏",
            label: locText || item.label,
          };
        })
      : TICKER_ITEMS_MAP[locale] || TICKER_ITEMS_MAP.en;
  const statsLabels = STATS_LABELS[locale] || STATS_LABELS.en;

  const activeTemples = temples.filter((t) => t.active !== false);
  const templeCount = activeTemples.length > 0 ? `${activeTemples.length}+` : "6+";

  const activeTestimonials = testimonials.filter((t) => t.active !== false);
  const avgRating =
    activeTestimonials.length > 0
      ? (
          activeTestimonials.reduce((sum, item) => sum + (item.rating || 5), 0) /
          activeTestimonials.length
        ).toFixed(1)
      : "5.0";

  // Localized texts with high-quality regional fallbacks or admin CMS overrides
  const fallbackBadge =
    (locale === "hi"
      ? siteContent?.hero?.hindiBadgeText
      : locale === "te"
      ? siteContent?.hero?.teluguBadgeText
      : locale === "ta"
      ? siteContent?.hero?.tamilBadgeText
      : siteContent?.hero?.badgeText) ||
    siteContent?.hero?.badgeText ||
    (locale === "hi"
      ? "🪔 प्रामाणिक वैदिक पूजा सेवाएं"
      : locale === "te"
      ? "🪔 ప్రామాణిక వేద పూజా సేవలు"
      : locale === "ta"
      ? "🪔 வேத முறை பூசை சேவைகள்"
      : "🪔 Authentic Vedic Puja Services");

  const fallbackTitle =
    (locale === "hi"
      ? siteContent?.hero?.hindiTitle
      : locale === "te"
      ? siteContent?.hero?.teluguTitle
      : locale === "ta"
      ? siteContent?.hero?.tamilTitle
      : siteContent?.hero?.title) ||
    siteContent?.hero?.title ||
    (locale === "hi"
      ? "घर पर पाएं प्रभु का पावन आशीर्वाद"
      : locale === "te"
      ? "మీ ఇంటికి దైవిక ఆశీస్సులు"
      : locale === "ta"
      ? "உங்கள் இல்லத்திற்கே இறையருள்"
      : "Bring the Divine Home");

  const fallbackSubtitle =
    (locale === "hi"
      ? siteContent?.hero?.hindiSubtitle
      : locale === "te"
      ? siteContent?.hero?.teluguSubtitle
      : locale === "ta"
      ? siteContent?.hero?.tamilSubtitle
      : siteContent?.hero?.subtitle) ||
    siteContent?.hero?.subtitle ||
    (locale === "hi"
      ? "प्रमाणित वैदिक पंडितों से ऑनलाइन पूजा बुक करें — रुद्राभिषेक, सत्यनारायण कथा, महामृत्युंजय जाप और पावन मंदिर अनुष्ठान। व्यक्तिगत संकल्प और घर तक पावन प्रसाद।"
      : locale === "te"
      ? "రుద్రాభిషేకం, సత్యనారాయణ వ్రతం మరియు మహా మృత్యుంజయ జపం కోసం ధృవీకరించబడిన పండితులతో ఆన్‌లైన్ పూజా బుకింగ్. పవిత్ర సంకల్పం మరియు ప్రసాదం."
      : locale === "ta"
      ? "ருத்ராபிஷேகம், சத்யநாராயண பூஜை மற்றும் மகா மிருத்யுஞ்சய ஜபம் ஆகியவற்றிற்கான ஆன்லைன் பூஜை முன்பதிவு. நேரடி சங்கல்பம் மற்றும் பிரசாதம்."
      : "Book verified pandits online for authentic Vedic pujas — Rudrabhishek, Satyanarayan Katha, Mahamrityunjay Jaap, and sacred temple rituals with live Gotra Sankalp and doorstep prasad.");

  const evergreenH1 = {
    en: {
      prefix: "Online Puja Booking – ",
      highlight: "Verified Pandit Ji Se Ghar Baithe Puja Karwayein",
    },
    hi: {
      prefix: "ऑनलाइन पूजा बुकिंग – ",
      highlight: "प्रमाणित पंडित जी से घर बैठे पूजा करवाएं",
    },
    te: {
      prefix: "ఆన్‌లైన్ పూజా బుకింగ్ – ",
      highlight: "ధృవీకరించబడిన పండితులతో ఇంట్లోనే పూజ జరిపించండి",
    },
    ta: {
      prefix: "ஆன்லைன் பூஜை முன்பதிவு – ",
      highlight: "சான்றளிக்கப்பட்ட பண்டிதர்களுடன் வீட்டில் பூஜை",
    },
  }[locale] || {
    prefix: "Online Puja Booking – ",
    highlight: "Verified Pandit Ji Se Ghar Baithe Puja Karwayein",
  };

  const fallbackCta =
    (locale === "hi"
      ? siteContent?.hero?.hindiCtaText
      : locale === "te"
      ? siteContent?.hero?.teluguCtaText
      : locale === "ta"
      ? siteContent?.hero?.tamilCtaText
      : siteContent?.hero?.ctaText) ||
    siteContent?.hero?.ctaText ||
    (locale === "hi"
      ? "पूजाएं देखें"
      : locale === "te"
      ? "పూజలను అన్వేషించండి"
      : locale === "ta"
      ? "பூஜைகளை ஆராயுங்கள்"
      : "Explore Poojas");

  const fallbackSecondaryCta =
    locale === "hi"
      ? "सभी पूजाएं देखें"
      : locale === "te"
      ? "అన్ని పూజలను చూడండి"
      : locale === "ta"
      ? "அனைத்து பூஜைகளையும் காண்க"
      : "Explore All Pujas";

  const displayBadge = activeFestival
    ? getLocalizedFestivalBadge(activeFestival, locale)
    : fallbackBadge;

  const displayTitle = activeFestival
    ? getLocalizedFestivalTitle(activeFestival, locale)
    : fallbackTitle;

  const displaySubtitle = activeFestival
    ? getLocalizedFestivalSubtitle(activeFestival, locale)
    : fallbackSubtitle;

  const displayCta = activeFestival
    ? getLocalizedFestivalCta(activeFestival, locale)
    : fallbackCta;

  const displaySecondaryCta = activeFestival
    ? getLocalizedFestivalSecondaryCta(activeFestival, locale)
    : fallbackSecondaryCta;

  return (
    <section
      id="home"
      className="relative min-h-[100dvh] w-full overflow-hidden bg-stone-950 text-white pt-[72px] sm:pt-[84px] md:pt-[118px] pb-16 md:pb-0 flex flex-col justify-between"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Sacred Lord Ganesha Hero Background - Fully Clear Across Entire Width */}
      <div className="pointer-events-none absolute inset-0 select-none overflow-hidden">
        <Image
          src={heroBackground}
          alt="Lord Ganesha - TemplePujaSewa"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_28%] transition-transform duration-700 scale-100 opacity-95"
        />

        {/* Uniform subtle warm spiritual scrim across entire canvas */}
        <div className="absolute inset-0 bg-stone-950/25" />

        {/* Soft top vignette for transparent navbar clarity */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-stone-950/85 via-stone-950/30 to-transparent" />

        {/* Soft bottom vignette for stats & ticker transition */}
        <div className="absolute inset-x-0 bottom-0 h-48 sm:h-40 bg-gradient-to-t from-stone-950/95 via-stone-950/65 to-transparent" />

        {/* Soft golden halo glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-72 w-72 lg:h-80 lg:w-80 rounded-full bg-amber-500/15 blur-[100px] pointer-events-none" />
      </div>

      {/* Main Hero Content Container */}
      <div className="container-px relative z-10 mx-auto w-full max-w-7xl flex-1 flex flex-col justify-center py-4 sm:py-6 md:py-8 min-h-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          {/* Left Column: Glassmorphic Devotional Card */}
          <div className="lg:col-span-6 xl:col-span-5 flex flex-col items-start text-left bg-stone-950/85 sm:bg-stone-950/40 sm:backdrop-blur-md rounded-2xl sm:rounded-3xl border border-amber-300/20 p-4 sm:p-5 lg:p-6 shadow-2xl">
            {/* Top Pill Badges: Festival Name & Countdown / Live Status */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron-400/40 bg-saffron-950/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-saffron-300 shadow-soft sm:backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-saffron-400 shrink-0" />
                {displayBadge}
              </span>

              {activeFestival && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold sm:backdrop-blur-md transition-colors ${
                    activeFestival.status?.isLive
                      ? "border border-emerald-500/50 bg-emerald-950/90 text-emerald-300"
                      : "border border-amber-400/30 bg-amber-950/80 text-amber-200"
                  }`}
                >
                  <Clock className="h-3 w-3 shrink-0" />
                  {getLocalizedFestivalCountdown(activeFestival, locale)}
                </span>
              )}
            </div>

            {/* Evergreen Primary H1 */}
            <h1 className="mt-2 sm:mt-2.5 font-display text-2xl sm:text-3xl md:text-4xl xl:text-[2.75rem] font-bold tracking-tight text-white leading-[1.14]">
              <span>{evergreenH1.prefix}</span>
              <span className="block bg-gradient-to-r from-saffron-400 via-amber-200 to-saffron-300 bg-clip-text text-transparent">
                {evergreenH1.highlight}
              </span>
            </h1>

            {/* Active Festival / Seasonal Highlight Banner */}
            {activeFestival && (
              <div className="mt-2.5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500/20 via-saffron-500/15 to-transparent border border-amber-400/30 px-3 py-1.5 text-xs text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-saffron-400 shrink-0" />
                <span className="font-semibold text-white">{displayTitle}</span>
                <span className="text-amber-400/60 hidden sm:inline">•</span>
                <span className="text-[11px] text-amber-300/90 hidden sm:inline">
                  {getLocalizedFestivalCountdown(activeFestival, locale)}
                </span>
              </div>
            )}

            {/* Subtitle / Description */}
            <p className="mt-2 max-w-xl text-xs sm:text-sm leading-relaxed text-slate-300 line-clamp-2">
              {displaySubtitle}
            </p>

            {/* Action Buttons */}
            <div className="mt-3 sm:mt-3.5 flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-bold text-white whitespace-nowrap shadow-lg shadow-saffron-600/30 transition-all duration-300 hover:scale-[1.03] hover:from-saffron-400 hover:to-saffron-500 active:scale-[0.98]"
              >
                <span>{displayCta}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              <Link
                href="/puja"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-white/20 bg-white/10 sm:bg-white/5 px-3.5 sm:px-5 py-2.5 text-xs sm:text-sm font-medium text-white whitespace-nowrap sm:backdrop-blur-md transition-all duration-300 hover:border-saffron-400/50 hover:bg-white/10"
              >
                {displaySecondaryCta}
              </Link>
            </div>
            {/* Featured Sacred Rituals Dynamic Chips */}
            {heroRitualPoojas.length > 0 && (
              <div className="mt-2.5 w-full max-w-2xl">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-saffron-300/90 mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-saffron-400" />
                  <span>
                    {locale === "hi"
                      ? "विशेष वैदिक अनुष्ठान:"
                      : locale === "te"
                      ? "ప్రత్యేక వేద పూజలు:"
                      : locale === "ta"
                      ? "சிறப்பு வேத சடங்குகள்:"
                      : "Featured Sacred Rituals:"}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2 max-w-full max-h-24 sm:max-h-32 overflow-y-auto no-scrollbar">
                  {heroRitualPoojas.map((pooja) => (
                    <button
                      key={pooja.slug}
                      type="button"
                      onClick={() => router.push(`/book/${pooja.slug}`)}
                      className="group flex items-center gap-2 rounded-xl border border-saffron-400/25 bg-slate-900/95 sm:bg-slate-900/85 px-3 py-1.5 text-xs text-slate-200 sm:backdrop-blur-md transition-all duration-300 hover:border-saffron-400/70 hover:bg-saffron-950/70 hover:shadow-glow text-left cursor-pointer shrink-0"
                    >
                      <span className="text-sm">{pooja.emoji || "🪔"}</span>
                      <span className="font-bold text-white group-hover:text-amber-200 transition-colors truncate max-w-[200px] sm:max-w-none">
                        {getLocalizedPoojaTitle(pooja, locale)}
                      </span>
                      <span className="rounded-md bg-saffron-500/20 px-1.5 py-0.5 text-[10px] font-bold text-saffron-300 group-hover:bg-saffron-500 group-hover:text-white transition-colors shrink-0">
                        ₹{pooja.price.toLocaleString("en-IN")}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Elevating Lord Ganesha */}
          <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-end items-end relative min-h-[380px] pointer-events-none py-2">
            {/* Bottom-Right Auspicious Blessings Card */}
            {currentHeroCardPooja && (
              <div
                onClick={() => router.push(`/book/${currentHeroCardPooja.slug}`)}
                className="pointer-events-auto w-full max-w-xs rounded-2xl border border-amber-400/25 bg-gradient-to-b from-stone-900/85 to-stone-950/95 p-3.5 shadow-2xl backdrop-blur-md cursor-pointer group transition-all duration-300 hover:border-saffron-400/60 hover:shadow-glow"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-300 truncate">
                      {currentHeroCardPooja.badge ||
                        (activeFestival
                          ? getLocalizedFestivalName(activeFestival, locale)
                          : locale === "hi"
                          ? "प्रथम पूज्य सेवा"
                          : locale === "te"
                          ? "ప్రథమ పూజ్య సేవ"
                          : locale === "ta"
                          ? "முதன்மை பூஜை சேவை"
                          : "Pratham Pujya Seva")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {heroCardPoojas.length > 1 && (
                      <div
                        className="flex items-center gap-1 mr-1 text-[10px] text-amber-300/80"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setHeroCardIndex((prev) =>
                              prev === 0 ? heroCardPoojas.length - 1 : prev - 1
                            );
                          }}
                          className="h-4 w-4 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                          title="Previous featured puja"
                        >
                          ‹
                        </button>
                        <span>
                          {heroCardIndex + 1}/{heroCardPoojas.length}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setHeroCardIndex((prev) =>
                              (prev + 1) % heroCardPoojas.length
                            );
                          }}
                          className="h-4 w-4 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                          title="Next featured puja"
                        >
                          ›
                        </button>
                      </div>
                    )}
                    <span className="rounded-full bg-saffron-500/90 px-2 py-0.5 text-[10px] font-extrabold text-white">
                      ₹{currentHeroCardPooja.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <h3
                  title={getLocalizedPoojaTitle(currentHeroCardPooja, locale)}
                  className="mt-1.5 font-display text-sm font-bold text-white line-clamp-2 min-h-[2.5rem] group-hover:text-amber-200 transition-colors break-words"
                >
                  {getLocalizedPoojaTitle(currentHeroCardPooja, locale)}
                </h3>

                {currentHeroCardSchedule ? (
                  <div
                    suppressHydrationWarning
                    className="mt-2 flex items-center justify-between text-[11px] text-amber-200/90 border-t border-white/10 pt-2"
                  >
                    <span className="flex items-center gap-1 font-medium">
                      <Calendar className="h-3 w-3 text-amber-400 shrink-0" />
                      <span suppressHydrationWarning>{currentHeroCardSchedule.date}</span>
                    </span>
                    <span className="text-xs text-saffron-400 group-hover:translate-x-0.5 transition-transform font-bold flex items-center gap-0.5">
                      {locale === "hi" ? "बुक करें" : locale === "te" ? "బుక్ చేయండి" : locale === "ta" ? "பதிவு செய்க" : "Book"}{" "}
                      <ArrowRight className="h-3 w-3 inline" />
                    </span>
                  </div>
                ) : (
                  <div className="mt-2 flex items-center justify-between text-[11px] text-amber-200/90 border-t border-white/10 pt-2">
                    <span className="flex items-center gap-1 font-medium">
                      <Sparkles className="h-3 w-3 text-amber-400 shrink-0" />
                      <span>
                        {locale === "hi"
                          ? "लाइव वीडियो व संकल्प"
                          : locale === "te"
                          ? "లైవ్ వీడియో & సంకల్పం"
                          : locale === "ta"
                          ? "நேரலை வீடியோ & சங்கல்பம்"
                          : "Live Video & Sankalp"}
                      </span>
                    </span>
                    <span className="text-xs text-saffron-400 group-hover:translate-x-0.5 transition-transform font-bold flex items-center gap-0.5">
                      {locale === "hi" ? "बुक करें" : locale === "te" ? "బుక్ చేయండి" : locale === "ta" ? "பதிவு செய்க" : "Book"}{" "}
                      <ArrowRight className="h-3 w-3 inline" />
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Stats Row & Carousel Indicators */}
        <div className="mt-auto pt-4 pb-3 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* 4 Stats counters (dark glass surface for crisp readability over marble backdrop) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 md:gap-8 w-full md:w-auto rounded-2xl border border-amber-300/20 bg-stone-950/75 sm:bg-stone-950/60 backdrop-blur-md px-4 py-3 sm:px-5 sm:py-3 shadow-xl">
            <div className="flex flex-col">
              <div className="font-display text-base sm:text-lg lg:text-xl font-bold text-saffron-300 drop-shadow-sm">
                100%
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-amber-50/90">{statsLabels.devotees}</div>
            </div>
            <div className="flex flex-col">
              <div className="font-display text-base sm:text-lg lg:text-xl font-bold text-amber-300 drop-shadow-sm">
                {PANDIT_STATUS[locale] || PANDIT_STATUS.en}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-amber-50/90">{statsLabels.pandits}</div>
            </div>
            <div className="flex flex-col">
              <div className="font-display text-base sm:text-lg lg:text-xl font-bold text-saffron-300 drop-shadow-sm">
                {templeCount}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-amber-50/90">{statsLabels.temples}</div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1 font-display text-base sm:text-lg lg:text-xl font-bold text-amber-300 drop-shadow-sm">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {avgRating}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-amber-50/90">{statsLabels.rating}</div>
            </div>
          </div>

          {/* Carousel Slide Indicators & Arrows */}
          {hasFestivals && festivals.length > 1 && (
            <div className="flex items-center gap-2 self-center md:self-auto">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous festival slide"
                className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all hover:border-saffron-400 hover:bg-saffron-500/20 active:scale-95"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-1.5">
                {festivals.map((fest, idx) => (
                  <button
                    key={fest.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${fest.name}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      currentIndex === idx
                      ? "w-5 bg-saffron-400"
                      : "w-1.5 bg-white/30 hover:bg-white/50"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next festival slide"
                className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all hover:border-saffron-400 hover:bg-saffron-500/20 active:scale-95"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Golden Promotional Ticker Strip */}
      {siteContent?.announcementStrip?.enabled !== false && (
        <div className="relative z-20 w-full overflow-hidden bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 py-1.5 sm:py-2 text-stone-950 shadow-inner shrink-0 border-y border-amber-600/25">
          <div className="flex w-max items-center animate-marquee hover:[animation-play-state:paused]">
            {[...tickerItems, ...tickerItems].map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="inline-flex items-center gap-2 px-3 sm:px-5 md:px-6 text-xs sm:text-sm font-bold tracking-wide text-stone-950 shrink-0"
              >
                <span className="text-sm sm:text-base">{item.icon}</span>
                <span>{item.label}</span>
                <span className="opacity-35 ml-3 sm:ml-5 text-stone-800">•</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

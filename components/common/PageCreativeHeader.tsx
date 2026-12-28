"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/components/providers";
import { useCatalog } from "@/features/catalog";
import type { PageCreativeBanner, PageCreativeTarget } from "@/lib/cms-types";
import { pickLocalizedField } from "@/lib/cms-creatives";
import { isConfiguredImageSource } from "@/lib/image-utils";
import type { Locale } from "@/lib/i18n";

function CreativeBannerCard({
  banner,
  locale,
  priority,
  singleCard,
}: {
  banner: PageCreativeBanner;
  locale: Locale;
  priority: boolean;
  singleCard: boolean;
}) {
  const badge = pickLocalizedField(
    locale,
    banner.badge,
    banner.hindiBadge,
    banner.teluguBadge,
    banner.tamilBadge
  );
  const title = pickLocalizedField(
    locale,
    banner.title,
    banner.hindiTitle,
    banner.teluguTitle,
    banner.tamilTitle
  );
  const subtitle = pickLocalizedField(
    locale,
    banner.subtitle,
    banner.hindiSubtitle,
    banner.teluguSubtitle,
    banner.tamilSubtitle
  );
  const ctaText = pickLocalizedField(
    locale,
    banner.ctaText,
    banner.hindiCtaText,
    banner.teluguCtaText,
    banner.tamilCtaText
  );

  const hasImage = Boolean(banner.imageUrl && banner.imageUrl.trim());
  const isFullBanner =
    banner.displayMode === "full_banner" || (hasImage && !title && !subtitle && !ctaText);
  const gradient =
    banner.themeGradient?.trim() || "from-[#2e1065] via-[#4c1d95] to-[#6d28d9]";
  const href = banner.ctaLink?.trim() || "";

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith("#")) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const cardInner = isFullBanner && hasImage ? (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-saffron-200/80 bg-stone-900 shadow-card ${
        singleCard
          ? "aspect-[16/7] sm:aspect-[21/7] min-h-[160px]"
          : "aspect-[16/7] sm:aspect-[16/7] min-h-[168px]"
      }`}
    >
      <Image
        src={banner.imageUrl!}
        alt={title || badge || "TemplePujaSewa Creative Banner"}
        fill
        priority={priority}
        sizes={singleCard ? "100vw" : "(max-width: 768px) 92vw, 50vw"}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        unoptimized={!isConfiguredImageSource(banner.imageUrl!)}
      />
      {(title || badge || ctaText) && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
      )}
      {(title || badge || subtitle || ctaText) && (
        <div className="relative z-10 flex h-full flex-col justify-center p-4 sm:p-6 lg:p-7 max-w-[78%] sm:max-w-[68%]">
          {badge && (
            <span className="mb-2 inline-flex w-fit items-center rounded-lg bg-white/20 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-amber-100 backdrop-blur-xs">
              {badge}
            </span>
          )}
          {title && (
            <h2 className="font-display text-lg sm:text-2xl lg:text-[1.75rem] font-extrabold text-white leading-tight line-clamp-2">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="mt-1 text-xs sm:text-sm text-white/90 line-clamp-2">
              {subtitle}
            </p>
          )}
          {ctaText && (
            <span className="mt-3 sm:mt-4 inline-flex w-fit items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold text-maroon-900 shadow-md transition-transform group-hover:translate-x-0.5">
              <span>{ctaText}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </span>
          )}
        </div>
      )}
    </div>
  ) : (
    <div
      className={`relative flex w-full items-center overflow-hidden rounded-2xl bg-gradient-to-r ${gradient} p-5 sm:p-7 lg:p-8 shadow-card min-h-[168px] sm:min-h-[215px] lg:min-h-[235px]`}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 sm:h-72 sm:w-72 rounded-full bg-amber-300/15 blur-2xl" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-25 [background-image:radial-gradient(circle_at_75%_50%,rgba(255,255,255,0.45),transparent_65%)]" />

      <div
        className={`relative z-10 flex flex-col justify-center ${
          hasImage ? "max-w-[66%] sm:max-w-[62%]" : "max-w-full sm:max-w-[85%]"
        }`}
      >
        {badge && (
          <span className="mb-2 inline-flex w-fit items-center rounded-lg bg-white/15 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-amber-100 backdrop-blur-xs">
            {badge}
          </span>
        )}
        {title && (
          <h2 className="font-display text-lg sm:text-2xl lg:text-[1.7rem] font-extrabold text-white leading-tight tracking-tight line-clamp-2">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-white/85 leading-snug line-clamp-2">
            {subtitle}
          </p>
        )}
        {ctaText && (
          <span className="mt-3.5 sm:mt-4 inline-flex w-fit items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold text-[#4c1d95] shadow-md transition-all group-hover:bg-amber-50 group-hover:translate-x-0.5">
            <span>{ctaText}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </span>
        )}
      </div>

      {hasImage && (
        <div className="pointer-events-none absolute inset-y-2 right-2 sm:inset-y-2.5 sm:right-3 w-[34%] sm:w-[36%] overflow-hidden rounded-xl sm:rounded-2xl">
          <Image
            src={banner.imageUrl!}
            alt={title || "Sacred Creative Artwork"}
            fill
            priority={priority}
            sizes="(max-width: 768px) 35vw, 260px"
            className="object-cover object-center opacity-95 transition-transform duration-500 group-hover:scale-105"
            unoptimized={!isConfiguredImageSource(banner.imageUrl!)}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-transparent" />
        </div>
      )}
    </div>
  );

  if (!href) {
    return <div className="group block w-full">{cardInner}</div>;
  }

  if (href.startsWith("http://") || href.startsWith("https://")) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 rounded-2xl"
      >
        {cardInner}
      </a>
    );
  }

  return (
    <Link
      href={href}
      onClick={handleAnchorClick}
      className="group block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 rounded-2xl"
    >
      {cardInner}
    </Link>
  );
}

export interface PageCreativeHeaderProps {
  page: PageCreativeTarget;
  srHeading: string;
  initialCreatives?: PageCreativeBanner[];
  fallbackHeader?: ReactNode;
  containerClassName?: string;
}

export default function PageCreativeHeader({
  page,
  srHeading,
  initialCreatives,
  fallbackHeader,
  containerClassName = "pt-20 sm:pt-28 md:pt-36 lg:pt-40 pb-4 sm:pb-6 bg-cream",
}: PageCreativeHeaderProps) {
  const { locale } = useI18n();
  const { siteContent, loaded } = useCatalog();

  const liveList = siteContent?.pageCreatives?.[page];
  const resolvedSource =
    loaded && Array.isArray(liveList)
      ? liveList
      : Array.isArray(initialCreatives)
      ? initialCreatives
      : [];

  const activeBanners = resolvedSource.filter((b) => b.active !== false);
  const count = activeBanners.length;

  const [slideIndex, setSlideIndex] = useState(0);
  const [disableTransition, setDisableTransition] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setSlideIndex(0);
    setDisableTransition(false);
  }, [count]);

  const advanceSlide = useCallback(() => {
    if (count < 2) return;
    setDisableTransition(false);
    setSlideIndex((prev) => prev + 1);
  }, [count]);

  const retreatSlide = useCallback(() => {
    if (count < 2) return;
    setSlideIndex((prev) => {
      if (prev <= 0) {
        return count - 1;
      }
      return prev - 1;
    });
  }, [count]);

  // Seamless loop reset after gliding onto the cloned first slide
  useEffect(() => {
    if (count < 2 || slideIndex < count) return;
    const timer = window.setTimeout(() => {
      setDisableTransition(true);
      setSlideIndex(0);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setDisableTransition(false);
        });
      });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [slideIndex, count]);

  // Smooth automatic card movement when 2+ creatives are active
  useEffect(() => {
    if (count < 2 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      advanceSlide();
    }, 3800);
    return () => window.clearInterval(interval);
  }, [count, isPaused, advanceSlide]);

  if (count === 0) {
    if (fallbackHeader) {
      return <>{fallbackHeader}</>;
    }
    return (
      <div className={containerClassName}>
        <h1 className="sr-only">{srHeading}</h1>
      </div>
    );
  }

  const singleCard = count === 1;
  const activeDot = slideIndex % count;
  const trackItems = count > 1 ? [...activeBanners, ...activeBanners] : activeBanners;

  return (
    <section
      aria-label={`${page} header creatives`}
      className={containerClassName}
    >
      <h1 className="sr-only">{srHeading}</h1>
      <div className="container-px mx-auto max-w-7xl">
        {singleCard ? (
          <CreativeBannerCard
            banner={activeBanners[0]}
            locale={locale}
            priority={true}
            singleCard={true}
          />
        ) : (
          <div
            className="group/carousel relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
              setIsPaused(true);
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              const endX = e.changedTouches[0]?.clientX ?? null;
              touchStartXRef.current = null;
              if (startX !== null && endX !== null) {
                const delta = endX - startX;
                if (delta < -40) advanceSlide();
                else if (delta > 40) retreatSlide();
              }
              setIsPaused(false);
            }}
          >
            <div className="overflow-hidden -mx-1.5 sm:-mx-2.5">
              <div
                style={
                  {
                    "--slide-idx": slideIndex,
                  } as React.CSSProperties
                }
                className={`flex [transform:translateX(calc(-100%*var(--slide-idx)))] md:[transform:translateX(calc(-50%*var(--slide-idx)))] ${
                  disableTransition
                    ? "transition-none"
                    : "transition-transform duration-700 ease-out"
                }`}
              >
                {trackItems.map((banner, idx) => (
                  <div
                    key={`${banner.id || `${page}-creative`}-${idx}`}
                    className="w-full md:w-1/2 shrink-0 px-1.5 sm:px-2.5"
                  >
                    <CreativeBannerCard
                      banner={banner}
                      locale={locale}
                      priority={idx < 2}
                      singleCard={false}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Subtle Desktop Previous/Next Controls on Hover */}
            <button
              type="button"
              onClick={retreatSlide}
              aria-label="Previous creative"
              className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-md opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={advanceSlide}
              aria-label="Next creative"
              className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-md opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:bg-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Pagination Dots */}
            <div className="mt-2.5 flex items-center justify-center gap-1.5">
              {activeBanners.map((b, idx) => (
                <button
                  key={b.id || idx}
                  type="button"
                  onClick={() => {
                    setDisableTransition(false);
                    setSlideIndex(idx);
                  }}
                  aria-label={`Show creative ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeDot === idx
                      ? "w-5 bg-saffron-600"
                      : "w-1.5 bg-saffron-300 hover:bg-saffron-400"
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Calendar, Check, Clock, MapPin } from "lucide-react";
import type { Pooja, Temple } from "@/lib/data";
import {
  getLocalizedPoojaDescription,
  getLocalizedPoojaTitle,
  getPoojaSchedule,
  getPoojaBannerImage,
  getLocalizedTempleName,
  resolvePoojaTemple,
  upcomingEventSpecs,
} from "@/lib/data";
import { formatINR } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/config";
import { useI18n } from "@/components/providers";
import { PoojaImage } from "@/components/common";
import { trackBookingStart } from "@/lib/meta-pixel";
import { useCatalog } from "../hooks/useCatalog";
import {
  formatPoojaCardBookedCount,
  formatPoojaCardDate,
  getPoojaCardBookedCount,
  getPoojaCardSlotStatus,
} from "../services/pooja-card";

export interface PoojaCardProps {
  pooja: Pooja;
  temples?: Temple[];
}

export default function PoojaCard({ pooja: p, temples: propTemples }: PoojaCardProps) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const { events } = useCatalog();
  const schedule = getPoojaSchedule(p);
  const matchedEvent =
    events.find((event) => event.slug === p.slug) ||
    upcomingEventSpecs.find((event) => event.slug === p.slug);
  const bannerImage = p.imageUrl ? p.imageUrl.trim() : getPoojaBannerImage(p);
  const poojaTitle = getLocalizedPoojaTitle(p, locale);
  const temples = propTemples || [];
  const isHome = p.type === "home";
  const assignedTemple = isHome ? null : resolvePoojaTemple(p, temples);
  const templeName = isHome
    ? null
    : assignedTemple
    ? getLocalizedTempleName(assignedTemple, locale) || assignedTemple.name
    : p.templeName || null;
  const templeCity = assignedTemple?.city?.trim() || "";
  const templeLabel = templeName
    ? templeCity && !templeName.toLowerCase().includes(templeCity.toLowerCase())
      ? `${templeName}, ${templeCity}`
      : templeName
    : isHome
    ? t("card.doorstepVisit")
    : null;

  const offersLiveDarshan = !isHome && p.online !== false;
  const ritualLabel = isHome
    ? t("card.homePuja")
    : p.online !== false
    ? t("card.onlinePuja")
    : t("card.templePuja");
  const overlayLine = offersLiveDarshan
    ? `${ritualLabel} • ${t("card.liveDarshan")}`
    : ritualLabel;

  const isBadgeVisible = p.showBadge !== false;
  const customBadge = p.badge?.trim() || "";
  const categoryLabel = p.category?.trim() || "";
  const topBadgeText = isBadgeVisible
    ? customBadge || (isHome ? t("card.homePuja") : t("card.specialSeva"))
    : null;

  const seatInfo = {
    capacity: p.capacity ?? matchedEvent?.capacity,
    bookedSeats: p.bookedSeats ?? matchedEvent?.bookedSeats,
    seats: p.seats ?? matchedEvent?.seats,
  };
  const slotStatus = getPoojaCardSlotStatus(seatInfo);
  const bookedCount = getPoojaCardBookedCount(seatInfo);
  const cardDate = formatPoojaCardDate(schedule.dateISO, schedule.date, locale);
  const inclusions = [
    t("card.naamGotra"),
    offersLiveDarshan ? t("card.liveVideo") : t("card.videoProof"),
    t("card.prasad"),
  ];

  const handleNavigateToPooja = () => {
    trackBookingStart({
      content_name: poojaTitle,
      content_ids: [p.slug],
      value: p.price,
      currency: "INR",
    });

    if (p.ctaLink && p.ctaLink.trim()) {
      router.push(p.ctaLink.trim());
    } else {
      router.push(`/puja/${p.slug}`);
    }
  };

  const ctaLabel = p.ctaText?.trim() || t("card.bookPuja");

  return (
    <article
      onClick={handleNavigateToPooja}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border border-[#eadcc8] bg-white shadow-[0_12px_40px_-18px_rgba(92,26,18,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:border-saffron-300 hover:shadow-[0_18px_44px_-16px_rgba(92,26,18,0.32)]"
    >
      <div className="p-2.5 pb-0 sm:p-3 sm:pb-0">
        <div
          role="button"
          tabIndex={0}
          aria-label={`${ctaLabel}: ${poojaTitle}`}
          onClick={(e) => {
            e.stopPropagation();
            handleNavigateToPooja();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              handleNavigateToPooja();
            }
          }}
          className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.25rem] bg-slate-950 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2"
        >
          <PoojaImage
            src={bannerImage}
            alt={poojaTitle}
            fallbackSize="md"
            fit="cover"
            imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/25" />

          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
            <span className="inline-flex max-w-[58%] items-center rounded-lg bg-white/95 px-1.5 py-1 shadow-sm">
              <Image
                src="/logo.png"
                alt={SITE_CONFIG.brandName}
                width={148}
                height={46}
                className="h-7 w-auto object-contain sm:h-8"
              />
            </span>

            {topBadgeText && (
              <span className="inline-flex max-w-[48%] items-center gap-1 truncate rounded-full bg-maroon-800/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-50 shadow-sm sm:text-[11px]">
                <span aria-hidden="true">★</span>
                <span className="truncate">{topBadgeText}</span>
              </span>
            )}
          </div>

          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-10 flex flex-col gap-1.5 sm:inset-x-3 sm:bottom-3">
            <p className="text-[11px] font-semibold text-white drop-shadow sm:text-xs">
              {overlayLine}
            </p>
            <div className="flex items-end justify-between gap-2">
              {templeLabel ? (
                <span
                  title={templeLabel}
                  className={`inline-flex items-center gap-1 truncate rounded-full bg-black/55 px-2 py-1 text-[10px] font-semibold text-amber-50 backdrop-blur-sm sm:text-[11px] ${
                    slotStatus ? "max-w-[58%]" : "max-w-[92%]"
                  }`}
                >
                  <MapPin className="h-3 w-3 shrink-0 text-amber-300" />
                  <span className="truncate">{templeLabel}</span>
                </span>
              ) : (
                <span />
              )}
              {slotStatus && (
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold text-white shadow-sm sm:text-[11px] ${
                    slotStatus === "full" ? "bg-slate-800/90" : "bg-rose-600/95"
                  }`}
                >
                  <span aria-hidden="true">{slotStatus === "full" ? "●" : "🔥"}</span>
                  {slotStatus === "full" ? t("card.fullyBooked") : t("card.limitedSlots")}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5 sm:px-5 sm:pb-5">
        {categoryLabel && (
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-maroon-700 sm:text-[11px]">
            {categoryLabel}
          </p>
        )}

        <h3
          title={poojaTitle}
          className="mt-1 font-display text-lg font-bold leading-snug text-maroon-900 line-clamp-2 break-words sm:text-[1.35rem]"
        >
          {poojaTitle}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft sm:text-[13px]">
          {getLocalizedPoojaDescription(p, locale)}
        </p>

        <div
          suppressHydrationWarning
          className="mt-3 flex flex-wrap items-center gap-2"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-950">
            <Calendar className="h-3.5 w-3.5 text-saffron-600" />
            <span suppressHydrationWarning>{cardDate}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-950">
            <Clock className="h-3.5 w-3.5 text-saffron-600" />
            <span suppressHydrationWarning>{schedule.time}</span>
          </span>
        </div>

        <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
          {inclusions.map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-soft"
            >
              <Check className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2.5} />
              {item}
            </li>
          ))}
        </ul>

        {bookedCount !== null && (
          <p className="mt-3 text-xs font-semibold text-ink">
            {formatPoojaCardBookedCount(bookedCount)} {t("card.devoteesBooked")}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#efe4d4] pt-3.5">
          <p className="min-w-0">
            <span className="block text-[11px] font-medium text-ink-soft">
              {t("book.priceFrom")}
            </span>
            <span className="font-display text-xl font-extrabold text-saffron-600 whitespace-nowrap">
              {formatINR(p.price)}
            </span>
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleNavigateToPooja();
            }}
            aria-label={`${ctaLabel}: ${poojaTitle}`}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-bold text-white whitespace-nowrap shadow-sm transition-all duration-200 hover:from-saffron-600 hover:to-saffron-700 hover:shadow-md hover:shadow-saffron-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 focus-visible:ring-offset-2"
          >
            <span>{ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </article>
  );
}

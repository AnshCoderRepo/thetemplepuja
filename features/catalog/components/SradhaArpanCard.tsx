"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Minus, Plus } from "lucide-react";
import {
  getChadhavaSlug,
  getLocalizedCampaignBadge,
  getLocalizedCampaignCta,
  getLocalizedCampaignDescription,
  getLocalizedCampaignDetails,
  getLocalizedCampaignTitle,
  getLocalizedOfferingBadge,
  getLocalizedOfferingCategory,
  getLocalizedOfferingDescription,
  getLocalizedOfferingDetails,
  getLocalizedOfferingName,
  getSradhaArpanCampaignSlug,
  type ChadhavaOffering,
  type SradhaArpanCampaign,
} from "@/lib/data";
import { formatINR } from "@/lib/format";
import { useI18n } from "@/components/providers";
import { isConfiguredImageSource } from "@/lib/image-utils";

const CARD_COPY: Record<
  string,
  {
    badgeDefault: string;
    addLabel: string;
    ctaLabel: string;
    offerCta: string;
    startingFrom: string;
    offeringsLabel: string;
  }
> = {
  hi: {
    badgeDefault: "श्रद्धा अर्पण",
    addLabel: "जोड़ें",
    ctaLabel: "देखें",
    offerCta: "अर्पण करें",
    startingFrom: "शुरुआत",
    offeringsLabel: "अर्पण विकल्प",
  },
  te: {
    badgeDefault: "శ్రద్ధా అర్పణ",
    addLabel: "జోడించు",
    ctaLabel: "చూడండి",
    offerCta: "సమర్పించండి",
    startingFrom: "ప్రారంభం",
    offeringsLabel: "సమర్పణలు",
  },
  ta: {
    badgeDefault: "ஸ்ரத்தா அர்ப்பண்",
    addLabel: "சேர்",
    ctaLabel: "காண்க",
    offerCta: "சமர்ப்பிக்கவும்",
    startingFrom: "ஆரம்பம்",
    offeringsLabel: "காணிக்கைகள்",
  },
  en: {
    badgeDefault: "Sacred Chadhava",
    addLabel: "Add",
    ctaLabel: "View",
    offerCta: "Offer Chadhava",
    startingFrom: "From",
    offeringsLabel: "Offerings",
  },
};

export interface SradhaArpanCardProps {
  offering?: ChadhavaOffering & { _id?: string };
  campaign?: SradhaArpanCampaign;
  campaignOfferingsCount?: number;
  startingPrice?: number;
  fallbackBanner?: string;
  variant?: "grid" | "row";
  quantity?: number;
  onAdd?: () => void;
  onIncrement?: () => void;
  onDecrement?: () => void;
}

export default function SradhaArpanCard({
  offering,
  campaign,
  campaignOfferingsCount = 0,
  startingPrice,
  fallbackBanner,
  variant = "grid",
  quantity = 0,
  onAdd,
  onIncrement,
  onDecrement,
}: SradhaArpanCardProps) {
  const { locale } = useI18n();
  const router = useRouter();
  const copy = CARD_COPY[locale] || CARD_COPY.en;

  const slug = campaign
    ? getSradhaArpanCampaignSlug(campaign)
    : offering
    ? getChadhavaSlug(offering)
    : "";
  const title = campaign
    ? getLocalizedCampaignTitle(campaign, locale)
    : offering
    ? getLocalizedOfferingName(offering, locale)
    : "";
  const details = campaign
    ? getLocalizedCampaignDetails(campaign, locale)
    : offering
    ? getLocalizedOfferingDetails(offering, locale)
    : "";
  const description = campaign
    ? getLocalizedCampaignDescription(campaign, locale)
    : offering
    ? getLocalizedOfferingDescription(offering, locale)
    : "";
  const category = offering ? getLocalizedOfferingCategory(offering, locale) : "";
  const badge = campaign
    ? getLocalizedCampaignBadge(campaign, locale)
    : offering
    ? getLocalizedOfferingBadge(offering, locale)
    : "";
  const topTag = badge || category || copy.badgeDefault;
  const cardImage =
    (campaign ? campaign.image?.trim() : offering?.image?.trim()) ||
    fallbackBanner?.trim() ||
    "";
  const emoji = campaign?.emoji || offering?.emoji || "🌸";
  const ctaButtonText =
    (campaign ? getLocalizedCampaignCta(campaign, locale) : "") || copy.offerCta;

  const detailHref = `/sradha-arpan/${slug}`;
  const hasStepper = typeof onAdd === "function";

  if (variant === "row") {
    return (
      <article
        className={`group flex items-start justify-between gap-4 rounded-2xl border bg-white p-4 sm:p-5 transition-all duration-200 ${
          quantity > 0
            ? "border-emerald-500/70 shadow-sm ring-1 ring-emerald-500/15"
            : "border-saffron-200/80 shadow-2xs hover:border-saffron-300 hover:shadow-card"
        }`}
      >
        <div className="flex-1 min-w-0 space-y-1.5">
          <span className="inline-block text-[11px] font-bold text-rose-700 tracking-wide">
            {topTag}
          </span>

          <h3 className="font-display text-sm sm:text-base font-bold text-ink leading-snug">
            <Link
              href={detailHref}
              className="hover:text-saffron-700 transition-colors"
            >
              {title}
            </Link>
          </h3>

          {details && (
            <p className="text-[11px] font-semibold text-saffron-800">
              {details}
            </p>
          )}

          {description && (
            <p className="text-xs text-ink-soft leading-relaxed line-clamp-2">
              {description}
            </p>
          )}

          {offering && (
            <div className="pt-1">
              <span className="font-display text-sm sm:text-base font-extrabold text-emerald-700">
                {formatINR(offering.price)}
              </span>
            </div>
          )}
        </div>

        <div className="relative shrink-0 pb-3.5">
          <div className="relative block h-20 w-24 sm:h-24 sm:w-28 overflow-hidden rounded-xl border border-saffron-100 bg-gradient-to-br from-[#4a120d] via-[#7c2d12] to-[#b45309] shadow-2xs">
            {cardImage ? (
              <Image
                src={cardImage}
                alt={title}
                fill
                sizes="112px"
                className="object-cover"
                unoptimized={!isConfiguredImageSource(cardImage)}
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-3xl text-amber-100">
                {emoji}
              </span>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 flex justify-center">
            {hasStepper ? (
              quantity > 0 ? (
                <div className="inline-flex items-center rounded-lg bg-emerald-700 text-white shadow-md border border-emerald-800 overflow-hidden">
                  <button
                    type="button"
                    aria-label={`Decrease ${title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDecrement?.();
                    }}
                    className="px-2 py-1 hover:bg-emerald-800 transition-colors cursor-pointer"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="min-w-[22px] text-center text-xs font-bold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onIncrement?.();
                    }}
                    className="px-2 py-1 hover:bg-emerald-800 transition-colors cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAdd();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-600 bg-white px-3.5 py-1 text-xs font-bold text-emerald-700 shadow-sm hover:bg-emerald-50 transition-colors cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>{copy.addLabel}</span>
                </button>
              )
            ) : (
              <Link
                href={detailHref}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-600 bg-white px-3.5 py-1 text-xs font-bold text-emerald-700 shadow-sm hover:bg-emerald-50 transition-colors"
              >
                <span>{copy.ctaLabel}</span>
              </Link>
            )}
          </div>
        </div>
      </article>
    );
  }

  // Default 3-column Listing Card (matching Sri Mandir Chadhava Main Grid)
  return (
    <article
      onClick={() => router.push(detailHref)}
      className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-saffron-200/80 bg-white p-4 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-saffron-300 hover:shadow-card"
    >
      <div className="space-y-3">
        {/* Top 16:10 Image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#4a120d] via-[#7c2d12] to-[#b45309]">
          {cardImage ? (
            <Image
              src={cardImage}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              unoptimized={!isConfiguredImageSource(cardImage)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.28),transparent_65%)]">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-amber-200/35 bg-white/10 text-4xl shadow-lg">
                {emoji}
              </span>
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="font-display text-base sm:text-lg font-extrabold text-ink leading-snug group-hover:text-saffron-700 transition-colors">
          {title}
        </h3>

        {/* Details line (date / temple / highlight) */}
        {details && (
          <p className="text-xs font-bold text-ink-muted leading-snug">
            {details}
          </p>
        )}

        {/* Category / Badge & Price Subtitle Line */}
        {campaign ? (
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="text-saffron-800 truncate">{topTag}</span>
            {campaignOfferingsCount > 0 && (
              <span className="font-extrabold text-emerald-700 shrink-0">
                {typeof startingPrice === "number"
                  ? `${copy.startingFrom} ${formatINR(startingPrice)}`
                  : `${campaignOfferingsCount} ${copy.offeringsLabel}`}
              </span>
            )}
          </div>
        ) : offering ? (
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="text-saffron-800 truncate">{topTag}</span>
            <span className="font-extrabold text-emerald-700 shrink-0">
              {formatINR(offering.price)}
            </span>
          </div>
        ) : null}

        {/* Description */}
        {description && (
          <p className="text-xs text-ink-soft leading-relaxed line-clamp-3">
            {description}
          </p>
        )}
      </div>

      {/* Bottom Full-Width Emerald CTA */}
      <div className="pt-4 mt-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            router.push(detailHref);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors cursor-pointer"
        >
          <span>{ctaButtonText}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}

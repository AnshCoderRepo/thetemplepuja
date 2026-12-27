"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { BookPageHeader } from "@/components/layout";
import { useI18n } from "@/components/providers";
import { useCatalog } from "../hooks/useCatalog";
import { isConfiguredImageSource } from "@/lib/image-utils";
import {
  getOfferingsForSradhaArpan,
  type Addon,
  type ChadhavaOffering,
} from "@/lib/data";
import SradhaArpanCard from "./SradhaArpanCard";

const SUBTITLES: Record<
  string,
  {
    titlePrefix: string;
    titleHighlight: string;
    crumb: string;
    eyebrow: string;
    subtitle: string;
    empty: string;
  }
> = {
  hi: {
    titlePrefix: "पावन",
    titleHighlight: "श्रद्धा अर्पण",
    crumb: "श्रद्धा अर्पण",
    eyebrow: "🌸 पावन मंदिर चढ़ावा सेवा",
    subtitle:
      "आपके नाम और गोत्र के संकल्प के साथ पावन मंदिरों में पवित्र चढ़ावा अर्पित करें और अनुष्ठान का वीडियो प्राप्त करें।",
    empty: "अभी कोई श्रद्धा अर्पण सेवा उपलब्ध नहीं है। एडमिन द्वारा जोड़ने पर यहाँ दिखाई देगी।",
  },
  te: {
    titlePrefix: "పవిత్ర",
    titleHighlight: "శ్రద్ధా అర్పణ",
    crumb: "శ్రద్ధా అర్పణ",
    eyebrow: "🌸 పవిత్ర ఆలయ సమర్పణ సేవ",
    subtitle:
      "మీ పేరు మరియు గోత్ర సంకల్పంతో పవిత్ర దేవాలయాలలో పవిత్ర సమర్పణలు చేసి వీడియో దర్శనం పొందండి.",
    empty: "ప్రస్తుతం శ్రద్ధా అర్పణ సేవలు అందుబాటులో లేవు.",
  },
  ta: {
    titlePrefix: "புனித",
    titleHighlight: "ஸ்ரத்தா அர்ப்பண்",
    crumb: "ஸ்ரத்தா அர்ப்பண்",
    eyebrow: "🌸 புனித கோயில் காணிக்கை சேவை",
    subtitle:
      "உங்கள் பெயர் மற்றும் கோத்திர சங்கல்பத்துடன் புனித கோயில்களில் காணிக்கை சமர்ப்பித்து வீடியோ தரிசனம் பெறுங்கள்.",
    empty: "தற்போது ஸ்ரத்தா அர்ப்பண் காணிக்கைகள் இல்லை.",
  },
  en: {
    titlePrefix: "Offer Sacred",
    titleHighlight: "Sradha Arpan",
    crumb: "Sradha Arpan",
    eyebrow: "🌸 Sacred Chadhava",
    subtitle:
      "Offer pure sacred chadhava at renowned temples with your personalized Gotra Sankalp and receive video proof of the ceremony performed on your behalf.",
    empty: "No Sradha Arpan offerings have been added yet.",
  },
};

export interface SradhaArpanSectionProps {
  headingAs?: "h1" | "h2";
}

export default function SradhaArpanSection(
  _props: SradhaArpanSectionProps = {}
) {
  const { locale } = useI18n();
  const { siteContent, sradhaArpanCampaigns, loaded: catalogLoaded } = useCatalog();
  const [offerings, setOfferings] = useState<Array<ChadhavaOffering & { _id?: string }>>([]);
  const [loaded, setLoaded] = useState(false);

  const loadOfferings = useCallback(() => {
    fetch("/api/addons", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { addons?: Addon[] } | null) => {
        if (data && Array.isArray(data.addons)) {
          const chadhavas: Array<ChadhavaOffering & { _id?: string }> = data.addons
            .filter((a) => a.active !== false && (a.type === "chadhava" || !a.type))
            .map((a) => ({
              ...a,
              id: a.id || a._id,
              emoji: a.emoji || "🌸",
            }));
          setOfferings(chadhavas);
        } else {
          setOfferings([]);
        }
      })
      .catch(() => {
        setOfferings([]);
      })
      .finally(() => {
        setLoaded(true);
      });
  }, []);

  useEffect(() => {
    loadOfferings();

    const handleRefresh = () => loadOfferings();
    window.addEventListener("catalog-updated", handleRefresh);
    window.addEventListener("storage", handleRefresh);
    return () => {
      window.removeEventListener("catalog-updated", handleRefresh);
      window.removeEventListener("storage", handleRefresh);
    };
  }, [loadOfferings]);

  const copy = SUBTITLES[locale] || SUBTITLES.en;
  const activeCampaigns = (sradhaArpanCampaigns || []).filter((c) => c.active !== false);
  const useParentCards = activeCampaigns.length > 0;
  const heroCfg = siteContent?.sradhaArpan;
  const bannerImage = heroCfg?.bannerImage?.trim() || "";
  const rawBadge = heroCfg?.badgeText?.trim() || "";
  const rawTitle = heroCfg?.title?.trim() || "";
  const rawSubtitle = heroCfg?.subtitle?.trim() || "";
  const defaultEnTitle = `${SUBTITLES.en.titlePrefix} ${SUBTITLES.en.titleHighlight}`;
  const heroBadge =
    rawBadge &&
    (locale === "en" ||
      (rawBadge !== "Sacred Temple Chadhava" && rawBadge !== SUBTITLES.en.eyebrow))
      ? rawBadge
      : copy.eyebrow;
  const customTitleText =
    rawTitle &&
    (locale === "en" || (rawTitle !== "Sradha Arpan" && rawTitle !== defaultEnTitle))
      ? rawTitle
      : "";
  const heroSubtitle =
    rawSubtitle && (locale === "en" || rawSubtitle !== SUBTITLES.en.subtitle)
      ? rawSubtitle
      : copy.subtitle;

  return (
    <>
      <BookPageHeader
        eyebrow={heroBadge}
        crumb={copy.crumb}
        subtitle={heroSubtitle}
        title={
          customTitleText ? (
            customTitleText
          ) : (
            <>
              {copy.titlePrefix}{" "}
              <span className="text-amber-200">{copy.titleHighlight}</span>
            </>
          )
        }
      />

      <section id="sradha-arpan" className="section-pad bg-cream pb-24 md:pb-24">
        <div className="container-px mx-auto max-w-7xl space-y-8">
          {/* Optional Admin-Uploaded Creative Banner */}
          {bannerImage && (
            <div className="relative aspect-[21/9] w-full overflow-hidden rounded-3xl border border-saffron-200/90 bg-stone-900 shadow-card">
              <Image
                src={bannerImage}
                alt={customTitleText || `${copy.titlePrefix} ${copy.titleHighlight}`}
                fill
                sizes="100vw"
                className="object-cover"
                unoptimized={!isConfiguredImageSource(bannerImage)}
              />
            </div>
          )}

          {/* 3-Column Cards Grid matching Reference Main Page */}
          {!loaded && !catalogLoaded ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-saffron-100 bg-white/70"
                />
              ))}
            </div>
          ) : useParentCards ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeCampaigns.map((camp) => {
                const childOfferings = getOfferingsForSradhaArpan(camp, offerings);
                const minPrice =
                  childOfferings.length > 0
                    ? Math.min(...childOfferings.map((o) => o.price))
                    : undefined;
                return (
                  <SradhaArpanCard
                    key={camp.id}
                    campaign={camp}
                    campaignOfferingsCount={childOfferings.length}
                    startingPrice={minPrice}
                    variant="grid"
                    fallbackBanner={bannerImage}
                  />
                );
              })}
            </div>
          ) : offerings.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-saffron-200 bg-white/80 p-8 text-center">
              <span className="text-2xl">🌸</span>
              <p className="mt-2 text-xs sm:text-sm font-medium text-ink-soft">
                {copy.empty}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {offerings.map((item, idx) => (
                <SradhaArpanCard
                  key={item.id || item._id || `chadhava-${idx}`}
                  offering={item}
                  variant="grid"
                  fallbackBanner={bannerImage}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

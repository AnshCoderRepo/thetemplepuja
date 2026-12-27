"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  getLocalizedCampaignDetails,
  getLocalizedCampaignFullDescription,
  getLocalizedCampaignTitle,
  getLocalizedOfferingDescription,
  getLocalizedOfferingDetails,
  getLocalizedOfferingFullDescription,
  getLocalizedOfferingName,
  type Addon,
  type ChadhavaOffering,
  type SradhaArpanCampaign,
} from "@/lib/data";
import { isConfiguredImageSource } from "@/lib/image-utils";
import { getDevoteePhone, getDevoteeToken, getUsers } from "@/lib/storage";
import { useI18n } from "@/components/providers";
import { useCatalog } from "../hooks/useCatalog";
import SradhaArpanCard from "./SradhaArpanCard";
import {
  SradhaArpanCheckoutBar,
  SradhaArpanContactModal,
  SradhaArpanReviewView,
} from "./SradhaArpanCheckoutFlow";

const DETAIL_COPY: Record<
  string,
  {
    breadcrumbHome: string;
    breadcrumbSradha: string;
    chooseHeading: string;
    readMore: string;
    showLess: string;
    noOfferingsYet: string;
    trustNote: string;
    howTitle: string;
    steps: Array<{ title: string; desc: string }>;
  }
> = {
  hi: {
    breadcrumbHome: "होम",
    breadcrumbSradha: "श्रद्धा अर्पण",
    chooseHeading: "अर्पण चुनें",
    readMore: "और पढ़ें",
    showLess: "कम देखें",
    noOfferingsYet: "इस श्रद्धा अर्पण में अभी तक कोई चढ़ावा नहीं जोड़ा गया है।",
    trustNote: "आपके नाम और गोत्र के संकल्प के साथ पावन मंदिर में अर्पण व वीडियो प्रमाण।",
    howTitle: "श्रद्धा अर्पण कैसे संपन्न होता है",
    steps: [
      {
        title: "1. चढ़ावा व नाम-नंबर दर्ज करें",
        desc: "अपना पवित्र चढ़ावा चुनें और संकल्प के लिए अपना नाम व व्हाट्सएप नंबर भरें।",
      },
      {
        title: "2. मंदिर में वैदिक अर्पण",
        desc: "हमारे प्रमाणित पुरोहित आपके नाम व गोत्र से मंत्रोच्चार के साथ देव चरणों में अर्पण करते हैं।",
      },
      {
        title: "3. दर्शन व प्रमाण प्राप्त करें",
        desc: "संपन्न अर्पण की रसीद और दर्शन वीडियो/फ़ोटो प्रमाण सीधे व्हाट्सएप व प्रोफ़ाइल में प्राप्त करें।",
      },
    ],
  },
  te: {
    breadcrumbHome: "హోమ్",
    breadcrumbSradha: "శ్రద్ధా అర్పణ",
    chooseHeading: "సమర్పణను ఎంచుకోండి",
    readMore: "మరింత చదవండి",
    showLess: "తక్కువ చూడండి",
    noOfferingsYet: "ఈ శ్రద్ధా అర్పణలో ఇంకా సమర్పణలు జోడించబడలేదు.",
    trustNote: "మీ పేరు మరియు గోత్ర సంకల్పంతో ఆలయంలో పవిత్ర సమర్పణ మరియు వీడియో సాక్ష్యం.",
    howTitle: "శ్రద్ధా అర్పణ ఎలా జరుగుతుంది",
    steps: [
      {
        title: "1. సమర్పణ & పేరు-నంబర్ నమోదు",
        desc: "మీరు కోరుకున్న చడవాను ఎంచుకుని, మీ పేరు & వాట్సాప్ నంబర్ నమోదు చేయండి.",
      },
      {
        title: "2. ఆలయంలో వేద సమర్పణ",
        desc: "ధృవీకరించబడిన పురోహితులు మీ నామ-గోత్ర సంకల్పంతో దేవునికి అర్పిస్తారు.",
      },
      {
        title: "3. దర్శనం & సాక్ష్యం పొందండి",
        desc: "సమర్పణ రసీదు మరియు వీడియో/ఫోటో సాక్ష్యాన్ని వాట్సాప్ & ప్రొఫైల్‌లో పొందండి.",
      },
    ],
  },
  ta: {
    breadcrumbHome: "முகப்பு",
    breadcrumbSradha: "ஸ்ரத்தா அர்ப்பண்",
    chooseHeading: "காணிக்கையைத் தேர்ந்தெடுக்கவும்",
    readMore: "மேலும் படிக்க",
    showLess: "சுருக்கு",
    noOfferingsYet: "இந்த ஸ்ரத்தா அர்ப்பணில் இன்னும் காணிக்கைகள் சேர்க்கப்படவில்லை.",
    trustNote: "உங்கள் பெயர் & கோத்திர சங்கல்பத்துடன் கோயிலில் புனித சமர்ப்பணம் மற்றும் வீடியோ சான்று.",
    howTitle: "ஸ்ரத்தா அர்ப்பண் எவ்வாறு நடைபெறுகிறது",
    steps: [
      {
        title: "1. காணிக்கை & பெயர்-எண் உள்ளிடவும்",
        desc: "புனித காணிக்கையைத் தேர்ந்தெடுத்து உங்கள் பெயர் மற்றும் வாட்ஸ்அப் எண்ணை உள்ளிடவும்.",
      },
      {
        title: "2. கோயிலில் வேத சமர்ப்பணம்",
        desc: "எங்கள் சான்றளிக்கப்பட்ட புரோகிதர்கள் உங்கள் பெயர், கோத்திரத்துடன் இறைவனுக்கு சமர்ப்பிப்பார்கள்.",
      },
      {
        title: "3. தரிசனம் & சான்று பெறுக",
        desc: "சமர்ப்பண ரசீது மற்றும் வீடியோ/புகைப்பட சான்றை வாட்ஸ்அப் மற்றும் சுயவிவரத்தில் பெறுங்கள்.",
      },
    ],
  },
  en: {
    breadcrumbHome: "Home",
    breadcrumbSradha: "Sradha Arpan",
    chooseHeading: "Choose an offering",
    readMore: "Read more",
    showLess: "Show less",
    noOfferingsYet: "Offerings inside this Sradha Arpan are being updated by our temple team.",
    trustNote: "Performed with personalized Gotra Sankalp & shared with photo/video proof on WhatsApp.",
    howTitle: "How Sradha Arpan Works",
    steps: [
      {
        title: "1. Choose Offering & Enter Details",
        desc: "Select your offering, click Next, and enter your Name and WhatsApp mobile number.",
      },
      {
        title: "2. Review & Complete Payment",
        desc: "Review bill details, apply any coupon or wallet balance, sign in if prompted, and pay securely.",
      },
      {
        title: "3. Temple Consecration & Proof",
        desc: "Our certified purohit performs your offering at the temple and shares sacred video/photo proof.",
      },
    ],
  },
};

export interface SradhaArpanDetailViewProps {
  campaign?: SradhaArpanCampaign;
  campaignOfferings?: Array<Addon & ChadhavaOffering>;
  offering?: Addon & ChadhavaOffering;
  relatedOfferings?: Array<Addon & ChadhavaOffering>;
}

export default function SradhaArpanDetailView({
  campaign,
  campaignOfferings = [],
  offering,
  relatedOfferings = [],
}: SradhaArpanDetailViewProps) {
  const { locale } = useI18n();
  const { siteContent } = useCatalog();
  const copy = DETAIL_COPY[locale] || DETAIL_COPY.en;

  const title = campaign
    ? getLocalizedCampaignTitle(campaign, locale)
    : offering
    ? getLocalizedOfferingName(offering, locale)
    : "Sradha Arpan";
  const details = campaign
    ? getLocalizedCampaignDetails(campaign, locale)
    : offering
    ? getLocalizedOfferingDetails(offering, locale)
    : "";
  const description = campaign
    ? getLocalizedCampaignFullDescription(campaign, locale)
    : offering
    ? getLocalizedOfferingFullDescription(offering, locale) ||
      getLocalizedOfferingDescription(offering, locale)
    : "";
  const fallbackBanner = siteContent?.sradhaArpan?.bannerImage?.trim() || "";

  // Parent campaign shows ONLY its assigned child offerings; standalone legacy link shows offering + relatedOfferings
  const allOfferings = useMemo(() => {
    if (campaign) return campaignOfferings;
    if (offering) return [offering, ...relatedOfferings];
    return campaignOfferings;
  }, [campaign, campaignOfferings, offering, relatedOfferings]);

  const defaultSelectedId = offering
    ? String(offering.id || offering._id || "")
    : allOfferings[0]
    ? String(allOfferings[0].id || allOfferings[0]._id || "")
    : "";

  // Pre-select the first offering so "- 1 +" and "Next ->" bar appear immediately (matching reference!)
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    defaultSelectedId ? { [defaultSelectedId]: 1 } : {}
  );
  const [step, setStep] = useState<"detail" | "review">("detail");
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [slideIndex, setSlideIndex] = useState(0);
  const [storyExpanded, setStoryExpanded] = useState(false);

  useEffect(() => {
    const prefill = async () => {
      const savedPhone = getDevoteePhone();
      const matched = savedPhone
        ? getUsers().find((u) => u.phone === savedPhone)
        : undefined;
      if (matched) {
        if (matched.name) setContactName((p) => p || matched.name);
        if (matched.phone) setContactPhone((p) => p || matched.phone);
      }
      try {
        const token = getDevoteeToken();
        const res = await fetch("/api/users/me", {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = (await res.json().catch(() => null)) as {
            authenticated?: boolean;
            user?: { name?: string; phone?: string };
          } | null;
          if (data?.authenticated && data.user) {
            if (data.user.name) setContactName((p) => p || data.user!.name || "");
            if (data.user.phone) setContactPhone((p) => p || data.user!.phone || "");
          }
        }
      } catch {
        // ignore network issues
      }
    };
    void prefill();
  }, []);

  const slides = useMemo(() => {
    const list: Array<{ src: string; alt: string }> = [];
    const seen = new Set<string>();
    const addSlide = (src?: string) => {
      const clean = src?.trim();
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      list.push({ src: clean, alt: title });
    };
    const primaryImg = campaign ? campaign.image : offering?.image;
    const extraImgs = campaign ? campaign.images : offering?.images;
    addSlide(primaryImg);
    if (Array.isArray(extraImgs)) {
      for (const extra of extraImgs) addSlide(extra);
    }
    if (list.length === 0) addSlide(fallbackBanner);
    return list;
  }, [campaign, offering, fallbackBanner, title]);

  const activeSlide =
    slides.length > 0 ? slides[slideIndex % slides.length] : null;

  const addOffering = (id: string) => {
    if (!id) return;
    setQuantities((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const decrementOffering = (id: string) => {
    setQuantities((prev) => {
      const nextQty = (prev[id] || 0) - 1;
      if (nextQty <= 0) {
        const clone = { ...prev };
        delete clone[id];
        return clone;
      }
      return { ...prev, [id]: nextQty };
    });
  };

  const totalCount = useMemo(
    () =>
      allOfferings.reduce((sum, item) => {
        const id = String(item.id || item._id || "");
        return sum + (id ? quantities[id] || 0 : 0);
      }, 0),
    [allOfferings, quantities]
  );

  const subtotal = useMemo(
    () =>
      allOfferings.reduce((sum, item) => {
        const id = String(item.id || item._id || "");
        const qty = id ? quantities[id] || 0 : 0;
        return sum + item.price * qty;
      }, 0),
    [allOfferings, quantities]
  );

  useEffect(() => {
    if (step === "review" && totalCount === 0) {
      setStep("detail");
    }
  }, [step, totalCount]);

  return (
    <article className="min-h-screen bg-[#FFFDF9] pt-20 pb-32 sm:pt-28 md:pt-32 sm:pb-36">
      <div className="container-px mx-auto max-w-5xl space-y-8">
        {step === "review" ? (
          <SradhaArpanReviewView
            offerings={allOfferings}
            quantities={quantities}
            devoteeName={contactName}
            devoteePhone={contactPhone}
            onIncrement={addOffering}
            onDecrement={decrementOffering}
            onEditContact={() => setShowContactModal(true)}
            onBack={() => setStep("detail")}
          />
        ) : (
          <>
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 flex-wrap text-xs text-ink-soft pb-3 border-b border-saffron-100"
            >
              <Link href="/" className="hover:text-saffron-700 transition-colors font-medium">
                {copy.breadcrumbHome}
              </Link>
              <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
              <Link
                href="/sradha-arpan"
                className="hover:text-saffron-700 transition-colors font-medium"
              >
                {copy.breadcrumbSradha}
              </Link>
              <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
              <span className="font-bold text-ink truncate max-w-xs">{title}</span>
            </nav>

            {/* Split Showcase Hero matching Reference Card Page Screenshot 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-6">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-saffron-200/80 bg-gradient-to-br from-[#4a120d] via-[#7c2d12] to-[#b45309] shadow-card">
                  {activeSlide ? (
                    <Image
                      src={activeSlide.src}
                      alt={activeSlide.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                      unoptimized={!isConfiguredImageSource(activeSlide.src)}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.3),transparent_65%)]">
                      <span className="text-6xl">{campaign?.emoji || offering?.emoji || "🌸"}</span>
                    </div>
                  )}

                  {slides.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() =>
                          setSlideIndex((i) => (i === 0 ? slides.length - 1 : i - 1))
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-md hover:bg-white cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={() => setSlideIndex((i) => (i + 1) % slides.length)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-md hover:bg-white cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>

                {slides.length > 1 && (
                  <div className="mt-2.5 flex items-center justify-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={`${s.src}-${idx}`}
                        type="button"
                        aria-label={`Slide ${idx + 1}`}
                        onClick={() => setSlideIndex(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === slideIndex % slides.length
                            ? "w-4 bg-saffron-600"
                            : "w-1.5 bg-saffron-200 hover:bg-saffron-400"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 space-y-3">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink leading-tight">
                  {title}
                </h1>

                {details && (
                  <p className="text-xs sm:text-sm font-bold text-saffron-800">
                    {details}
                  </p>
                )}

                <div className="text-xs sm:text-sm text-ink-soft leading-relaxed whitespace-pre-line">
                  <p className={storyExpanded ? "" : "line-clamp-4"}>
                    {description || copy.trustNote}
                  </p>
                  {(description || copy.trustNote).length > 160 && (
                    <button
                      type="button"
                      onClick={() => setStoryExpanded((p) => !p)}
                      className="mt-1 font-bold text-saffron-700 hover:underline cursor-pointer"
                    >
                      {storyExpanded ? copy.showLess : copy.readMore}
                    </button>
                  )}
                </div>

                <div className="pt-1 flex items-center gap-2 text-xs text-ink-soft">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <span className="font-medium">{copy.trustNote}</span>
                </div>
              </div>
            </div>

            {/* Choose an offering List (Horizontal Row Cards with + Add / - 1 +) */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg sm:text-xl font-bold text-ink flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-saffron-600" />
                  <span>{copy.chooseHeading}</span>
                </h2>
              </div>

              <div className="space-y-3.5">
                {allOfferings.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-saffron-200 bg-white p-6 text-center text-xs text-ink-soft">
                    {copy.noOfferingsYet}
                  </div>
                ) : (
                  allOfferings.map((item, idx) => {
                    const id = String(item.id || item._id || `item-${idx}`);
                    return (
                      <SradhaArpanCard
                        key={id}
                        offering={item}
                        variant="row"
                        fallbackBanner={fallbackBanner}
                        quantity={quantities[id] || 0}
                        onAdd={() => addOffering(id)}
                        onIncrement={() => addOffering(id)}
                        onDecrement={() => decrementOffering(id)}
                      />
                    );
                  })
                )}
              </div>
            </section>

            {/* How Sradha Arpan Works */}
            <section className="rounded-3xl border border-saffron-100 bg-white p-6 sm:p-8 shadow-xs space-y-5">
              <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
                {copy.howTitle}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {copy.steps.map((s) => (
                  <div
                    key={s.title}
                    className="rounded-2xl border border-saffron-100 bg-cream/40 p-4 space-y-1.5"
                  >
                    <h3 className="font-display text-sm font-bold text-maroon-900">
                      {s.title}
                    </h3>
                    <p className="text-xs text-ink-soft leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <SradhaArpanCheckoutBar
              totalCount={totalCount}
              totalAmount={subtotal}
              onNext={() => setShowContactModal(true)}
            />
          </>
        )}
      </div>

      <SradhaArpanContactModal
        open={showContactModal}
        initialName={contactName}
        initialPhone={contactPhone}
        onClose={() => setShowContactModal(false)}
        onSubmit={({ name, phone }) => {
          setContactName(name);
          setContactPhone(phone);
          setShowContactModal(false);
          setStep("review");
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
      />
    </article>
  );
}

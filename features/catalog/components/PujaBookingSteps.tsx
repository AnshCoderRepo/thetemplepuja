"use client";

import { Calendar, UserCheck, Video, Gift } from "lucide-react";
import { useI18n } from "@/components/providers";
import type { Locale } from "@/lib/i18n";

const STEPS_COPY: Record<
  Locale,
  {
    eyebrow: string;
    heading: string;
    subtitle: string;
    steps: Array<{
      step: string;
      iconKey: "calendar" | "user" | "video" | "gift";
      title: string;
      description: string;
    }>;
  }
> = {
  en: {
    eyebrow: "How Online Puja Works",
    heading: "Simple, Transparent 4-Step Booking Journey",
    subtitle:
      "From gotra sankalp to home delivery of blessed prasad, experience sacred Vedic rituals from anywhere in the world.",
    steps: [
      {
        step: "01",
        iconKey: "calendar",
        title: "Select Package & Date",
        description:
          "Choose your preferred seva tier (Individual or Family) and select an auspicious muhurat date.",
      },
      {
        step: "02",
        iconKey: "user",
        title: "Enter Gotra & Sankalp",
        description:
          "Provide the names and Gotras of all family members along with your sincere prayer or intention.",
      },
      {
        step: "03",
        iconKey: "video",
        title: "Vedic Puja & Live Darshan",
        description:
          "Certified Shastri performs the puja invoking your gotra. Join live via private link or receive full HD video.",
      },
      {
        step: "04",
        iconKey: "gift",
        title: "Sanctified Prasad at Home",
        description:
          "Consecrated dry prasad, sanctified raksha sutra, and deity tokens are packed hygienically and shipped to you.",
      },
    ],
  },
  hi: {
    eyebrow: "ऑनलाइन पूजा प्रक्रिया",
    heading: "सरल एवं पारदर्शी 4-चरणीय बुकिंग यात्रा",
    subtitle:
      "गोत्र संकल्प से लेकर घर तक पावन प्रसाद पहुंचने तक, विश्व में कहीं से भी पावन वैदिक अनुष्ठान का अनुभव करें।",
    steps: [
      {
        step: "01",
        iconKey: "calendar",
        title: "पैकेज और तिथि चुनें",
        description:
          "अपनी पसंद का सेवा विकल्प (व्यक्तिगत या पारिवारिक) चुनें और शुभ मुहूर्त तिथि निर्धारित करें।",
      },
      {
        step: "02",
        iconKey: "user",
        title: "नाम और गोत्र दर्ज करें",
        description:
          "संकल्प हेतु परिवार के सदस्यों के नाम, गोत्र और अपनी मनोकामना विवरण दर्ज करें।",
      },
      {
        step: "03",
        iconKey: "video",
        title: "वैदिक पूजा व लाइव दर्शन",
        description:
          "प्रमाणित आचार्य आपके गोत्र से पूजा करते हैं। लाइव लिंक से जुड़ें या पूर्ण एचडी वीडियो प्राप्त करें।",
      },
      {
        step: "04",
        iconKey: "gift",
        title: "घर तक पावन प्रसाद",
        description:
          "अभिमंत्रित सूखा प्रसाद, रक्षा सूत्र और पावन भेंट स्वच्छता के साथ आपके घर भेजे जाते हैं।",
      },
    ],
  },
  te: {
    eyebrow: "ఆన్‌లైన్ పూజా విధానం",
    heading: "సరళమైన, పారదర్శకమైన 4-దశల బుకింగ్ ప్రయాణం",
    subtitle:
      "గోత్ర సంకల్పం నుండి పవిత్ర ప్రసాదం హోమ్ డెలివరీ వరకు ప్రపంచంలో ఎక్కడి నుండైనా వేద పూజలను పొందండి.",
    steps: [
      {
        step: "01",
        iconKey: "calendar",
        title: "ప్యాకేజీ & తేదీ ఎంచుకోండి",
        description:
          "మీకు నచ్చిన సేవా విభాగం (వ్యక్తిగత లేదా కుటుంబం) మరియు శుభ ముహూర్త తేదీని ఎంచుకోండి.",
      },
      {
        step: "02",
        iconKey: "user",
        title: "గోత్రం & సంకల్పం నమోదు చేయండి",
        description:
          "కుటుంబ సభ్యుల పేర్లు, గోత్రాలు మరియు మీ ప్రత్యేక సంకల్పాన్ని అందించండి.",
      },
      {
        step: "03",
        iconKey: "video",
        title: "వేద పూజ & లైవ్ దర్శనం",
        description:
          "ధృవీకరించబడిన పండితులు మీ గోత్రంతో పూజ నిర్వహిస్తారు. లైవ్ లింక్ లేదా HD వీడియో పొందండి.",
      },
      {
        step: "04",
        iconKey: "gift",
        title: "ఇంటి వద్దే పవిత్ర ప్రసాదం",
        description:
          "అభిమంత్రించిన ప్రసాదం, రక్షా సూత్రం శుభ్రంగా ప్యాక్ చేసి మీ ఇంటికి పంపబడతాయి.",
      },
    ],
  },
  ta: {
    eyebrow: "ஆன்லைன் பூஜை முறை",
    heading: "எளிய, வெளிப்படையான 4-படி முன்பதிவு பயணம்",
    subtitle:
      "கோத்திர சங்கல்பம் முதல் வீடு தேடி வரும் பிரசாதம் வரை உலகின் எங்கிருந்தும் புனித வேத பூஜையை அனுபவியுங்கள்.",
    steps: [
      {
        step: "01",
        iconKey: "calendar",
        title: "தொகுப்பு & தேதியைத் தேர்ந்தெடுக்கவும்",
        description:
          "உங்கள் விருப்ப சேவை (தனிநபர் அல்லது குடும்பம்) மற்றும் சுப முகூர்த்த தேதியைத் தேர்வு செய்யவும்.",
      },
      {
        step: "02",
        iconKey: "user",
        title: "கோத்திரம் & சங்கல்பம் உள்ளிடவும்",
        description:
          "குடும்ப உறுப்பினர்களின் பெயர்கள், கோத்திரம் மற்றும் பிரார்த்தனை விருப்பத்தை வழங்கவும்.",
      },
      {
        step: "03",
        iconKey: "video",
        title: "வேத பூஜை & நேரடி தரிசனம்",
        description:
          "சான்றளிக்கப்பட்ட பண்டிதர் உங்கள் கோத்திரத்தில் பூஜை செய்வார். நேரலை அல்லது HD வீடியோ பெறுங்கள்.",
      },
      {
        step: "04",
        iconKey: "gift",
        title: "வீட்டிற்குப் புனித பிரசாதம்",
        description:
          "அருள் பெற்ற உலர் பிரசாதம் மற்றும் ரக்ஷா சூத்திரம் சுத்தமாகப் பேக் செய்யப்பட்டு அனுப்பப்படும்.",
      },
    ],
  },
};

const ICON_MAP = {
  calendar: Calendar,
  user: UserCheck,
  video: Video,
  gift: Gift,
} as const;

export default function PujaBookingSteps() {
  const { locale } = useI18n();
  const copy = STEPS_COPY[locale] || STEPS_COPY.en;

  return (
    <section className="rounded-3xl border border-saffron-200/90 bg-white p-6 sm:p-8 lg:p-10 shadow-card space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-xs font-bold text-saffron-800 uppercase tracking-wider">
          {copy.eyebrow}
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          {copy.heading}
        </h2>
        <p className="text-xs sm:text-sm text-ink-soft">
          {copy.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
        {copy.steps.map((s) => {
          const Icon = ICON_MAP[s.iconKey];
          return (
            <div
              key={s.step}
              className="relative flex flex-col items-center text-center rounded-2xl border border-saffron-100 bg-saffron-50/20 p-5 shadow-2xs hover:border-saffron-300 transition-all"
            >
              <span className="absolute top-3 right-3 text-xs font-black text-saffron-300/80">
                {s.step}
              </span>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-saffron-500 to-amber-500 text-white shadow-soft mb-4">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="font-bold text-base text-slate-900 leading-snug">
                {s.title}
              </h3>
              <p className="mt-2 text-xs text-ink-soft leading-relaxed">
                {s.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

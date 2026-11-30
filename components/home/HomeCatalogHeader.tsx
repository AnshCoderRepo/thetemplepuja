"use client";

import { useI18n } from "@/components/providers";

const CONTENT = {
  hi: {
    eyebrow: "लोकप्रिय ऑनलाइन पूजाएं",
    title: "ऑनलाइन पूजा बुक करें – प्रामाणिक वैदिक अनुष्ठान",
    subtitle:
      "रुद्राभिषेक, सत्यनारायण कथा, महामृत्युंजय जाप और गृह प्रवेश पूजा प्रमाणित वैदिक पंडितों द्वारा शुभ मुहूर्तों में संपन्न करवाएं।",
  },
  te: {
    eyebrow: "ప్రజాదరణ పొందిన ఆన్‌లైన్ పూజలు",
    title: "ఆన్‌లైన్ పూజా బుకింగ్ – వేద ఆశీస్సులు",
    subtitle:
      "రుద్రాభిషేకం, సత్యనారాయణ వ్రతం మరియు మహా మృత్యుంజయ జపం అర్హులైన పండితుల చేత శుభ తిథులలో జరిపించండి.",
  },
  ta: {
    eyebrow: "பிரபலமான ஆன்லைன் பூஜைகள்",
    title: "ஆன்லைன் பூஜை முன்பதிவு – தெய்வீக அருள்",
    subtitle:
      "ருத்ராபிஷேகம், சத்யநாராயண பூஜை மற்றும் மகா மிருத்யுஞ்சய ஜபம் சுப முகூர்த்தங்களில் சான்றளிக்கப்பட்ட பண்டிதர்களால் நடத்தப்படும்.",
  },
  en: {
    eyebrow: "Popular Online Pujas",
    title: "Book Puja Online – Verified Pandit Ji Services",
    subtitle:
      "Browse popular online pujas including Rudrabhishek, Satyanarayan Katha, Mahamrityunjay Jaap, and sacred temple rituals with live Gotra Sankalp.",
  },
};

export default function HomeCatalogHeader() {
  const { locale } = useI18n();
  const c = CONTENT[locale] || CONTENT.en;

  return (
    <div className="container-px mb-8 text-center">
      <span className="eyebrow">
        <span className="text-saffron-500">🪔</span>
        {c.eyebrow}
      </span>
      <h2 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl md:text-5xl">
        {c.title}
      </h2>
      <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
        {c.subtitle}
      </p>
    </div>
  );
}

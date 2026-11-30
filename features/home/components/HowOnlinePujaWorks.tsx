"use client";

import Link from "next/link";
import { ArrowRight, Calendar, UserCheck, Flame, Package } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/common";
import { useI18n } from "@/components/providers";

const CONTENT = {
  en: {
    eyebrow: "Simple & Sacred Process",
    title: "How Online Puja Booking Works",
    subtitle:
      "Experience authentic Vedic rituals from the comfort of your home in four simple, sacred steps.",
    cta: "Book Your Puja Now",
    steps: [
      {
        icon: Calendar,
        step: "01",
        title: "Choose Puja & Muhurat",
        desc: "Select your desired Vedic ritual (Rudrabhishek, Satyanarayan Katha, Mahamrityunjay Jaap) and auspicious date calculated by Vedic Panchang.",
      },
      {
        icon: UserCheck,
        step: "02",
        title: "Provide Gotra & Name",
        desc: "Submit your family Gotra, Nakshatra, and special prayer intentions (Sankalp) for personalized recitation by the pandit.",
      },
      {
        icon: Flame,
        step: "03",
        title: "Authentic Ritual Performed",
        desc: "Certified Gurukul-trained Pandits perform the sacred hawan and archana with 100% pure samagri at consecrated temples or home.",
      },
      {
        icon: Package,
        step: "04",
        title: "Receive Video & Prasad",
        desc: "Watch your puja video recording and receive consecrated temple prasad, holy vibhuti, and sacred threads delivered to your doorstep.",
      },
    ],
  },
  hi: {
    eyebrow: "सरल एवं पावन प्रक्रिया",
    title: "ऑनलाइन पूजा बुकिंग कैसे काम करती है",
    subtitle:
      "अपने घर बैठे चार सरल और पावन चरणों में प्रामाणिक वैदिक अनुष्ठानों का दिव्य अनुभव प्राप्त करें।",
    cta: "अपनी पूजा बुक करें",
    steps: [
      {
        icon: Calendar,
        step: "01",
        title: "पूजा एवं मुहूर्त चुनें",
        desc: "अपनी अभीष्ट पूजा (रुद्राभिषेक, सत्यनारायण कथा, महामृत्युंजय जाप) और वैदिक पंचांग अनुसार शुभ मुहूर्त तिथि का चयन करें।",
      },
      {
        icon: UserCheck,
        step: "02",
        title: "नाम व गोत्र दर्ज करें",
        desc: "व्यक्तिगत वैदिक संकल्प हेतु अपने परिवार का नाम, गोत्र और कुल की मनोकामनाएं सुरक्षित रूप से साझा करें।",
      },
      {
        icon: Flame,
        step: "03",
        title: "वैदिक अनुष्ठान संपन्न",
        desc: "गुरुकुल से दीक्षित प्रमाणित आचार्य शुद्ध हवन सामग्री के साथ विधि-विधान से पावन पूजा व हवन संपन्न करते हैं।",
      },
      {
        icon: Package,
        step: "04",
        title: "वीडियो व पावन प्रसाद पाएं",
        desc: "पूजा दर्शन का एचडी वीडियो प्राप्त करें और अभिमंत्रित पावन प्रसाद, भस्म व रक्षासूत्र सीधे अपने घर मंगवाएं।",
      },
    ],
  },
  te: {
    eyebrow: "సరళమైన విధానం",
    title: "ఆన్‌లైన్ పూజా బుకింగ్ ఎలా పనిచేస్తుంది",
    subtitle:
      "నాలుగు సులభమైన దశల్లో మీ ఇంటి నుంచే ప్రామాణిక వేద పూజలను పొందండి.",
    cta: "పూజను బుక్ చేయండి",
    steps: [
      {
        icon: Calendar,
        step: "01",
        title: "పూజ & ముహూర్తం ఎంచుకోండి",
        desc: "మీకు కావలసిన వేద పూజ మరియు పంచాంగం ప్రకారం శుభ ముహూర్తాన్ని ఎంచుకోండి.",
      },
      {
        icon: UserCheck,
        step: "02",
        title: "గోత్ర నామాలు అందించండి",
        desc: "మీ కుటుంబ సంకల్పం కోసం పేరు మరియు గోత్ర వివరాలను సమర్పించండి.",
      },
      {
        icon: Flame,
        step: "03",
        title: "వేద ఆచారం నిర్వహణ",
        desc: "ధృవీకరించబడిన పండితులు పవిత్ర సామాగ్రితో శాస్త్రోక్తంగా పూజను జరిపిస్తారు.",
      },
      {
        icon: Package,
        step: "04",
        title: "వీడియో & ప్రసాదం పొందండి",
        desc: "పూజ వీడియో రికార్డింగ్ మరియు పవిత్ర ప్రసాదాన్ని మీ ఇంటి వద్దకే అందుకోండి.",
      },
    ],
  },
  ta: {
    eyebrow: "எளிய ஆன்மீக முறை",
    title: "ஆன்லைன் பூஜை முன்பதிவு எவ்வாறு செயல்படுகிறது",
    subtitle:
      "நான்கு எளிய படிகளில் உங்கள் வீட்டிலிருந்தே உண்மையான வேத சடங்குகளை அனுபவியுங்கள்.",
    cta: "இப்போதே பதிவு செய்க",
    steps: [
      {
        icon: Calendar,
        step: "01",
        title: "பூஜை & சுப முகூர்த்தம்",
        desc: "உங்கள் விருப்பமான வேத பூஜை மற்றும் சுப முகூர்த்த தேதியை தேர்வு செய்யுங்கள்.",
      },
      {
        icon: UserCheck,
        step: "02",
        title: "கோத்ர நாம சங்கல்பம்",
        desc: "தனிப்பயன் வேத சங்கல்பத்திற்காக குடும்பத்தினரின் பெயர் மற்றும் கோத்ரத்தை பதிவு செய்க.",
      },
      {
        icon: Flame,
        step: "03",
        title: "முறைப்படியான பூஜை",
        desc: "சான்றளிக்கப்பட்ட வேத பண்டிதர்களால் தூய பூஜை பொருட்களுடன் யாகம் நடத்தப்படும்.",
      },
      {
        icon: Package,
        step: "04",
        title: "வீடியோ & பிரசாதம்",
        desc: "பூஜை வீடியோ பதிவு மற்றும் புனித பிரசாதம் உங்கள் வீட்டிற்கே அனுப்பி வைக்கப்படும்.",
      },
    ],
  },
};

export default function HowOnlinePujaWorks() {
  const { locale } = useI18n();
  const c = CONTENT[locale] || CONTENT.en;

  return (
    <section className="section-pad relative overflow-hidden bg-gradient-to-b from-white via-cream/40 to-white">
      <div className="container-px relative">
        <SectionHeading
          eyebrow={c.eyebrow}
          title={c.title}
          subtitle={c.subtitle}
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {c.steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.step} delay={idx * 80}>
                <div className="group relative flex h-full flex-col justify-between rounded-3xl border border-saffron-100 bg-white p-6 shadow-soft transition-all duration-300 hover:border-saffron-300 hover:shadow-card">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron-50 border border-saffron-200/60 text-saffron-600 shadow-2xs group-hover:bg-saffron-500 group-hover:text-white transition-colors">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="font-display text-2xl font-black text-amber-200/80 group-hover:text-saffron-400 transition-colors">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-ink">
                      {item.title}
                    </h3>

                    <p className="text-xs leading-relaxed text-ink-soft">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      <span>Vedic Step {idx + 1}</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Action Link to Puja Catalog */}
        <div className="mt-10 text-center">
          <Link
            href="/book"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-saffron-500 to-saffron-600 hover:from-saffron-600 hover:to-saffron-700 text-white font-bold px-7 py-3.5 text-xs sm:text-sm shadow-soft transition-all hover:scale-105"
          >
            <span>{c.cta}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

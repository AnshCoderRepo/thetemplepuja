"use client";

import { Flame, CheckCircle, PackageCheck, Sparkles } from "lucide-react";
import { useI18n } from "@/components/providers";
import type { PujaContentDetails, VidhiStep } from "@/lib/puja-content";
import type { Locale } from "@/lib/i18n";

interface PujaVidhiAndSamagriProps {
  content?: Pick<PujaContentDetails, "vidhi" | "samagri">;
  pujaTitle?: string;
}

const DEFAULT_COPY: Record<
  Locale,
  {
    vidhiEyebrow: string;
    vidhiHeading: string;
    vidhiSubtitle: string;
    samagriEyebrow: string;
    samagriHeading: string;
    samagriSubtitle: string;
    purityLabel: string;
    purityText: string;
    vidhi: VidhiStep[];
    samagri: string[];
  }
> = {
  en: {
    vidhiEyebrow: "Authentic Vedic Anushthan",
    vidhiHeading: "Step-by-Step Puja Vidhi & Ritual Procedure",
    vidhiSubtitle:
      "Our certified Brahmins perform every stage strictly according to Vedic traditions and scriptures.",
    samagriEyebrow: "Pure & Sanctified Elements",
    samagriHeading: "Sacred Offerings & Samagri",
    samagriSubtitle:
      "You do not need to arrange anything. All authentic herbs, pure cow ghee, and holy waters are procured and consecrated by our team.",
    purityLabel: "Purity Assurance:",
    purityText:
      "We exclusively use A2 desi cow ghee, organic unadulterated herbs, and pure Gangajal sourced directly from Haridwar/Varanasi.",
    vidhi: [
      {
        step: 1,
        title: "Atma Shuddhi & Swasti Vachan",
        description:
          "Self-purification with holy Gangajal, lighting of the ghee lamp, and Vedic peace invocations.",
      },
      {
        step: 2,
        title: "Gauri-Ganesh Pujan & Sankalp",
        description:
          "Invocations of Lord Ganesha to remove obstacles, followed by the specific gotra & name sankalp of the devotee.",
      },
      {
        step: 3,
        title: "Avahanam & Mukhya Vedic Pujan",
        description:
          "Welcoming the primary deity with shodashopachara rituals, chandan, akshat, and fragrant blossoms.",
      },
      {
        step: 4,
        title: "Mantra Japa & Sacred Havan",
        description:
          "Vedic mantra recitations followed by oblations in the sacred fire with pure cow ghee and herbs.",
      },
      {
        step: 5,
        title: "Maha Mangal Aarti & Prasad Sankalpa",
        description:
          "Traditional camphor aarti with bell rings, prayer for peace, and sanctification of sacred prasad.",
      },
    ],
    samagri: [
      "Pure Gangajal and holy river waters",
      "Panchamrit (pure cow milk, curd, honey, ghee, mishri)",
      "Fresh fragrant flowers, Bilva/Tulsi leaves & malas",
      "Roli, Shwet Chandan, Akshat, Janeu, Supari & Coconut",
      "Pure Desi Ghee & aromatic Havan Samagri",
      "Fresh seasonal fruits & sacred prasad offerings",
    ],
  },
  hi: {
    vidhiEyebrow: "प्रामाणिक वैदिक अनुष्ठान",
    vidhiHeading: "चरण-दर-चरण पूजा विधि एवं शास्त्रोक्त प्रक्रिया",
    vidhiSubtitle:
      "हमारे प्रमाणित वैदिक आचार्य प्रत्येक चरण को शास्त्रों और प्राचीन परंपरा के अनुसार शुद्ध विधि से संपन्न करते हैं।",
    samagriEyebrow: "शुद्ध एवं अभिमंत्रित सामग्री",
    samagriHeading: "पावन अर्पण एवं पूजा सामग्री",
    samagriSubtitle:
      "आपको कुछ भी व्यवस्था करने की आवश्यकता नहीं है। सभी शुद्ध जड़ी-बूटियां, गाय का घी और पवित्र जल हमारी टीम द्वारा एकत्रित किए जाते हैं।",
    purityLabel: "शुद्धता का विश्वास:",
    purityText:
      "हम केवल शुद्ध देसी गाय का A2 घी, मिलावट-रहित जड़ी-बूटियां और हरिद्वार/काशी से प्राप्त पावन गंगाजल का ही उपयोग करते हैं।",
    vidhi: [
      {
        step: 1,
        title: "आत्म शुद्धि एवं स्वस्ति वाचन",
        description:
          "पवित्र गंगाजल से आचमन, घी का दीपक प्रज्वलन और वैदिक शांति मंत्रों का उच्चारण।",
      },
      {
        step: 2,
        title: "गौरी-गणेश पूजन एवं संकल्प",
        description:
          "विघ्नहर्ता भगवान गणेश की आराधना तथा यजमान के नाम और गोत्र के साथ पावन संकल्प।",
      },
      {
        step: 3,
        title: "आवाहन एवं मुख्य वैदिक पूजन",
        description:
          "षोडशोपचार विधि से इष्ट देव का आवाहन, चंदन, अक्षत और सुगंधित पुष्प अर्पण।",
      },
      {
        step: 4,
        title: "मंत्र जाप एवं पवित्र हवन",
        description:
          "वैदिक मंत्रोच्चार के साथ शुद्ध गाय के घी और हवन सामग्री से पावन आहुतियां।",
      },
      {
        step: 5,
        title: "महा मंगल आरती एवं प्रसाद संकल्प",
        description:
          "कर्पूर आरती, शांति पाठ और भक्तों के लिए पावन प्रसाद का अभिमंत्रण।",
      },
    ],
    samagri: [
      "पवित्र गंगाजल एवं पावन नदियों का जल",
      "पंचामृत (शुद्ध गाय का दूध, दही, शहद, घी, मिश्री)",
      "ताजे सुगंधित पुष्प, बिल्व/तुलसी पत्र व मालाएं",
      "रोली, श्वेत चंदन, अक्षत, जनेऊ, सुपारी एवं श्रीफल",
      "शुद्ध देसी घी एवं सुगंधित हवन सामग्री",
      "ताजे ऋतु फल एवं पावन प्रसाद भोग",
    ],
  },
  te: {
    vidhiEyebrow: "ప్రామాణిక వేద అనుష్ఠానం",
    vidhiHeading: "దశలవారీ పూజా విధానం & ఆచార పద్ధతి",
    vidhiSubtitle:
      "మా ధృవీకరించబడిన వేద పండితులు ప్రతి దశను శాస్త్ర ప్రకారం నిష్ఠతో నిర్వహిస్తారు.",
    samagriEyebrow: "పవిత్ర & శుద్ధ సామగ్రి",
    samagriHeading: "పవిత్ర సమర్పణలు & పూజా సామగ్రి",
    samagriSubtitle:
      "మీరు ఏమీ సిద్ధం చేయాల్సిన అవసరం లేదు. స్వచ్ఛమైన ఆవు నెయ్యి, గంగాజలం మరియు పూజా ద్రవ్యాలు అన్నీ మా బృందమే సమకూరుస్తుంది.",
    purityLabel: "స్వచ్ఛత హామీ:",
    purityText:
      "మేము కేవలం A2 దేశీ ఆవు నెయ్యి, స్వచ్ఛమైన మూలికలు మరియు హరిద్వార్/కాశీ గంగాజలాన్ని మాత్రమే ఉపయోగిస్తాము.",
    vidhi: [
      {
        step: 1,
        title: "ఆత్మ శుద్ధి & స్వస్తి వాచనం",
        description: "పవిత్ర గంగాజలంతో శుద్ధి, దీపారాధన మరియు వేద శాంతి మంత్రోచ్చారణ.",
      },
      {
        step: 2,
        title: "గౌరీ-గణేశ పూజ & సంకల్పం",
        description: "విఘ్నేశ్వర ఆరాధన మరియు భక్తుని పేరు, గోత్రంతో సంకల్పం.",
      },
      {
        step: 3,
        title: "ఆవాహనం & ముఖ్య వేద పూజ",
        description: "షోడశోపచార పూజ, చందనం, అక్షతలు మరియు పుష్ప సమర్పణ.",
      },
      {
        step: 4,
        title: "మంత్ర జపం & పవిత్ర హోమం",
        description: "వేద మంత్ర పఠనంతో స్వచ్ఛమైన ఆవు నెయ్యి మరియు ద్రవ్యాలతో హోమం.",
      },
      {
        step: 5,
        title: "మహా మంగళ హారతి & ప్రసాద సంకల్పం",
        description: "కర్పూర నీరాజనం, శాంతి ప్రార్థన మరియు ప్రసాద వితరణ సంకల్పం.",
      },
    ],
    samagri: [
      "పవిత్ర గంగాజలం మరియు పుణ్య నదీ జలాలు",
      "పంచామృతం (స్వచ్ఛమైన ఆవు పాలు, పెరుగు, తేనె, నెయ్యి, పటికబెల్లం)",
      "తాజా సుగంధ పుష్పాలు, బిల్వ/తులసి దళాలు & మాలలు",
      "కుంకుమ, శ్వేత చందనం, అక్షతలు, జంద్యం, వక్క & కొబ్బరికాయ",
      "స్వచ్ఛమైన దేశీ నెయ్యి & సుగంధ హోమ సామగ్రి",
      "తాజా కాలానుగుణ పండ్లు & పవిత్ర ప్రసాద నైవేద్యాలు",
    ],
  },
  ta: {
    vidhiEyebrow: "உண்மையான வேத அனுஷ்டானம்",
    vidhiHeading: "படிப்படியான பூஜை விதி & சடங்கு முறைகள்",
    vidhiSubtitle:
      "எங்கள் சான்றளிக்கப்பட்ட வேத பண்டிதர்கள் ஒவ்வொரு நிலையையும் ஆகம மற்றும் வேத சாஸ்திரப்படி நடத்துகிறார்கள்.",
    samagriEyebrow: "தூய & புனித பொருட்கள்",
    samagriHeading: "புனித சமர்ப்பணங்கள் & பூஜை சாமக்ரி",
    samagriSubtitle:
      "நீங்கள் எதையும் ஏற்பாடு செய்யத் தேவையில்லை. அனைத்து தூய மூலிகைகள், பசு நெய் மற்றும் புனித தீர்த்தம் எங்கள் குழுவால் ஏற்பாடு செய்யப்படும்.",
    purityLabel: "தூய்மை உத்தரவாதம்:",
    purityText:
      "நாங்கள் A2 நாட்டுப் பசு நெய், கலப்படமற்ற மூலிகைகள் மற்றும் ஹரித்வார்/காசியிலிருந்து பெறப்பட்ட தூய கங்காஜலத்தை மட்டுமே பயன்படுத்துகிறோம்.",
    vidhi: [
      {
        step: 1,
        title: "ஆத்ம சுத்தி & ஸ்வஸ்தி வாசனம்",
        description: "புனித கங்காஜலத்தால் சுத்தி, நெய் தீபம் ஏற்றுதல் மற்றும் வேத சாந்தி மந்திரங்கள்.",
      },
      {
        step: 2,
        title: "கௌரி-கணேச பூஜை & சங்கல்பம்",
        description: "விநாயகர் வழிபாடு மற்றும் பக்தரின் பெயர், கோத்திரத்துடன் சங்கல்பம்.",
      },
      {
        step: 3,
        title: "ஆவாஹனம் & முக்கிய வேத பூஜை",
        description: "ஷோடசோபசார வழிபாடு, சந்தனம், அட்சதை மற்றும் நறுமண மலர் அர்ச்சனை.",
      },
      {
        step: 4,
        title: "மந்திர ஜபம் & புனித ஹோமம்",
        description: "வேத மந்திர பாராயணத்துடன் தூய பசு நெய் மற்றும் ஹோம திரவியங்களால் ஹோமம்.",
      },
      {
        step: 5,
        title: "மகா மங்கள ஆரத்தி & பிரசாத சங்கல்பம்",
        description: "கற்பூர ஆரத்தி, சாந்தி பிரார்த்தனை மற்றும் புனித பிரசாத ஆசீர்வாதம்.",
      },
    ],
    samagri: [
      "தூய கங்காஜலம் மற்றும் புனித நதி தீர்த்தங்கள்",
      "பஞ்சாமிர்தம் (பசு பால், தயிர், தேன், நெய், கற்கண்டு)",
      "புதிய நறுமண மலர்கள், வில்வம்/துளசி இலைகள் & மாலைகள்",
      "குங்குமம், சந்தனம், அட்சதை, பூணூல், பாக்கு & தேங்காய்",
      "தூய பசு நெய் & நறுமண ஹோம சாமக்ரி",
      "புதிய பருவகால பழங்கள் & புனித பிரசாதம்",
    ],
  },
};

export default function PujaVidhiAndSamagri({
  content,
}: PujaVidhiAndSamagriProps) {
  const { locale } = useI18n();
  const copy = DEFAULT_COPY[locale] || DEFAULT_COPY.en;
  const vidhiList = content?.vidhi?.length ? content.vidhi : copy.vidhi;
  const samagriList = content?.samagri?.length ? content.samagri : copy.samagri;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* ── Left Column: Step-by-Step Vidhi ── */}
      <div className="lg:col-span-7 rounded-3xl border border-saffron-200/90 bg-white p-6 sm:p-8 shadow-card space-y-6">
        <div>
          <div className="flex items-center gap-2 text-saffron-800 font-bold text-xs uppercase tracking-wider mb-2">
            <Flame className="h-4 w-4 text-orange-500" />
            <span>{copy.vidhiEyebrow}</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {copy.vidhiHeading}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-soft">
            {copy.vidhiSubtitle}
          </p>
        </div>

        <div className="space-y-4 relative before:absolute before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-saffron-100">
          {vidhiList.map((step) => (
            <div key={step.step} className="relative flex items-start gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-saffron-500 to-amber-600 text-white font-bold text-xs shadow-sm ring-4 ring-white z-10">
                {step.step}
              </span>
              <div className="flex-1 rounded-2xl border border-saffron-100 bg-saffron-50/25 p-4 shadow-2xs">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-ink-soft leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Column: Required Sacred Samagri ── */}
      <div className="lg:col-span-5 rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-amber-50/50 via-white to-saffron-50/40 p-6 sm:p-8 shadow-card space-y-5">
        <div>
          <div className="flex items-center gap-2 text-saffron-800 font-bold text-xs uppercase tracking-wider mb-2">
            <PackageCheck className="h-4 w-4 text-emerald-600" />
            <span>{copy.samagriEyebrow}</span>
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 tracking-tight">
            {copy.samagriHeading}
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            {copy.samagriSubtitle}
          </p>
        </div>

        <ul className="space-y-2.5">
          {samagriList.map((item, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 rounded-xl border border-saffron-100 bg-white p-3 text-xs sm:text-sm text-ink font-medium shadow-2xs"
            >
              <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950 flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>{copy.purityLabel}</strong> {copy.purityText}
          </p>
        </div>
      </div>
    </section>
  );
}

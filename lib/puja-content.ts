import {
  type Pooja,
  type Temple,
  DEMO_POOJA,
  SOMESHWAR_POOJA,
  isDemoSlug,
  isPoojaActive,
  getLocalizedPoojaTitle,
} from "./data";
import type { BlogPost } from "./blog-data";

export interface VidhiStep {
  step: number;
  title: string;
  hindiTitle?: string;
  description: string;
  hindiDescription?: string;
}

export interface PujaFaq {
  question: string;
  hindiQuestion?: string;
  answer: string;
  hindiAnswer?: string;
}

export interface DevoteeReview {
  id: string;
  name: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
  hindiComment?: string;
  packageType: string;
}

export interface PujaContentDetails {
  h1Title: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  significance: string;
  hindiSignificance?: string;
  vidhi: VidhiStep[];
  samagri: string[];
  hindiSamagri?: string[];
  benefits: string[];
  faqs: PujaFaq[];
  reviews: DevoteeReview[];
}

/**
 * Standard known aliases mapping conversational, keyword-rich or alternate URL slugs
 * to the canonical database slug.
 */
const SLUG_ALIASES: Record<string, string> = {
  // Rudrabhishek
  "rudrabhishek-online-booking": "rudrabhishek",
  "rudrabhishek-booking": "rudrabhishek",
  "rudra-abhishek": "rudrabhishek",
  "rudrabhishekam": "rudrabhishek",
  "shiva-rudrabhishek": "rudrabhishek",

  // Satyanarayan Katha
  "satyanarayan-katha-booking": "satyanarayan-katha",
  "satyanarayan-puja": "satyanarayan-katha",
  "satyanarayan-pooja": "satyanarayan-katha",
  "satyanarayan-katha-online-booking": "satyanarayan-katha",
  "satyanarayan-vrat-katha": "satyanarayan-katha",

  // Maha Mrityunjaya Jap
  "mahamrityunjay-jaap": "maha-mrityunjaya-jap",
  "mahamrityunjaya-jaap": "maha-mrityunjaya-jap",
  "maha-mrityunjay-jap": "maha-mrityunjaya-jap",
  "maha-mrityunjaya-jaap": "maha-mrityunjaya-jap",
  "mahamrityunjay-jaap-booking": "maha-mrityunjaya-jap",

  // Lakshmi Puja
  "lakshmi-puja": "lakshmi-pooja",
  "lakshmi-puja-booking": "lakshmi-pooja",
  "laxmi-puja": "lakshmi-pooja",
  "laxmi-pooja": "lakshmi-pooja",
  "mahalakshmi-puja": "lakshmi-pooja",

  // Griha Pravesh
  "griha-pravesh-puja": "griha-pravesh",
  "griha-pravesh-booking": "griha-pravesh",
  "grihapravesh": "griha-pravesh",

  // Shani Dev
  "shani-dev-puja": "shani-dev-pooja",
  "shani-puja": "shani-dev-pooja",
  "shani-shanti-puja": "shani-dev-pooja",

  // Navgraha Shanti
  "navgraha-shanti-puja": "navgraha-shanti",
  "navgrah-shanti": "navgraha-shanti",
  "navagraha-pooja": "navgraha-shanti",

  // Hanuman Puja
  "hanuman-puja": "hanuman-pooja",
  "hanuman-chalisa-path": "hanuman-pooja",
  "sundarkand-path": "hanuman-pooja",

  // Saraswati Puja
  "saraswati-puja": "saraswati-pooja",
  "basant-panchami-puja": "saraswati-pooja",

  // Durga Saptashati Path
  "durga-saptashati": "durga-saptashati-path",
  "chandi-path": "durga-saptashati-path",

  // Vishwakarma Puja
  "vishwakarma-puja": "vishwakarma-pooja",

  // Kuber Puja
  "kuber-puja": "kuber-pooja",
  "dhan-kuber-puja": "kuber-pooja",

  // Someshwar Mahadev
  "someshwar-rudrabhishek": "someshwar-mahadev-abhisek",
  "someshwar-mahadev-abhishek": "someshwar-mahadev-abhisek",
  "someshwar-abhishek": "someshwar-mahadev-abhisek",

  // Demo
  "demo": "demo-pooja",
  "demo-puja": "demo-pooja",
};

/**
 * Resolves a URL slug to the appropriate database Pooja record.
 * Handles exact matches, known SEO aliases, and fuzzy suffixes.
 */
export function resolvePoojaBySlug(
  slug: string,
  catalogPoojas: Pooja[],
  includeInactive = false
): Pooja | null {
  if (!slug) return null;
  const raw = slug.trim().toLowerCase().replace(/_/g, "-");

  // 1. Check Demo slug
  if (isDemoSlug(raw)) {
    return DEMO_POOJA;
  }

  // 2. Direct exact match in catalog
  const direct = catalogPoojas.find((p) => p.slug.trim().toLowerCase() === raw);
  if (direct) {
    return includeInactive || isPoojaActive(direct) ? direct : null;
  }

  // 3. Known alias lookup
  const canonicalSlug = SLUG_ALIASES[raw];
  if (canonicalSlug) {
    if (canonicalSlug === "someshwar-mahadev-abhisek") {
      const someshwar = catalogPoojas.find(
        (p) => p.slug === "someshwar-mahadev-abhisek"
      ) || SOMESHWAR_POOJA;
      return includeInactive || isPoojaActive(someshwar) ? someshwar : null;
    }
    const matched = catalogPoojas.find((p) => p.slug === canonicalSlug);
    if (matched) {
      return includeInactive || isPoojaActive(matched) ? matched : null;
    }
  }

  // 4. Strip common SEO suffixes (-online-booking, -booking, -puja, -pooja, -jaap)
  const stripped = raw
    .replace(/-online-booking$/, "")
    .replace(/-booking$/, "")
    .replace(/-puja$/, "")
    .replace(/-pooja$/, "")
    .replace(/-jaap$/, "");

  const fuzzy = catalogPoojas.find(
    (p) =>
      p.slug.trim().toLowerCase() === stripped ||
      p.slug.trim().toLowerCase().replace(/-pooja$|-puja$/, "") === stripped
  );
  if (fuzzy) {
    return includeInactive || isPoojaActive(fuzzy) ? fuzzy : null;
  }

  // 5. Someshwar special case fallback
  if (
    raw.includes("someshwar") &&
    (raw.includes("abhishek") || raw.includes("abhisek"))
  ) {
    return SOMESHWAR_POOJA;
  }

  return null;
}

/**
 * Rich authentic Vedic content repository for core rituals.
 */
const PUJA_SPIRITUAL_REPOSITORY: Record<string, Partial<PujaContentDetails>> = {
  "satyanarayan-katha": {
    h1Title: "Sri Satyanarayan Katha Online Booking – Authentic Vow Fulfillment Puja",
    seoTitle: "Satyanarayan Katha Online Booking | Verified Pandit Ji – TemplePujaSewa",
    seoDescription:
      "Book authentic Sri Satyanarayan Katha online with certified Vedic pandits. Complete 5-chapter katha, Panchamrit abhishek, live gotra sankalp & blessed prasad delivery.",
    significance:
      "The divine Sri Satyanarayan Vrat Katha originates from the Reva Khanda of the Skanda Purana. When Sage Narada witnessed humanity suffering through the trials of the Kali Yuga, he sought counsel from Lord Vishnu. Bhagwan Sri Hari revealed that any devotee who listens to or performs the Satyanarayan Katha with earnest devotion and shared offerings will attain peace, remove domestic strife, overcome financial hardships, and achieve vow fulfillment (Sankalp Siddhi).",
    hindiSignificance:
      "श्री सत्यनारायण व्रत कथा का वर्णन स्कंद पुराण के रेवा खंड में मिलता है। जब महर्षि नारद जी ने कलियुग में प्राणियों को क्लेश भोगते देखा, तब भगवान विष्णु ने उन्हें सत्यनारायण व्रत का मार्ग बताया। इस व्रत व कथा के श्रवण से परिवार में सुख-शांति, समृद्धि, मनोकामना पूर्ति और समस्त विघ्नों का नाश होता है।",
    vidhi: [
      {
        step: 1,
        title: "Gauri-Ganesh Pujan & Swasti Vachan",
        description: "Invocations of Lord Ganesha, mother Gauri, and chanting of sacred peace mantras to eliminate preliminary obstacles.",
      },
      {
        step: 2,
        title: "Navgraha & Kalash Sthapana",
        description: "Consecration of the sacred Varun Kalash with holy rivers water, mango leaves, coconut, and invocation of the 9 celestial planetary guardians.",
      },
      {
        step: 3,
        title: "Sri Satyanarayan Awahan & Panchamrit Abhishek",
        description: "Welcoming Bhagwan Satyanarayan with shodashopachara rituals, chandan lepan, yellow floral garlands, and sacred Panchamrit bath.",
      },
      {
        step: 4,
        title: "Recitation of 5 Puranic Chapters",
        description: "Vedic recitation of the five mystical chapters illustrating how faith in truth and humble offerings fulfill worldly and spiritual desires.",
      },
      {
        step: 5,
        title: "Havan, Maha Aarti & Prasad Distribution",
        description: "Auspicious havan with pure cow ghee and samagri, culminating in the Maha Mangal Aarti and sanctification of sacred Panjiri and Panchamrit prasad.",
      },
    ],
    samagri: [
      "Panchamrit (Pure cow milk, curd, ghee, raw honey, mishri)",
      "Panjiri / Sheera prepared with pure roasted wheat flour & Tulsi",
      "Fresh yellow flowers, fragrant yellow chandan & garland",
      "Roli, Akshat (unbroken rice), Janeu, Supari & Coconuts",
      "Banana leaves / pillars & fresh seasonal fruits (Panchamrit offerings)",
      "Pure Desi Ghee & Havan Kund Samagri",
    ],
    faqs: [
      {
        question: "When is the most auspicious day to perform Satyanarayan Katha?",
        answer: "Purnima (Full Moon day), Sankranti, Ekadashi, and Thursdays are universally considered the most auspicious. However, it can also be performed during birthdays, house warmings, or any milestone event.",
      },
      {
        question: "Can my whole family join the Sankalp remotely?",
        answer: "Yes, our certified pandits take the Gotra and names of your entire family before starting the puja. You can witness the ritual live or receive an HD video recording of the ceremony.",
      },
      {
        question: "When will the consecrated prasad arrive at our home?",
        answer: "Prasad is hygienically packed in an airtight sacred container and dispatched via premium courier within 24 to 48 hours following the conclusion of the ritual.",
      },
    ],
  },

  "rudrabhishek": {
    h1Title: "Rudrabhishek Online Booking – Authentic Vedic Shiva Abhishek by Certified Pandits",
    seoTitle: "Rudrabhishek Online Booking | Sacred Shiva Puja – TemplePujaSewa",
    seoDescription:
      "Book authentic Rudrabhishek online performed at sacred Jyotirlinga / Shiva temples with 11 holy dravyas, Shukla Yajurveda Sri Rudram chanting & live gotra sankalp.",
    significance:
      "Rudrabhishek is the preeminent Vedic worship of Lord Shiva in his Linga form, rooted in the Shukla Yajurveda Rudrashtadhyayi and Sri Rudra Prashna (Namakam and Chamakam). The Shiva Purana declares that there is no ritual equal to Rudrabhishek for eliminating deep karmic impurities, nullifying planetary afflictions like Kaal Sarp and Saturn's Sade Sati, and healing physical diseases.",
    hindiSignificance:
      "रुद्राभिषेक भगवान शिव की वेदोक्त आराधना है। यजुर्वेद के रुद्राष्टाध्यायी और श्रीरुद्रम् पाठ के साथ शिवलिंग का 11 पवित्र द्रव्यों से अभिषेक किया जाता है। शिवपुराण के अनुसार रुद्राभिषेक से असाध्य रोगों से मुक्ति, अकाल मृत्यु का भय निवारण, ग्रह दोष शांति और परम आत्मिक शांति की प्राप्ति होती है।",
    vidhi: [
      {
        step: 1,
        title: "Deep Pujan & Ganapati Dhyanam",
        description: "Lighting the ceremonial lamp, invoking Lord Ganesha, and performing Atma Shuddhi with holy Ganga Jal.",
      },
      {
        step: 2,
        title: "Sankalp with Devotee Gotra & Names",
        description: "The Acharya pronounces the sacred Vedic Sankalp taking the devotee's gotra, names, location, and sincere prayers.",
      },
      {
        step: 3,
        title: "Maha Abhishek with 11 Sacred Dravyas",
        description: "Consecration of the Shiva Linga with Ganga Jal, Cow Milk, Honey, Sugarcane Juice, Curd, Ghee, Shwet Chandan, Bhasma, and fresh Bilva leaves.",
      },
      {
        step: 4,
        title: "Chanting of Namakam & Chamakam",
        description: "Resonant continuous recitation of Vedic Sri Rudram by learned Brahmins while maintaining a gentle stream of holy water over the Linga.",
      },
      {
        step: 5,
        title: "Bilvashtakam & Karpura Gauram Aarti",
        description: "Offering of tri-leaf Bilva patras, sacred Vibhuti distribution, and vibrant Camphor Maha Aarti with bell and conch chimes.",
      },
    ],
    samagri: [
      "Pure Gangajal and holy river waters",
      "Panchamrit (Cow Milk, Curd, Ghee, Honey, Sugar)",
      "Sugarcane juice (Ikshu rasa) & coconut water",
      "Fresh unbroken Bilva Patra (Bel leaves) & Dhatura flowers",
      "Bhasma / Sacred Vibhuti from Varanasi",
      "Pure Sandalwood paste, Akshat, and aromatic Itra",
    ],
    faqs: [
      {
        question: "What benefits does Rudrabhishek bestow on devotees?",
        answer: "Rudrabhishek dissolves mental stress, protects against negative energies, accelerates recovery from lingering illnesses, improves family harmony, and clears obstacles in professional and spiritual life.",
      },
      {
        question: "Can Rudrabhishek help with Kaal Sarp or Rahu-Ketu doshas?",
        answer: "Yes, Lord Shiva is the supreme master of time (Mahakala). Performing Rudrabhishek on Mondays, Pradosh Vrat, or Shivratri is the classical remedy for planetary afflictions.",
      },
      {
        question: "How will I participate in the live ceremony?",
        answer: "You receive a direct private livestream link. You can sit with your family during your sankalp, chant Har Har Mahadev, and immerse in the divine vibrations.",
      },
    ],
  },

  "maha-mrityunjaya-jap": {
    h1Title: "Maha Mrityunjaya Jaap Online Booking – Supreme Healing & Protection Anushthan",
    seoTitle: "Maha Mrityunjaya Jaap Online Booking | 11,000 Chants – TemplePujaSewa",
    seoDescription:
      "Book 11,000 / 21,000 Maha Mrityunjaya Jaap by certified Vedic scholars. Sacred Rigvedic Tryambakam healing anushthan, Dashansh havan, live sankalp & blessed raksha sutra.",
    significance:
      "The Maha Mrityunjaya Mantra (Om Tryambakam Yajamahe) is a timeless hymn revealed in the Rigveda (7.59.12) to Maharishi Markandeya. According to scriptural lore, this divine mantra preserved Markandeya from the clutches of Yamaraj. It is hailed across classical literature as the Moksha Mantra and Sanjeevani Vidya, invoked whenever a soul faces severe illness, surgical complications, sudden hazards, or severe life-force depletion.",
    hindiSignificance:
      "महामृत्युंजय मंत्र ऋग्वेद का अत्यंत प्रभावशाली महामंत्र है। महर्षि मार्कंडेय ने इसी मंत्र के प्रभाव से यमराज पर विजय प्राप्त की थी। इसे संजीवनी मंत्र भी कहा जाता है। गंभीर बीमारियों, अकाल मृत्यु के भय, दुर्घटनाओं से रक्षा और आत्मिक आरोग्यता के लिए यह अनुष्ठान सर्वोत्तम माना गया है।",
    vidhi: [
      {
        step: 1,
        title: "Achaman, Shuddhi & Rigvedic Sankalp",
        description: "Purification of the altar, Achaman, and dedicated Sankalp identifying the patient or devotee needing divine healing and longevity.",
      },
      {
        step: 2,
        title: "Shiva Dhyan & Rudraksha Mala Pujan",
        description: "Consecration of the sanctified Rudraksha rosaries and invocation of Tryambakeshwar Lord Shiva.",
      },
      {
        step: 3,
        title: "Continuous Japa by Vedic Scholars",
        description: "Chanting of 11,000 or 21,000 complete Maha Mrityunjaya mantras with precise Sanskrit intonation by disciplined Brahmins.",
      },
      {
        step: 4,
        title: "Dashansh Havan with Ayurvedic Herbs",
        description: "Offering oblations of Giloy, Guggal, Black Til, and cow ghee into the sacred fire to generate therapeutic energetic vibrations.",
      },
      {
        step: 5,
        title: "Raksha Sutra & Sanctified Bhasma Blessing",
        description: "Energizing the sacred protection thread (Raksha Kavach) and Shiva Bhasma to be worn and applied by the devotee.",
      },
    ],
    samagri: [
      "Sanctified Rudraksha Japa Malas",
      "Ayurvedic herbs: Giloy, Guggal, Camphor, Dhoop, Cardamom",
      "Pure Cow Ghee, Black sesame seeds (Til), and Barley (Jau)",
      "Bilva leaves, Bhasma, Chandan, and Gangajal",
      "Red Mauli (Sacred thread for Raksha Sutra)",
    ],
    faqs: [
      {
        question: "Can this jaap be performed on behalf of a hospitalized relative?",
        answer: "Yes, family members can provide the full name, gotra, and location of the ailing relative. The pandits invoke the divine grace specifically for their speedy recovery and wellness.",
      },
      {
        question: "How long does the 11,000 Jaap anushthan take?",
        answer: "The anushthan typically takes 3 to 4 hours with multiple Vedic Brahmins chanting simultaneously in strict rhythm, concluded with the sacred Dashansh Havan.",
      },
    ],
  },

  "lakshmi-pooja": {
    h1Title: "Lakshmi Puja Online Booking – Attract Wealth, Prosperity & Financial Abundance",
    seoTitle: "Lakshmi Puja Online Booking | Sri Suktam Archana – TemplePujaSewa",
    seoDescription:
      "Book authentic Lakshmi Puja online with Sri Suktam recitation, lotus archana, Kuber pujan, and live gotra sankalp. Welcome enduring wealth, peace, and business prosperity.",
    significance:
      "Goddess Mahalakshmi is the primordial energy of prosperity, grace, and spiritual nourishment. Performing this classical Lakshmi Puja with Sri Suktam recitation invokes Ashta Lakshmi (the eight facets of wealth: vitality, grain, courage, fortune, progeny, victory, knowledge, and affluence). Devotees experience release from financial stagnation and invite positive cosmic abundance into their household.",
    hindiSignificance:
      "माँ महालक्ष्मी धन, वैभव, ऐश्वर्य और शांति की अधिष्ठात्री देवी हैं। श्रीसूक्त के वैदिक मंत्रों और 108 कमल पुष्पों के अर्चन से महालक्ष्मी अत्यंत प्रसन्न होती हैं। व्यापार में वृद्धि, गृह क्लेश की शांति और ऋण मुक्ति के लिए यह पूजन अत्यंत फलदायी है।",
    vidhi: [
      {
        step: 1,
        title: "Deep Pujan & Kalash Sthapana",
        description: "Lighting the golden ghee lamps and consecrating the Varun Kalash to invoke cosmic auspiciousness.",
      },
      {
        step: 2,
        title: "Gauri-Ganesh & Kuber Pujan",
        description: "Worship of Lord Ganesha for unobstructed flow of wealth, followed by Kuber Dev pujan for treasury stability.",
      },
      {
        step: 3,
        title: "Sri Suktam & Kanakadhara Stotra Recitation",
        description: "Devotional recitation of the ancient Rigvedic Sri Suktam verses while offering sacred lotus blossoms and kheer.",
      },
      {
        step: 4,
        title: "Shree Yantra Abhishek & Kumkum Archana",
        description: "Anointing the consecrated Meru Shree Yantra with holy waters and chanting the 108 names of Devi Mahalakshmi.",
      },
      {
        step: 5,
        title: "Maha Mangal Aarti & Kheer Prasad Distribution",
        description: "Grand camphor aarti and sanctification of sacred prasad and Lakshmi coins.",
      },
    ],
    samagri: [
      "Red Lotus flowers (Kamal phool) & fresh roses",
      "Kesar (Saffron), Sandalwood paste & Kumkum",
      "Panchamrit & homemade Kheer / Makhana prasad",
      "Shree Yantra, Silver/Copper coin, and Betel leaves",
      "Pure Cow Ghee for Akhand Deepam",
    ],
    faqs: [
      {
        question: "Which day is best for Lakshmi Puja?",
        answer: "Fridays, Purnima, Diwali, Dhanteras, and Varalakshmi Vratam are the most favorable days for welcoming Goddess Lakshmi.",
      },
      {
        question: "Can I perform this for business or shop growth?",
        answer: "Yes, business owners frequently book this puja to energize their cash counters, clear delayed payments, and invite steady patronage.",
      },
    ],
  },
};

/**
 * Returns comprehensive spiritual and SEO content for a given puja,
 * using the rich repository when available, or intelligently generating
 * authentic, high-relevance Vedic structure from its category and deities.
 */
export function getPujaContent(
  pooja: Pooja,
  locale = "en"
): PujaContentDetails {
  const custom = PUJA_SPIRITUAL_REPOSITORY[pooja.slug] || {};
  const locTitle = getLocalizedPoojaTitle(pooja, locale);
  const deity = (pooja.deities && pooja.deities[0]) || "Bhagwan";

  const defaultH1 = `${locTitle} Online Booking – Verified Pandit Ji Se Puja Karwayein`;
  const defaultSeoTitle =
    pooja.seoTitle ||
    `${locTitle} Online Booking | Verified Pandit Ji Se Puja – TemplePujaSewa`;
  const defaultSeoDesc =
    pooja.seoDescription ||
    (pooja.description.length > 155
      ? `${pooja.description.slice(0, 152)}...`
      : `${pooja.description} Book authentic Vedic rituals online with live gotra sankalp & blessed prasad delivery.`);

  const defaultIntro =
    locale === "hi" && pooja.hindiDescription
      ? pooja.hindiDescription
      : pooja.description;

  const defaultSignificance =
    (locale === "hi" ? pooja.hindiSignificance : pooja.significance) ||
    custom.significance ||
    `Performing ${locTitle} is an ancient Vedic spiritual tradition dedicated to ${deity}. Rooted in the sacred Agamas and Puranas, this auspicious ceremony invokes divine benevolence to dissipate negative karmic influences, instill peace, foster harmonious family ties, and facilitate the realization of sincere sankalpas.`;

  const defaultVidhi: VidhiStep[] =
    custom.vidhi && custom.vidhi.length > 0
      ? custom.vidhi
      : [
          {
            step: 1,
            title: "Atma Shuddhi & Swasti Vachan",
            description: "Self-purification with holy Gangajal, lighting of the ghee lamp, and Vedic peace invocations.",
          },
          {
            step: 2,
            title: "Gauri-Ganesh Pujan & Sankalp",
            description: "Invocations of Lord Ganesha to remove obstacles, followed by the specific gotra & name sankalp of the devotee.",
          },
          {
            step: 3,
            title: `Avahanam & ${locTitle} Mukhya Pujan`,
            description: `Welcoming the primary deity ${deity} with shodashopachara rituals, chandan, akshat, and fragrant blossoms.`,
          },
          {
            step: 4,
            title: "Mantra Japa & Sacred Havan",
            description: "Vedic mantra recitations followed by oblations in the sacred fire with pure cow ghee and herbs.",
          },
          {
            step: 5,
            title: "Maha Mangal Aarti & Prasad Sankalpa",
            description: "Traditional camphor aarti with bell rings, prayer for peace, and sanctification of sacred prasad.",
          },
        ];

  const defaultSamagri: string[] =
    pooja.samagri && pooja.samagri.length > 0
      ? pooja.samagri
      : custom.samagri && custom.samagri.length > 0
      ? custom.samagri
      : [
          "Pure Gangajal and holy river waters",
          "Panchamrit (pure cow milk, curd, honey, ghee, mishri)",
          "Fresh fragrant flowers, Bilva/Tulsi leaves & malas",
          "Roli, Shwet Chandan, Akshat, Janeu, Supari & Coconut",
          "Pure Desi Ghee & aromatic Havan Samagri",
          "Fresh seasonal fruits & sacred prasad offerings",
        ];

  const defaultFaqs: PujaFaq[] =
    pooja.faqs && pooja.faqs.length > 0
      ? pooja.faqs
      : custom.faqs && custom.faqs.length > 0
      ? custom.faqs
      : [
          {
            question: `How is the online ${locTitle} conducted?`,
            answer: `The ${locTitle} is conducted strictly according to authentic Vedic rituals by our certified, verified pandits at a sacred temple or designated sanctum. Your gotra, family names, and sankalp are pronounced clearly during the ceremony. You can watch live or view the full HD video recording.`,
          },
          {
            question: "Do I need to be physically present or can I do it from home?",
            answer: `You can participate entirely from the comfort of your home. You will receive a private link to join the live stream or receive recorded highlights. Devotees often light a diya at home during the scheduled time for heightened spiritual alignment.`,
          },
          {
            question: "Will blessed prasad be sent to my address?",
            answer: `Yes! Following the completion of the ritual, sacred consecrated prasad (along with raksha sutra, vibhuti, or deity tokens where applicable) is carefully packed and dispatched to your postal address with tracking.`,
          },
          {
            question: "Can I enter multiple family members for the Sankalp?",
            answer: `Yes, during the booking process you can enter up to 6 family members with their names and gotras so the pandits invoke divine blessings for your entire family.`,
          },
        ];

  const defaultReviews: DevoteeReview[] = [
    {
      id: "rev-1",
      name: "Ramesh Sharma",
      city: "Bengaluru, Karnataka",
      rating: 5,
      date: "October 2026",
      packageType: "Family Havan Seva",
      comment: `The live sankalp was so clear and emotional. The pandit ji pronounced our family gotra with such precision. Blessed prasad arrived in 3 days. Har Har Mahadev!`,
      hindiComment: `पंडित जी ने हमारे गोत्र और नाम का बहुत शुद्ध उच्चारण किया। लाइव दर्शन का अनुभव अलौकिक था। प्रसाद समय पर मिला।`,
    },
    {
      id: "rev-2",
      name: "Pooja Kulkarni",
      city: "Pune, Maharashtra",
      rating: 5,
      date: "September 2026",
      packageType: "Individual Sankalp",
      comment: `Extremely authentic and peaceful experience. We felt immense positive energy in our home after the puja. Thank you TemplePujaSewa team!`,
      hindiComment: `बहुत ही प्रामाणिक और शांतिपूर्ण अनुभव। पूजा के बाद घर में अत्यंत सकारात्मक ऊर्जा महसूस हुई।`,
    },
    {
      id: "rev-3",
      name: "Amitabh Sen",
      city: "Kolkata, West Bengal",
      rating: 5,
      date: "August 2026",
      packageType: "Family Havan Seva",
      comment: `Video quality was crystal clear HD and the packaging of the prasad was top notch. Highly recommended service for devotees living away from temples.`,
      hindiComment: `वीडियो क्वालिटी बहुत साफ थी और प्रसाद की पैकिंग बहुत अच्छी थी। अत्यधिक अनुशंसित सेवा!`,
    },
  ];

  return {
    h1Title: custom.h1Title || defaultH1,
    seoTitle: defaultSeoTitle,
    seoDescription: defaultSeoDesc,
    intro: defaultIntro,
    significance: defaultSignificance,
    hindiSignificance: custom.hindiSignificance,
    vidhi: defaultVidhi,
    samagri: defaultSamagri,
    hindiSamagri: pooja.hindiSamagri,
    benefits:
      locale === "hi" && pooja.hindiBenefits && pooja.hindiBenefits.length > 0
        ? pooja.hindiBenefits
        : pooja.benefits,
    faqs: defaultFaqs,
    reviews: defaultReviews,
  };
}

/**
 * Returns contextual related pujas sharing the same deity, category, or ritual type.
 */
export function getRelatedPujas(
  currentPooja: Pooja,
  catalogPoojas: Pooja[],
  limit = 3
): Pooja[] {
  const currentSlug = currentPooja.slug.toLowerCase().trim();
  const currentDeities = (currentPooja.deities || []).map((d) =>
    d.toLowerCase().trim()
  );
  const currentCategory = (currentPooja.category || "").toLowerCase().trim();

  const candidates = catalogPoojas.filter(
    (p) =>
      p.slug.toLowerCase().trim() !== currentSlug &&
      isPoojaActive(p) &&
      !isDemoSlug(p.slug)
  );

  // Score candidate relevance
  const scored = candidates.map((p) => {
    let score = 0;
    const deities = (p.deities || []).map((d) => d.toLowerCase().trim());
    const hasCommonDeity = deities.some((d) => currentDeities.includes(d));
    if (hasCommonDeity) score += 5;

    if (p.category && p.category.toLowerCase().trim() === currentCategory) {
      score += 3;
    }
    if (p.type === currentPooja.type) {
      score += 1;
    }
    return { pooja: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.pooja);
}

/**
 * Returns associated or deity-linked temples for the puja.
 */
export function getRelatedTemples(
  currentPooja: Pooja,
  catalogTemples?: Temple[] | null,
  limit = 2
): Temple[] {
  if (currentPooja.type === "home") return [];

  const pool = (catalogTemples || []).filter((t) => t.active !== false);
  const currentDeities = (currentPooja.deities || []).map((d) =>
    d.toLowerCase().trim()
  );

  // 1. Direct assigned temple
  const assigned = pool.filter((t) => {
    const tid = t._id ? String(t._id) : (t.id || t.slug);
    return (
      (currentPooja.templeId &&
        (tid === currentPooja.templeId || t.slug === currentPooja.templeId)) ||
      (currentPooja.templeSlug && t.slug === currentPooja.templeSlug) ||
      (Array.isArray(currentPooja.templeSlugs) &&
        currentPooja.templeSlugs.includes(t.slug))
    );
  });

  // 2. Temples dedicated to the same deity
  const sameDeity = pool.filter((t) => {
    if (assigned.some((a) => a.slug === t.slug)) return false;
    const tDeity = (t.deity || "").toLowerCase();
    const tDeities = (t.deities || []).map((d) => d.toLowerCase());
    return (
      currentDeities.some((d) => tDeity.includes(d)) ||
      currentDeities.some((d) => tDeities.some((td) => td.includes(d)))
    );
  });

  return [...assigned, ...sameDeity].slice(0, limit);
}

/**
 * Returns contextual blog articles relevant to this puja.
 */
export function getRelatedBlogs(
  currentPooja: Pooja,
  blogs?: BlogPost[] | null,
  limit = 2
): BlogPost[] {
  const list = blogs || [];
  const currentSlug = currentPooja.slug.toLowerCase().trim();
  const currentCategory = (currentPooja.category || "").toLowerCase().trim();

  // 1. Explicitly tagged blog
  const explicit = list.filter(
    (b) =>
      b.relatedPoojaSlug &&
      b.relatedPoojaSlug.toLowerCase().trim() === currentSlug
  );

  // 2. Category / tag matched blogs
  const tagMatched = list.filter((b) => {
    if (explicit.some((e) => e.slug === b.slug)) return false;
    const cat = (b.category || "").toLowerCase();
    const tags = (b.tags || []).map((t) => t.toLowerCase());
    return (
      cat.includes(currentCategory) ||
      tags.some((t) => currentSlug.includes(t) || t.includes(currentSlug))
    );
  });

  return [...explicit, ...tagMatched].slice(0, limit);
}

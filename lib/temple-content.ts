import type { Temple } from "./data";
import type { BlogPost } from "./blog-data";

export interface TempleFaq {
  question: string;
  answer: string;
}

const TEMPLE_FESTIVALS_MAP: Record<string, string[]> = {
  "kashi-vishwanath": [
    "Maha Shivratri (Grand 4-Pahar Aarti & Jyotirlinga Abhishek)",
    "Shravan Maas Somwar (Holy month of Lord Shiva)",
    "Dev Deepawali (Celebration of Gods on the Ghats of Varanasi)",
    "Rangbhari Ekadashi (Auspicious Gauri Gauna Festival)",
    "Annakoot Mahotsav (Grand food offering to Maa Annapurna)",
  ],
  "mahakaleshwar": [
    "Maha Shivratri (9-Day Navratri Mahotsav in Ujjain)",
    "Shravan & Bhadrapad Somwar Sawari (Royal Palanquin Procession)",
    "Nag Panchami (Annual opening of the top-floor Nagchandreshwar Temple)",
    "Kartik Mela on holy Shipra river banks",
  ],
  "trimbakeshwar": [
    "Maha Shivratri (Kushavarta Kund holy dip & Abhishek)",
    "Simhastha Kumbh Mela (Once every 12 years sacred gathering)",
    "Tripurari Purnima (Lighting of thousands of earthen lamps)",
    "Kartik Purnima Mahotsav",
  ],
  "siddhivinayak": [
    "Ganesh Chaturthi (10-day grand festival of Lord Ganesha)",
    "Angaraki Sankashti Chaturthi (Tuesday full-day special darshan)",
    "Maghi Ganeshotsav (Ganesh Jayanti celebrations)",
    "Gudi Padwa (Maharashtra New Year blessings)",
  ],
  "salasar-balaji": [
    "Hanuman Jayanti (Grand Chaitra Purnima Mela & Savamani offerings)",
    "Ashwin Purnima (Sharad Purnima annual gathering)",
    "Bhadrapad Shukla Dashami Mela",
    "Tuesday & Saturday Akhand Ramayan Path",
  ],
  "navagrah-temple": [
    "Shani Amavasya (Special Tailabhishek & Shani Shanti Yagya)",
    "Makar Sankranti (Surya Dev Arghya & Graha Dosha Shanti)",
    "Navratri Graha Shanti Mahotsav",
    "Rahu-Ketu Peyarchi / Gochar special rituals",
  ],
};

const TEMPLE_FAQS_MAP: Record<string, TempleFaq[]> = {
  "kashi-vishwanath": [
    {
      question: "What are the daily darshan and aarti timings at Kashi Vishwanath?",
      answer:
        "The temple opens at 3:00 AM for Mangala Aarti and remains open until 11:00 PM following Shayan Aarti. General darshan is available between aartis from 4:00 AM to 11:00 AM, 12:00 PM to 7:00 PM, and 8:30 PM to 10:30 PM.",
    },
    {
      question: "Can I book Rudrabhishek performed inside Kashi Vishwanath Dham online?",
      answer:
        "Yes, through TemplePujaSewa, authorized Vedic pandits conduct the Rudrabhishek directly with your family Gotra and names recited during the sacred Sankalp. Devotees receive live streaming / HD video proof and blessed Kashi Vishwanath prasad at their doorstep.",
    },
    {
      question: "What is the recommended dress code for Kashi Vishwanath darshan?",
      answer:
        "Devotees are encouraged to wear traditional Indian attire (Dhoti-Kurta for men and Saree or Salwar Kameez for women). Leather items like belts and wallets must be deposited at the cloakrooms before entering the corridor.",
    },
    {
      question: "When will the consecrated prasad from Varanasi be delivered?",
      answer:
        "Holy prasad containing sanctified dry sweets, sacred Bhasma, Belpatra, and Raksha Sutra is packaged in airtight holy containers and dispatched via courier within 24–48 hours of puja completion.",
    },
  ],
  "mahakaleshwar": [
    {
      question: "What makes Mahakaleshwar Temple in Ujjain unique among the 12 Jyotirlingas?",
      answer:
        "Mahakaleshwar is the only south-facing (Dakshinmukhi) Jyotirlinga, positioned in the Tantric direction of death dissolution. It is world-renowned for its sacred early morning Bhasma Aarti.",
    },
    {
      question: "Can overseas devotees participate in Mahakal Abhishek remotely?",
      answer:
        "Yes, NRI and out-of-station devotees across the globe participate by providing their Gotra and ancestral names. Our local Shastri performs the ritual on their behalf with full Vedic vidhi.",
    },
  ],
  "trimbakeshwar": [
    {
      question: "Why is Trimbakeshwar the foremost shrine for Kaal Sarp and Pitra Dosha remedies?",
      answer:
        "Trimbakeshwar is the origin of the sacred Godavari river and enshrines a unique three-faced Linga embodying Brahma, Vishnu, and Shiva. Classical Vedic treatises prescribe this kshetra for dissolving Rahu-Ketu Kaal Sarp and ancestral doshas.",
    },
    {
      question: "Are rituals performed by certified purohits?",
      answer:
        "All rituals are performed by certified Vedic pandits deeply rooted in Trimbak tradition, adhering strictly to the Shastra Vidhi.",
    },
  ],
  "siddhivinayak": [
    {
      question: "What is the significance of the right-turning trunk of Shree Siddhivinayak?",
      answer:
        "A right-sided trunk (Dakshinabhimukhi / Navasacha Ganapati) represents the Sun (Surya Pingala Nadi), symbolizing fierce fulfillment of vows, strict adherence to truth, and unhindered success in new enterprises.",
    },
    {
      question: "How can devotees book Modak offerings and Ganesha Pujas here?",
      answer:
        "You can choose the sacred Ganesha Puja or Modak Chadhava through TemplePujaSewa. Our purohit offers the consecrated Modaks and conducts the sankalp with your family names.",
    },
  ],
  "salasar-balaji": [
    {
      question: "What is the Savamani offering tradition at Salasar Balaji?",
      answer:
        "Savamani is a revered custom where 1.25 maunds (approx. 50 kg) of sacred prasad (such as Churma, Boondi, or Peda) is prepared and offered to Bajrangbali in gratitude for prayers answered.",
    },
    {
      question: "What is unique about the idol at Salasar Balaji?",
      answer:
        "It is the only shrine in the world where Lord Hanuman is depicted with a divine beard and moustache (Dadhi-Mooch), commemorating his fatherly grace and protective strength.",
    },
  ],
  "navagrah-temple": [
    {
      question: "Which planetary doshas can be pacified at the Navagrah Temple?",
      answer:
        "This temple offers specialized Vedic remedies for all nine celestial grahas, especially Shani Sade Sati, Manglik dosha, Rahu-Ketu afflictions, and Guru Chandal dosha.",
    },
  ],
};

/**
 * Returns authentic festivals celebrated at this shrine,
 * with sensible fallback based on deity.
 */
export function getTempleFestivals(temple: Temple): string[] {
  if (temple.festivals && temple.festivals.length > 0) {
    return temple.festivals;
  }
  const custom = TEMPLE_FESTIVALS_MAP[temple.slug];
  if (custom && custom.length > 0) {
    return custom;
  }

  const deityLower = (temple.deity || "").toLowerCase();
  if (deityLower.includes("shiva") || deityLower.includes("mahadev")) {
    return [
      "Maha Shivratri (Annual grand night of Lord Shiva)",
      "Shravan Maas Somwar (Holy Mondays of devotion)",
      "Pradosh Vrat (Bi-monthly twilight worship)",
      "Kartik Purnima Deepotsav",
    ];
  }
  if (deityLower.includes("hanuman") || deityLower.includes("balaji")) {
    return [
      "Hanuman Jayanti (Chaitra Purnima celebration)",
      "Ashwin Purnima Annual Mela",
      "Tuesday & Saturday Special Aradhana",
      "Diwali & Choti Diwali Deep Pujan",
    ];
  }
  if (deityLower.includes("ganesha") || deityLower.includes("ganpati")) {
    return [
      "Ganesh Chaturthi (Bhadrapada Shukla Chaturthi)",
      "Angaraki Sankashti Chaturthi (Tuesday darshan)",
      "Maghi Ganesh Jayanti",
    ];
  }
  return [
    "Annual Brahmotsavam / Temple Anniversary",
    "Navratri Mahotsav (Spring & Autumn)",
    "Deepawali Mahalakshmi Pujan",
    "Makar Sankranti Snan & Daan",
  ];
}

/**
 * Returns structured FAQs for a temple.
 */
export function getTempleFaqs(temple: Temple): TempleFaq[] {
  if (temple.faqs && temple.faqs.length > 0) {
    return temple.faqs;
  }
  const custom = TEMPLE_FAQS_MAP[temple.slug];
  if (custom && custom.length > 0) {
    return custom;
  }

  return [
    {
      question: `What are the general visiting and darshan timings at ${temple.name}?`,
      answer: `${temple.name} in ${temple.city} is generally open for morning and evening aartis. ${temple.timings || "Darshan is typically available from early morning to late evening."} ${temple.openingDays || "The temple remains open all 7 days of the week."}`,
    },
    {
      question: `Can I book an online puja performed at ${temple.name}?`,
      answer: `Yes! Devotees who cannot travel to ${temple.city} can book verified Vedic rituals through TemplePujaSewa. Our local Shastri conducts the ritual inside the sanctum with your family gotra and names in the sankalp.`,
    },
    {
      question: `Will consecrated prasad from ${temple.name} be delivered to my address?`,
      answer: `Yes, after the completion of your ritual, sanctified prasad, sacred thread (raksha sutra), and deity tokens are packed hygienically and shipped to your address with tracking.`,
    },
    {
      question: `What is the visitor guidance and dress code for visiting ${temple.name}?`,
      answer: `${temple.visitorGuidance || "Devotees are advised to wear modest, traditional Indian attire. Footwear must be deposited at designated shoe stands before entering the temple premises."}`,
    },
  ];
}

/**
 * Returns other sacred temples, prioritizing temples dedicated to the same deity
 * or located in the same geographic region.
 */
export function getRelatedTemplesForTemple(
  currentTemple: Temple,
  allTemples: Temple[],
  limit = 2
): Temple[] {
  const currentSlug = currentTemple.slug.toLowerCase().trim();
  const currentDeity = (currentTemple.deity || "").toLowerCase().trim();
  const currentState = (currentTemple.state || "").toLowerCase().trim();

  const candidates = allTemples.filter(
    (t) => t.slug.toLowerCase().trim() !== currentSlug && t.active !== false
  );

  const scored = candidates.map((t) => {
    let score = 0;
    const tDeity = (t.deity || "").toLowerCase().trim();
    if (tDeity.includes(currentDeity) || currentDeity.includes(tDeity)) {
      score += 5;
    }
    if (t.state && t.state.toLowerCase().trim() === currentState) {
      score += 3;
    }
    return { temple: t, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.temple);
}

/**
 * Returns contextual blog articles relevant to this temple or its deity.
 */
export function getRelatedBlogsForTemple(
  currentTemple: Temple,
  allBlogs: BlogPost[],
  limit = 2
): BlogPost[] {
  const list = allBlogs || [];
  const currentSlug = currentTemple.slug.toLowerCase().trim();
  const currentDeity = (currentTemple.deity || "").toLowerCase().trim();

  // 1. Tag or slug matched blogs
  const matched = list.filter((b) => {
    const tags = (b.tags || []).map((t) => t.toLowerCase());
    const title = (b.title || "").toLowerCase();
    const excerpt = (b.excerpt || "").toLowerCase();

    return (
      tags.some((t) => t.includes(currentSlug) || currentSlug.includes(t)) ||
      title.includes(currentSlug) ||
      title.includes(currentDeity) ||
      excerpt.includes(currentDeity)
    );
  });

  if (matched.length >= limit) {
    return matched.slice(0, limit);
  }

  // Fallback to latest published blogs
  const fallbacks = list.filter((b) => !matched.some((m) => m.slug === b.slug));
  return [...matched, ...fallbacks].slice(0, limit);
}

import type { Pooja, PoojaPackage } from "@/lib/data";

export interface PoojaPackageItem extends PoojaPackage {
  badge?: string;
  features?: string[];
  devoteeLimit?: number;
}

/**
 * Generates the 3 default seva package tiers when a pooja has no custom
 * packages configured in the catalog or Admin Packages manager.
 */
export function getDefaultPujaPackages(pooja: Pooja): PoojaPackageItem[] {
  return [
    {
      id: "individual-sankalp",
      name: "Individual Gotra Sankalp",
      hindiName: "व्यक्तिगत गोत्र संकल्प",
      price: pooja.price,
      description:
        "Dedicated sankalp for 1 devotee with name & gotra by the Shastri ji.",
      hindiDescription:
        "शास्त्री जी द्वारा 1 यजमान के नाम एवं गोत्र से समर्पित संकल्प पूजा।",
      benefits: [
        "Single Devotee Gotra & Name Sankalp",
        "Full Mantra Japa & Mukhya Puja",
        "HD Video Recording of the ceremony",
        "Blessed Consecrated Prasad sent to home",
      ],
      isPopular: false,
    },
    {
      id: "family-havan-seva",
      name: "Family Havan Seva",
      hindiName: "परिवार हवन सेवा",
      price: pooja.price > 1 ? Math.round(pooja.price * 1.8) : pooja.price,
      description:
        "Complete family gotra sankalp with sacred havan and special prasad.",
      hindiDescription:
        "संपूर्ण परिवार के नाम-गोत्र संकल्प, पावन हवन एवं विशेष प्रसाद सहित।",
      benefits: [
        "Up to 6 Family Members Gotra & Names in Sankalp",
        "Vedic Havan with Pure Cow Ghee & Sacred Samagri",
        "Live Streaming / HD Ceremony Video",
        "Grand Blessed Prasad Box (Maha Prasad + Raksha Sutra)",
        "Priority Pandit Coordination Support",
      ],
      isPopular: true,
    },
    {
      id: "sampoorna-maha-seva",
      name: "Sampoorna Maha Seva",
      hindiName: "संपूर्ण महा सेवा",
      price: pooja.price > 1 ? Math.round(pooja.price * 3.2) : pooja.price,
      description:
        "Grand ritual including special chadhava, brahmin bhojan & complete archana.",
      hindiDescription:
        "विशेष चढ़ावा, ब्राह्मण भोजन एवं विस्तृत वैदिक अर्चना सहित भव्य अनुष्ठान।",
      benefits: [
        "Comprehensive Family Sankalp & Archana",
        "Extended Mantra Japa with Multiple Brahmins",
        "Brahmin Bhojan & Dakshina on your behalf",
        "Grand Sanctified Prasad + Blessed Deity Idol / Coin",
        "Dedicated VIP Live Broadcast & Coordination",
      ],
      isPopular: false,
    },
  ];
}

/**
 * Resolves the active package list for a pooja, preferring live Admin
 * packages first, then pooja-embedded packages, and finally the 3 default tiers.
 */
export function resolvePujaPackages(
  pooja: Pooja,
  dynamicPackages?: PoojaPackageItem[]
): PoojaPackageItem[] {
  if (dynamicPackages && dynamicPackages.length > 0) {
    return dynamicPackages;
  }
  if (pooja.packages && pooja.packages.length > 0) {
    return pooja.packages;
  }
  return getDefaultPujaPackages(pooja);
}

/**
 * Normalizes a package identifier to match BookingFlow's packageTier lookup.
 */
export function getPackageTierId(pkg: PoojaPackageItem): string {
  return (pkg.id || pkg.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

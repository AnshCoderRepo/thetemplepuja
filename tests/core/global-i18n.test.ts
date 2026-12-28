import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { translations, SUPPORTED_LANGUAGES, DEFAULT_LOCALE, type Locale, type TranslationKey } from "@/lib/i18n";
import { PROFILE_COPY, getProfileCopy } from "@/features/devotees/i18n/profileCopy";
import {
  getLocalizedTempleName,
  isPoojaLiveStreamAvailable,
  type Temple,
  type Pooja,
} from "@/lib/data";

describe("Global i18n & Translation System", () => {
  it("defaults site locale to Hindi ('hi')", () => {
    expect(DEFAULT_LOCALE).toBe("hi");
  });

  it("supports exactly English, Hindi, Telugu, and Tamil with Hindi as default and 3 others switchable", () => {
    const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
    expect(codes).toEqual(["en", "hi", "ta", "te"]);
    expect(codes).toContain(DEFAULT_LOCALE);
    const otherLanguages = codes.filter((c) => c !== DEFAULT_LOCALE);
    expect(otherLanguages).toHaveLength(3);
    expect(otherLanguages).toEqual(expect.arrayContaining(["en", "te", "ta"]));
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(lang.label).toBeTruthy();
      expect(lang.nativeName).toBeTruthy();
    }
  });

  it("contains all required service.* translation keys in English", () => {
    const en = translations.en;
    expect(en["service.liveDarshan"]).toBe("Live Darshan");
    expect(en["service.allPhotos"]).toBe("All Photos (1)");
    expect(en["service.startingDakshina"]).toBe("Starting Dakshina");
    expect(en["service.vedicPurohitVerified"]).toBe("Vedic Purohit Verified");
    expect(en["service.benefitsHeading"]).toBe("Pooja Blessings & Divine Benefits:");
    expect(en["service.assurancesHeading"]).toBe("Vedic Assurances & Inclusions");
    expect(en["service.assurance1"]).toBe("100% Certified Vedic Purohit from Kashi / Ayodhya");
    expect(en["service.assurance2"]).toBe("Personalized Vedic Sankalp with your Name & Gotra");
    expect(en["service.assurance3"]).toBe("Private Live Stream Link & Recorded Video on WhatsApp");
    expect(en["service.assurance4"]).toBe("Prasad & Consecrated Raksha Sutra Delivery");
    expect(en["service.assuranceRecorded"]).toBe("Personalized Video Recording of Sankalp on WhatsApp");
    expect(en["service.assuranceInPerson"]).toBe("Direct In-Person Participation at Temple Sanctuary");
    expect(en["service.verifiedSevaBadge"]).toBe("Verified Seva");
    expect(en["service.scheduleHeading"]).toBe("Scheduled Date, Time & Temple");
    expect(en["service.dateMuhuratLabel"]).toBe("Scheduled Date & Muhurat");
    expect(en["service.templeVenueLabel"]).toBe("Sacred Temple Venue");
    expect(en["service.preScheduledNoticePrefix"]).toBe("Pre-Scheduled Muhurat:");
    expect(en["service.preScheduledNoticeText"]).toContain("You do not need to choose any date or time");
    expect(en["service.groupDakshinaLabel"]).toBe("Standard Group Pooja Dakshina");
    expect(en["service.bookGroupPuja"]).toBe("Book Group Puja");
    expect(en["service.vipBadge"]).toContain("VIP");
    expect(en["service.vipTitle"]).toContain("Exclusive VIP Puja");
  });

  it("ensures 100% key parity between English, Hindi, Telugu, and Tamil", () => {
    const enKeys = Object.keys(translations.en) as TranslationKey[];
    const locales: Locale[] = ["hi", "te", "ta"];

    for (const loc of locales) {
      const locDict = translations[loc] as Record<string, string>;
      const missingKeys = enKeys.filter((k) => !locDict[k] || locDict[k].trim() === "");
      expect(missingKeys, `Missing keys in locale '${loc}'`).toEqual([]);
    }
  });

  it("accurately detects genuine live stream availability via isPoojaLiveStreamAvailable", () => {
    const basePooja: Pooja = {
      slug: "test-pooja",
      title: "Test Pooja",
      hindiTitle: "टेस्ट पूजा",
      price: 501,
      benefits: ["Peace"],
      bestMuhurat: "Morning",
      duration: "1 Hour",
      description: "A sacred ritual",
      emoji: "🪔",
      gradient: "from-amber-400 to-orange-500",
    };

    // 1. Valid live stream configured
    expect(
      isPoojaLiveStreamAvailable({
        ...basePooja,
        online: true,
        liveStreamUrl: "https://youtube.com/live/sample-stream-123",
      })
    ).toBe(true);

    // 2. Valid Zoom link configured
    expect(
      isPoojaLiveStreamAvailable({
        ...basePooja,
        online: true,
        liveStreamUrl: "https://zoom.us/j/987654321",
      })
    ).toBe(true);

    // 3. Online format explicitly disabled (in-person only)
    expect(
      isPoojaLiveStreamAvailable({
        ...basePooja,
        online: false,
        liveStreamUrl: "https://youtube.com/live/sample-stream-123",
      })
    ).toBe(false);

    // 4. Live explicitly turned off
    expect(
      isPoojaLiveStreamAvailable({
        ...basePooja,
        online: true,
        live: false,
        liveStreamUrl: "https://youtube.com/live/sample-stream-123",
      })
    ).toBe(false);

    // 5. Missing live stream URL
    expect(
      isPoojaLiveStreamAvailable({
        ...basePooja,
        online: true,
      })
    ).toBe(false);

    // 6. Empty / whitespace stream URL
    expect(
      isPoojaLiveStreamAvailable({
        ...basePooja,
        online: true,
        liveStreamUrl: "   ",
      })
    ).toBe(false);

    // 7. Invalid stream URL (not a valid HTTP/HTTPS URL)
    expect(
      isPoojaLiveStreamAvailable({
        ...basePooja,
        online: true,
        liveStreamUrl: "not_a_valid_url",
      })
    ).toBe(false);

    // 8. Null / undefined pooja
    expect(isPoojaLiveStreamAvailable(null)).toBe(false);
    expect(isPoojaLiveStreamAvailable(undefined)).toBe(false);
  });

  it("localizes temple name correctly with getLocalizedTempleName", () => {
    const sampleTemple: Temple = {
      slug: "someshwar-mahadev",
      name: "Someshwar Mahadev Temple",
      hindiName: "सोमेश्वर महादेव मंदिर",
      deity: "Lord Shiva",
      description: "Historic sacred shrine.",
      city: "Prayagraj",
      state: "Uttar Pradesh",
      active: true,
    };

    expect(getLocalizedTempleName(sampleTemple, "en")).toBe("Someshwar Mahadev Temple");
    expect(getLocalizedTempleName(sampleTemple, "hi")).toBe("सोमेश्वर महादेव मंदिर");
    expect(getLocalizedTempleName(sampleTemple, "te")).toBe("Someshwar Mahadev Temple");
    expect(getLocalizedTempleName(sampleTemple, "ta")).toBe("Someshwar Mahadev Temple");

    const templeWithoutHindi: Temple = {
      slug: "generic-temple",
      name: "Generic Temple",
      deity: "Devi",
      description: "Sacred shrine.",
      city: "Ujjain",
      state: "MP",
      active: true,
    };
    expect(getLocalizedTempleName(templeWithoutHindi, "hi")).toBe("Generic Temple");
    expect(getLocalizedTempleName(null, "hi")).toBe("");
  });

  it("localizes the entire Profile section across en, hi, te, and ta and wires useI18n", () => {
    const locales: Locale[] = ["en", "hi", "te", "ta"];
    for (const loc of locales) {
      const copy = getProfileCopy(loc);
      expect(copy).toBe(PROFILE_COPY[loc]);
      expect(copy.tabs.bookingsTitle.trim()).not.toBe("");
      expect(copy.tabs.walletTitle.trim()).not.toBe("");
      expect(copy.tabs.videosTitle.trim()).not.toBe("");
      expect(copy.tabs.settingsTitle.trim()).not.toBe("");
      expect(copy.gate.title.trim()).not.toBe("");
      expect(copy.settings.uploadPhoto.trim()).not.toBe("");
      expect(copy.bookings.receipt.trim()).not.toBe("");
    }
    expect(PROFILE_COPY.hi.tabs.bookingsTitle).not.toBe(PROFILE_COPY.en.tabs.bookingsTitle);

    const root = path.resolve(__dirname, "../..");
    const profileFiles = [
      "features/devotees/components/DevoteeProfileView.tsx",
      "features/devotees/components/DevoteeProfileCard.tsx",
      "features/devotees/components/DevoteeLookupGate.tsx",
      "features/devotees/components/DevoteeBookingsList.tsx",
      "features/devotees/components/BookingCancelDialog.tsx",
      "features/devotees/components/BookingRescheduleForm.tsx",
      "components/common/ContinueBookingSection.tsx",
    ];
    for (const rel of profileFiles) {
      const src = fs.readFileSync(path.join(root, rel), "utf-8");
      expect(src, `${rel} must call useI18n()`).toContain("useI18n");
    }
  });

  it("localizes Sradha Arpan across navigation, sticky footer, section hero, and filters", () => {
    expect(translations.en["nav.sradhaArpan"]).toBe("Sradha Arpan");
    expect(translations.hi["nav.sradhaArpan"]).toBe("श्रद्धा अर्पण");
    expect(translations.te["nav.sradhaArpan"]).toBe("శ్రద్ధా అర్పణ");
    expect(translations.ta["nav.sradhaArpan"]).toBe("ஸ்ரத்தா அர்ப்பண்");

    const root = path.resolve(__dirname, "../..");
    const navbar = fs.readFileSync(path.join(root, "components/layout/Navbar/Navbar.tsx"), "utf-8");
    const stickyFooter = fs.readFileSync(
      path.join(root, "components/layout/MobileStickyFooter/MobileStickyFooter.tsx"),
      "utf-8"
    );
    const sradhaSection = fs.readFileSync(
      path.join(root, "features/catalog/components/SradhaArpanSection.tsx"),
      "utf-8"
    );
    const sradhaCard = fs.readFileSync(
      path.join(root, "features/catalog/components/SradhaArpanCard.tsx"),
      "utf-8"
    );
    const poojaFilters = fs.readFileSync(
      path.join(root, "features/catalog/components/PoojaFilters.tsx"),
      "utf-8"
    );
    const footer = fs.readFileSync(
      path.join(root, "components/layout/Footer/Footer.tsx"),
      "utf-8"
    );

    expect(navbar).toContain('t("nav.sradhaArpan")');
    expect(footer).toContain('t("nav.sradhaArpan")');
    expect(stickyFooter).toContain("श्रद्धा अर्पण");
    expect(stickyFooter).toContain("శ్రద్ధా అర్పణ");
    expect(stickyFooter).toContain("ஸ்ரத்தா அர்ப்பண்");
    expect(sradhaSection).toContain("copy.titleHighlight");
    expect(sradhaCard).toContain("copy.addLabel");
    expect(sradhaCard).toContain("useI18n");
    expect(poojaFilters).toContain("useI18n");
  });

  it("reads saved user locale cookie in RootLayout and initializes I18nProvider without Hindi SSR flash", () => {
    const root = path.resolve(__dirname, "../..");
    const layoutSrc = fs.readFileSync(path.join(root, "app/layout.tsx"), "utf-8");
    const providersSrc = fs.readFileSync(
      path.join(root, "components/providers/Providers.tsx"),
      "utf-8"
    );
    const i18nSrc = fs.readFileSync(
      path.join(root, "components/providers/I18nProvider.tsx"),
      "utf-8"
    );

    expect(layoutSrc).toContain("ttp_locale");
    expect(layoutSrc).toContain("initialLocale");
    expect(layoutSrc).toContain("<Providers initialLocale={initialLocale}>");
    expect(providersSrc).toContain("<I18nProvider initialLocale={initialLocale}>");
    expect(i18nSrc).toContain("initialLocale ?? DEFAULT_LOCALE");
  });
});

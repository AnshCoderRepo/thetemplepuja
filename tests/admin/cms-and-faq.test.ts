import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearCatalogOverrides,
  getResolvedCatalog,
  saveCatalogOverrides,
  getFaqs,
  saveFaqs,
  getSiteContent,
  saveSiteContent,
} from "@/lib/server-store";
import { faqs as defaultFaqs, type FaqItem } from "@/lib/data";
import {
  DEFAULT_SITE_CONTENT,
  DEFAULT_VEDIC_ASSURANCES,
  type SiteContent,
} from "@/lib/cms-types";
import { normalizeAdminTab } from "@/lib/admin-tab";
import {
  getCatalogFaqs,
  saveCatalogFaqs,
  resetCatalogFaqs,
  getCatalogSiteContent,
  saveCatalogSiteContent,
  resetCatalogSiteContent,
} from "@/lib/catalog";

beforeAll(() => {
  process.env.TTP_STORE = "memory";
});

describe("FAQ Management & Persistence System", () => {
  beforeEach(async () => {
    await clearCatalogOverrides(["faqs"]);
    resetCatalogFaqs();
  });

  const customFaqItem: FaqItem = {
    id: "custom-faq-test-1",
    q: "Can I perform a special puja for birthday or anniversary?",
    a: "Yes, personalized Vedic sankalp and blessings are available for all special occasions.",
    hindiQ: "क्या मैं जन्मदिन या सालगिरह के लिए विशेष पूजा करवा सकता हूँ?",
    hindiA: "हाँ, सभी विशेष अवसरों के लिए व्यक्तिगत वैदिक संकल्प और आशीर्वाद उपलब्ध है।",
    order: 1,
    active: true,
  };

  const hiddenFaqItem: FaqItem = {
    id: "hidden-faq-test-2",
    q: "What is the secret mantra for quick results?",
    a: "All Vedic mantras require faith and dedicated observance.",
    order: 2,
    active: false,
  };

  it("resolves to static default FAQs when no override exists", async () => {
    const catalog = await getResolvedCatalog();
    expect(catalog.faqs.length).toBe(defaultFaqs.length);
    expect(catalog.faqs[0].q).toBe(defaultFaqs[0].q);
  });

  it("persists custom FAQs and updates the resolved catalog", async () => {
    const customList = [customFaqItem, hiddenFaqItem, ...defaultFaqs];
    await saveFaqs(customList);

    const catalog = await getResolvedCatalog();
    expect(catalog.faqs.length).toBe(defaultFaqs.length + 2);

    const found = catalog.faqs.find((f) => f.id === "custom-faq-test-1");
    expect(found).toBeDefined();
    expect(found?.q).toContain("birthday or anniversary");
    expect(found?.hindiQ).toContain("जन्मदिन");
    expect(found?.active).toBe(true);
  });

  it("supports toggling visibility (active / inactive)", async () => {
    const customList = [customFaqItem, hiddenFaqItem];
    await saveFaqs(customList);

    const catalog = await getResolvedCatalog();
    const activeFaqs = catalog.faqs.filter((f) => f.active !== false);

    expect(activeFaqs.length).toBe(1);
    expect(activeFaqs[0].id).toBe("custom-faq-test-1");
  });

  it("supports client catalog caching and storage sync", () => {
    const clientList: FaqItem[] = [customFaqItem];
    saveCatalogFaqs(clientList);

    const cached = getCatalogFaqs();
    expect(cached.length).toBe(1);
    expect(cached[0].id).toBe("custom-faq-test-1");

    resetCatalogFaqs();
    const resetList = getCatalogFaqs();
    expect(resetList.length).toBe(defaultFaqs.length);
  });

  it("clears FAQ overrides and restores default Vedic FAQs", async () => {
    await saveFaqs([customFaqItem]);
    let catalog = await getResolvedCatalog();
    expect(catalog.faqs.length).toBe(1);

    await clearCatalogOverrides(["faqs"]);
    catalog = await getResolvedCatalog();
    expect(catalog.faqs.length).toBe(defaultFaqs.length);
  });
});

describe("CMS Site Content Management System", () => {
  beforeEach(async () => {
    await clearCatalogOverrides(["siteContent"]);
    resetCatalogSiteContent();
  });

  const customSiteContent: SiteContent = {
    announcementStrip: {
      enabled: true,
      items: [
        {
          icon: "🕉️",
          label: "Special Navratri Anushthan Open",
          hindiLabel: "विशेष नवरात्रि अनुष्ठान प्रारंभ",
        },
        {
          icon: "🪔",
          label: "Live Kashi Darshan",
          hindiLabel: "काशी लाइव दर्शन",
        },
      ],
    },
    hero: {
      badgeText: "Devotional Sanctuary",
      title: "Sacred Vedic Poojas Direct from Ayodhya & Kashi",
      subtitle: "Authentic purohits chanting your gotra sankalp with sacred prasad delivery.",
      ctaText: "Book Sacred Seva",
      featuredPujaSlug: "rudrabhishek-puja",
    },
    vedicAssurances: {
      heading: "Our 5 Divine Guarantees",
      subheading: "Sacred assurances ensuring pure Shastric vidhi.",
      items: DEFAULT_VEDIC_ASSURANCES,
    },
    footer: {
      aboutText: "Devotee-first Vedic seva platform honoring Sanatan Dharma.",
      phone: "+91 99999 88888",
      email: "support@templepujasewa.com",
      copyrightText: "© 2026 TemplePujaSewa Sacred Sanctuary. All Rights Reserved.",
    },
  };

  it("resolves to default site content when no override exists", async () => {
    const catalog = await getResolvedCatalog();
    expect(catalog.siteContent).toBeDefined();
    expect(catalog.siteContent.announcementStrip?.enabled).toBe(true);
    expect(catalog.siteContent.hero?.badgeText).toBe(DEFAULT_SITE_CONTENT.hero?.badgeText);
  });

  it("persists custom site content overrides", async () => {
    await saveSiteContent(customSiteContent);

    const catalog = await getResolvedCatalog();
    expect(catalog.siteContent.announcementStrip?.items?.length).toBe(2);
    expect(catalog.siteContent.announcementStrip?.items?.[0].label).toContain("Navratri Anushthan");
    expect(catalog.siteContent.hero?.title).toContain("Ayodhya & Kashi");
    expect(catalog.siteContent.hero?.featuredPujaSlug).toBe("rudrabhishek-puja");
    expect(catalog.siteContent.vedicAssurances?.heading).toBe("Our 5 Divine Guarantees");
    expect(catalog.siteContent.footer?.phone).toBe("+91 99999 88888");
  });

  it("supports disabling the announcement marquee strip", async () => {
    const disabledStripContent: SiteContent = {
      ...customSiteContent,
      announcementStrip: {
        enabled: false,
        items: [],
      },
    };
    await saveSiteContent(disabledStripContent);

    const catalog = await getResolvedCatalog();
    expect(catalog.siteContent.announcementStrip?.enabled).toBe(false);
  });

  it("supports client-side catalog siteContent caching and reset", () => {
    saveCatalogSiteContent(customSiteContent);
    const cached = getCatalogSiteContent();
    expect(cached.hero?.featuredPujaSlug).toBe("rudrabhishek-puja");

    resetCatalogSiteContent();
    const restored = getCatalogSiteContent();
    expect(restored.hero?.featuredPujaSlug).toBe(DEFAULT_SITE_CONTENT.hero?.featuredPujaSlug);
  });

  it("clears siteContent overrides and restores defaults", async () => {
    await saveSiteContent(customSiteContent);
    let catalog = await getResolvedCatalog();
    expect(catalog.siteContent.hero?.title).toContain("Ayodhya & Kashi");

    await clearCatalogOverrides(["siteContent"]);
    catalog = await getResolvedCatalog();
    expect(catalog.siteContent.hero?.title).toBe(DEFAULT_SITE_CONTENT.hero?.title);
  });
});

describe("Admin Routing Tab Resolution for FAQ and CMS", () => {
  it("normalizes 'faq' and its aliases to 'faq'", () => {
    expect(normalizeAdminTab("faq")).toBe("faq");
    expect(normalizeAdminTab("faqs")).toBe("faq");
    expect(normalizeAdminTab("questions")).toBe("faq");
    expect(normalizeAdminTab("help-center")).toBe("faq");
  });

  it("normalizes 'cms' and its aliases to 'cms'", () => {
    expect(normalizeAdminTab("cms")).toBe("cms");
    expect(normalizeAdminTab("content")).toBe("cms");
    expect(normalizeAdminTab("site-content")).toBe("cms");
    expect(normalizeAdminTab("website-content")).toBe("cms");
  });
});

describe("Multi-Language Automatic Synchronization Engine", () => {
  it("translates text across languages bidirectionally", async () => {
    const { translateText } = await import("@/lib/translate-service");

    // English -> Hindi, Telugu, Tamil
    const hiFromEn = await translateText("Book Puja Now", "en", "hi");
    expect(hiFromEn).toBeTruthy();
    expect(typeof hiFromEn).toBe("string");

    // Hindi -> English, Telugu, Tamil
    const enFromHi = await translateText("पूजा कैसे बुक करें?", "hi", "en");
    expect(enFromHi).toBeTruthy();
    expect(typeof enFromHi).toBe("string");

    // Same language returns original text immediately
    const same = await translateText("Vedic Puja", "en", "en");
    expect(same).toBe("Vedic Puja");
  });

  it("translates a dictionary of fields from any source language", async () => {
    const { translateFields } = await import("@/lib/translate-service");

    const fields = {
      q: "Can I perform a special puja for birthday or anniversary?",
      a: "Yes, personalized Vedic sankalp and blessings are available for all special occasions.",
    };

    const res = await translateFields(fields, "en", ["hi", "te", "ta"]);
    expect(res.hi).toBeDefined();
    expect(res.hi.q).toBeTruthy();
    expect(res.hi.a).toBeTruthy();

    expect(res.te).toBeDefined();
    expect(res.te.q).toBeTruthy();

    expect(res.ta).toBeDefined();
    expect(res.ta.q).toBeTruthy();
  });

  it("persists and localizes 4-language FAQ items correctly", async () => {
    const { getLocalizedFaqQ, getLocalizedFaqA } = await import("@/lib/data");

    const multiFaq: FaqItem = {
      id: "multi-sync-faq-1",
      q: "Will I receive prasad?",
      a: "Yes, blessed temple prasad is delivered to your home.",
      hindiQ: "क्या मुझे प्रसाद मिलेगा?",
      hindiA: "हाँ, पावन प्रसाद आपके घर पहुंचाया जाता है।",
      teluguQ: "నాకు ప్రసాదం అందుతుందా?",
      teluguA: "అవును, పవిత్ర ప్రసాదం మీ ఇంటికి డెలివరీ చేయబడుతుంది.",
      tamilQ: "எனக்கு பிரசாதம் கிடைக்குமா?",
      tamilA: "ஆம், புனித பிரசாதம் உங்கள் வீட்டிற்கு அனுப்பப்படும்.",
      order: 1,
      active: true,
    };

    await saveFaqs([multiFaq]);
    const catalog = await getResolvedCatalog();
    const saved = catalog.faqs.find((f) => f.id === "multi-sync-faq-1");
    expect(saved).toBeDefined();

    // Verify all 4 locales resolve to their corresponding translation
    expect(getLocalizedFaqQ(saved!, "en")).toBe("Will I receive prasad?");
    expect(getLocalizedFaqQ(saved!, "hi")).toBe("क्या मुझे प्रसाद मिलेगा?");
    expect(getLocalizedFaqQ(saved!, "te")).toBe("నాకు ప్రసాదం అందుతుందా?");
    expect(getLocalizedFaqQ(saved!, "ta")).toBe("எனக்கு பிரசாதம் கிடைக்குமா?");

    expect(getLocalizedFaqA(saved!, "en")).toContain("blessed temple prasad");
    expect(getLocalizedFaqA(saved!, "hi")).toContain("पावन प्रसाद");
    expect(getLocalizedFaqA(saved!, "te")).toContain("పవిత్ర ప్రసాదం");
    expect(getLocalizedFaqA(saved!, "ta")).toContain("புனித பிரசாதம்");
  });

  it("persists and localizes Hero content with all 4 languages", async () => {
    const multiHeroSiteContent: SiteContent = {
      hero: {
        title: "Book Authentic Temple Pujas",
        hindiTitle: "प्रामाणिक मंदिर पूजा बुक करें",
        teluguTitle: "ప్రామాణిక ఆలయ పూజలను బుక్ చేయండి",
        tamilTitle: "அங்கீகரிக்கப்பட்ட கோயில் பூஜைகளை பதிவு செய்யுங்கள்",
        subtitle: "Experience divine blessings",
        hindiSubtitle: "दिव्य आशीर्वाद प्राप्त करें",
        teluguSubtitle: "దైవిక ఆశీస్సులను పొందండి",
        tamilSubtitle: "தெய்வீக அருளைப் பெறுங்கள்",
      },
    };

    await saveSiteContent(multiHeroSiteContent);
    const catalog = await getResolvedCatalog();

    expect(catalog.siteContent.hero?.title).toBe("Book Authentic Temple Pujas");
    expect(catalog.siteContent.hero?.hindiTitle).toBe("प्रामाणिक मंदिर पूजा बुक करें");
    expect(catalog.siteContent.hero?.teluguTitle).toBe("ప్రామాణిక ఆలయ పూజలను బుక్ చేయండి");
    expect(catalog.siteContent.hero?.tamilTitle).toBe("அங்கீகரிக்கப்பட்ட கோயில் பூஜைகளை பதிவு செய்யுங்கள்");
  });

  it("persists and exposes Page Header Creatives for puja, temples, and blog with mobile + admin controls", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const root = path.resolve(__dirname, "../..");

    await saveSiteContent({
      pageCreatives: {
        puja: [
          {
            id: "custom-puja-1",
            page: "puja",
            displayMode: "artwork_card",
            themeGradient: "from-[#2e1065] via-[#4c1d95] to-[#6d28d9]",
            badge: "Special",
            hindiBadge: "विशेष",
            title: "Shiv Prem Puja",
            hindiTitle: "शिव प्रेम पूजा",
            subtitle: "For divine harmony",
            ctaText: "Book now",
            ctaLink: "/puja/rudrabhishek",
            active: true,
          },
        ],
      },
    });

    const catalog = await getResolvedCatalog();
    expect(catalog.siteContent.pageCreatives?.puja?.[0]?.title).toBe("Shiv Prem Puja");
    expect(catalog.siteContent.pageCreatives?.puja?.[0]?.hindiTitle).toBe("शिव प्रेम पूजा");

    const headerSrc = fs.readFileSync(
      path.join(root, "components/common/PageCreativeHeader.tsx"),
      "utf8"
    );
    const { DEFAULT_SITE_CONTENT } = await import("@/lib/cms-types");
    const pujaPage = fs.readFileSync(path.join(root, "app/puja/page.tsx"), "utf8");
    const templesClient = fs.readFileSync(
      path.join(root, "app/temples/TemplesListingClient.tsx"),
      "utf8"
    );
    const blogPage = fs.readFileSync(path.join(root, "app/blog/page.tsx"), "utf8");
    const cmsMgr = fs.readFileSync(path.join(root, "components/admin/CmsManager.tsx"), "utf8");

    expect(DEFAULT_SITE_CONTENT.pageCreatives).toEqual({
      puja: [],
      temples: [],
      blog: [],
    });
    expect(headerSrc).toContain("md:w-1/2");
    expect(headerSrc).toContain("advanceSlide");
    expect(headerSrc).toContain("transition-transform duration-700");
    expect(pujaPage).toContain("PageCreativeHeader");
    expect(pujaPage).not.toContain("BookPageHeader");
    expect(templesClient).toContain("PageCreativeHeader");
    expect(templesClient).not.toContain('t("temples.verifiedShrine")');
    expect(blogPage).toContain("PageCreativeHeader");
    expect(blogPage).not.toContain("Spiritual Knowledge & Vedic Wisdom");
    expect(cmsMgr).toContain("CmsPageCreativesEditor");
  });

  it("resolves creative source locale accurately, auto-syncs missing/updated header titles on save, and picks localized creative titles", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const root = path.resolve(__dirname, "../..");

    const {
      resolveCreativeSourceLocale,
      detectTextScriptLocale,
      pickLocalizedField,
    } = await import("@/lib/cms-creatives");

    // 1. Even if admin switched to HI tab, empty hindiTitle with English title must resolve "en"
    expect(
      resolveCreativeSourceLocale(
        {
          id: "c-1",
          page: "puja",
          title: "Maha Shivratri Special Puja",
          hindiTitle: "",
          ctaText: "Explore Now",
          hindiCtaText: "अभी देखें",
        },
        "hi"
      )
    ).toBe("en");

    // 2. If Devanagari text is entered on EN tab, script detector resolves "hi"
    expect(detectTextScriptLocale("महाशिवरात्रि विशेष पूजा")).toBe("hi");
    expect(
      resolveCreativeSourceLocale(
        {
          id: "c-2",
          page: "temples",
          title: "महाशिवरात्रि विशेष पूजा",
        },
        "en"
      )
    ).toBe("hi");

    // 3. Localized header title switches cleanly across en / hi / te / ta
    const banner = {
      title: "Sacred Pujas",
      hindiTitle: "पावन पूजा",
      teluguTitle: "పవిత్ర పూజలు",
      tamilTitle: "புனித பூஜைகள்",
    };
    expect(pickLocalizedField("en", banner.title, banner.hindiTitle, banner.teluguTitle, banner.tamilTitle)).toBe("Sacred Pujas");
    expect(pickLocalizedField("hi", banner.title, banner.hindiTitle, banner.teluguTitle, banner.tamilTitle)).toBe("पावन पूजा");
    expect(pickLocalizedField("te", banner.title, banner.hindiTitle, banner.teluguTitle, banner.tamilTitle)).toBe("పవిత్ర పూజలు");
    expect(pickLocalizedField("ta", banner.title, banner.hindiTitle, banner.teluguTitle, banner.tamilTitle)).toBe("புனித பூஜைகள்");
    expect(pickLocalizedField("en", "", banner.hindiTitle, "", "")).toBe("पावन पूजा");

    // 4. Editor auto-syncs missing or changed fields during handleSaveDraft
    const editorSrc = fs.readFileSync(
      path.join(root, "components/admin/CmsPageCreativesEditor.tsx"),
      "utf8"
    );
    expect(editorSrc).toContain("fieldsNeedingSync");
    expect(editorSrc).toContain("manuallyEditedFields");
    expect(editorSrc).toContain("resolveCreativeSourceLocale");
  });

  it("does not concatenate detected lang code from Google Chrome translate responses", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify([["शिव प्रेम पूजा", "en"]]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    try {
      const { translateText } = await import("@/lib/translate-service");
      const out = await translateText("Shiv Prem Puja Unique Header Title", "en", "hi");
      expect(out).toBe("शिव प्रेम पूजा");
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it("rejects untranslated cross-script output, disambiguates 'Book Puja', and never leaks English into translateFieldsToAllLanguages targets", async () => {
    let callCount = 0;
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes("clients5.google.com")) {
        callCount += 1;
        // Simulate first engine echoing unchanged English back on cross-script call
        return new Response(JSON.stringify(["Book Sacred Vedic Pujas Cascade"]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (u.includes("api.mymemory.translated.net")) {
        // Verify "Book" was disambiguated to "Reserve" before MT
        expect(decodeURIComponent(u)).toContain("Reserve Sacred Vedic Pujas Cascade");
        return new Response(
          JSON.stringify({ responseData: { translatedText: "पवित्र वैदिक पूजाएं आरक्षित करें" } }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (u.includes("/api/translate")) {
        return new Response(
          JSON.stringify({
            ok: true,
            translations: {
              hi: { title: "पावन पूजा" },
              te: { title: "" },
              ta: {},
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });

    try {
      const { translateText } = await import("@/lib/translate-service");
      const hiOut = await translateText("Book Sacred Vedic Pujas Cascade", "en", "hi");
      expect(callCount).toBe(1);
      expect(hiOut).toContain("बुक करें");
      expect(hiOut).not.toContain("पुस्तक");

      const { translateFieldsToAllLanguages } = await import("@/lib/translate-client");
      const map = await translateFieldsToAllLanguages(
        { title: "Sacred Vedic Pujas", subtitle: "With Certified Pandits" },
        "en"
      );
      expect(map.en.title).toBe("Sacred Vedic Pujas");
      expect(map.hi.title).toBe("पावन पूजा");
      // Never leak untranslated English into failed/empty target keys
      expect(map.hi.subtitle).toBeUndefined();
      expect(map.te.title).toBeUndefined();
      expect(map.ta.title).toBeUndefined();
    } finally {
      fetchSpy.mockRestore();
    }
  });
});


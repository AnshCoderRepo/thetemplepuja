import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createJsonStore } from "@/lib/json-store";
import {
  defaultAddons,
  defaultChadhavaOfferings,
  getChadhavaSlug,
  getLocalizedCampaignBadge,
  getLocalizedCampaignCta,
  getLocalizedCampaignDescription,
  getLocalizedCampaignDetails,
  getLocalizedCampaignFullDescription,
  getLocalizedCampaignTitle,
  getLocalizedOfferingDetails,
  getOfferingsForSradhaArpan,
  getSradhaArpanCampaignSlug,
  resolveChadhavaBySlug,
  resolveSradhaArpanCampaignBySlug,
  type Addon,
  type Pooja,
  type SradhaArpanCampaign,
} from "@/lib/data";
import { computeOrderAmount } from "@/lib/razorpay";
import { SITE_CONFIG } from "@/lib/config";

const ROOT = path.resolve(__dirname, "../..");

describe("Sradha Arpan Cards & Individual Detail Pages", () => {
  it("generates clean URL slugs and resolves offerings by slug, id, _id, or name", () => {
    const kumkum = defaultChadhavaOfferings.find((c) => c.id === "kumkum")!;
    expect(kumkum).toBeTruthy();
    expect(getChadhavaSlug(kumkum)).toBe("kumkum");

    expect(resolveChadhavaBySlug("kumkum", defaultChadhavaOfferings)?.id).toBe("kumkum");
    expect(resolveChadhavaBySlug("KUMKUM", defaultChadhavaOfferings)?.id).toBe("kumkum");

    const custom = {
      _id: "addon-special-silver-chhatra-m1x",
      id: "addon-special-silver-chhatra-m1x",
      name: "Special Silver Chhatra",
      description: "Sacred silver chhatra offering",
      price: 1100,
      emoji: "🪔",
    };
    expect(getChadhavaSlug(custom)).toBe("addon-special-silver-chhatra-m1x");
    expect(resolveChadhavaBySlug("addon-special-silver-chhatra-m1x", [custom])?.name).toBe(
      "Special Silver Chhatra"
    );
    expect(resolveChadhavaBySlug("special-silver-chhatra", [custom])?.name).toBe(
      "Special Silver Chhatra"
    );
    expect(resolveChadhavaBySlug("does-not-exist", [custom])).toBeUndefined();
  });

  it("renders SradhaArpanCard in SradhaArpanSection linking each card to /sradha-arpan/[slug]", () => {
    const section = fs.readFileSync(
      path.join(ROOT, "features/catalog/components/SradhaArpanSection.tsx"),
      "utf-8"
    );
    const card = fs.readFileSync(
      path.join(ROOT, "features/catalog/components/SradhaArpanCard.tsx"),
      "utf-8"
    );

    expect(section).toContain("SradhaArpanCard");
    expect(card).toContain("/sradha-arpan/${slug}");
    expect(card).toContain("getChadhavaSlug");
    expect(card).toContain("useRouter");
    expect(card).toContain("useI18n");
  });

  it("exposes individual /sradha-arpan/[slug] and /shadra-arpan/[slug] routes with SradhaArpanDetailView", () => {
    const detailPage = fs.readFileSync(
      path.join(ROOT, "app/sradha-arpan/[slug]/page.tsx"),
      "utf-8"
    );
    const aliasPage = fs.readFileSync(
      path.join(ROOT, "app/shadra-arpan/[slug]/page.tsx"),
      "utf-8"
    );
    const detailView = fs.readFileSync(
      path.join(ROOT, "features/catalog/components/SradhaArpanDetailView.tsx"),
      "utf-8"
    );

    expect(detailPage).toContain("SradhaArpanDetailView");
    expect(detailPage).toContain("resolveChadhavaBySlug");
    expect(detailPage).toContain("generateMetadata");
    expect(aliasPage).toContain("@/app/sradha-arpan/[slug]/page");
    expect(detailView).toContain("useI18n");
    expect(detailView).toContain("SradhaArpanReviewView");
  });

  it("computes server-authoritative standalone Sradha Arpan order amounts, quantities, and wallet deductions", () => {
    const sradhaDummyPooja: Pooja = {
      slug: "sradha-arpan",
      title: "Sradha Arpan",
      hindiTitle: "श्रद्धा अर्पण",
      emoji: "🌸",
      gradient: "",
      price: 0,
      duration: "",
      bestMuhurat: "",
      description: "",
      benefits: [],
      active: true,
    };

    const kumkum = defaultAddons.find((a) => a.id === "kumkum")!;
    const res = computeOrderAmount({
      pooja: sradhaDummyPooja,
      addons: [{ id: "kumkum", quantity: 2 }],
      availableAddons: defaultAddons,
      useWallet: true,
      walletBalance: 50,
    });

    expect(res.couponProblem).toBeNull();
    expect(res.validatedAddons).toHaveLength(1);
    expect(res.subtotal).toBe(kumkum.price * 2);
    expect(res.walletApplied).toBe(50);
    expect(res.amount).toBe(kumkum.price * 2 - 50);

    const emptyRes = computeOrderAmount({
      pooja: sradhaDummyPooja,
      addons: [],
      availableAddons: defaultAddons,
    });
    expect(emptyRes.couponProblem).toContain("at least one Sradha Arpan offering");
  });

  it("wires popup LoginModal across Navbar and Sradha Arpan review payment gate", () => {
    const navbarSrc = fs.readFileSync(
      path.join(ROOT, "components/layout/Navbar/Navbar.tsx"),
      "utf8"
    );
    const modalsSrc = fs.readFileSync(
      path.join(ROOT, "components/common/GlobalClientModals.tsx"),
      "utf8"
    );
    const flowSrc = fs.readFileSync(
      path.join(ROOT, "features/catalog/components/SradhaArpanCheckoutFlow.tsx"),
      "utf8"
    );

    expect(navbarSrc).toContain("openLoginModal");
    expect(modalsSrc).toContain("LoginModal");
    expect(flowSrc).toContain("openLoginModal");
    expect(flowSrc).toContain("SradhaArpanContactModal");
    expect(flowSrc).toContain("SradhaArpanReviewView");
  });

  it("displays newly created Sradha Arpan offerings first by createdAt descending and preserves createdAt on edits", async () => {
    const prevDir = process.env.TTP_DATA_DIR;
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "ttp-addon-order-"));
    process.env.TTP_DATA_DIR = tempDir;

    try {
      const store = createJsonStore();
      await store.saveAddon({
        _id: "older-arpan",
        id: "older-arpan",
        name: "Older Arpan",
        description: "First created",
        price: 101,
        currency: "INR",
        active: true,
        type: "chadhava",
        createdAt: "2026-10-01T10:00:00.000Z",
        updatedAt: "2026-10-01T10:00:00.000Z",
      });

      await store.saveAddon({
        _id: "newer-arpan",
        id: "newer-arpan",
        name: "Newer Arpan",
        description: "Created later",
        price: 251,
        currency: "INR",
        active: true,
        type: "chadhava",
        createdAt: "2026-12-27T10:00:00.000Z",
        updatedAt: "2026-12-27T10:00:00.000Z",
      });

      const list = await store.getAddons();
      expect(list.map((a) => a.id)).toEqual(["newer-arpan", "older-arpan"]);

      // Editing older item without passing createdAt preserves its original createdAt
      await store.saveAddon({
        _id: "older-arpan",
        id: "older-arpan",
        name: "Older Arpan Edited",
        description: "Edited",
        price: 151,
        currency: "INR",
        active: true,
        type: "chadhava",
        createdAt: "",
        updatedAt: "",
      });

      const afterEdit = await store.getAddons();
      expect(afterEdit.map((a) => a.id)).toEqual(["newer-arpan", "older-arpan"]);
      expect(afterEdit[1].createdAt).toBe("2026-10-01T10:00:00.000Z");
    } finally {
      if (prevDir === undefined) delete process.env.TTP_DATA_DIR;
      else process.env.TTP_DATA_DIR = prevDir;
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("resolves Parent SradhaArpanCampaign cards, filters Child Chadhavas, and translates all fields across HI/TE/TA", () => {
    const campaign: SradhaArpanCampaign = {
      id: "arpan-5-deities-havan",
      slug: "5-deities-nazar-dosh-havan",
      title: "5 Deities Nazar Dosh Shanti Havan Ahuti",
      hindiTitle: "5 देवताओं का नजर दोष शांति हवन आहुति",
      teluguTitle: "5 దేవతల నజర్ దోష శాంతి హవన ఆహుతి",
      tamilTitle: "5 தெய்வங்கள் நஜர் தோஷ சாந்தி ஹவன் ஆஹுதி",
      badge: "Special Combo",
      hindiBadge: "विशेष कॉम्बो",
      teluguBadge: "ప్రత్యేక కాంబో",
      tamilBadge: "சிறப்பு காம்போ",
      details: "27-31 Dec • 5 Havan Offerings",
      hindiDetails: "27-31 दिसंबर • 5 हवन अर्पण",
      teluguDetails: "27-31 డిసెంబర్ • 5 హవన సమర్పణలు",
      tamilDetails: "27-31 டிசம்பர் • 5 ஹவன் காணிக்கைகள்",
      description: "Remove evil eye with sacred havan ahuti.",
      hindiDescription: "पवित्र हवन आहुति से नजर दोष दूर करें।",
      teluguDescription: "పవిత్ర హవన ఆహుతితో నజర్ దోషాన్ని తొలగించండి.",
      tamilDescription: "புனித ஹவன் ஆஹுதி மூலம் கண் திருஷ்டியை நீக்கவும்.",
      fullDescription: "Full story about sacred havan ahuti across five temples.",
      hindiFullDescription: "पांच मंदिरों में होने वाले पवित्र हवन का पूर्ण विवरण।",
      ctaLabel: "Book Nazar Shanti Ahuti",
      hindiCtaLabel: "नजर शांति आहुति बुक करें",
      active: true,
      offeringIds: ["child-til-ahuti"],
      createdAt: "2026-12-27T08:00:00.000Z",
    };

    const childById: Addon = {
      _id: "child-til-ahuti",
      id: "child-til-ahuti",
      name: "Til & Red Chilli Havan Ahuti",
      details: "Maa Pratyangira, Haridwar",
      hindiDetails: "माँ प्रत्यंगिरा, हरिद्वार",
      teluguDetails: "మా ప్రత్యంగిర, హరిద్వార్",
      tamilDetails: "மா பிரத்யங்கரா, ஹரித்வார்",
      description: "Ahuti performed on Sunday",
      price: 151,
      currency: "INR",
      active: true,
      type: "chadhava",
      createdAt: "2026-12-27T08:01:00.000Z",
      updatedAt: "2026-12-27T08:01:00.000Z",
    };

    const childByParentSlug: Addon = {
      _id: "child-guggul-ahuti",
      id: "child-guggul-ahuti",
      name: "Guggul & Camphor Havan Ahuti",
      description: "Ahuti at Mehandipur",
      price: 201,
      currency: "INR",
      active: true,
      type: "chadhava",
      parentArpanSlugs: ["5-deities-nazar-dosh-havan"],
      createdAt: "2026-12-27T08:02:00.000Z",
      updatedAt: "2026-12-27T08:02:00.000Z",
    };

    const unrelatedOrInactive: Addon[] = [
      {
        _id: "unrelated-chadhava",
        id: "unrelated-chadhava",
        name: "Unrelated Offering",
        description: "Belongs elsewhere",
        price: 99,
        currency: "INR",
        active: true,
        type: "chadhava",
        createdAt: "2026-12-27T08:03:00.000Z",
        updatedAt: "2026-12-27T08:03:00.000Z",
      },
      {
        _id: "inactive-child",
        id: "inactive-child",
        name: "Inactive Offering",
        description: "Should be excluded",
        price: 51,
        currency: "INR",
        active: false,
        type: "chadhava",
        parentArpanSlugs: ["5-deities-nazar-dosh-havan"],
        createdAt: "2026-12-27T08:04:00.000Z",
        updatedAt: "2026-12-27T08:04:00.000Z",
      },
    ];

    expect(getSradhaArpanCampaignSlug(campaign)).toBe("5-deities-nazar-dosh-havan");
    expect(resolveSradhaArpanCampaignBySlug("5-deities-nazar-dosh-havan", [campaign])?.id).toBe(
      "arpan-5-deities-havan"
    );

    const children = getOfferingsForSradhaArpan(campaign, [
      childById,
      childByParentSlug,
      ...unrelatedOrInactive,
    ]);
    expect(children.map((c) => c.id)).toEqual(["child-til-ahuti", "child-guggul-ahuti"]);

    expect(getLocalizedCampaignTitle(campaign, "hi")).toBe(campaign.hindiTitle);
    expect(getLocalizedCampaignTitle(campaign, "te")).toBe(campaign.teluguTitle);
    expect(getLocalizedCampaignTitle(campaign, "ta")).toBe(campaign.tamilTitle);
    expect(getLocalizedCampaignBadge(campaign, "te")).toBe(campaign.teluguBadge);
    expect(getLocalizedCampaignDetails(campaign, "ta")).toBe(campaign.tamilDetails);
    expect(getLocalizedCampaignDescription(campaign, "hi")).toBe(campaign.hindiDescription);
    expect(getLocalizedCampaignFullDescription(campaign, "hi")).toBe(campaign.hindiFullDescription);
    expect(getLocalizedCampaignCta(campaign, "hi")).toBe(campaign.hindiCtaLabel);
    expect(getLocalizedOfferingDetails(childById, "te")).toBe("మా ప్రత్యంగిర, హరిద్వార్");
  });

  it("wires AI auto-translation and dedicated per-Arpan offerings in Admin managers", () => {
    const addonsMgr = fs.readFileSync(
      path.join(ROOT, "components/admin/AddonsManager.tsx"),
      "utf8"
    );
    const campaignModal = fs.readFileSync(
      path.join(ROOT, "components/admin/SradhaArpanCampaignModal.tsx"),
      "utf8"
    );
    const arpanOfferingsModal = fs.readFileSync(
      path.join(ROOT, "components/admin/ArpanOfferingsModal.tsx"),
      "utf8"
    );
    const packagesMgr = fs.readFileSync(
      path.join(ROOT, "components/admin/PackagesManager.tsx"),
      "utf8"
    );

    expect(addonsMgr).toContain("translateFieldsToAllLanguages");
    expect(addonsMgr).toContain("SradhaArpanCampaignModal");
    expect(addonsMgr).toContain("ArpanOfferingsModal");
    expect(addonsMgr).toContain("Manage Offerings");
    expect(campaignModal).toContain("translateFieldsToAllLanguages");
    expect(campaignModal).toContain("Separate Offerings for This Sradha Arpan");
    expect(campaignModal).toContain("Save & Manage Offerings");
    expect(arpanOfferingsModal).toContain("Save Offering to This Arpan");
    expect(packagesMgr).toContain("translateFieldsToAllLanguages");
  });

  it("isolates separate offerings per Sradha Arpan campaign so offerings never leak between Arpans", () => {
    const arpanA: SradhaArpanCampaign = {
      id: "arpan-kashi-annadaan",
      slug: "kashi-annadaan",
      title: "Kashi Annadaan Seva",
      description: "Meals for needy in Kashi",
      active: true,
      offeringIds: ["offering-a1", "offering-a2"],
      createdAt: "2026-12-27T09:00:00.000Z",
    };

    const arpanB: SradhaArpanCampaign = {
      id: "arpan-omkareshwar-rudrabhishek",
      slug: "omkareshwar-rudrabhishek",
      title: "Omkareshwar Rudrabhishek Chadhava",
      description: "Sacred Rudrabhishek offering",
      active: true,
      offeringIds: ["offering-b1"],
      createdAt: "2026-12-27T10:00:00.000Z",
    };

    const allOfferings: Addon[] = [
      {
        _id: "offering-a1",
        id: "offering-a1",
        name: "101 Bhojan Thalis",
        description: "Thalis in Kashi",
        price: 1100,
        currency: "INR",
        active: true,
        type: "chadhava",
        parentArpanSlugs: ["kashi-annadaan"],
        createdAt: "2026-12-27T09:01:00.000Z",
        updatedAt: "2026-12-27T09:01:00.000Z",
      },
      {
        _id: "offering-a2",
        id: "offering-a2",
        name: "365 Bhojan Thalis",
        description: "Full year thalis",
        price: 5100,
        currency: "INR",
        active: true,
        type: "chadhava",
        parentArpanSlugs: ["kashi-annadaan"],
        createdAt: "2026-12-27T09:02:00.000Z",
        updatedAt: "2026-12-27T09:02:00.000Z",
      },
      {
        _id: "offering-b1",
        id: "offering-b1",
        name: "Bilva Patra & Gangajal Offering",
        description: "Abhishek samagri at Omkareshwar",
        price: 251,
        currency: "INR",
        active: true,
        type: "chadhava",
        parentArpanSlugs: ["omkareshwar-rudrabhishek"],
        createdAt: "2026-12-27T10:01:00.000Z",
        updatedAt: "2026-12-27T10:01:00.000Z",
      },
    ];

    expect(getOfferingsForSradhaArpan(arpanA, allOfferings).map((o) => o.id)).toEqual([
      "offering-a1",
      "offering-a2",
    ]);
    expect(getOfferingsForSradhaArpan(arpanB, allOfferings).map((o) => o.id)).toEqual([
      "offering-b1",
    ]);
  });

  it("hides Sradha Arpan from public navigation, sticky footer, footer, sitemap, and pages when showSradhaArpan is false", () => {
    expect(SITE_CONFIG.features.showSradhaArpan).toBe(false);

    const navbar = fs.readFileSync(
      path.join(ROOT, "components/layout/Navbar/Navbar.tsx"),
      "utf8"
    );
    const footer = fs.readFileSync(
      path.join(ROOT, "components/layout/Footer/Footer.tsx"),
      "utf8"
    );
    const stickyFooter = fs.readFileSync(
      path.join(ROOT, "components/layout/MobileStickyFooter/MobileStickyFooter.tsx"),
      "utf8"
    );
    const sitemap = fs.readFileSync(path.join(ROOT, "app/sitemap.ts"), "utf8");
    const indexPage = fs.readFileSync(
      path.join(ROOT, "app/sradha-arpan/page.tsx"),
      "utf8"
    );
    const detailPage = fs.readFileSync(
      path.join(ROOT, "app/sradha-arpan/[slug]/page.tsx"),
      "utf8"
    );

    expect(navbar).toContain("SITE_CONFIG.features.showSradhaArpan");
    expect(footer).toContain("SITE_CONFIG.features.showSradhaArpan");
    expect(stickyFooter).toContain("SITE_CONFIG.features.showSradhaArpan");
    expect(sitemap).toContain("SITE_CONFIG.features.showSradhaArpan");
    expect(indexPage).toContain('redirect("/")');
    expect(detailPage).toContain('redirect("/")');
  });
});

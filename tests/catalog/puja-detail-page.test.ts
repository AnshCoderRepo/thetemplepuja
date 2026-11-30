import { describe, it, expect } from "vitest";
import {
  resolvePoojaBySlug,
  getPujaContent,
  getRelatedPujas,
  getRelatedTemples,
  getRelatedBlogs,
} from "@/lib/puja-content";
import { poojas as staticPoojas, defaultTemples as staticTemples, type Pooja } from "@/lib/data";
import { BLOG_POSTS as staticBlogPosts } from "@/lib/blog-data";
import { serviceLd, pujaFaqLd, breadcrumbListLd, SITE_URL } from "@/lib/seo";
import sitemap from "@/app/sitemap";

describe("Puja Detail Page — Dynamic Route & Slug Resolution", () => {
  it("resolves exact slug for all major pujas in the catalog", () => {
    const rudra = resolvePoojaBySlug("rudrabhishek", staticPoojas);
    expect(rudra).toBeDefined();
    expect(rudra?.slug).toBe("rudrabhishek");

    const satya = resolvePoojaBySlug("satyanarayan-katha", staticPoojas);
    expect(satya).toBeDefined();
    expect(satya?.slug).toBe("satyanarayan-katha");

    const maha = resolvePoojaBySlug("maha-mrityunjaya-jap", staticPoojas);
    expect(maha).toBeDefined();
    expect(maha?.slug).toBe("maha-mrityunjaya-jap");

    const lakshmi = resolvePoojaBySlug("lakshmi-pooja", staticPoojas);
    expect(lakshmi).toBeDefined();
    expect(lakshmi?.slug).toBe("lakshmi-pooja");
  });

  it("resolves known SEO-friendly aliases specified in requirements", () => {
    // 1. /puja/rudrabhishek-online-booking
    const rudraAlias = resolvePoojaBySlug("rudrabhishek-online-booking", staticPoojas);
    expect(rudraAlias).toBeDefined();
    expect(rudraAlias?.slug).toBe("rudrabhishek");

    // 2. /puja/satyanarayan-katha-booking
    const satyaAlias = resolvePoojaBySlug("satyanarayan-katha-booking", staticPoojas);
    expect(satyaAlias).toBeDefined();
    expect(satyaAlias?.slug).toBe("satyanarayan-katha");

    // 3. /puja/mahamrityunjay-jaap
    const mahaAlias = resolvePoojaBySlug("mahamrityunjay-jaap", staticPoojas);
    expect(mahaAlias).toBeDefined();
    expect(mahaAlias?.slug).toBe("maha-mrityunjaya-jap");

    // 4. /puja/lakshmi-puja
    const lakshmiAlias = resolvePoojaBySlug("lakshmi-puja", staticPoojas);
    expect(lakshmiAlias).toBeDefined();
    expect(lakshmiAlias?.slug).toBe("lakshmi-pooja");
  });

  it("resolves Someshwar Mahadev variations gracefully", () => {
    const someshwar1 = resolvePoojaBySlug("someshwar-rudrabhishek", staticPoojas);
    expect(someshwar1).toBeDefined();
    expect(someshwar1?.slug).toBe("someshwar-mahadev-abhisek");

    const someshwar2 = resolvePoojaBySlug("someshwar-mahadev-abhishek", staticPoojas);
    expect(someshwar2).toBeDefined();
  });

  it("handles demo pooja slug aliases", () => {
    const demo1 = resolvePoojaBySlug("demo-pooja", staticPoojas);
    expect(demo1).toBeDefined();
    expect(demo1?.slug).toBe("demo-pooja");

    const demo2 = resolvePoojaBySlug("demo", staticPoojas);
    expect(demo2).toBeDefined();
    expect(demo2?.slug).toBe("demo-pooja");
  });

  it("returns null for completely invalid or non-existent slugs", () => {
    expect(resolvePoojaBySlug("invalid-ritual-random", staticPoojas)).toBeNull();
    expect(resolvePoojaBySlug("", staticPoojas)).toBeNull();
  });

  it("respects inactive status and hides deactivated pujas from public visitors", () => {
    const testList: Pooja[] = [
      {
        slug: "inactive-shanti-puja",
        title: "Inactive Shanti Puja",
        hindiTitle: "इनएक्टिव शांति पूजा",
        emoji: "🕊️",
        gradient: "from-blue-500 to-indigo-600",
        price: 1500,
        duration: "1 hour",
        bestMuhurat: "Any",
        description: "Test inactive description",
        benefits: ["Benefit 1"],
        active: false, // Inactive
      },
      ...staticPoojas,
    ];

    // Public visitor should receive null
    const publicResult = resolvePoojaBySlug("inactive-shanti-puja", testList, false);
    expect(publicResult).toBeNull();

    // Admin should receive the record
    const adminResult = resolvePoojaBySlug("inactive-shanti-puja", testList, true);
    expect(adminResult).toBeDefined();
    expect(adminResult?.slug).toBe("inactive-shanti-puja");
  });
});

describe("Puja Detail Page — Content Generation & Spiritual Data", () => {
  it("provides rich, authentic Vedic content and H1 for Satyanarayan Katha", () => {
    const pooja = staticPoojas.find((p) => p.slug === "satyanarayan-katha")!;
    const content = getPujaContent(pooja, "en");

    expect(content.h1Title).toContain("Satyanarayan");
    expect(content.seoTitle).toContain("Satyanarayan");
    expect(content.seoDescription).toContain("Satyanarayan");
    expect(content.significance).toContain("Skanda Purana");
    expect(content.vidhi.length).toBeGreaterThanOrEqual(4);
    expect(content.samagri.length).toBeGreaterThanOrEqual(4);
    expect(content.faqs.length).toBeGreaterThanOrEqual(3);
    expect(content.reviews.length).toBeGreaterThanOrEqual(1);
  });

  it("provides rich Rudrabhishek content with 11 holy dravyas and Yajurveda references", () => {
    const pooja = staticPoojas.find((p) => p.slug === "rudrabhishek")!;
    const content = getPujaContent(pooja, "en");

    expect(content.significance).toContain("Yajurveda");
    expect(content.vidhi.some((v) => v.title.includes("Abhishek"))).toBe(true);
    expect(content.samagri.some((s) => s.includes("Bilva"))).toBe(true);
  });

  it("supports Hindi localization for content and titles", () => {
    const pooja = staticPoojas.find((p) => p.slug === "satyanarayan-katha")!;
    const hiContent = getPujaContent(pooja, "hi");

    expect(hiContent.intro).toContain("सत्यनारायण");
    expect(hiContent.hindiSignificance).toBeDefined();
  });
});

describe("Puja Detail Page — Related Content & Cross-Linking", () => {
  it("returns contextual related pujas sharing deities or categories without duplicating self", () => {
    const rudra = staticPoojas.find((p) => p.slug === "rudrabhishek")!;
    const related = getRelatedPujas(rudra, staticPoojas, 3);

    expect(related.length).toBeGreaterThan(0);
    expect(related.length).toBeLessThanOrEqual(3);
    expect(related.every((p) => p.slug !== "rudrabhishek")).toBe(true);
    // Shiva pujas or Dosha Nivaran pujas should rank high
    const hasShivaOrDosha = related.some(
      (p) =>
        (p.deities && p.deities.includes("Lord Shiva")) ||
        p.category === "Dosha Nivaran"
    );
    expect(hasShivaOrDosha).toBe(true);
  });

  it("returns associated or deity-matched temples", () => {
    const rudra = staticPoojas.find((p) => p.slug === "rudrabhishek")!;
    const relatedTemples = getRelatedTemples(rudra, staticTemples, 2);

    expect(relatedTemples.length).toBeGreaterThan(0);
    expect(relatedTemples.length).toBeLessThanOrEqual(2);
  });

  it("returns relevant devotional blog articles", () => {
    const rudra = staticPoojas.find((p) => p.slug === "rudrabhishek")!;
    const relatedBlogs = getRelatedBlogs(rudra, staticBlogPosts, 2);

    expect(relatedBlogs).toBeDefined();
  });
});

describe("Puja Detail Page — Schema.org Structured Data", () => {
  it("emits valid Service schema with canonical URL and offers", () => {
    const pooja = staticPoojas.find((p) => p.slug === "rudrabhishek")!;
    const canonical = `${SITE_URL}/puja/${pooja.slug}`;
    const ld = serviceLd(pooja, canonical);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("Service");
    expect(ld.url).toBe(canonical);
    expect(ld.offers.price).toBe(String(pooja.price));
    expect(ld.offers.priceCurrency).toBe("INR");
    expect(ld.provider["@type"]).toBe("Organization");
  });

  it("emits valid FAQPage schema for puja faqs", () => {
    const faqs = [
      { question: "How to book?", answer: "Click Book Now" },
      { question: "Is prasad sent?", answer: "Yes, by courier" },
    ];
    const ld = pujaFaqLd(faqs);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity.length).toBe(2);
    expect(ld.mainEntity[0].name).toBe("How to book?");
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe("Click Book Now");
  });

  it("emits valid BreadcrumbList schema", () => {
    const breadcrumbs = [
      { name: "Home", url: "/" },
      { name: "Sacred Pujas", url: "/book" },
      { name: "Rudrabhishek", url: "/puja/rudrabhishek" },
    ];
    const ld = breadcrumbListLd(breadcrumbs);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement.length).toBe(3);
    expect(ld.itemListElement[2].item).toBe(`${SITE_URL}/puja/rudrabhishek`);
  });
});

describe("Puja Detail Page — Dynamic Sitemap Integration", () => {
  it("includes /puja/[slug] for all active pujas in sitemap.xml", async () => {
    const sm = await sitemap();
    const urls = sm.map((entry) => entry.url);

    // Active pujas should be in sitemap with /puja/ URLs
    expect(urls).toContain(`${SITE_URL}/puja/rudrabhishek`);
    expect(urls).toContain(`${SITE_URL}/puja/satyanarayan-katha`);
    expect(urls).toContain(`${SITE_URL}/puja/maha-mrityunjaya-jap`);
    expect(urls).toContain(`${SITE_URL}/puja/lakshmi-pooja`);

    // Old /book/ slugs should not be listed as pooja URLs in sitemap
    expect(urls).not.toContain(`${SITE_URL}/book/rudrabhishek`);

    // Demo pooja should never be indexed
    expect(urls).not.toContain(`${SITE_URL}/puja/demo-pooja`);
  });
});

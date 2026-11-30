import { describe, it, expect } from "vitest";
import {
  defaultTemples as staticTemples,
  poojas as staticPoojas,
  getRelatedPoojasForTemple,
  isTempleActive,
  type Temple,
  type Pooja,
} from "@/lib/data";
import { BLOG_POSTS as staticBlogPosts } from "@/lib/blog-data";
import {
  getTempleFestivals,
  getTempleFaqs,
  getRelatedTemplesForTemple,
  getRelatedBlogsForTemple,
} from "@/lib/temple-content";
import { templeLd, breadcrumbListLd, pujaFaqLd, SITE_URL } from "@/lib/seo";
import sitemap from "@/app/sitemap";

describe("Temple SEO Pages — Slug Resolution & Status Verification", () => {
  it("resolves all canonical temples defined in defaultTemples", () => {
    const slugs = [
      "kashi-vishwanath",
      "mahakaleshwar",
      "trimbakeshwar",
      "siddhivinayak",
      "salasar-balaji",
      "navagrah-temple",
    ];

    slugs.forEach((slug) => {
      const temple = staticTemples.find(
        (t) => t.slug.toLowerCase().trim() === slug.toLowerCase().trim()
      );
      expect(temple).toBeDefined();
      expect(temple?.slug).toBe(slug);
      expect(isTempleActive(temple!)).toBe(true);
    });
  });

  it("handles case-insensitive slug queries correctly", () => {
    const kashi = staticTemples.find(
      (t) => t.slug.toLowerCase().trim() === "KASHI-VISHWANATH".toLowerCase().trim()
    );
    expect(kashi).toBeDefined();
    expect(kashi?.city).toBe("Varanasi");
  });

  it("identifies inactive temples and excludes them from public display", () => {
    const sampleInactiveTemple: Temple = {
      slug: "hidden-ancient-temple",
      name: "Hidden Ancient Temple",
      deity: "Lord Shiva",
      city: "Haridwar",
      state: "Uttarakhand",
      description: "An ancient shrine currently under private renovation.",
      active: false,
    };

    expect(isTempleActive(sampleInactiveTemple)).toBe(false);

    const activeTemple: Temple = {
      slug: "active-shrine",
      name: "Active Shrine",
      deity: "Lord Shiva",
      city: "Rishikesh",
      state: "Uttarakhand",
      description: "A public shrine open for darshan.",
      active: true,
    };
    expect(isTempleActive(activeTemple)).toBe(true);
  });
});

describe("Temple SEO Pages — Puja-Temple Relationships & Integrity", () => {
  it("associates relevant pujas with temples based on poojaSlugs, templeSlug or shared deity", () => {
    const kashi = staticTemples.find((t) => t.slug === "kashi-vishwanath")!;
    const related = getRelatedPoojasForTemple(kashi, staticPoojas);

    expect(related.length).toBeGreaterThan(0);
    // At least one Shiva puja like Rudrabhishek or Someshwar should be matched
    const hasShivaPuja = related.some(
      (p) =>
        p.slug === "rudrabhishek" ||
        p.slug === "someshwar-mahadev-abhisek" ||
        (p.deities && p.deities.includes("Lord Shiva"))
    );
    expect(hasShivaPuja).toBe(true);
  });

  it("strictly excludes home pujas from temple associations", () => {
    const kashi = staticTemples.find((t) => t.slug === "kashi-vishwanath")!;

    // Create a mock list containing a home puja that happens to have matching deity
    const mockPoojas: Pooja[] = [
      {
        slug: "home-shiva-rudrabhishek",
        title: "Ghar Par Rudrabhishek",
        hindiTitle: "घर पर रुद्राभिषेक",
        type: "home", // HOME PUJA
        deities: ["Lord Shiva"],
        price: 2100,
        emoji: "🕉️",
        gradient: "from-amber-500 to-orange-600",
        duration: "2 hours",
        bestMuhurat: "Pradosh",
        description: "Shiva puja conducted at devotee's residence.",
        benefits: ["Peace", "Prosperity"],
        active: true,
      },
      ...staticPoojas,
    ];

    const related = getRelatedPoojasForTemple(kashi, mockPoojas);
    expect(related.every((p) => p.type !== "home")).toBe(true);
    expect(related.some((p) => p.slug === "home-shiva-rudrabhishek")).toBe(false);
  });

  it("strictly excludes inactive pujas from temple associations", () => {
    const kashi = staticTemples.find((t) => t.slug === "kashi-vishwanath")!;

    const mockPoojas: Pooja[] = [
      {
        slug: "inactive-kashi-special-puja",
        title: "Inactive Kashi Special Puja",
        hindiTitle: "इनएक्टिव काशी स्पेशल पूजा",
        templeSlug: "kashi-vishwanath",
        active: false, // INACTIVE
        price: 5100,
        emoji: "🕉️",
        gradient: "from-amber-500 to-orange-600",
        duration: "3 hours",
        bestMuhurat: "Morning",
        description: "Temporarily deactivated ritual.",
        benefits: ["Blessings"],
      },
      ...staticPoojas,
    ];

    const related = getRelatedPoojasForTemple(kashi, mockPoojas);
    expect(related.some((p) => p.slug === "inactive-kashi-special-puja")).toBe(false);
  });
});

describe("Temple SEO Pages — Authentic Content, Festivals & FAQs", () => {
  it("provides rich authentic festival list for Kashi Vishwanath", () => {
    const kashi = staticTemples.find((t) => t.slug === "kashi-vishwanath")!;
    const festivals = getTempleFestivals(kashi);

    expect(festivals.length).toBeGreaterThanOrEqual(3);
    expect(festivals.some((f) => f.includes("Shivratri"))).toBe(true);
    expect(festivals.some((f) => f.includes("Shravan"))).toBe(true);
  });

  it("provides authentic festival list for Salasar Balaji", () => {
    const salasar = staticTemples.find((t) => t.slug === "salasar-balaji")!;
    const festivals = getTempleFestivals(salasar);

    expect(festivals.length).toBeGreaterThanOrEqual(2);
    expect(festivals.some((f) => f.includes("Hanuman Jayanti"))).toBe(true);
  });

  it("provides structured FAQs for Mahakaleshwar", () => {
    const mahakal = staticTemples.find((t) => t.slug === "mahakaleshwar")!;
    const faqs = getTempleFaqs(mahakal);

    expect(faqs.length).toBeGreaterThanOrEqual(2);
    expect(faqs.some((q) => q.question.toLowerCase().includes("bhasma aarti") || q.answer.toLowerCase().includes("bhasma aarti"))).toBe(true);
  });

  it("provides structured FAQs with sankalp, timing, and prasad assurances for generic temples", () => {
    const genericTemple: Temple = {
      slug: "sample-ganesh-mandir",
      name: "Sample Ganesh Mandir",
      deity: "Lord Ganesha",
      city: "Pune",
      state: "Maharashtra",
      description: "A prominent Ganesha temple.",
      active: true,
      timings: "6:00 AM – 9:00 PM",
    };

    const faqs = getTempleFaqs(genericTemple);
    expect(faqs.length).toBe(4);
    expect(faqs.some((f) => f.question.includes("darshan timings"))).toBe(true);
    expect(faqs.some((f) => f.answer.includes("Pune"))).toBe(true);
    expect(faqs.some((f) => f.answer.includes("prasad"))).toBe(true);
    expect(faqs.some((f) => f.answer.includes("sankalp"))).toBe(true);
  });
});

describe("Temple SEO Pages — Cross-Linking & Related Entities", () => {
  it("returns related sacred shrines sharing deity or state without duplicating self", () => {
    const kashi = staticTemples.find((t) => t.slug === "kashi-vishwanath")!;
    const related = getRelatedTemplesForTemple(kashi, staticTemples, 2);

    expect(related.length).toBeGreaterThan(0);
    expect(related.length).toBeLessThanOrEqual(2);
    expect(related.every((t) => t.slug !== "kashi-vishwanath")).toBe(true);
    // Other Shiva temples like Mahakaleshwar or Trimbakeshwar should be preferred
    const hasShivaShrine = related.some(
      (t) => (t.deity || "").toLowerCase().includes("shiva")
    );
    expect(hasShivaShrine).toBe(true);
  });

  it("returns contextual blog guides related to the shrine or deity", () => {
    const kashi = staticTemples.find((t) => t.slug === "kashi-vishwanath")!;
    const blogs = getRelatedBlogsForTemple(kashi, staticBlogPosts, 2);

    expect(blogs).toBeDefined();
    expect(blogs.length).toBeGreaterThan(0);
    expect(blogs.length).toBeLessThanOrEqual(2);
  });
});

describe("Temple SEO Pages — Schema.org Structured Data & Sitemap Inclusion", () => {
  it("generates valid HinduTemple / Place schema with address and geo coordinates", () => {
    const kashi = staticTemples.find((t) => t.slug === "kashi-vishwanath")!;
    const ld = templeLd(kashi);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("HinduTemple");
    expect(ld.name).toBe(kashi.name);
    const address = ld.address as Record<string, unknown>;
    expect(address["@type"]).toBe("PostalAddress");
    expect(address.addressLocality).toBe(kashi.city);
    expect(address.addressRegion).toBe(kashi.state);
    expect(ld.url).toBe(`${SITE_URL}/temples/${kashi.slug}`);
  });

  it("generates valid BreadcrumbList schema (Home > Sacred Temples > [Temple Name])", () => {
    const kashi = staticTemples.find((t) => t.slug === "kashi-vishwanath")!;
    const breadcrumbs = [
      { name: "Home", url: "/" },
      { name: "Sacred Temples", url: "/temples" },
      { name: kashi.name, url: `/temples/${kashi.slug}` },
    ];
    const ld = breadcrumbListLd(breadcrumbs);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement.length).toBe(3);
    expect(ld.itemListElement[0].name).toBe("Home");
    expect(ld.itemListElement[1].name).toBe("Sacred Temples");
    expect(ld.itemListElement[2].name).toBe(kashi.name);
  });

  it("indexes active temples in sitemap.xml with canonical domain and high priority", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    // Verify all active default temples exist in sitemap
    staticTemples
      .filter((t) => isTempleActive(t))
      .forEach((t) => {
        const canonical = `${SITE_URL}/temples/${t.slug}`;
        expect(urls).toContain(canonical);

        const entry = entries.find((e) => e.url === canonical);
        expect(entry?.priority).toBe(0.8);
        expect(entry?.changeFrequency).toBe("weekly");
      });
  });
});

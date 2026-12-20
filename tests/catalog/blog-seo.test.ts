import { describe, it, expect } from "vitest";
import {
  BLOG_POSTS as staticBlogPosts,
  BLOG_STRATEGY_TEMPLATES,
  activeBlogPosts,
  isPostPublished,
  resolveBlogPostBySlug,
  type BlogPost,
} from "@/lib/blog-data";
import { defaultTemples as staticTemples, poojas as staticPoojas } from "@/lib/data";
import { blogPostingLd, breadcrumbListLd, pujaFaqLd, SITE_URL } from "@/lib/seo";
import { isPreviewableImageUrl, resolveSafeImageSrc } from "@/lib/image-utils";
import sitemap from "@/app/sitemap";
import fs from "fs";
import path from "path";

describe("Blog SEO — Listing & Status Verification", () => {
  it("activeBlogPosts strictly returns only published posts", () => {
    const mixedList: BlogPost[] = [
      {
        slug: "draft-article-sample",
        title: "Draft Article",
        excerpt: "This is a draft",
        category: "Vedic Astrology & Healing",
        author: "Acharya",
        authorRole: "Scholar",
        publishedAt: "2026-10-01",
        readTime: "3 min read",
        imageUrl: "https://example.com/image.jpg",
        tags: ["Draft"],
        status: "draft", // DRAFT
        content: { introduction: "Intro", sections: [], conclusion: "Conclusion" },
      },
      ...staticBlogPosts,
    ];

    const active = activeBlogPosts(mixedList);
    expect(active.every((p) => isPostPublished(p))).toBe(true);
    expect(active.some((p) => p.slug === "draft-article-sample")).toBe(false);
  });
});

describe("Blog SEO — Dynamic URLs & Slug Alias Resolution", () => {
  it("resolves exact slug for all default published articles", () => {
    const maha = resolveBlogPostBySlug("mahamrityunjaya-jaap-benefits-significance", staticBlogPosts);
    expect(maha).toBeDefined();
    expect(maha?.slug).toBe("mahamrityunjaya-jaap-benefits-significance");

    const satya = resolveBlogPostBySlug("satyanarayan-katha-benefits-muhurat-guide", staticBlogPosts);
    expect(satya).toBeDefined();
    expect(satya?.slug).toBe("satyanarayan-katha-benefits-muhurat-guide");

    const rudra = resolveBlogPostBySlug("rudrabhishek-pooja-vidhi-and-shiva-blessings", staticBlogPosts);
    expect(rudra).toBeDefined();
    expect(rudra?.slug).toBe("rudrabhishek-pooja-vidhi-and-shiva-blessings");
  });

  it("resolves requested SEO-friendly aliases specified in requirements", () => {
    // 1. /blog/satyanarayan-katha-vidhi
    const satyaAlias = resolveBlogPostBySlug("satyanarayan-katha-vidhi", staticBlogPosts);
    expect(satyaAlias).toBeDefined();
    expect(satyaAlias?.slug).toBe("satyanarayan-katha-benefits-muhurat-guide");

    // 2. /blog/rudrabhishek-benefits
    const rudraAlias = resolveBlogPostBySlug("rudrabhishek-benefits", staticBlogPosts);
    expect(rudraAlias).toBeDefined();
    expect(rudraAlias?.slug).toBe("rudrabhishek-pooja-vidhi-and-shiva-blessings");

    // 3. /blog/mahamrityunjay-jaap
    const mahaAlias = resolveBlogPostBySlug("mahamrityunjay-jaap", staticBlogPosts);
    expect(mahaAlias).toBeDefined();
    expect(mahaAlias?.slug).toBe("mahamrityunjaya-jaap-benefits-significance");

    // 4. /blog/griha-pravesh-muhurat-aur-vidhi
    const grihaAlias = resolveBlogPostBySlug("griha-pravesh-muhurat-aur-vidhi", staticBlogPosts);
    expect(grihaAlias).toBeDefined();
    expect(grihaAlias?.slug).toBe("griha-pravesh-muhurat-rituals-vastu-shanti");
  });

  it("strictly hides draft posts from public visitors while allowing admin preview", () => {
    const testList: BlogPost[] = [
      {
        slug: "unreviewed-draft-guide",
        title: "Unreviewed Draft Guide",
        excerpt: "Draft excerpt",
        category: "Family & Prosperity",
        author: "Acharya",
        authorRole: "Scholar",
        publishedAt: "2026-10-10",
        readTime: "4 min read",
        imageUrl: "https://example.com/test.jpg",
        tags: ["Test"],
        status: "draft",
        content: { introduction: "Intro", sections: [], conclusion: "Conclusion" },
      },
      ...staticBlogPosts,
    ];

    // Public visitor (allowDrafts = false) must receive null
    const publicResult = resolveBlogPostBySlug("unreviewed-draft-guide", testList, false);
    expect(publicResult).toBeNull();

    // Admin in preview mode (allowDrafts = true) receives the post
    const adminResult = resolveBlogPostBySlug("unreviewed-draft-guide", testList, true);
    expect(adminResult).toBeDefined();
    expect(adminResult?.slug).toBe("unreviewed-draft-guide");
  });
});

describe("Blog SEO — Structured Data & Schema.org", () => {
  it("generates valid BlogPosting schema with headline, author, and canonical URL", () => {
    const post = staticBlogPosts.find((p) => p.slug === "satyanarayan-katha-benefits-muhurat-guide")!;
    const canonical = `${SITE_URL}/blog/${post.slug}`;
    const ld = blogPostingLd(post, canonical);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("BlogPosting");
    expect(ld.headline).toBe(post.title);
    expect(ld.mainEntityOfPage["@id"]).toBe(canonical);
    expect(ld.author["@type"]).toBe("Person");
    expect(ld.author.name).toBe(post.author);
    expect(ld.publisher["@type"]).toBe("Organization");
  });

  it("generates valid FAQPage schema for articles containing FAQs", () => {
    const post = staticBlogPosts.find((p) => p.slug === "mahamrityunjaya-jaap-benefits-significance")!;
    expect(post.faqs).toBeDefined();
    expect(post.faqs!.length).toBeGreaterThan(0);

    const ld = pujaFaqLd(post.faqs!);
    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity.length).toBe(post.faqs!.length);
    expect(ld.mainEntity[0].name).toBe(post.faqs![0].question);
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe(post.faqs![0].answer);
  });

  it("generates valid BreadcrumbList schema (Home > Spiritual Blog > [Article Title])", () => {
    const post = staticBlogPosts[0];
    const breadcrumbs = [
      { name: "Home", url: "/" },
      { name: "Spiritual Blog", url: "/blog" },
      { name: post.title, url: `/blog/${post.slug}` },
    ];
    const ld = breadcrumbListLd(breadcrumbs);

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement.length).toBe(3);
    expect(ld.itemListElement[0].name).toBe("Home");
    expect(ld.itemListElement[1].name).toBe("Spiritual Blog");
    expect(ld.itemListElement[2].name).toBe(post.title);
  });
});

describe("Blog SEO — Internal Linking & Cross-Referencing", () => {
  it("links relevant articles to catalog pujas with valid relatedPoojaSlug", () => {
    const satyaPost = staticBlogPosts.find((p) => p.slug === "satyanarayan-katha-benefits-muhurat-guide")!;
    expect(satyaPost.relatedPoojaSlug).toBe("satyanarayan-katha");

    const matchedPooja = staticPoojas.find((p) => p.slug === satyaPost.relatedPoojaSlug);
    expect(matchedPooja).toBeDefined();
  });

  it("links relevant articles to sacred temples with valid relatedTempleSlug", () => {
    const rudraPost = staticBlogPosts.find((p) => p.slug === "rudrabhishek-pooja-vidhi-and-shiva-blessings")!;
    expect(rudraPost.relatedTempleSlug).toBe("kashi-vishwanath");

    const matchedTemple = staticTemples.find((t) => t.slug === rudraPost.relatedTempleSlug);
    expect(matchedTemple).toBeDefined();
    expect(matchedTemple?.city).toBe("Varanasi");
  });

  it("includes image alt text for search engine crawlability and accessibility", () => {
    staticBlogPosts.forEach((post) => {
      expect(post.imageAlt).toBeDefined();
      expect(post.imageAlt!.length).toBeGreaterThan(5);
    });
  });
});

describe("Blog SEO — Sitemap Inclusion and Draft Isolation", () => {
  it("includes only published articles in dynamic sitemap.xml", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    // Published articles must exist in sitemap
    staticBlogPosts
      .filter((p) => isPostPublished(p))
      .forEach((p) => {
        const canonical = `${SITE_URL}/blog/${p.slug}`;
        expect(urls).toContain(canonical);

        const entry = entries.find((e) => e.url === canonical);
        expect(entry?.priority).toBe(0.75);
        expect(entry?.changeFrequency).toBe("monthly");
      });
  });
});

describe("Blog Content Strategy — 12-Article Blueprint Plan", () => {
  it("contains all 12 editorial content blueprints in BLOG_STRATEGY_TEMPLATES", () => {
    expect(BLOG_STRATEGY_TEMPLATES.length).toBe(12);

    const titles = BLOG_STRATEGY_TEMPLATES.map((t) => t.title);
    expect(titles.some((t) => t.includes("Satyanarayan Katha"))).toBe(true);
    expect(titles.some((t) => t.includes("Rudrabhishek"))).toBe(true);
    expect(titles.some((t) => t.includes("Online Puja Kaise Kaam Karti Hai"))).toBe(true);
    expect(titles.some((t) => t.includes("Mahamrityunjay Jaap"))).toBe(true);
    expect(titles.some((t) => t.includes("Griha Pravesh"))).toBe(true);
    expect(titles.some((t) => t.includes("Shani Sade Sati"))).toBe(true);
    expect(titles.some((t) => t.includes("Lakshmi Puja"))).toBe(true);
    expect(titles.some((t) => t.includes("Kashi Vishwanath"))).toBe(true);
    expect(titles.some((t) => t.includes("Sankalp aur Gotra"))).toBe(true);
    expect(titles.some((t) => t.includes("Shubh Muhurat"))).toBe(true);
    expect(titles.some((t) => t.includes("Puja Samagri List"))).toBe(true);
    expect(titles.some((t) => t.includes("Temple Puja vs Ghar ki Puja"))).toBe(true);
  });

  it("each strategy template provides complete CMS metadata and FAQs", () => {
    BLOG_STRATEGY_TEMPLATES.forEach((tmpl) => {
      expect(tmpl.slug).toBeDefined();
      expect(tmpl.seoTitle.length).toBeGreaterThan(10);
      expect(tmpl.seoDescription.length).toBeGreaterThan(20);
      expect(tmpl.excerpt.length).toBeGreaterThan(20);
      expect(tmpl.suggestedSections.length).toBeGreaterThan(0);
      expect(tmpl.suggestedFaqs.length).toBeGreaterThan(0);
    });
  });
});

describe("Blog Dynamic Rendering & Image Safety Regression", () => {
  it("uses force-dynamic on /blog/[slug] so CMS-pushed articles resolve without rebuild", () => {
    const pageSrc = fs.readFileSync(
      path.join(process.cwd(), "app", "blog", "[slug]", "page.tsx"),
      "utf8"
    );
    expect(pageSrc).toContain('export const dynamic = "force-dynamic"');
    expect(pageSrc).not.toContain("generateStaticParams");
  });

  it("handles missing optional fields gracefully in blogPostingLd and pujaFaqLd", () => {
    const minimalPost = {
      slug: "minimal-post",
      title: "Minimal Post",
      excerpt: "Excerpt",
      category: "Guides",
      author: "",
      authorRole: "",
      publishedAt: "",
      readTime: "3 min",
      imageUrl: "",
      tags: undefined as unknown as string[],
      content: { introduction: "", sections: [], conclusion: "" },
    } satisfies BlogPost;

    const ld = blogPostingLd(minimalPost);
    expect(ld.keywords).toBe("");
    expect(ld.image).toContain("/hero-ganesha-marble.jpg");

    const faqLd = pujaFaqLd(undefined as unknown as { question: string; answer: string }[]);
    expect(faqLd.mainEntity).toEqual([]);
  });

  it("normalizes safe image URLs and avoids partial-path preview requests", () => {
    expect(resolveSafeImageSrc("")).toBe("/hero-ganesha-marble.jpg");
    expect(resolveSafeImageSrc("festivals/diwali.jpg")).toBe("/hero-ganesha-marble.jpg");
    expect(resolveSafeImageSrc("/festivals/diwali.jpg")).toBe("/festivals/diwali.jpg");
    expect(resolveSafeImageSrc("https://example.com/a.jpg")).toBe("https://example.com/a.jpg");

    expect(isPreviewableImageUrl("/f")).toBe(false);
    expect(isPreviewableImageUrl("/festivals/diwali.jp")).toBe(false);
    expect(isPreviewableImageUrl("/festivals/diwali.jpg")).toBe(true);
    expect(isPreviewableImageUrl("/api/media/3a0d80a2b81e0c61.jpg")).toBe(true);
  });
});

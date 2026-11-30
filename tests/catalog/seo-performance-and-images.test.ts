import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { poojas } from "@/lib/data";

describe("SEO Performance and Image Optimization Audit (Step 9)", () => {
  describe("1. FAQ Image Removal & Optimization", () => {
    it("ensures homepage FAQ component does not load heavy decorative Unsplash images", () => {
      const faqPath = path.join(process.cwd(), "features/home/components/FAQ.tsx");
      expect(fs.existsSync(faqPath)).toBe(true);
      const content = fs.readFileSync(faqPath, "utf-8");

      expect(content).not.toContain("images.unsplash.com");
      expect(content).not.toContain("faqImages");
      expect(content).not.toContain("InteractiveImageAccordion");
      expect(content).toContain("displayFaqs.map");
      expect(content).toContain("toggleFaq");
    });
  });

  describe("2. LCP & Preload Optimization", () => {
    it("ensures app/layout.tsx does not have static, redundant hero image preloads for all routes", () => {
      const layoutPath = path.join(process.cwd(), "app/layout.tsx");
      const content = fs.readFileSync(layoutPath, "utf-8");

      expect(content).not.toContain('rel="preload" as="image" href="/hero-ganesha-marble.jpg"');
    });

    it("ensures PujaHero passes priority={true} to PoojaImage for primary above-the-fold LCP", () => {
      const heroPath = path.join(process.cwd(), "features/catalog/components/PujaHero.tsx");
      const content = fs.readFileSync(heroPath, "utf-8");

      expect(content).toContain("priority={true}");
    });

    it("ensures TempleDetailClient passes priority={true} to TempleImage for primary above-the-fold LCP", () => {
      const templeDetailPath = path.join(process.cwd(), "app/temples/[slug]/TempleDetailClient.tsx");
      const content = fs.readFileSync(templeDetailPath, "utf-8");

      expect(content).toContain("priority={true}");
    });

    it("ensures Blog Article page has priority on its featured hero image", () => {
      const blogDetailPath = path.join(process.cwd(), "app/blog/[slug]/page.tsx");
      const content = fs.readFileSync(blogDetailPath, "utf-8");

      expect(content).toContain("priority");
    });

    it("ensures Temple and Blog listings prioritize their first above-the-fold card", () => {
      const templesListPath = path.join(process.cwd(), "app/temples/TemplesListingClient.tsx");
      const templesContent = fs.readFileSync(templesListPath, "utf-8");
      expect(templesContent).toContain("priority={idx === 0}");

      const blogListPath = path.join(process.cwd(), "app/blog/BlogListingClient.tsx");
      const blogContent = fs.readFileSync(blogListPath, "utf-8");
      expect(blogContent).toContain("priority={idx === 0}");
    });
  });

  describe("3. Image Content & Duplication Reduction", () => {
    it("ensures Durga Saptashati Path uses dedicated /festivals/durga-puja.jpg", () => {
      const durgaPooja = poojas.find((p) => p.slug === "durga-saptashati-path");
      expect(durgaPooja).toBeDefined();
      expect(durgaPooja?.imageUrl).toBe("/festivals/durga-puja.jpg");
    });

    it("verifies TempleImage eliminates duplicate <Image> background decoding", () => {
      const templeImgPath = path.join(process.cwd(), "components/common/TempleImage.tsx");
      const content = fs.readFileSync(templeImgPath, "utf-8");

      // Only 1 <Image component should be rendered for the temple asset, not 2
      const imageOccurrences = (content.match(/<Image\s/g) || []).length;
      expect(imageOccurrences).toBe(1);
    });
  });

  describe("4. Modern Formats & Cache Configurations", () => {
    it("verifies next.config.mjs enables modern image formats (avif, webp) and caching headers", () => {
      const configPath = path.join(process.cwd(), "next.config.mjs");
      const content = fs.readFileSync(configPath, "utf-8");

      expect(content).toContain('"image/avif"');
      expect(content).toContain('"image/webp"');
      expect(content).toContain("minimumCacheTTL");
      expect(content).toContain("Cache-Control");
    });
  });
});

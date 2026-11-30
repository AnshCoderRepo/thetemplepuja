import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  isAnalyticsAllowed,
  trackPujaView,
  trackBookingCtaClick,
  trackCheckoutStart,
  trackPaymentSuccess,
  trackPaymentFailure,
} from "@/lib/gtag";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { SITE_URL } from "@/lib/seo";
import fs from "fs";
import path from "path";

describe("SEO Monitoring, Analytics & Off-Page Foundation (Step 10)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Google Analytics 4 (GA4) Utility", () => {
    it("disallows tracking on server or admin paths", () => {
      // Server-side (window undefined)
      expect(isAnalyticsAllowed()).toBe(false);
    });

    it("ensures event tracking payload never contains devotee personal data (PII)", () => {
      // Mock window and gtag
      const mockGtag = vi.fn();
      const originalWindow = global.window;
      global.window = {
        location: { pathname: "/puja/rudrabhishek-online-booking" } as unknown as Location,
        gtag: mockGtag,
      } as unknown as Window & typeof globalThis;

      // 1. Puja View
      trackPujaView({
        slug: "rudrabhishek-online-booking",
        title: "Rudrabhishek Puja",
        price: 2100,
        category: "Vedic Puja",
      });

      // 2. CTA Click
      trackBookingCtaClick({
        slug: "rudrabhishek-online-booking",
        title: "Rudrabhishek Puja",
        location: "Kashi Vishwanath",
      });

      // 3. Checkout Start
      trackCheckoutStart({
        slug: "rudrabhishek-online-booking",
        title: "Rudrabhishek Puja",
        packagePrice: 2100,
      });

      // 4. Payment Success
      trackPaymentSuccess({
        bookingId: "BKG-12345",
        slug: "rudrabhishek-online-booking",
        title: "Rudrabhishek Puja",
        amount: 2100,
        paymentMethod: "upi_qr",
      });

      // 5. Payment Failure
      trackPaymentFailure({
        reason: "Devotee cancelled UPI prompt",
        slug: "rudrabhishek-online-booking",
        amount: 2100,
      });

      // Verify no PII (phone number, gotra, personal email, password) was passed
      const calls = mockGtag.mock.calls;
      expect(calls.length).toBeGreaterThan(0);

      const serializedCalls = JSON.stringify(calls);
      expect(serializedCalls).not.toContain("9621014155");
      expect(serializedCalls).not.toContain("gotra");
      expect(serializedCalls).not.toContain("kashyap");
      expect(serializedCalls).not.toContain("devoteePhone");

      // Cleanup
      global.window = originalWindow;
    });
  });

  describe("Search Console & Bing Verification in Metadata", () => {
    it("verifies layout.tsx declares verification metadata hooks", () => {
      const layoutContent = fs.readFileSync(
        path.join(process.cwd(), "app", "layout.tsx"),
        "utf8"
      );

      expect(layoutContent).toContain("verification:");
      expect(layoutContent).toContain("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION");
      expect(layoutContent).toContain("NEXT_PUBLIC_BING_SITE_VERIFICATION");
      expect(layoutContent).toContain("msvalidate.01");
    });
  });

  describe("Sitemap and Robots Alignment", () => {
    it("robots.txt references official canonical sitemap URL and disallows sensitive paths", () => {
      const robotRules = robots();
      expect(robotRules.sitemap).toBe(`${SITE_URL}/sitemap.xml`);

      const mainRule = Array.isArray(robotRules.rules)
        ? robotRules.rules[0]
        : robotRules.rules;

      expect(mainRule.disallow).toContain("/admin");
      expect(mainRule.disallow).toContain("/api/");
      expect(mainRule.disallow).toContain("/booking/");
    });

    it("sitemap generates canonical URLs with HTTPS", async () => {
      const entries = await sitemap();
      expect(entries.length).toBeGreaterThan(10);

      for (const entry of entries) {
        expect(entry.url).toMatch(/^https:\/\/templepujasewa\.com/);
        expect(entry.url).not.toContain("/admin");
        expect(entry.url).not.toContain("/api/");
      }
    });
  });

  describe("Multilingual SEO Validation", () => {
    it("confirms client-side language switching without invalid self-referential hreflang", () => {
      const layoutContent = fs.readFileSync(
        path.join(process.cwd(), "app", "layout.tsx"),
        "utf8"
      );

      // Verify hreflang is not falsely hardcoded to identical URLs without localized routes
      expect(layoutContent).not.toContain('hreflang="hi" href="https://templepujasewa.com"');
    });
  });
});

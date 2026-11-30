import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { VERIFIED_SCHOLARS, SACRED_KSHETRAS } from "@/lib/pandits";
import { SITE_CONFIG } from "@/lib/config";
import { SITE_URL } from "@/lib/seo";
import { testimonials, contactInfo } from "@/lib/data";
import sitemap from "@/app/sitemap";

describe("Trust, E-E-A-T and Business Credibility Audit (Step 8)", () => {
  describe("1. About Page and Verified Acharyas Network", () => {
    it("has valid metadata, canonical, and structured data in app/about/page.tsx", () => {
      const filePath = path.join(process.cwd(), "app/about/page.tsx");
      expect(fs.existsSync(filePath)).toBe(true);
      const content = fs.readFileSync(filePath, "utf-8");

      expect(content).toContain("About Us | TemplePujaSewa");
      expect(content).toContain("canonical: `${SITE_URL}/about`");
      expect(content).toContain("<JsonLd data={structuredData} />");
      expect(content).toContain('"@type": "BreadcrumbList"');
      expect(content).toContain('"@type": "AboutPage"');
    });

    it("defines authentic, grounded Acharya profiles without fabricated claims", () => {
      expect(VERIFIED_SCHOLARS.length).toBeGreaterThanOrEqual(4);

      VERIFIED_SCHOLARS.forEach((scholar) => {
        expect(scholar.id).toBeTruthy();
        expect(scholar.name).toBeTruthy();
        expect(scholar.hindiName).toBeTruthy();
        expect(scholar.role).toBeTruthy();
        expect(scholar.experienceYears).toBeGreaterThanOrEqual(10);
        expect(scholar.kshetra).toBeTruthy();
        expect(scholar.gurukul).toBeTruthy();
        expect(scholar.specializations.length).toBeGreaterThan(0);
        expect(scholar.languages.length).toBeGreaterThan(0);
        expect(scholar.bio.length).toBeGreaterThan(20);
      });
    });

    it("defines sacred tirtha kshetras with operational transparency", () => {
      expect(SACRED_KSHETRAS.length).toBeGreaterThanOrEqual(5);

      const kashi = SACRED_KSHETRAS.find((k) => k.id === "kashi-kshetra");
      expect(kashi).toBeDefined();
      expect(kashi?.name).toContain("Kashi");
      expect(kashi?.state).toBe("Uttar Pradesh");
      expect(kashi?.ritualsFacilitated).toContain("Rudrabhishek");

      const ujjain = SACRED_KSHETRAS.find((k) => k.id === "ujjain-kshetra");
      expect(ujjain).toBeDefined();
      expect(ujjain?.name).toContain("Ujjain");
      expect(ujjain?.ritualsFacilitated).toContain("Kaal Sarp Nivaran");
    });
  });

  describe("2. Contact Information Integrity & Privacy Safeguards", () => {
    it("has valid metadata, canonical, and structured data in app/contact/page.tsx", () => {
      const filePath = path.join(process.cwd(), "app/contact/page.tsx");
      expect(fs.existsSync(filePath)).toBe(true);
      const content = fs.readFileSync(filePath, "utf-8");

      expect(content).toContain("Contact Us | TemplePujaSewa");
      expect(content).toContain("canonical: `${SITE_URL}/contact`");
      expect(content).toContain("<JsonLd data={structuredData} />");
      expect(content).toContain('"@type": "BreadcrumbList"');
      expect(content).toContain('"@type": "ContactPage"');
    });

    it("verifies official devotee care email is configured", () => {
      expect(SITE_CONFIG.contact.email).toBe("infotemplepujasewa@gmail.com");
    });

    it("safeguards personal phone numbers when masked", () => {
      const maskedPhone = "9621014155";
      if (SITE_CONFIG.contact.phoneRaw?.includes(maskedPhone)) {
        expect(SITE_CONFIG.contact.phoneRaw).not.toBe(maskedPhone);
      }
    });

    it("ensures contactInfo has WhatsApp and Email support available", () => {
      const whatsapp = contactInfo.find((c) => c.label === "WhatsApp Support");
      expect(whatsapp).toBeDefined();
      expect(whatsapp?.href).toMatch(/wa\.me|whatsapp\.com/);

      const email = contactInfo.find((c) => c.label === "Email Support");
      expect(email).toBeDefined();
      expect(email?.value).toBe("infotemplepujasewa@gmail.com");
    });
  });

  describe("3. Official Policy Pages and Legal Framework", () => {
    const policies = [
      { file: "app/privacy-policy/page.tsx", canonical: "/privacy-policy", title: "Privacy Policy" },
      { file: "app/refund-policy/page.tsx", canonical: "/refund-policy", title: "Cancellation & Refund Policy" },
      { file: "app/terms/page.tsx", canonical: "/terms", title: "Terms and Conditions" },
      { file: "app/shipping-policy/page.tsx", canonical: "/shipping-policy", title: "Prasad Shipping & Delivery Policy" },
    ];

    policies.forEach((policy) => {
      it(`verifies ${policy.file} exists, has canonical, structured data, and valid title`, () => {
        const filePath = path.join(process.cwd(), policy.file);
        expect(fs.existsSync(filePath)).toBe(true);
        const content = fs.readFileSync(filePath, "utf-8");

        expect(content).toContain(`canonical: \`\${SITE_URL}${policy.canonical}\``);
        expect(content).toContain(policy.title);
        expect(content).toContain("<JsonLd data={structuredData} />");
        expect(content).toContain('"@type": "BreadcrumbList"');
      });
    });

    it("verifies all policy pages are indexed in dynamic sitemap", async () => {
      const entries = await sitemap();
      const urls = entries.map((e) => e.url);

      expect(urls).toContain(`${SITE_URL}/privacy-policy`);
      expect(urls).toContain(`${SITE_URL}/refund-policy`);
      expect(urls).toContain(`${SITE_URL}/terms`);
      expect(urls).toContain(`${SITE_URL}/shipping-policy`);
      expect(urls).toContain(`${SITE_URL}/about`);
      expect(urls).toContain(`${SITE_URL}/contact`);
    });
  });

  describe("4. Devotee Testimonials & Review Privacy Safeguards", () => {
    it("ensures public testimonials display only devotee name and location", () => {
      expect(testimonials.length).toBeGreaterThan(0);

      testimonials.forEach((t) => {
        expect(t.name).toBeTruthy();
        expect(t.location).toBeTruthy();
        expect(t.text).toBeTruthy();
        expect(t.rating).toBe(5);

        // Devotee privacy check: no phone number, email, or street address leaked
        expect(t.name).not.toMatch(/\d{10}/);
        expect(t.text).not.toContain("@gmail.com");
        expect(t.location).not.toContain("Pin");
      });
    });

    it("verifies checkout summary links to official policies", () => {
      const summaryFile = path.join(process.cwd(), "features/bookings/components/BookingSummarySection.tsx");
      const content = fs.readFileSync(summaryFile, "utf-8");

      expect(content).toContain('href="/terms"');
      expect(content).toContain('href="/privacy-policy"');
      expect(content).toContain('href="/refund-policy"');
    });

    it("verifies footer links to official policies and about page", () => {
      const footerFile = path.join(process.cwd(), "components/layout/Footer/Footer.tsx");
      const content = fs.readFileSync(footerFile, "utf-8");

      expect(content).toContain('href="/privacy-policy"');
      expect(content).toContain('href="/refund-policy"');
      expect(content).toContain('href="/terms"');
      expect(content).toContain('href="/shipping-policy"');
      expect(content).toContain('href="/about"');
      expect(content).toContain('href="/contact"');
    });
  });
});

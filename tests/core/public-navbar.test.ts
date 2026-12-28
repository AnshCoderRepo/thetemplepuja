import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { shouldRenderPublicHeader } from "@/lib/public-header";
import { translations, SUPPORTED_LANGUAGES, type Locale } from "@/lib/i18n";

describe("Public Navbar & Route Scoping", () => {
  it("verifies all 5 navigation links and translations exist across all supported languages", () => {
    const locales: Locale[] = ["en", "hi", "te", "ta"];

    for (const loc of locales) {
      const dict = translations[loc];
      expect(dict["nav.home"], `Missing nav.home in ${loc}`).toBeTruthy();
      expect(dict["nav.bookPooja"], `Missing nav.bookPooja in ${loc}`).toBeTruthy();
      expect(dict["nav.temples"], `Missing nav.temples in ${loc}`).toBeTruthy();
      expect(dict["nav.blog"], `Missing nav.blog in ${loc}`).toBeTruthy();
      expect(dict["nav.contact"], `Missing nav.contact in ${loc}`).toBeTruthy();
      expect(dict["nav.login"], `Missing nav.login in ${loc}`).toBeTruthy();
    }
  });

  it("uses clean crawlable routes without #home or #poojas hash fragments in Navbar and Footer", () => {
    const navbarSrc = fs.readFileSync(
      path.join(process.cwd(), "components/layout/Navbar/Navbar.tsx"),
      "utf8"
    );
    const footerSrc = fs.readFileSync(
      path.join(process.cwd(), "components/layout/Footer/Footer.tsx"),
      "utf8"
    );

    expect(navbarSrc).not.toContain("/#home");
    expect(navbarSrc).not.toContain("#poojas");
    expect(navbarSrc).toContain('href: "/"');
    expect(navbarSrc).toContain('href: "/puja"');
    expect(footerSrc).not.toContain("/#home");
    expect(footerSrc).not.toContain("#poojas");
  });

  describe("shouldRenderPublicHeader Route Exclusion for Admin", () => {
    it("returns true for home page (/)", () => {
      expect(shouldRenderPublicHeader("/")).toBe(true);
      expect(shouldRenderPublicHeader("")).toBe(true);
      expect(shouldRenderPublicHeader(null)).toBe(true);
    });

    it("returns true for /temples", () => {
      expect(shouldRenderPublicHeader("/temples")).toBe(true);
    });

    it("returns true for /book and puja detail pages", () => {
      expect(shouldRenderPublicHeader("/book")).toBe(true);
      expect(shouldRenderPublicHeader("/book/satyanarayan-katha")).toBe(true);
      expect(shouldRenderPublicHeader("/book/rudrabhishek")).toBe(true);
      expect(shouldRenderPublicHeader("/book/demo-pooja")).toBe(true);
    });

    it("returns true for /blog and article detail pages", () => {
      expect(shouldRenderPublicHeader("/blog")).toBe(true);
      expect(shouldRenderPublicHeader("/blog/rudrabhishek-benefits")).toBe(true);
    });

    it("returns true for /login, /signup, /profile, /activate, /forgot-password", () => {
      expect(shouldRenderPublicHeader("/login")).toBe(true);
      expect(shouldRenderPublicHeader("/signup")).toBe(true);
      expect(shouldRenderPublicHeader("/profile")).toBe(true);
      expect(shouldRenderPublicHeader("/activate")).toBe(true);
      expect(shouldRenderPublicHeader("/forgot-password")).toBe(true);
    });

    it("returns true for booking confirmation and receipt pages", () => {
      expect(shouldRenderPublicHeader("/booking/BK-123456")).toBe(true);
    });

    it("COMPLETELY EXCLUDES /admin route (returns false)", () => {
      expect(shouldRenderPublicHeader("/admin")).toBe(false);
    });

    it("COMPLETELY EXCLUDES all /admin/* sub-routes (returns false)", () => {
      const adminSubRoutes = [
        "/admin/analytics",
        "/admin/bookings",
        "/admin/catalog",
        "/admin/temples",
        "/admin/users",
        "/admin/blogs",
        "/admin/chatbot",
        "/admin/settings",
        "/admin/refunds",
        "/admin/devotees",
        "/admin/orders",
      ];

      for (const route of adminSubRoutes) {
        expect(
          shouldRenderPublicHeader(route),
          `Route ${route} must be completely excluded from PublicHeader`
        ).toBe(false);
      }
    });
  });

  describe("Desktop Navbar & Mobile Sidebar WhatsApp and Pandit AI Chatbot controls", () => {
    it("exposes WhatsApp and Pandit AI Chatbot actions in top navbar (desktop) and inside mobile sidebar", () => {
      const navbarSource = fs.readFileSync(
        path.join(process.cwd(), "components/layout/Navbar/Navbar.tsx"),
        "utf8"
      );

      const desktopSectionMatch = navbarSource.match(
        /\{\/\* Desktop Action & Mobile Menu Button \*\/\}[\s\S]*?<LanguageToggle \/>/
      );
      expect(desktopSectionMatch).not.toBeNull();
      const desktopSection = desktopSectionMatch![0];
      expect(desktopSection).toContain("hidden lg:inline-flex");
      expect(desktopSection).toContain("getWhatsAppUrl()");
      expect(desktopSection).toContain('new CustomEvent("open-ai-guide")');
      expect(desktopSection).not.toContain("<span>WhatsApp</span>");
      expect(desktopSection).not.toContain("<span>Pandit AI</span>");

      const mobileSidebarMatch = navbarSource.match(
        /\{\/\* Quick WhatsApp & AI Chatbot Actions in Mobile Sidebar \*\/\}[\s\S]*?\{\/\* Quick Customer Care Contact in Mobile Drawer \*\/\}/
      );
      expect(mobileSidebarMatch).not.toBeNull();
      const mobileSidebarSection = mobileSidebarMatch![0];
      expect(mobileSidebarSection).toContain("getWhatsAppUrl()");
      expect(mobileSidebarSection).toContain('closeMobileMenuWithHistory(');
      expect(mobileSidebarSection).toContain('new CustomEvent("open-ai-guide")');
      expect(mobileSidebarSection).not.toContain("<span>WhatsApp</span>");
      expect(mobileSidebarSection).not.toContain("<span>Pandit AI</span>");
    });
  });
});

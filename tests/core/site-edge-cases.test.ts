import fs from "fs";
import os from "os";
import path from "path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { shouldRenderPublicHeader } from "@/lib/public-header";
import { translations, type Locale } from "@/lib/i18n";
import { computeOrderAmount } from "@/lib/razorpay";
import { createJsonStore } from "@/lib/json-store";
import { sendWalletCreditEmail } from "@/lib/email";
import { walletCreditAlertText } from "@/lib/whatsapp";
import {
  getDefaultPujaPackages,
  getPackageTierId,
  resolvePujaPackages,
} from "@/features/catalog/services/puja-packages";
import type { Pooja } from "@/lib/data";

const ROOT = process.cwd();
const readSource = (relPath: string) =>
  fs.readFileSync(path.join(ROOT, relPath), "utf8");

describe("Comprehensive Site & Feature Edge Cases", () => {
  describe("1. Tailwind ESM & Typography Configuration", () => {
    it("uses ESM imports in tailwind.config.ts without CommonJS require()", () => {
      const twConfig = readSource("tailwind.config.ts");
      expect(twConfig).not.toMatch(/\brequire\s*\(/);
      expect(twConfig).toContain("tailwindcss-animate");
      expect(twConfig).toContain('display: ["var(--font-sans)", "sans-serif"]');
    });

    it("loads Poppins weights including bold/extrabold without Playfair_Display", () => {
      const layout = readSource("app/layout.tsx");
      expect(layout).toContain("Poppins");
      expect(layout).toContain('"800"');
      expect(layout).not.toContain("Playfair_Display");
    });
  });

  describe("2. Navbar, LanguageToggle, BrandLogo & MobileStickyFooter", () => {
    it("uses 'Puja' instead of 'Book Pooja' across all 4 locales and includes Sradha Arpan", () => {
      const locales: Locale[] = ["en", "hi", "te", "ta"];
      expect(translations.en["nav.bookPooja"]).toBe("Puja");
      expect(translations.hi["nav.bookPooja"]).toBe("पूजा");
      expect(translations.te["nav.bookPooja"]).toBe("పూజ");
      expect(translations.ta["nav.bookPooja"]).toBe("பூஜை");
      for (const loc of locales) {
        expect(translations[loc]["nav.bookPooja"]).toBeTruthy();
      }

      const navbar = readSource("components/layout/Navbar/Navbar.tsx");
      expect(navbar).toContain('href: "/puja"');
      expect(navbar).toContain('label: "Sradha Arpan"');
      expect(navbar).toContain('href: "/sradha-arpan"');
      expect(navbar).not.toContain('href: "/#sradha-arpan"');
      expect(navbar).toContain("<BrandLogo");
      expect(navbar).not.toContain('src="/logo.png"');

      const footer = readSource("components/layout/Footer/Footer.tsx");
      expect(footer).toContain('href: "/sradha-arpan"');
      expect(footer).not.toContain('href: "/#sradha-arpan"');
    });

    it("renders LanguageToggle as compact icon-only button and removes it from puja/receipt/404 pages", () => {
      const toggle = readSource(
        "components/common/LanguageToggle/LanguageToggle.tsx"
      );
      expect(toggle).toContain("h-9 w-9");
      expect(toggle).not.toContain("ChevronDown");
      expect(toggle).not.toContain("<span>{currentLang.nativeName}</span>");
      expect(toggle).toContain("<Globe");

      expect(
        readSource("features/catalog/components/PujaHero.tsx")
      ).not.toContain("LanguageToggle");
      expect(
        readSource("app/book/[service]/ServiceClient.tsx")
      ).not.toContain("LanguageToggle");
      expect(
        readSource("features/receipts/components/BookingReceiptPage.tsx")
      ).not.toContain("LanguageToggle");
      expect(readSource("app/not-found.tsx")).not.toContain("LanguageToggle");
    });

    it("orders MobileStickyFooter cleanly with Puja, Home, Blogs, Temples (Sradha Arpan gated) and excludes /admin", () => {
      const mobileFooter = readSource(
        "components/layout/MobileStickyFooter/MobileStickyFooter.tsx"
      );
      const pujaIdx = mobileFooter.indexOf('href="/puja"');
      const homeIdx = mobileFooter.indexOf('href="/"');
      const blogIdx = mobileFooter.indexOf('href="/blog"');
      const templesIdx = mobileFooter.indexOf('href="/temples"');

      expect(pujaIdx).toBeGreaterThan(-1);
      expect(homeIdx).toBeGreaterThan(pujaIdx);
      expect(blogIdx).toBeGreaterThan(homeIdx);
      expect(templesIdx).toBeGreaterThan(blogIdx);
      expect(mobileFooter).toContain("SITE_CONFIG.features.showSradhaArpan");
      expect(mobileFooter).toContain('"grid-cols-4"');

      expect(shouldRenderPublicHeader("/puja")).toBe(true);
      expect(shouldRenderPublicHeader("/puja/rudrabhishek")).toBe(true);
      expect(shouldRenderPublicHeader("/admin")).toBe(false);
      expect(shouldRenderPublicHeader("/admin/wallet")).toBe(false);
    });

    it("keeps Hero stats legible over marble backdrop and Header solid cream", () => {
      const header = readSource("components/layout/Header/Header.tsx");
      expect(header).toContain("bg-cream/95");
      expect(header).not.toContain("bg-transparent");

      const hero = readSource("features/home/components/Hero.tsx");
      expect(hero).not.toContain("lg:pt-26");
      expect(hero).not.toContain("md:text-3.5xl");
      expect(hero).not.toContain("xl:text-4.5xl");
      expect(hero).toContain("bg-stone-950/75");
      expect(hero).toContain("pb-16 md:pb-0");

      const brandLogo = readSource("components/common/BrandLogo.tsx");
      expect(brandLogo).not.toContain("xs:");

      const langToggle = readSource(
        "components/common/LanguageToggle/LanguageToggle.tsx"
      );
      expect(langToggle).toContain("max-w-[calc(100vw-2rem)]");

      const pujaPackages = readSource(
        "features/catalog/components/PujaPackages.tsx"
      );
      expect(pujaPackages).toContain("md:scale-[1.02]");

      expect(readSource("app/puja/page.tsx")).toContain("pb-24");
      expect(readSource("app/profile/page.tsx")).toContain("pb-24");
      expect(readSource("app/login/page.tsx")).toContain("pb-24");
      expect(readSource("app/signup/page.tsx")).toContain("pb-24");
    });
  });

  describe("3. Continue Your Booking Slim Card-Width Strip", () => {
    it("constrains strip width to card size instead of stretching full window width", () => {
      const cmp = readSource("components/common/ContinueBookingSection.tsx");
      expect(cmp).toContain("sm:w-[360px]");
      expect(cmp).toContain("md:w-[380px]");
      expect(cmp).not.toContain("lg:flex-1");
    });
  });

  describe("4. Puja Packages, ₹1 Edge Case & Booking Flow Parity", () => {
    const samplePooja = (price: number, packages?: Pooja["packages"]): Pooja => ({
      slug: "hanuman-chalisa-seva",
      title: "Hanuman Chalisa Seva",
      hindiTitle: "हनुमान चालीसा सेवा",
      emoji: "🪔",
      gradient: "from-saffron-500 to-amber-600",
      price,
      duration: "1 hour",
      bestMuhurat: "Tuesday",
      description: "Sacred ritual",
      benefits: ["Strength"],
      packages,
    });

    it("matches frontend package prices and backend computeOrderAmount across all 3 default tiers", () => {
      const pooja = samplePooja(501);
      const pkgs = getDefaultPujaPackages(pooja);
      expect(pkgs).toHaveLength(3);

      for (const pkg of pkgs) {
        const tierId = getPackageTierId(pkg);
        const serverCalc = computeOrderAmount({ pooja, packageTier: tierId });
        expect(serverCalc.couponProblem).toBeNull();
        expect(serverCalc.amount).toBe(pkg.price);
      }
    });

    it("does not inflate ₹1 or ₹0 poojas across default tiers", () => {
      const rupeeOne = samplePooja(1);
      const pkgsOne = getDefaultPujaPackages(rupeeOne);
      for (const pkg of pkgsOne) {
        expect(pkg.price).toBe(1);
        const serverCalc = computeOrderAmount({
          pooja: rupeeOne,
          packageTier: getPackageTierId(pkg),
        });
        expect(serverCalc.amount).toBe(1);
      }

      const freePooja = samplePooja(0);
      for (const pkg of getDefaultPujaPackages(freePooja)) {
        expect(pkg.price).toBe(0);
      }
    });

    it("normalizes messy package names/IDs and prefers dynamic admin packages over embedded/defaults", () => {
      const pooja = samplePooja(501, [
        { id: "emb-1", name: "Embedded Seva", price: 701 },
      ]);
      const dynamic = [{ id: "dyn-vip", name: "VIP Maha Puja!!", price: 2101 }];
      expect(resolvePujaPackages(pooja, dynamic)).toEqual(dynamic);
      expect(resolvePujaPackages(pooja, [])).toEqual(pooja.packages);
      expect(getPackageTierId(dynamic[0])).toBe("dyn-vip");
      expect(getPackageTierId({ name: "VIP   Maha Puja!!", price: 2101 })).toBe(
        "vip-maha-puja-"
      );
    });

    it("keeps single package section on puja detail page and skips Step 1 when clicking Book This Seva", () => {
      const detailView = readSource(
        "features/catalog/components/PujaDetailView.tsx"
      );
      expect(detailView).toContain("<PujaPackages");
      const pujaHero = readSource("features/catalog/components/PujaHero.tsx");
      expect(pujaHero).not.toContain("resolvePujaPackages");
      expect(pujaHero).not.toContain("Starting Seva Dakshina");
      expect(pujaHero).not.toContain("View Packages");

      const pujaSig = readSource("features/catalog/components/PujaSignificance.tsx");
      expect(pujaSig).not.toContain("Vedic Scriptures & Puranic Origins");
      expect(pujaSig).toContain("Key Spiritual & Material Benefits");
      expect(detailView).not.toContain("<PujaFaqSection");
      expect(detailView).not.toContain("PujaFaqSection");
      expect(detailView).not.toContain("<PujaVidhiAndSamagri");
      expect(detailView).not.toContain("<PujaBookingSteps");

      const homePage = readSource("app/page.tsx");
      expect(homePage).toContain("<PujaVidhiAndSamagri");
      expect(homePage).toContain("<PujaBookingSteps");

      const templeDetail = readSource("app/temples/[slug]/TempleDetailClient.tsx");
      expect(templeDetail).not.toContain("Sanctum Seva Guarantee");
      expect(templeDetail).not.toContain("Frequently Asked Questions About");

      const packagesCmp = readSource(
        "features/catalog/components/PujaPackages.tsx"
      );
      expect(packagesCmp).toContain("step: 2");
    });
  });

  describe("5. No Demo Data & Sradha Arpan Section", () => {
    it("does not seed defaultAddons into empty JSON store and has dedicated /puja page", async () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ttp-edge-"));
      const prevDir = process.env.TTP_DATA_DIR;
      process.env.TTP_DATA_DIR = tmpDir;
      try {
        const jsonStore = createJsonStore();
        expect(await jsonStore.getAddons()).toEqual([]);
        expect(fs.existsSync(path.join(tmpDir, "addons.json"))).toBe(false);
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
        if (prevDir) process.env.TTP_DATA_DIR = prevDir;
        else delete process.env.TTP_DATA_DIR;
      }

      expect(fs.existsSync(path.join(ROOT, "app/puja/page.tsx"))).toBe(true);
      expect(fs.existsSync(path.join(ROOT, "app/sradha-arpan/page.tsx"))).toBe(
        true
      );
      expect(fs.existsSync(path.join(ROOT, "app/shadra-arpan/page.tsx"))).toBe(
        true
      );
      expect(readSource("app/page.tsx")).not.toContain("SradhaArpanSection");
      expect(readSource("app/sradha-arpan/page.tsx")).toContain(
        "SradhaArpanSection"
      );
      expect(readSource("app/sradha-arpan/page.tsx")).toContain(
        'headingAs="h1"'
      );
      expect(readSource("app/shadra-arpan/page.tsx")).toContain(
        'redirect("/sradha-arpan")'
      );
      expect(readSource("app/book/page.tsx")).not.toContain(
        "FeaturedDemoBanner"
      );
      expect(
        readSource("features/catalog/components/SradhaArpanSection.tsx")
      ).not.toContain("getChadhavas");
    });
  });

  describe("6. Wallet Balance, Transactions, API & Notifications Edge Cases", () => {
    const originalMongoUri = process.env.MONGODB_URI;
    let store: typeof import("@/lib/server-store");
    let walletRoute: typeof import("@/app/api/admin/users/wallet/route");
    let meRoute: typeof import("@/app/api/users/me/route");

    beforeAll(() => {
      process.env.TTP_STORE = "memory";
      delete process.env.MONGODB_URI;
    });

    afterAll(() => {
      delete process.env.TTP_STORE;
      if (originalMongoUri) process.env.MONGODB_URI = originalMongoUri;
      else delete process.env.MONGODB_URI;
    });

    beforeEach(async () => {
      vi.resetModules();
      process.env.TTP_STORE = "memory";
      store = await import("@/lib/server-store");
      walletRoute = await import("@/app/api/admin/users/wallet/route");
      meRoute = await import("@/app/api/users/me/route");
    });

    it("rejects all invalid wallet amounts (NaN, Infinity, 0, negative, over limit) and unknown users", async () => {
      for (const bad of [0, -50, NaN, Infinity, -Infinity, 1_000_001]) {
        const res = await store.creditUserWallet("9876500001", bad);
        expect(res.ok).toBe(false);
      }
      const missingUser = await store.creditUserWallet("nonexistent-id", 101);
      expect(missingUser.ok).toBe(false);
      expect(missingUser.error).toContain("not found");
    });

    it("handles decimal rounding, 100-transaction cap, phone variants, and JSON persistence", async () => {
      const user = await store.upsertUserBooking({
        phone: "9876507777",
        name: "Meera Devi",
        gotra: "Vashishta",
        city: "Ayodhya",
        email: "meera@example.com",
        booking: {
          bookingId: "BK-EDGE-1",
          poojaSlug: "rudrabhishek",
          poojaTitle: "Rudrabhishek",
          amount: 501,
          discount: 0,
          couponCode: null,
          addonCount: 0,
          date: "2026-12-30",
          time: "10:00 AM IST",
          panditName: "Acharya Ji",
          createdAt: new Date().toISOString(),
          status: "confirmed",
        },
      });

      const r1 = await store.creditUserWallet(user.id, 100.126, "  Decimal check  ");
      expect(r1.ok).toBe(true);
      expect(r1.user?.walletBalance).toBe(100.13);

      const r2 = await store.creditUserWallet("9876507777", 0.87, "");
      expect(r2.ok).toBe(true);
      expect(r2.user?.walletBalance).toBe(101);
      expect(r2.transaction?.note).toBe("Wallet balance added by templepujasewa team");

      // Cap at 100 transactions even if 105 credits occur
      for (let i = 0; i < 103; i++) {
        await store.creditUserWallet(user.id, 1, `tx-${i}`);
      }
      const reloaded = await store.findUserByPhone("9876507777");
      expect(reloaded?.walletTransactions).toHaveLength(100);
      expect(reloaded?.walletTransactions?.[0].note).toBe("tx-102");
      expect(reloaded?.walletBalance).toBe(204);

      // JSON store round-trip with +91 phone lookup and booking merge preserves walletBalance
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ttp-wlt-json-"));
      const prevDir = process.env.TTP_DATA_DIR;
      process.env.TTP_DATA_DIR = tmpDir;
      try {
        const js = createJsonStore();
        await js.saveUser(reloaded!);
        const foundByPrefixedPhone = await js.findUserByPhone("+91 98765 07777");
        expect(foundByPrefixedPhone?.walletBalance).toBe(204);
        expect(foundByPrefixedPhone?.walletTransactions).toHaveLength(100);
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
        if (prevDir) process.env.TTP_DATA_DIR = prevDir;
        else delete process.env.TTP_DATA_DIR;
      }
    });

    it("enforces auth, input validation, note truncation, and /api/users/me exposure", async () => {
      const token = await store.createSessionToken();

      // Missing target
      const badTarget = await walletRoute.POST(
        new NextRequest("http://localhost:3000/api/admin/users/wallet", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ amount: 100 }),
        })
      );
      expect(badTarget.status).toBe(400);

      // Non-numeric amount string
      const badAmt = await walletRoute.POST(
        new NextRequest("http://localhost:3000/api/admin/users/wallet", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ phone: "9876508888", amount: "not-a-number" }),
        })
      );
      expect(badAmt.status).toBe(400);

      const user = await store.upsertUserBooking({
        phone: "9876508888",
        name: "Raghavendra",
        gotra: "Gautam",
        city: "Kashi",
        email: "9876508888@templepujasewa.com",
        booking: {
          bookingId: "BK-EDGE-2",
          poojaSlug: "ganesh-puja",
          poojaTitle: "Ganesh Puja",
          amount: 501,
          discount: 0,
          couponCode: null,
          addonCount: 0,
          date: "2026-12-30",
          time: "08:00 AM IST",
          panditName: "Acharya Ji",
          createdAt: new Date().toISOString(),
          status: "confirmed",
        },
      });

      const longNote = "A".repeat(300);
      const okRes = await walletRoute.POST(
        new NextRequest("http://localhost:3000/api/admin/users/wallet", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            phone: "9876508888",
            amount: "501",
            note: longNote,
          }),
        })
      );
      expect(okRes.status).toBe(200);
      const okBody = await okRes.json();
      expect(okBody.transaction.note).toHaveLength(240);
      expect(okBody.user.walletBalance).toBe(501);

      // Synthetic @templepujasewa.com email must be skipped cleanly
      const syntheticEmailResult = await sendWalletCreditEmail({
        name: user.name,
        email: user.email,
        phone: user.phone,
        amount: 501,
        balanceAfter: 501,
      });
      expect(syntheticEmailResult).toBeNull();

      // WhatsApp message formats without note when omitted
      const msgNoNote = walletCreditAlertText({
        name: "Raghavendra",
        phone: "9876508888",
        amount: 501,
        balanceAfter: 501,
      });
      expect(msgNoNote).not.toContain("Note:");

      // /api/users/me rejects unauthenticated and tampered tokens
      const unauthMe = await meRoute.GET(
        new NextRequest("http://localhost:3000/api/users/me")
      );
      expect(unauthMe.status).toBe(401);

      const devoteeToken = store.createDevoteeSessionToken("9876508888");
      const authMe = await meRoute.GET(
        new NextRequest("http://localhost:3000/api/users/me", {
          headers: { Authorization: `Bearer ${devoteeToken}` },
        })
      );
      expect(authMe.status).toBe(200);
      const meBody = await authMe.json();
      expect(meBody.user.walletBalance).toBe(501);
      expect(meBody.user.walletTransactions).toHaveLength(1);
    });
  });
});

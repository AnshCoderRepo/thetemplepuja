import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import { translations, SUPPORTED_LANGUAGES, type Locale } from "@/lib/i18n";

describe("Booking Confirmation & Payment Modal Post-Payment Experience", () => {
  it("verifies 5-second redirect and pause translation keys exist across all 4 supported languages", () => {
    const requiredKeys = [
      "booking.confirm.redirecting",
      "booking.confirm.redirectPaused",
      "booking.confirm.goToHomeNow",
      "booking.confirm.stayOnPage",
      "booking.confirm.resumeRedirect",
    ] as const;

    const locales: Locale[] = ["en", "hi", "te", "ta"];

    for (const loc of locales) {
      const dict = translations[loc] as Record<string, string>;
      for (const key of requiredKeys) {
        expect(dict[key], `Locale '${loc}' must define key '${key}'`).toBeTruthy();
        expect(dict[key].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("verifies LanguageToggle has been removed from BookingModal", () => {
    const modalFilePath = path.resolve(
      process.cwd(), "features/bookings/components/BookingModal.tsx"
    );
    const content = fs.readFileSync(modalFilePath, "utf8");

    // LanguageToggle component should not be imported or rendered in the modal header
    expect(content).not.toContain("<LanguageToggle");
    expect(content).not.toContain("LanguageToggle");
  });

  it("verifies BookingConfirmation handles modal scrolling, 5-second countdown, and redirects to the Official Receipt", () => {
    const confirmationFilePath = path.resolve(
      process.cwd(), "features/bookings/components/BookingConfirmation.tsx"
    );
    const content = fs.readFileSync(confirmationFilePath, "utf8");

    // Modal scroll container support
    expect(content).toContain("overflow-y-auto modal-scrollbar overscroll-contain");

    // 5-second countdown state
    expect(content).toContain("useState(5)");
    expect(content).toContain("booking.confirm.redirecting");

    // Receipt redirect navigation instead of booting back to home
    expect(content).toContain("receiptHref");
    expect(content).toContain("handleGoToReceipt");
    expect(content).toContain("router.push(receiptHref)");

    // Pause / Stay controls
    expect(content).toContain("booking.confirm.stayOnPage");
    expect(content).toContain("booking.confirm.downloadReceipt");
  });

  it("verifies BookingReceiptPage auto-resolves signed-in phone when ?phone= is omitted", () => {
    const receiptPageSrc = fs.readFileSync(
      path.resolve(process.cwd(), "features/receipts/components/BookingReceiptPage.tsx"),
      "utf8"
    );
    expect(receiptPageSrc).toContain("getDevoteePhone");
    expect(receiptPageSrc).toContain("/api/users/me");
  });

  it("calls packageOptions useMemo before the early confirmed return in BookingFlow (Rules of Hooks)", () => {
    const flowSrc = fs.readFileSync(
      path.resolve(process.cwd(), "features/bookings/components/BookingFlow.tsx"),
      "utf8"
    );
    const memoIdx = flowSrc.indexOf("const packageOptions:");
    const earlyReturnIdx = flowSrc.indexOf("if (confirmed) {");
    expect(memoIdx).toBeGreaterThan(-1);
    expect(earlyReturnIdx).toBeGreaterThan(-1);
    expect(memoIdx).toBeLessThan(earlyReturnIdx);
  });

  it("keeps printed BookingReceipt compact for single-page A4 output and reconciles live bookings in Razorpay webhook", () => {
    const globalsCss = fs.readFileSync(
      path.resolve(process.cwd(), "app/globals.css"),
      "utf8"
    );
    const receiptCmp = fs.readFileSync(
      path.resolve(process.cwd(), "features/receipts/components/BookingReceipt.tsx"),
      "utf8"
    );
    const receiptPage = fs.readFileSync(
      path.resolve(process.cwd(), "features/receipts/components/BookingReceiptPage.tsx"),
      "utf8"
    );
    const webhookSrc = fs.readFileSync(
      path.resolve(process.cwd(), "app/api/payments/razorpay/webhook/route.ts"),
      "utf8"
    );

    expect(globalsCss).toContain("#mobile-sticky-footer");
    expect(globalsCss).toContain("page-break-inside: avoid");
    expect(receiptPage).toContain("no-print");
    expect(receiptCmp).toContain("print:p-3");
    expect(receiptCmp).toContain("booking.contactPhone || holder.phone");
    expect(receiptCmp).toContain("Customer Care:");
    expect(webhookSrc).toContain("timingSafeEqual");
    expect(webhookSrc).toContain("upsertUserBooking");
  });
});

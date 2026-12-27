import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import {
  calculateBookingCashback,
  calculateWalletRedemption,
} from "@/lib/wallet";
import { computeOrderAmount } from "@/lib/razorpay";
import { DEMO_POOJA } from "@/lib/data";

const ROOT = path.resolve(__dirname, "../..");

describe("Sacred Wallet Cashback & Checkout Redemption", () => {
  describe("1. Pure Math & Edge-Case Guards", () => {
    it("awards 5% cashback for confirmed bookings >= ₹20 and skips small/invalid amounts", () => {
      expect(calculateBookingCashback(501)).toBe(25);
      expect(calculateBookingCashback(1101)).toBe(55);
      expect(calculateBookingCashback(1000)).toBe(50);
      expect(calculateBookingCashback(19)).toBe(0);
      expect(calculateBookingCashback(1)).toBe(0);
      expect(calculateBookingCashback(0)).toBe(0);
      expect(calculateBookingCashback(-500)).toBe(0);
    });

    it("guards against sub-₹1 gateway remainders while allowing exact 100% wallet coverage", () => {
      // Partial use: leaves ₹401 payable
      expect(calculateWalletRedemption(501, 100, true)).toBe(100);
      // Exact full coverage allowed (net payable ₹0)
      expect(calculateWalletRedemption(501, 501, true)).toBe(501);
      expect(calculateWalletRedemption(501, 999, true)).toBe(501);
      // Sub-₹1 remainder guard (order 501, balance 500.50 -> apply 500, leaving ₹1 payable)
      expect(calculateWalletRedemption(501, 500.5, true)).toBe(500);
      // Disabled returns 0
      expect(calculateWalletRedemption(501, 500, false)).toBe(0);
    });

    it("computes backend order amount cleanly with wallet discount applied", () => {
      const noWallet = computeOrderAmount({
        pooja: { ...DEMO_POOJA, price: 501, packages: undefined },
        useWallet: false,
        walletBalance: 200,
      });
      expect(noWallet.amount).toBe(501);
      expect(noWallet.walletApplied).toBe(0);

      const withWallet = computeOrderAmount({
        pooja: { ...DEMO_POOJA, price: 501, packages: undefined },
        useWallet: true,
        walletBalance: 100,
      });
      expect(withWallet.walletApplied).toBe(100);
      expect(withWallet.amount).toBe(401);
    });
  });

  describe("2. End-to-End Booking Cashback Credit, Idempotency & Redemption", () => {
    const originalMongoUri = process.env.MONGODB_URI;
    let store: typeof import("@/lib/server-store");
    let bookingRoute: typeof import("@/app/api/users/booking/route");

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
      bookingRoute = await import("@/app/api/users/booking/route");
    });

    it("credits 5% cashback automatically after booking a puja, stays idempotent on retry, and lets user spend it on the next puja", async () => {
      await store.saveCatalogOverrides({
        poojas: [
          {
            ...DEMO_POOJA,
            slug: "p-1000",
            title: "Rudrabhishek Seva",
            price: 1000,
            packages: undefined,
            active: true,
          },
          {
            ...DEMO_POOJA,
            slug: "p-501",
            title: "Hanuman Chalisa Seva",
            price: 501,
            packages: undefined,
            active: true,
          },
        ],
      });

      // 1. User confirms first puja (₹1,000 paid via UPI)
      const firstReq = new NextRequest("http://localhost:3000/api/users/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Meera Joshi",
          gotra: "Kashyap",
          city: "Ujjain",
          phone: "9876501234",
          email: "meera@example.com",
          booking: {
            bookingId: "BK-CBK-101",
            poojaSlug: "p-1000",
            poojaTitle: "Rudrabhishek Seva",
            date: "2026-12-28",
            time: "08:00 AM IST",
            panditName: "Acharya Ji",
            amount: 1000,
            discount: 0,
            couponCode: null,
            addonCount: 0,
            status: "confirmed",
          },
          payment: { method: "upi_qr", upiTransactionId: "UTR1234567890" },
        }),
      });

      const firstRes = await bookingRoute.POST(firstReq);
      expect(firstRes.status).toBe(200);
      const firstBody = await firstRes.json();
      expect(firstBody.ok).toBe(true);
      expect(firstBody.cashbackEarned).toBe(50); // 5% of ₹1000
      expect(firstBody.user.walletBalance).toBe(50);
      expect(firstBody.user.walletTransactions[0].type).toBe("credit");
      expect(firstBody.user.walletTransactions[0].addedBy).toBe("cashback");
      expect(firstBody.user.bookings[0].cashbackEarned).toBe(50);

      // 2. Duplicate submit of same bookingId does NOT double-credit cashback
      const retryRes = await bookingRoute.POST(
        new NextRequest("http://localhost:3000/api/users/booking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Meera Joshi",
            gotra: "Kashyap",
            city: "Ujjain",
            phone: "9876501234",
            email: "meera@example.com",
            booking: {
              bookingId: "BK-CBK-101",
              poojaSlug: "p-1000",
              poojaTitle: "Rudrabhishek Seva",
              date: "2026-12-28",
              time: "08:00 AM IST",
              panditName: "Acharya Ji",
              amount: 1000,
              discount: 0,
              couponCode: null,
              addonCount: 0,
              status: "confirmed",
            },
            payment: { method: "upi_qr", upiTransactionId: "UTR1234567890" },
          }),
        })
      );
      const retryBody = await retryRes.json();
      expect(retryBody.user.walletBalance).toBe(50);

      // 3. Reject attempting to redeem more wallet balance than owned
      const fraudRes = await bookingRoute.POST(
        new NextRequest("http://localhost:3000/api/users/booking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Meera Joshi",
            gotra: "Kashyap",
            city: "Ujjain",
            phone: "9876501234",
            walletUsed: 500,
            booking: {
              bookingId: "BK-FRAUD-1",
              poojaSlug: "p-1000",
              poojaTitle: "Rudrabhishek Seva",
              date: "2026-12-29",
              time: "09:00 AM IST",
              panditName: "Acharya Ji",
              amount: 500,
              discount: 0,
              couponCode: null,
              addonCount: 0,
              status: "confirmed",
            },
          }),
        })
      );
      expect(fraudRes.status).toBe(400);
      const fraudBody = await fraudRes.json();
      expect(fraudBody.code).toBe("INSUFFICIENT_WALLET_BALANCE");

      // 4. Pay for a ₹501 puja partially using the ₹50 earned cashback -> ₹451 paid + ₹23 new cashback
      const secondReq = new NextRequest("http://localhost:3000/api/users/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Meera Joshi",
          gotra: "Kashyap",
          city: "Ujjain",
          phone: "9876501234",
          walletUsed: 50,
          booking: {
            bookingId: "BK-USE-102",
            poojaSlug: "p-501",
            poojaTitle: "Hanuman Chalisa Seva",
            date: "2026-12-30",
            time: "09:00 AM IST",
            panditName: "Acharya Ji",
            amount: 451,
            walletUsed: 50,
            discount: 0,
            couponCode: null,
            addonCount: 0,
            status: "confirmed",
          },
          payment: { method: "upi_qr", upiTransactionId: "UTR9988776655" },
        }),
      });
      const secondRes = await bookingRoute.POST(secondReq);
      expect(secondRes.status).toBe(200);
      const secondBody = await secondRes.json();
      expect(secondBody.walletUsed).toBe(50);
      expect(secondBody.cashbackEarned).toBe(23); // 5% of ₹451 rounded = 23
      expect(secondBody.user.walletBalance).toBe(23); // 50 - 50 + 23
      expect(
        secondBody.user.walletTransactions.some((t: { type: string; amount: number }) => t.type === "debit" && t.amount === 50)
      ).toBe(true);

      // 5. Verify full wallet-only payment (100% covered by wallet)
      await store.creditUserWallet("9876501234", 500, "Bonus credit");
      const fullWalletRes = await bookingRoute.POST(
        new NextRequest("http://localhost:3000/api/users/booking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Meera Joshi",
            gotra: "Kashyap",
            city: "Ujjain",
            phone: "9876501234",
            walletUsed: 1,
            booking: {
              bookingId: "BK-WALLET-FULL",
              poojaSlug: "demo-pooja",
              poojaTitle: "Test Demo Pooja",
              date: "2026-12-31",
              time: "09:00 AM IST",
              panditName: "Acharya Ji",
              amount: 0,
              walletUsed: 1,
              discount: 0,
              couponCode: null,
              addonCount: 0,
              status: "confirmed",
            },
            payment: { method: "wallet" },
          }),
        })
      );
      expect(fullWalletRes.status).toBe(200);
      const fullWalletBody = await fullWalletRes.json();
      expect(fullWalletBody.walletUsed).toBe(1);
      expect(fullWalletBody.cashbackEarned).toBe(0); // ₹0 cash paid => ₹0 cashback (no infinite loop)
      expect(fullWalletBody.user.walletBalance).toBe(522); // 523 - 1
    });
  });

  describe("3. UI Integration for Profile Wallet Visibility & Checkout Redemption", () => {
    it("surfaces wallet & cashback on Profile, Confirmation, and BookingFlow checkout", () => {
      const profileView = fs.readFileSync(
        path.join(ROOT, "features/devotees/components/DevoteeProfileView.tsx"),
        "utf-8"
      );
      const bookingFlow = fs.readFileSync(
        path.join(ROOT, "features/bookings/components/BookingFlow.tsx"),
        "utf-8"
      );
      const confirmCmp = fs.readFileSync(
        path.join(ROOT, "features/bookings/components/BookingConfirmation.tsx"),
        "utf-8"
      );

      expect(profileView).toContain("Sacred Wallet");
      expect(profileView).toContain("5% Puja Cashback");
      expect(profileView).toContain("Cashback History");

      expect(bookingFlow).toContain("Use Sacred Wallet Balance");
      expect(bookingFlow).toContain("calculateBookingCashback");
      expect(bookingFlow).toContain("calculateWalletRedemption");

      expect(confirmCmp).toContain("Cashback Credited to Your Sacred Wallet");
    });
  });
});

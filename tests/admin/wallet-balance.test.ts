import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { walletCreditAlertText } from "@/lib/whatsapp";

const originalMongoUri = process.env.MONGODB_URI;

let store: typeof import("@/lib/server-store");
let walletRoute: typeof import("@/app/api/admin/users/wallet/route");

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
});

describe("Admin Devotee Wallet Balance & User Notification", () => {
  it("credits wallet balance and records transaction history on the devotee profile", async () => {
    const user = await store.upsertUserBooking({
      phone: "9876501234",
      name: "Ketan Sharma",
      gotra: "Kashyap",
      city: "Ujjain",
      email: "ketan@example.com",
      booking: {
        bookingId: "BK-WLT-1",
        poojaSlug: "rudrabhishek",
        poojaTitle: "Rudrabhishek",
        amount: 501,
        discount: 0,
        couponCode: null,
        addonCount: 0,
        date: "2026-12-25",
        time: "10:00 AM IST",
        panditName: "Acharya Ji",
        createdAt: new Date().toISOString(),
        status: "confirmed",
      },
    });

    const res1 = await store.creditUserWallet(user.id, 501, "Blessing gift balance");
    expect(res1.ok).toBe(true);
    expect(res1.user?.walletBalance).toBe(501);
    expect(res1.transaction?.amount).toBe(501);
    expect(res1.transaction?.balanceAfter).toBe(501);
    expect(res1.transaction?.note).toBe("Blessing gift balance");

    const res2 = await store.creditUserWallet("9876501234", 250, "Prasad cashback");
    expect(res2.ok).toBe(true);
    expect(res2.user?.walletBalance).toBe(751);
    expect(res2.user?.walletTransactions).toHaveLength(2);
    expect(res2.user?.walletTransactions?.[0].amount).toBe(250);

    const saved = await store.findUserByPhone("9876501234");
    expect(saved?.walletBalance).toBe(751);
  });

  it("rejects non-positive or excessive wallet credit amounts", async () => {
    const zero = await store.creditUserWallet("9876501234", 0);
    expect(zero.ok).toBe(false);

    const neg = await store.creditUserWallet("9876501234", -100);
    expect(neg.ok).toBe(false);

    const huge = await store.creditUserWallet("9876501234", 2_000_000);
    expect(huge.ok).toBe(false);
  });

  it("formats a clear WhatsApp notification message for the devotee", () => {
    const text = walletCreditAlertText({
      name: "Ketan Sharma",
      phone: "9876501234",
      amount: 501,
      balanceAfter: 1002,
      note: "Festival blessing credit",
    });
    expect(text).toContain("Namaste Ketan Sharma");
    expect(text).toContain("501");
    expect(text).toContain("1,002");
    expect(text).toContain("Festival blessing credit");
    expect(text).toContain("/profile");
  });

  it("rejects unauthorized POST /api/admin/users/wallet requests with 401", async () => {
    const req = new NextRequest("http://localhost:3000/api/admin/users/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: "9876501234", amount: 501 }),
    });
    const res = await walletRoute.POST(req);
    expect(res.status).toBe(401);
  });

  it("adds wallet balance via authenticated admin endpoint and returns notification preview", async () => {
    const user = await store.upsertUserBooking({
      phone: "9876509999",
      name: "Aarav Verma",
      gotra: "Bharadwaj",
      city: "Varanasi",
      email: "aarav@example.com",
      booking: {
        bookingId: "BK-WLT-2",
        poojaSlug: "satyanarayan-katha",
        poojaTitle: "Satyanarayan Katha",
        amount: 1101,
        discount: 0,
        couponCode: null,
        addonCount: 0,
        date: "2026-12-26",
        time: "09:00 AM IST",
        panditName: "Acharya Ji",
        createdAt: new Date().toISOString(),
        status: "confirmed",
      },
    });

    const token = await store.createSessionToken();
    const req = new NextRequest("http://localhost:3000/api/admin/users/wallet", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        userId: user.id,
        amount: 251,
        note: "Prasad seva wallet credit",
      }),
    });

    const res = await walletRoute.POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.user.walletBalance).toBe(251);
    expect(data.transaction.note).toBe("Prasad seva wallet credit");
    expect(data.notification.messageText).toContain("Aarav Verma");
    expect(data.notification.messageText).toContain("251");
  });
});

// Server-side Razorpay Orders API integration. Never import this from a
// client component — the key secret must stay on the server.
//
// Configuration (environment variables, all optional):
//   RAZORPAY_KEY_ID     — Razorpay public key (safe to send to the browser)
//   RAZORPAY_KEY_SECRET — Razorpay secret key (server only)
//
// When the keys are missing the helpers are safe no-ops / report
// "unconfigured", so the site (and its simulated checkout) keeps working
// without Razorpay. When configured, the flow is:
//   1. POST /api/payments/razorpay/order creates an order server-side at a
//      price derived from the catalog (clients can't tamper with amounts).
//   2. The browser opens Razorpay's hosted checkout with that order id.
//   3. The booking route verifies the payment signature and stores the
//      payment id on the booking before confirming it.

import { createHmac } from "crypto";
import { couponDiscount, couponProblem } from "./coupons";
import type { Coupon, Pooja } from "./data";
import { calculateWalletRedemption } from "./wallet";

const RAZORPAY_API = "https://api.razorpay.com/v1";
const CREATE_TIMEOUT_MS = 10_000;

function razorpayConfig() {
  return {
    keyId: (process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "").trim(),
    keySecret: (process.env.RAZORPAY_KEY_SECRET || "").trim(),
  };
}

/** True when both Razorpay keys are present. */
export function razorpayConfigured(): boolean {
  const c = razorpayConfig();
  return Boolean(c.keyId && c.keySecret);
}

/** The public key id, for the browser checkout script. Empty when unconfigured. */
export function razorpayKeyId(): string {
  return razorpayConfig().keyId;
}

export interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number; // paise
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  created_at: number;
  notes?: Record<string, string>;
}

import { defaultChadhavaOfferings, defaultAddons, type ChadhavaOffering, type Addon } from "./data";

export interface SelectedAddonInput {
  id: string;
  quantity: number;
}

export interface ValidatedAddon {
  id: string;
  name: string;
  price: number;
  quantity: number;
  emoji?: string;
  category?: string;
  itemType?: "chadhava" | "addon";
}

/** Generate a unique, professional backend receipt number e.g. RCPT-20261001-000123 */
export function generateReceiptNumber(seed?: string): string {
  const d = new Date();
  const datePart = d.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = seed
    ? seed.replace(/[^A-Za-z0-9]/g, "").slice(-6).toUpperCase().padStart(6, "0")
    : Math.random().toString(36).substring(2, 8).toUpperCase();
  return `RCPT-${datePart}-${suffix}`;
}

/** Compute what a devotee must pay for a pooja, package tier, and add-ons, server-side:
 * base price (scaled by package tier if provided) + validated add-ons minus a validated coupon's discount. */
export function computeOrderAmount(input: {
  pooja: Pooja;
  packageTier?: string;
  addons?: SelectedAddonInput[];
  couponCode?: string | null;
  couponMap?: Record<string, Coupon>;
  phone?: string;
  confirmedCount?: number;
  availableAddons?: (Addon | ChadhavaOffering)[];
  useWallet?: boolean;
  walletBalance?: number;
  requestedWalletAmount?: number;
}): {
  amount: number;
  subtotal: number;
  addonTotal: number;
  addons: ValidatedAddon[];
  validatedAddons: ValidatedAddon[];
  discount: number;
  walletApplied: number;
  couponProblem: string | null;
} {
  const isStandaloneChadhava = (input.pooja.slug || "").toLowerCase().trim() === "sradha-arpan";
  let basePrice = isStandaloneChadhava ? 0 : input.pooja.price;
  const poojaPackages = isStandaloneChadhava ? [] : input.pooja.packages;
  const hasCustomPackages = Array.isArray(poojaPackages) && poojaPackages.length > 0;

  if (hasCustomPackages) {
    const cleanTier = (input.packageTier || "").trim().toLowerCase();
    const matchedPkg = poojaPackages.find((pkg) => {
      const pkgId = (pkg.id || pkg.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const pkgName = pkg.name.toLowerCase().trim();
      if (pkgId === cleanTier || pkgName === cleanTier || (pkg.id && pkg.id.toLowerCase() === cleanTier)) {
        return true;
      }
      if (cleanTier === "single" && (pkgId.includes("single") || pkgName.includes("single") || pkgName.includes("individual"))) {
        return true;
      }
      if (cleanTier === "couple" && (pkgId.includes("couple") || pkgName.includes("couple") || pkgName.includes("dampati"))) {
        return true;
      }
      if (cleanTier === "family" && (pkgId.includes("family") || pkgName.includes("family") || pkgName.includes("kul"))) {
        return true;
      }
      return false;
    });

    if (matchedPkg) {
      basePrice = matchedPkg.price;
    } else if (cleanTier && cleanTier !== "single" && cleanTier !== "standard") {
      return {
        amount: 0,
        subtotal: 0,
        addonTotal: 0,
        addons: [],
        validatedAddons: [],
        discount: 0,
        walletApplied: 0,
        couponProblem: `Package tier "${input.packageTier}" is not available for this puja.`,
      };
    } else {
      basePrice = poojaPackages[0].price;
    }
  } else if (!isStandaloneChadhava) {
    if (basePrice > 1) {
      if (input.packageTier === "family-havan-seva") {
        basePrice = Math.round(basePrice * 1.8);
      } else if (input.packageTier === "sampoorna-maha-seva") {
        basePrice = Math.round(basePrice * 3.2);
      } else if (input.packageTier === "couple") {
        const raw = Math.round(basePrice * 1.8);
        basePrice = Math.round(raw / 100) * 100 + 1;
      } else if (input.packageTier === "family") {
        const raw = Math.round(basePrice * 2.5);
        basePrice = Math.round(raw / 100) * 100 + 1;
      }
    }
  }

  let addonTotal = 0;
  const validatedAddons: ValidatedAddon[] = [];
  const pool = input.availableAddons && input.availableAddons.length > 0
    ? input.availableAddons
    : (defaultAddons as (Addon | ChadhavaOffering)[]);

  const assignedAddonIds = input.pooja.assignedAddonIds;
  const hasExplicitAssignedList = Array.isArray(assignedAddonIds);
  const assignedIdSet = hasExplicitAssignedList ? new Set(assignedAddonIds.map(String)) : null;
  const pSlug = (input.pooja.slug || "").toLowerCase().trim();
  const seenAddonIds = new Set<string>();

  if (input.addons && Array.isArray(input.addons)) {
    for (const item of input.addons) {
      if (!item || !item.id || typeof item.quantity !== "number" || item.quantity <= 0) continue;
      const cleanId = String(item.id).trim();
      if (!cleanId || seenAddonIds.has(cleanId)) continue;
      seenAddonIds.add(cleanId);

      const found = pool.find((c) => (c as Addon)._id === cleanId || c.id === cleanId);
      if (!found) {
        return {
          amount: 0,
          subtotal: 0,
          addonTotal: 0,
          addons: [],
          validatedAddons: [],
          discount: 0,
          walletApplied: 0,
          couponProblem: `Add-on with ID "${cleanId}" not found.`,
        };
      }

      if ((found as Addon).active === false) {
        return {
          amount: 0,
          subtotal: 0,
          addonTotal: 0,
          addons: [],
          validatedAddons: [],
          discount: 0,
          walletApplied: 0,
          couponProblem: `Add-on "${found.name}" is currently inactive.`,
        };
      }

      const foundId = found.id ? String(found.id) : "";
      const foundMongoId = (found as Addon)._id ? String((found as Addon)._id) : "";
      const addonSlugs = Array.isArray((found as Addon).assignedPoojaSlugs)
        ? (found as Addon).assignedPoojaSlugs!.map((s) => s.toLowerCase().trim())
        : [];

      if (!isStandaloneChadhava && hasExplicitAssignedList) {
        const isAssigned =
          assignedIdSet!.has(cleanId) ||
          (foundId && assignedIdSet!.has(foundId)) ||
          (foundMongoId && assignedIdSet!.has(foundMongoId)) ||
          (pSlug && addonSlugs.includes(pSlug));

        if (!isAssigned) {
          return {
            amount: 0,
            subtotal: 0,
            addonTotal: 0,
            addons: [],
            validatedAddons: [],
            discount: 0,
            walletApplied: 0,
            couponProblem: `Add-on "${found.name}" is not assigned to this puja.`,
          };
        }
      } else if (!isStandaloneChadhava && addonSlugs.length > 0 && pSlug && !addonSlugs.includes(pSlug)) {
        return {
          amount: 0,
          subtotal: 0,
          addonTotal: 0,
          addons: [],
          validatedAddons: [],
          discount: 0,
          walletApplied: 0,
          couponProblem: `Add-on "${found.name}" is not assigned to this puja.`,
        };
      }

      const qty = Math.min(Math.max(1, Math.floor(item.quantity)), 20); // reasonable cap
      const lineTotal = found.price * qty;
      addonTotal += lineTotal;
      validatedAddons.push({
        id: found.id || (found as Addon)._id,
        name: found.name,
        price: found.price,
        quantity: qty,
        emoji: found.emoji,
        category: found.category,
        itemType:
          found.type ??
          (found.category === "Prasad Seva" ||
          found.category === "Temple Donation" ||
          found.category === "Anna Daan" ||
          found.category === "Sacred Relic"
            ? "addon"
            : "chadhava"),
      });
    }
  }

  if (isStandaloneChadhava && validatedAddons.length === 0) {
    return {
      amount: 0,
      subtotal: 0,
      addonTotal: 0,
      addons: [],
      validatedAddons: [],
      discount: 0,
      walletApplied: 0,
      couponProblem: "Please select at least one Sradha Arpan offering.",
    };
  }

  const subtotal = basePrice + addonTotal;
  const couponBasisPrice = isStandaloneChadhava ? subtotal : basePrice;
  let discount = 0;
  let problem: string | null = null;
  if (input.couponCode && input.couponMap) {
    problem = couponProblem(
      input.couponCode,
      {
        phone: input.phone || "",
        price: couponBasisPrice,
        poojaTitle: input.pooja.title,
      },
      input.couponMap,
      input.confirmedCount ?? 0
    );
    if (!problem) {
      discount = couponDiscount(input.couponCode, couponBasisPrice, input.couponMap);
    }
  }

  const netAfterCoupon = Math.max(subtotal - discount, 0);
  const walletApplied = calculateWalletRedemption(
    netAfterCoupon,
    input.walletBalance ?? 0,
    Boolean(input.useWallet),
    input.requestedWalletAmount
  );
  const amount = Math.max(
    Math.round((netAfterCoupon - walletApplied) * 100) / 100,
    0
  );
  return {
    amount,
    subtotal,
    addonTotal,
    addons: validatedAddons,
    validatedAddons,
    discount,
    walletApplied,
    couponProblem: problem,
  };
}

/** Create an order at Razorpay. Throws on failure (callers decide how to
 * surface it) and is only meaningful when `razorpayConfigured()`. */
export async function createRazorpayOrder(input: {
  amount: number; // rupees — converted to paise server-side
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrder> {
  const c = razorpayConfig();
  if (!c.keyId || !c.keySecret) {
    throw new Error("Razorpay is not configured");
  }
  const amountPaise = Math.round(input.amount * 100);
  const res = await fetch(`${RAZORPAY_API}/orders`, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${c.keyId}:${c.keySecret}`).toString("base64"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: input.currency ?? "INR",
      receipt: input.receipt,
      notes: input.notes ?? {},
    }),
    signal: AbortSignal.timeout(CREATE_TIMEOUT_MS),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Razorpay order creation failed (${res.status})${text ? `: ${text.slice(0, 200)}` : ""}`);
  }
  return (await res.json()) as RazorpayOrder;
}

/** Fetch an existing order (used to verify the paid amount matches the
 * booking). Throws on failure. */
export async function getRazorpayOrder(orderId: string): Promise<RazorpayOrder> {
  const c = razorpayConfig();
  if (!c.keyId || !c.keySecret) {
    throw new Error("Razorpay is not configured");
  }
  const res = await fetch(`${RAZORPAY_API}/orders/${encodeURIComponent(orderId)}`, {
    headers: {
      Authorization: "Basic " + Buffer.from(`${c.keyId}:${c.keySecret}`).toString("base64"),
    },
    signal: AbortSignal.timeout(CREATE_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Razorpay order lookup failed (${res.status})`);
  }
  return (await res.json()) as RazorpayOrder;
}

export interface RazorpayPaymentEntity {
  id: string;
  entity: "payment";
  amount: number; // in paise
  currency: string;
  status: string; // "captured", "authorized", "failed", "refunded"
  order_id?: string;
  method: string;
  captured?: boolean;
  notes?: Record<string, string>;
  created_at: number;
}

/** Fetch payment entity directly from Razorpay (used for authoritative amount verification). */
export async function getRazorpayPayment(paymentId: string): Promise<RazorpayPaymentEntity> {
  const c = razorpayConfig();
  if (!c.keyId || !c.keySecret) {
    throw new Error("Razorpay is not configured");
  }
  const res = await fetch(`${RAZORPAY_API}/payments/${encodeURIComponent(paymentId)}`, {
    headers: {
      Authorization: "Basic " + Buffer.from(`${c.keyId}:${c.keySecret}`).toString("base64"),
    },
    signal: AbortSignal.timeout(CREATE_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Razorpay payment lookup failed (${res.status})`);
  }
  return (await res.json()) as RazorpayPaymentEntity;
}

/** Verify Razorpay's payment signature (HMAC-SHA256 of `orderId|paymentId`
 * signed with the key secret). Returns false when unconfigured or tampered. */
export function verifyPaymentSignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const c = razorpayConfig();
  if (!c.keyId || !c.keySecret) return false;
  const expected = createHmac("sha256", c.keySecret)
    .update(`${input.orderId}|${input.paymentId}`)
    .digest("hex");
  return expected === input.signature;
}

export interface RazorpayRefundResponse {
  id: string;
  entity: "refund";
  amount: number; // in paise
  currency: string;
  payment_id: string;
  status: "processed" | "pending" | "failed";
  speed_processed?: string;
  speed_requested?: string;
  receipt?: string;
  created_at: number;
}

/**
 * Initiate an authoritative refund for a captured Razorpay payment.
 * POST https://api.razorpay.com/v1/payments/{payment_id}/refund
 */
export async function createRazorpayRefund(input: {
  paymentId: string;
  amount?: number; // In Rupees (optional: if omitted, full refund is initiated)
  notes?: Record<string, string>;
  receipt?: string;
}): Promise<RazorpayRefundResponse> {
  const c = razorpayConfig();
  if (!c.keyId || !c.keySecret) {
    throw new Error("Razorpay is not configured with keyId and keySecret");
  }

  const payload: Record<string, unknown> = {
    notes: input.notes ?? {},
  };
  if (typeof input.amount === "number" && input.amount > 0) {
    payload.amount = Math.round(input.amount * 100); // paise
  }
  if (input.receipt) {
    payload.receipt = input.receipt;
  }

  const res = await fetch(
    `${RAZORPAY_API}/payments/${encodeURIComponent(input.paymentId)}/refund`,
    {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${c.keyId}:${c.keySecret}`).toString("base64"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(CREATE_TIMEOUT_MS),
    }
  );

  if (!res.ok) {
    const errorBody = (await res.json().catch(() => null)) as {
      error?: { description?: string; code?: string };
    } | null;
    const msg = errorBody?.error?.description || `Razorpay refund API failed (${res.status})`;
    throw new Error(msg);
  }

  return (await res.json()) as RazorpayRefundResponse;
}

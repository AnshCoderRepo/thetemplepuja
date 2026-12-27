import { NextRequest, NextResponse } from "next/server";
import {
  computeOrderAmount,
  createRazorpayOrder,
  razorpayConfigured,
  razorpayKeyId,
} from "@/lib/razorpay";
import {
  getResolvedCatalog,
  findUserByIdOrPhone,
  findUserByPhone,
  getAllAddons,
  verifyDevoteeSessionToken,
} from "@/lib/server-store";
import { DEMO_POOJA, isDemoSlug, isPoojaActive } from "@/lib/data";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    poojaSlug?: unknown;
    bookingId?: unknown;
    packageTier?: unknown;
    couponCode?: unknown;
    phone?: unknown;
    addons?: unknown;
    checkoutAmount?: unknown;
    expectedAmount?: unknown;
    useWallet?: unknown;
    walletAmount?: unknown;
  };

  const poojaSlug = typeof body.poojaSlug === "string" ? body.poojaSlug.trim() : "";
  const bookingId = typeof body.bookingId === "string" ? body.bookingId.trim() : "";
  const packageTier = typeof body.packageTier === "string" ? body.packageTier.trim() : undefined;
  const couponCode =
    typeof body.couponCode === "string" && body.couponCode.trim()
      ? body.couponCode.trim().toUpperCase()
      : null;
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const addons = Array.isArray(body.addons)
    ? (body.addons as { id: string; quantity: number }[])
    : undefined;

  const rawCheckoutAmount =
    typeof body.checkoutAmount === "number"
      ? body.checkoutAmount
      : typeof body.expectedAmount === "number"
      ? body.expectedAmount
      : typeof body.checkoutAmount === "string" && !isNaN(Number(body.checkoutAmount))
      ? Number(body.checkoutAmount)
      : undefined;

  if (!poojaSlug) {
    return NextResponse.json({ error: "Missing pooja." }, { status: 400 });
  }

  if (!razorpayConfigured()) {
    // Demo mode — no keys configured. The client falls back to its simulated
    // checkout; nothing else to do here.
    return NextResponse.json({ configured: false });
  }

  const catalog = await getResolvedCatalog();
  const normalizedSlug = poojaSlug.toLowerCase().replace(/_/g, "-");
  const isStandaloneSradhaArpan = normalizedSlug === "sradha-arpan";
  const pooja = isStandaloneSradhaArpan
    ? {
        slug: "sradha-arpan",
        title: "Sradha Arpan",
        hindiTitle: "श्रद्धा अर्पण",
        emoji: "🌸",
        gradient: "from-saffron-600 to-maroon-800",
        price: 0,
        duration: "",
        bestMuhurat: "",
        description: "Sacred Temple Chadhava Offering",
        benefits: [],
        active: true,
      }
    : isDemoSlug(normalizedSlug)
    ? DEMO_POOJA
    : catalog.poojas.find((p) => p.slug === normalizedSlug);
  if (!pooja || !isPoojaActive(pooja)) {
    return NextResponse.json(
      { error: "This pooja is not available for booking." },
      { status: 404 }
    );
  }

  // Judge coupon & wallet eligibility against the devotee's real server profile,
  // and price the order from the catalog so the client can't tamper.
  const phoneUser = phone ? await findUserByPhone(phone) : undefined;
  let sessionUser = undefined;
  const cookieToken = req.cookies.get("devotee_session")?.value;
  if (cookieToken) {
    const subject = verifyDevoteeSessionToken(cookieToken);
    if (subject) {
      sessionUser = await findUserByIdOrPhone(subject);
    }
  }
  const walletUser =
    phoneUser && (phoneUser.walletBalance ?? 0) > 0
      ? phoneUser
      : sessionUser && (sessionUser.walletBalance ?? 0) > 0
      ? sessionUser
      : phoneUser || sessionUser;
  const confirmedCount = walletUser
    ? walletUser.bookings.filter((b) => b.status === "confirmed").length
    : 0;
  const useWallet = Boolean(body.useWallet);
  const requestedWalletAmount =
    typeof body.walletAmount === "number" ? body.walletAmount : undefined;
  const availableAddons = await getAllAddons();
  const {
    amount,
    subtotal,
    discount,
    walletApplied,
    validatedAddons,
    couponProblem: problem,
  } = computeOrderAmount({
    pooja,
    packageTier,
    addons,
    couponCode,
    couponMap: catalog.coupons,
    phone,
    confirmedCount,
    availableAddons,
    useWallet,
    walletBalance: walletUser?.walletBalance ?? 0,
    requestedWalletAmount,
  });
  if (problem) {
    return NextResponse.json({ error: problem }, { status: 400 });
  }

  if (amount <= 0 && useWallet && walletApplied > 0) {
    return NextResponse.json({
      configured: true,
      paidByWallet: true,
      amount: 0,
      subtotal,
      discount,
      walletApplied,
      validatedAddons,
    });
  }

  // Phase 10: Strict Amount Comparison & Mismatch Prevention
  // Never trust frontend-submitted prices; never create order if amount does not match authoritative backend calculation.
  if (typeof rawCheckoutAmount === "number") {
    const checkoutPaise = Math.round(rawCheckoutAmount * 100);
    const calculatedPaise = Math.round(amount * 100);
    if (checkoutPaise !== calculatedPaise) {
      return NextResponse.json(
        {
          error: `Price mismatch detected. The total has updated to ₹${amount}. Please review the updated total before proceeding.`,
          code: "PRICE_MISMATCH",
          checkoutAmount: rawCheckoutAmount,
          calculatedAmount: amount,
          difference: Math.abs(amount - rawCheckoutAmount),
        },
        { status: 409 }
      );
    }
  }

  try {
    const receipt = "ttp-" + Date.now().toString(36).toUpperCase();
    const order = await createRazorpayOrder({
      amount,
      receipt,
      notes: {
        poojaSlug,
        bookingId,
        couponCode: couponCode ?? "",
        phone,
        addonCount: String(validatedAddons.length),
        checkoutAmount: String(rawCheckoutAmount ?? amount),
        calculatedAmount: String(amount),
      },
    });
    return NextResponse.json({
      configured: true,
      keyId: razorpayKeyId(),
      orderId: order.id,
      amount: order.amount, // paise — what the checkout should charge
      calculatedAmount: amount,
      subtotal,
      discount,
      walletApplied,
      validatedAddons,
      currency: order.currency,
      receipt: order.receipt,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          "We couldn't start your payment right now. Please try again in a moment.",
      },
      { status: 502 }
    );
  }
}

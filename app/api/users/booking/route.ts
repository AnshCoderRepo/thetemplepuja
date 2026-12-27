import { NextRequest, NextResponse } from "next/server";
import {
  applyWalletDebitForBooking,
  awardBookingCashback,
  createDevoteeSessionToken,
  findUserByIdOrPhone,
  findUserByPhone,
  generateRandomPassword,
  getStandalonePackages,
  hashPassword,
  updateOwnDevoteeProfile,
  upsertBookingForSessionUser,
  upsertUserBooking,
  verifyDevoteeSessionToken,
} from "@/lib/server-store";
import type { BookingInput, UserProfile } from "@/lib/storage";
import { notifyBookingConfirmed, receiptUrlFor } from "@/lib/whatsapp";
import { sendBookingReceiptEmail } from "@/lib/email";
import {
  generateReceiptNumber,
  getRazorpayOrder,
  razorpayConfigured,
  verifyPaymentSignature,
} from "@/lib/razorpay";
import { isValidIndianPhone, normalizePhone } from "@/lib/validation";
import { bookingRateLimiter } from "@/lib/rate-limit";
import { broadcastRealtime } from "@/lib/realtime";
import { SITE_CONFIG } from "@/lib/config";
import { sendCapiPurchaseEvent } from "@/lib/meta-capi";

interface PaymentProof {
  method?: "upi_qr" | "razorpay" | "wallet" | "simulated";
  razorpayOrderId?: unknown;
  razorpayPaymentId?: unknown;
  razorpaySignature?: unknown;
  upiTransactionId?: unknown;
  upiId?: unknown;
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Partial<BookingInput> & {
    payment?: PaymentProof;
    walletUsed?: unknown;
  };
  const booking = body.booking as BookingInput["booking"] | undefined;

  const rawPhone = typeof body.phone === "string" ? body.phone : "";
  const normalizedPhone = normalizePhone(rawPhone);

  if (
    !isValidIndianPhone(normalizedPhone) ||
    typeof body.name !== "string" ||
    !body.name.trim() ||
    !booking ||
    typeof booking.bookingId !== "string" ||
    !booking.bookingId
  ) {
    return NextResponse.json(
      { error: "Missing or invalid required booking details." },
      { status: 400 }
    );
  }

  // Validate puja existence and addon assignments
  if (booking.poojaSlug) {
    const { getResolvedCatalog, getAllAddons } = await import("@/lib/server-store");
    const { DEMO_POOJA, isDemoSlug, isPoojaActive } = await import("@/lib/data");
    const catalog = await getResolvedCatalog();
    const normSlug = booking.poojaSlug.toLowerCase().replace(/_/g, "-");

    if (normSlug === "sradha-arpan") {
      if (!Array.isArray(booking.addons) || booking.addons.length === 0) {
        return NextResponse.json(
          { error: "Please select at least one Sradha Arpan offering." },
          { status: 400 }
        );
      }
      const dbAddons = await getAllAddons();
      for (const item of booking.addons) {
        if (!item || !item.id) continue;
        const match = dbAddons.find((a) => a._id === item.id || a.id === item.id);
        if (!match) {
          return NextResponse.json(
            { error: `Offering with ID "${item.id}" does not exist.` },
            { status: 400 }
          );
        }
        if (match.active === false) {
          return NextResponse.json(
            { error: `Offering "${match.name}" is inactive.` },
            { status: 400 }
          );
        }
      }
      booking.ritualType = "temple";
      if (booking.couponCode) {
        const { isCouponActive } = await import("@/lib/data");
        const code = String(booking.couponCode).trim().toUpperCase();
        const c = catalog.coupons[code];
        if (!c) {
          return NextResponse.json(
            { error: `Coupon "${code}" is not a valid coupon code.` },
            { status: 400 }
          );
        }
        if (!isCouponActive(c)) {
          return NextResponse.json(
            { error: `Coupon "${code}" is currently inactive.` },
            { status: 400 }
          );
        }
      }
    } else {
      const pooja = isDemoSlug(normSlug) ? DEMO_POOJA : catalog.poojas.find((p) => p.slug === normSlug);
    if (!pooja || !isPoojaActive(pooja)) {
      return NextResponse.json(
        { error: "The selected puja is not available." },
        { status: 400 }
      );
    }

    // Enforce Temple Puja vs Home Puja business logic
    const isHomePuja = pooja.type === "home";
    booking.ritualType = isHomePuja ? "home" : "temple";

    if (isHomePuja) {
      // Home Puja: In-person pandit visit. Devotee home address is required.
      const rawAddress =
        typeof booking.address === "string" && booking.address.trim()
          ? booking.address.trim()
          : typeof (body as { address?: unknown }).address === "string" &&
            (body as { address: string }).address.trim()
          ? (body as { address: string }).address.trim()
          : "";

      if (!rawAddress) {
        return NextResponse.json(
          { error: "Devotee home address is required for Home Puja bookings." },
          { status: 400 }
        );
      }
      booking.address = rawAddress;
      // Home Pujas must NEVER be associated with a temple
      booking.templeId = undefined;
      booking.templeSlug = undefined;
      booking.templeName = undefined;
    } else {
      // Temple Puja: Devotee attends online; associate temple if available
      const { resolvePoojaTemple } = await import("@/lib/data");
      const assignedTemple = resolvePoojaTemple(pooja, catalog.temples);
      if (assignedTemple) {
        booking.templeId = assignedTemple._id
          ? String(assignedTemple._id)
          : assignedTemple.id || assignedTemple.slug;
        booking.templeSlug = assignedTemple.slug;
        booking.templeName = assignedTemple.name;
      }
    }
    // Validate package tier if puja has packages configured or active standalone packages attached
    const cleanTier = (booking.packageTier || "").trim().toLowerCase();
    if (cleanTier && cleanTier !== "single" && cleanTier !== "standard") {
      const embeddedPackages = pooja.packages || [];
      const standaloneActive = await getStandalonePackages("active");
      const attachedActive = standaloneActive.filter((sp) =>
        sp.attachedPoojaSlugs?.some((s) => s.toLowerCase().trim() === (pooja.slug || "").toLowerCase().trim())
      );

      const allValidPackages = [
        ...embeddedPackages,
        ...attachedActive.map((sp) => ({ id: sp.id, name: sp.name, price: sp.price })),
      ];

      if (allValidPackages.length > 0) {
        const validPkg = allValidPackages.find((pkg) => {
          const pkgId = (pkg.id || pkg.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
          const pkgName = pkg.name.toLowerCase().trim();
          return pkgId === cleanTier || pkgName === cleanTier || (pkg.id && pkg.id.toLowerCase() === cleanTier);
        });
        if (!validPkg) {
          return NextResponse.json(
            { error: `Package tier "${booking.packageTier}" is not available for this puja.` },
            { status: 400 }
          );
        }
      }
    }

    if (Array.isArray(booking.addons) && booking.addons.length > 0) {
      const dbAddons = await getAllAddons();
      const assignedIds = new Set((pooja.assignedAddonIds || []).map(String));
      const pSlug = (pooja.slug || "").toLowerCase().trim();

      for (const item of booking.addons) {
        if (!item || !item.id) continue;
        const match = dbAddons.find((a) => a._id === item.id || a.id === item.id);
        if (!match) {
          return NextResponse.json(
            { error: `Add-on with ID "${item.id}" does not exist.` },
            { status: 400 }
          );
        }
        if (match.active === false) {
          return NextResponse.json(
            { error: `Add-on "${match.name}" is inactive.` },
            { status: 400 }
          );
        }
        const addonSlugs = Array.isArray(match.assignedPoojaSlugs)
          ? match.assignedPoojaSlugs.map((s) => s.toLowerCase().trim())
          : [];
        const isAssigned =
          assignedIds.has(String(match._id)) ||
          assignedIds.has(String(match.id)) ||
          (pSlug && addonSlugs.includes(pSlug));

        if (!isAssigned) {
          return NextResponse.json(
            { error: `Add-on "${match.name}" is not assigned to this puja.` },
            { status: 400 }
          );
        }
      }
    }

    if (booking.couponCode) {
      const { isCouponActive } = await import("@/lib/data");
      const code = String(booking.couponCode).trim().toUpperCase();
      const c = catalog.coupons[code];
      if (!c) {
        return NextResponse.json(
          { error: `Coupon "${code}" is not a valid coupon code.` },
          { status: 400 }
        );
      }
      if (!isCouponActive(c)) {
        return NextResponse.json(
          { error: `Coupon "${code}" is currently inactive.` },
          { status: 400 }
        );
      }
    }
    }
  }

  const targetStatus = booking.status || "confirmed";

  // Rate-limit initial booking creation attempts per phone number (default: 5 per hour).
  // Status transitions (pending -> confirmed / failed) on an existing booking do not consume extra tokens.
  if (
    targetStatus === "pending" ||
    targetStatus === "checkout_incomplete" ||
    targetStatus === "pending_payment"
  ) {
    const rateLimit = bookingRateLimiter.consume(normalizedPhone);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "Too many booking attempts. Please try again later.",
          retryAfterSec: rateLimit.retryAfterSec,
        },
        { status: 429 }
      );
    }
  }

  // Generate unique official receipt number for this transaction
  if (!booking.receiptNumber) {
    booking.receiptNumber = generateReceiptNumber(booking.bookingId);
  }

  // Count addons if array provided
  if (Array.isArray(booking.addons) && booking.addons.length > 0) {
    booking.addonCount = booking.addons.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }

  let devoteePassword = body.generatedPassword || body.password;
  let passwordHash: string | undefined;

  // Resolve existing phone/session devotee account for wallet redemption & cashback
  const phoneUser = await findUserByPhone(normalizedPhone);
  let sessionUser = undefined;
  const cookieToken = req.cookies.get("devotee_session")?.value;
  const authHeader = req.headers.get("authorization") || "";
  const bearerSessionToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const rawSessionToken = cookieToken || bearerSessionToken;
  if (rawSessionToken) {
    const subject = verifyDevoteeSessionToken(rawSessionToken);
    if (subject) {
      sessionUser = await findUserByIdOrPhone(subject);
    }
  }
  const walletAccount =
    phoneUser && (phoneUser.walletBalance ?? 0) > 0
      ? phoneUser
      : sessionUser && (sessionUser.walletBalance ?? 0) > 0
      ? sessionUser
      : phoneUser || sessionUser;

  const rawRequestedWallet =
    typeof body.walletUsed === "number"
      ? body.walletUsed
      : typeof booking.walletUsed === "number"
      ? booking.walletUsed
      : 0;
  const requestedWallet =
    typeof rawRequestedWallet === "number" && Number.isFinite(rawRequestedWallet) && rawRequestedWallet > 0
      ? Math.round(rawRequestedWallet * 100) / 100
      : 0;

  if (requestedWallet > 0 && targetStatus === "confirmed") {
    const availableBal = typeof walletAccount?.walletBalance === "number" ? walletAccount.walletBalance : 0;
    if (requestedWallet > availableBal) {
      return NextResponse.json(
        {
          error: `Insufficient wallet balance. Available balance is ₹${availableBal}.`,
          code: "INSUFFICIENT_WALLET_BALANCE",
        },
        { status: 400 }
      );
    }
  }

  // Phase 10: Authoritative server-side price calculation for consistency audit
  let backendCalculatedAmount: number | null = null;
  let authoritativeWalletApplied = 0;
  if (booking.poojaSlug) {
    try {
      const { getResolvedCatalog, getAllAddons } = await import("@/lib/server-store");
      const { DEMO_POOJA, isDemoSlug } = await import("@/lib/data");
      const { computeOrderAmount } = await import("@/lib/razorpay");
      const catalog = await getResolvedCatalog();
      const normSlug = booking.poojaSlug.toLowerCase().replace(/_/g, "-");
      const pooja = isDemoSlug(normSlug) ? DEMO_POOJA : catalog.poojas.find((p) => p.slug === normSlug);
      if (pooja) {
        const availableAddons = await getAllAddons();
        const computed = computeOrderAmount({
          pooja,
          packageTier: booking.packageTier,
          addons: Array.isArray(booking.addons) ? booking.addons : undefined,
          couponCode: booking.couponCode,
          couponMap: catalog.coupons,
          phone: normalizedPhone,
          availableAddons,
          useWallet: requestedWallet > 0,
          walletBalance: walletAccount?.walletBalance ?? 0,
          requestedWalletAmount: requestedWallet,
        });
        backendCalculatedAmount = computed.amount;
        authoritativeWalletApplied = computed.walletApplied;
      }
    } catch {
      // ignore
    }
  } else if (requestedWallet > 0) {
    authoritativeWalletApplied = Math.min(
      requestedWallet,
      typeof walletAccount?.walletBalance === "number" ? walletAccount.walletBalance : 0
    );
  }

  if (
    targetStatus === "pending" ||
    targetStatus === "checkout_incomplete" ||
    targetStatus === "pending_payment" ||
    targetStatus === "payment_processing"
  ) {
    // Booking initiated / draft preserved — pending payment
    booking.status = targetStatus;
    booking.paymentAudit = {
      checkoutAmount: booking.amount,
      calculatedAmount: backendCalculatedAmount ?? booking.amount,
      recordedAmount: booking.amount,
      currency: booking.currency || "INR",
      consistencyStatus: "PENDING VERIFICATION",
      auditedAt: new Date().toISOString(),
    };
  } else if (targetStatus === "failed" || targetStatus === "payment_failed") {
    // Booking failed — payment was rejected, expired, or cancelled
    booking.status = targetStatus;
    booking.paymentAudit = {
      checkoutAmount: booking.amount,
      calculatedAmount: backendCalculatedAmount ?? booking.amount,
      recordedAmount: booking.amount,
      currency: booking.currency || "INR",
      consistencyStatus: booking.paymentAudit?.consistencyStatus || "MISMATCH",
      mismatchReason: booking.failureReason,
      auditedAt: new Date().toISOString(),
    };
  } else {
    const isUpiQrPayment =
      booking.paymentMethod === "upi_qr" ||
      body.payment?.method === "upi_qr" ||
      typeof body.payment?.upiTransactionId === "string" ||
      typeof booking.upiTransactionId === "string";

    const isWalletOnlyPayment =
      (booking.paymentMethod === "wallet" || body.payment?.method === "wallet") &&
      authoritativeWalletApplied > 0 &&
      Math.round(booking.amount * 100) === 0 &&
      (backendCalculatedAmount === null || Math.round(backendCalculatedAmount * 100) === 0);

    if (isWalletOnlyPayment) {
      booking.paymentMethod = "wallet";
      booking.paidAt = booking.paidAt || new Date().toISOString();
      booking.status = "confirmed";
      booking.walletUsed = authoritativeWalletApplied;
      booking.paymentAudit = {
        checkoutAmount: 0,
        calculatedAmount: backendCalculatedAmount ?? 0,
        recordedAmount: 0,
        currency: booking.currency || "INR",
        consistencyStatus: "MATCHED",
        auditedAt: new Date().toISOString(),
      };
    } else if (isUpiQrPayment) {
      // Devotee paid via merchant UPI ID / QR code
      booking.paymentMethod = "upi_qr";
      const utr =
        (typeof body.payment?.upiTransactionId === "string" && body.payment.upiTransactionId.trim()) ||
        (typeof booking.upiTransactionId === "string" && booking.upiTransactionId.trim()) ||
        "";
      const upiId =
        (typeof body.payment?.upiId === "string" && body.payment.upiId.trim()) ||
        (typeof booking.upiId === "string" && booking.upiId.trim()) ||
        SITE_CONFIG.payment.upiId;

      booking.upiTransactionId = utr;
      booking.upiId = upiId;
      booking.paidAt = booking.paidAt || new Date().toISOString();
      booking.status = "confirmed";

      const checkoutPaise = Math.round(booking.amount * 100);
      const expectedPaise = backendCalculatedAmount !== null ? Math.round(backendCalculatedAmount * 100) : checkoutPaise;
      const isConsistent = backendCalculatedAmount === null || checkoutPaise === expectedPaise;

      booking.paymentAudit = {
        checkoutAmount: booking.amount,
        calculatedAmount: backendCalculatedAmount ?? booking.amount,
        recordedAmount: booking.amount,
        currency: booking.currency || "INR",
        consistencyStatus: isConsistent ? "MATCHED" : "MISMATCH",
        mismatchReason: isConsistent ? undefined : `Amount mismatch: Checkout submitted ₹${booking.amount}, but backend calculated ₹${backendCalculatedAmount}`,
        auditedAt: new Date().toISOString(),
      };
    } else if (
      razorpayConfigured() &&
      (booking.paymentMethod === "razorpay" ||
        body.payment?.method === "razorpay" ||
        body.payment?.razorpayPaymentId ||
        booking.razorpayPaymentId)
    ) {
      // Real Razorpay gateway payment verification
      const payment = body.payment ?? {
        razorpayOrderId: booking.razorpayOrderId,
        razorpayPaymentId: booking.razorpayPaymentId,
        razorpaySignature: booking.razorpaySignature,
      };
      const orderId =
        typeof payment.razorpayOrderId === "string" ? payment.razorpayOrderId : "";
      const paymentId =
        typeof payment.razorpayPaymentId === "string"
          ? payment.razorpayPaymentId
          : "";
      const signature =
        typeof payment.razorpaySignature === "string"
          ? payment.razorpaySignature
          : "";

      if (!orderId || !paymentId || !signature) {
        return NextResponse.json(
          { error: "Payment is required to confirm this booking." },
          { status: 400 }
        );
      }
      if (!verifyPaymentSignature({ orderId, paymentId, signature })) {
        return NextResponse.json(
          { error: "Payment verification failed. Please try again." },
          { status: 402 }
        );
      }
      // Belt-and-braces: the paid order's amount must match the booking amount and authoritative backend calculation.
      let order: import("@/lib/razorpay").RazorpayOrder;
      try {
        order = await getRazorpayOrder(orderId);
      } catch {
        return NextResponse.json(
          { error: "We couldn't verify your payment. Please contact support." },
          { status: 502 }
        );
      }

      const checkoutPaise = Math.round(booking.amount * 100);
      const orderPaise = order.amount;
      const expectedPaise = backendCalculatedAmount !== null ? Math.round(backendCalculatedAmount * 100) : orderPaise;

      const isConsistent =
        checkoutPaise === orderPaise &&
        (backendCalculatedAmount === null || checkoutPaise === expectedPaise);

      if (!isConsistent) {
        const mismatchReason = `Payment amount mismatch: Checkout ₹${booking.amount} (${checkoutPaise}p), Backend expected ₹${backendCalculatedAmount ?? "N/A"} (${expectedPaise}p), Gateway Order ₹${order.amount / 100} (${orderPaise}p).`;
        booking.status = "failed";
        booking.failureReason = mismatchReason;
        booking.paymentAudit = {
          checkoutAmount: booking.amount,
          calculatedAmount: backendCalculatedAmount ?? undefined,
          razorpayOrderAmount: order.amount / 100,
          capturedAmount: order.amount_paid ? order.amount_paid / 100 : undefined,
          recordedAmount: booking.amount,
          currency: order.currency || "INR",
          consistencyStatus: "MISMATCH",
          mismatchReason,
          auditedAt: new Date().toISOString(),
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
        };

        await upsertUserBooking({
          phone: normalizedPhone,
          name: body.name.trim(),
          gotra: typeof body.gotra === "string" ? body.gotra : "",
          city: typeof body.city === "string" ? body.city : "",
          email: typeof body.email === "string" ? body.email : "",
          ritualType: booking.ritualType,
          booking,
        });

        return NextResponse.json(
          {
            error: "Payment verification failed: Amount mismatch with authoritative pricing. Booking cannot be confirmed.",
            code: "AMOUNT_MISMATCH",
            mismatchReason,
          },
          { status: 402 }
        );
      }

      // Stamp the verified payment proof on the booking (server-authoritative —
      // never trust these fields from the client).
      booking.paymentMethod = "razorpay";
      booking.razorpayOrderId = orderId;
      booking.razorpayPaymentId = paymentId;
      booking.razorpaySignature = signature;
      booking.paidAt = new Date().toISOString();
      booking.status = "confirmed";
      booking.paymentAudit = {
        checkoutAmount: booking.amount,
        calculatedAmount: backendCalculatedAmount ?? booking.amount,
        razorpayOrderAmount: order.amount / 100,
        capturedAmount: order.amount_paid ? order.amount_paid / 100 : (order.amount / 100),
        recordedAmount: booking.amount,
        currency: order.currency || "INR",
        consistencyStatus: "MATCHED",
        auditedAt: new Date().toISOString(),
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
      };
    } else {
      // Demo / simulated checkout fallback
      booking.paymentMethod = booking.paymentMethod || "simulated";
      booking.paidAt = booking.paidAt || new Date().toISOString();
      booking.status = "confirmed";

      const checkoutPaise = Math.round(booking.amount * 100);
      const expectedPaise = backendCalculatedAmount !== null ? Math.round(backendCalculatedAmount * 100) : checkoutPaise;
      const isConsistent = backendCalculatedAmount === null || checkoutPaise === expectedPaise;

      booking.paymentAudit = {
        checkoutAmount: booking.amount,
        calculatedAmount: backendCalculatedAmount ?? booking.amount,
        recordedAmount: booking.amount,
        currency: booking.currency || "INR",
        consistencyStatus: isConsistent ? "MATCHED" : "MISMATCH",
        mismatchReason: isConsistent ? undefined : `Amount mismatch: Checkout submitted ₹${booking.amount}, but backend calculated ₹${backendCalculatedAmount}`,
        auditedAt: new Date().toISOString(),
      };
    }

    // Create / ensure user profile has a random password if none set
    const existingUser = await findUserByPhone(normalizedPhone);
    if (!existingUser?.passwordHash && !existingUser?.email?.startsWith("pw:")) {
      if (!devoteePassword) {
        devoteePassword = generateRandomPassword(8);
      }
      passwordHash = await hashPassword(devoteePassword);
    } else if (devoteePassword && body.generatedPassword) {
      passwordHash = await hashPassword(devoteePassword);
    } else if (existingUser?.generatedPassword) {
      devoteePassword = existingUser.generatedPassword;
    }
  }

  // Idempotently debit applied wallet balance before finalizing confirmed booking
  let walletUsed = 0;
  if (booking.status === "confirmed" && authoritativeWalletApplied > 0 && walletAccount) {
    const debitRes = await applyWalletDebitForBooking(
      walletAccount.id || walletAccount.phone,
      authoritativeWalletApplied,
      booking.bookingId,
      booking.poojaTitle
    );
    if (!debitRes.ok) {
      return NextResponse.json(
        { error: debitRes.error || "Failed to apply wallet balance." },
        { status: 400 }
      );
    }
    walletUsed = debitRes.debited;
    booking.walletUsed = walletUsed;
  }

  // If an authenticated devotee (e.g. Google Sign-In) creates this booking, always attach
  // the booking directly to their signed-in account so it shows in their Profile immediately.
  booking.contactPhone = normalizedPhone;
  let user: UserProfile | null = null;
  if (sessionUser) {
    if (!sessionUser.phone && !phoneUser) {
      await updateOwnDevoteeProfile(sessionUser.id, { phone: normalizedPhone });
    }
    user = await upsertBookingForSessionUser(sessionUser.id, {
      phone: normalizedPhone,
      name: body.name.trim(),
      gotra: typeof body.gotra === "string" ? body.gotra : "",
      city: typeof body.city === "string" ? body.city : "",
      email: typeof body.email === "string" ? body.email : "",
      address: typeof (body as { address?: unknown }).address === "string"
        ? (body as { address: string }).address.trim()
        : typeof booking.address === "string"
        ? booking.address.trim()
        : undefined,
      ritualType: booking.ritualType,
      booking,
      passwordHash,
      generatedPassword: devoteePassword,
    });
  }
  if (!user) {
    user = await upsertUserBooking({
      phone: normalizedPhone,
      name: body.name.trim(),
      gotra: typeof body.gotra === "string" ? body.gotra : "",
      city: typeof body.city === "string" ? body.city : "",
      email: typeof body.email === "string" ? body.email : "",
      address: typeof (body as { address?: unknown }).address === "string"
        ? (body as { address: string }).address.trim()
        : typeof booking.address === "string"
        ? booking.address.trim()
        : undefined,
      ritualType: booking.ritualType,
      booking,
      passwordHash,
      generatedPassword: devoteePassword,
    });
  }

  // Automatically credit 5% wallet cashback on confirmed payments (idempotent per bookingId)
  let cashbackEarned = 0;
  if (booking.status === "confirmed" && booking.amount > 0) {
    const cbRes = await awardBookingCashback(
      user.id || normalizedPhone,
      booking.bookingId,
      booking.poojaTitle,
      booking.amount
    );
    if (cbRes.ok) {
      cashbackEarned = cbRes.cashbackEarned;
      if (cashbackEarned > 0) {
        booking.cashbackEarned = cashbackEarned;
      }
      if (cbRes.user) {
        user = cbRes.user;
      }
    }
  }

  // Alert the admin and send the devotee their confirmation on WhatsApp only on confirmed bookings
  if (booking.status === "confirmed") {
    const host = req.headers.get("host");
    const siteUrl = process.env.SITE_URL || (host ? `http://${host}` : "http://localhost:3000");
    const passToSend = devoteePassword || user.generatedPassword;
    const generatedReceiptUrl = receiptUrlFor(
      host,
      booking.bookingId,
      normalizedPhone
    );

    notifyBookingConfirmed({
      bookingId: booking.bookingId,
      poojaTitle: booking.poojaTitle,
      name: body.name.trim(),
      phone: normalizedPhone,
      date: booking.date,
      time: booking.time,
      amount: booking.amount,
      discount: booking.discount ?? 0,
      couponCode: booking.couponCode ?? null,
      reason: booking.reason,
      paymentMethod: booking.paymentMethod,
      upiTransactionId: booking.upiTransactionId,
      receiptUrl: generatedReceiptUrl,
      credentials: {
        username: normalizedPhone,
        password: passToSend,
        loginUrl: `${siteUrl}/login`,
      },
    });

    // Send Official Receipt email when a real devotee email is present (non-blocking)
    void sendBookingReceiptEmail({
      bookingId: booking.bookingId,
      receiptNumber: booking.receiptNumber,
      poojaTitle: booking.poojaTitle,
      name: body.name.trim(),
      email: (typeof body.email === "string" && !body.email.endsWith("@templepujasewa.com"))
        ? body.email
        : user.email,
      phone: normalizedPhone,
      date: booking.date,
      time: booking.time,
      amount: booking.amount,
      paymentMethod: booking.paymentMethod,
      upiTransactionId: booking.upiTransactionId,
      receiptUrl: generatedReceiptUrl,
    }).catch(() => {
      // Non-blocking email fallback
    });

    // Dispatch Meta Conversions API (CAPI) Purchase event (non-blocking, deduplicated)
    void sendCapiPurchaseEvent({
      booking: {
        bookingId: booking.bookingId,
        orderId: booking.razorpayOrderId,
        paymentId: booking.razorpayPaymentId || booking.upiTransactionId,
        poojaSlug: booking.poojaSlug,
        poojaTitle: booking.poojaTitle,
        amount: booking.amount,
        currency: "INR",
      },
      user: {
        name: body.name.trim(),
        phone: normalizedPhone,
        email: typeof body.email === "string" ? body.email : undefined,
        city: typeof body.city === "string" ? body.city : undefined,
      },
      req,
    }).catch((err) => {
      console.warn("[meta-capi] booking dispatch error:", err?.message);
    });
  }

  // Broadcast realtime updates for live seating and devotee profiles
  broadcastRealtime({ type: "devotee_updated", target: normalizedPhone });
  broadcastRealtime({ type: "catalog_updated", section: "events" });

  const response = NextResponse.json({
    ok: true,
    user,
    booking,
    walletUsed,
    cashbackEarned,
    credentials: {
      username: normalizedPhone,
      password: devoteePassword || user.generatedPassword,
    },
  });

  if (sessionUser && user.id === sessionUser.id) {
    const nextToken = createDevoteeSessionToken(user.phone || user.id);
    response.cookies.set("devotee_session", nextToken, {
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    if (user.phone) {
      response.cookies.set("devotee_phone", user.phone, {
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
    }
  }

  return response;
}

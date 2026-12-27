"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Loader2,
  MessageCircle,
  Minus,
  Pencil,
  Percent,
  Phone,
  Plus,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import {
  getLocalizedOfferingBadge,
  getLocalizedOfferingCategory,
  getLocalizedOfferingDescription,
  getLocalizedOfferingName,
  type ChadhavaOffering,
} from "@/lib/data";
import { couponDiscount, couponProblem } from "@/lib/coupons";
import { formatINR } from "@/lib/format";
import { isValidIndianPhone } from "@/lib/validation";
import { calculateWalletRedemption } from "@/lib/wallet";
import {
  getDevoteeToken,
  getUsers,
  type BookingRecord,
  type UserProfile,
} from "@/lib/storage";
import { submitBooking } from "@/features/bookings";
import {
  createRazorpayOrderRemote,
  loadRazorpayScript,
} from "@/features/payments";
import { useI18n, useLoginModal } from "@/components/providers";
import { useCatalog } from "../hooks/useCatalog";

export interface SradhaArpanCheckoutBarProps {
  totalCount: number;
  totalAmount: number;
  onNext: () => void;
  nextLabel?: string;
  busy?: boolean;
}

export function SradhaArpanCheckoutBar({
  totalCount,
  totalAmount,
  onNext,
  nextLabel,
  busy = false,
}: SradhaArpanCheckoutBarProps) {
  const { locale } = useI18n();
  if (totalCount <= 0) return null;

  const offeringsLabel =
    locale === "hi"
      ? "चढ़ावा"
      : locale === "te"
      ? "సమర్పణలు"
      : locale === "ta"
      ? "காணிக்கைகள்"
      : totalCount === 1
      ? "Offering"
      : "Offerings";

  const buttonText =
    nextLabel ||
    (locale === "hi"
      ? "आगे बढ़ें"
      : locale === "te"
      ? "తదుపరి"
      : locale === "ta"
      ? "அடுத்து"
      : "Next");

  return (
    <div className="fixed inset-x-0 bottom-16 md:bottom-4 z-40 px-3 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-3xl pointer-events-auto">
        <button
          type="button"
          onClick={onNext}
          disabled={busy}
          className="flex w-full items-center justify-between rounded-2xl bg-emerald-700 hover:bg-emerald-800 px-5 py-3.5 text-white shadow-xl shadow-emerald-950/25 transition-all cursor-pointer disabled:opacity-70"
        >
          <span className="text-xs sm:text-sm font-bold tabular-nums">
            {totalCount} {offeringsLabel} • {formatINR(totalAmount)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold">
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>{buttonText}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </span>
        </button>
      </div>
    </div>
  );
}

export interface SradhaArpanContactModalProps {
  open: boolean;
  initialName: string;
  initialPhone: string;
  onClose: () => void;
  onSubmit: (details: { name: string; phone: string }) => void;
}

export function SradhaArpanContactModal({
  open,
  initialName,
  initialPhone,
  onClose,
  onSubmit,
}: SradhaArpanContactModalProps) {
  const { locale } = useI18n();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(initialName);
    setPhone(initialPhone);
    setError("");
  }, [open, initialName, initialPhone]);

  if (!open) return null;

  const copy =
    locale === "hi"
      ? {
          title: "संकल्प विवरण दर्ज करें",
          subtitle: "मंदिर में आपके नाम से अर्पण व व्हाट्सएप प्रमाण के लिए विवरण भरें।",
          nameLabel: "भक्त का पूरा नाम *",
          namePlaceholder: "जैसे रमेश शर्मा",
          phoneLabel: "व्हाट्सएप मोबाइल नंबर *",
          phonePlaceholder: "10 अंकों का मोबाइल नंबर",
          submit: "आगे बढ़ें",
          invalidName: "कृपया कम से कम 2 अक्षरों का नाम दर्ज करें।",
          invalidPhone: "कृपया मान्य 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
        }
      : {
          title: "Enter Sankalp Details",
          subtitle: "Used for your temple sankalp and sharing offering proof on WhatsApp.",
          nameLabel: "Full Name *",
          namePlaceholder: "e.g. Ramesh Sharma",
          phoneLabel: "WhatsApp Mobile Number *",
          phonePlaceholder: "10-digit mobile number",
          submit: "Next",
          invalidName: "Please enter your full name (at least 2 characters).",
          invalidPhone: "Please enter a valid 10-digit Indian mobile number.",
        };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trimmedName = name.trim();
    const digits = phone.trim().replace(/\D/g, "");
    const cleanPhone = digits.length === 10 ? digits : digits.slice(-10);

    if (trimmedName.length < 2) {
      setError(copy.invalidName);
      return;
    }
    if (!isValidIndianPhone(cleanPhone)) {
      setError(copy.invalidPhone);
      return;
    }
    onSubmit({ name: trimmedName, phone: cleanPhone });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-saffron-100 bg-white p-6 shadow-2xl space-y-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sankalp modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-cream text-ink-soft hover:bg-saffron-100 hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <div>
          <h3 className="font-display text-lg font-bold text-ink">{copy.title}</h3>
          <p className="mt-1 text-xs text-ink-soft">{copy.subtitle}</p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              {copy.nameLabel}
            </label>
            <div className="relative">
              <UserRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft/45" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={copy.namePlaceholder}
                className="w-full rounded-xl border border-saffron-200 bg-cream/60 pl-10 pr-4 py-2.5 text-sm text-ink outline-none focus:border-saffron-500 focus:bg-white focus:ring-2 focus:ring-saffron-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              {copy.phoneLabel}
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft/45" />
              <input
                type="tel"
                inputMode="numeric"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder={copy.phonePlaceholder}
                className="w-full rounded-xl border border-saffron-200 bg-cream/60 pl-10 pr-4 py-2.5 text-sm text-ink outline-none focus:border-saffron-500 focus:bg-white focus:ring-2 focus:ring-saffron-100"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 py-3 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
          >
            <span>{copy.submit}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export interface SradhaArpanReviewProps {
  offerings: Array<ChadhavaOffering & { _id?: string }>;
  quantities: Record<string, number>;
  devoteeName: string;
  devoteePhone: string;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onEditContact: () => void;
  onBack: () => void;
}

export function SradhaArpanReviewView({
  offerings,
  quantities,
  devoteeName,
  devoteePhone,
  onIncrement,
  onDecrement,
  onEditContact,
  onBack,
}: SradhaArpanReviewProps) {
  const router = useRouter();
  const { locale } = useI18n();
  const { openLoginModal } = useLoginModal();
  const { coupons } = useCatalog();

  const [couponDrawerOpen, setCouponDrawerOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [sessionUser, setSessionUser] = useState<UserProfile | null>(null);
  const [useWallet, setUseWallet] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    let active = true;
    const loadSessionUser = async () => {
      try {
        const token = getDevoteeToken();
        const res = await fetch("/api/users/me", {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!active) return;
        if (res.ok) {
          const data = (await res.json().catch(() => null)) as {
            authenticated?: boolean;
            user?: UserProfile;
          } | null;
          if (data?.authenticated && data.user) {
            setSessionUser(data.user);
            return;
          }
        }
        setSessionUser(null);
      } catch {
        // ignore network issues
      }
    };
    void loadSessionUser();
    window.addEventListener("devotee-session-changed", loadSessionUser);
    window.addEventListener("devotee-auth-changed", loadSessionUser);
    return () => {
      active = false;
      window.removeEventListener("devotee-session-changed", loadSessionUser);
      window.removeEventListener("devotee-auth-changed", loadSessionUser);
    };
  }, []);

  const selectedItems = useMemo(() => {
    return offerings
      .map((item) => {
        const id = item.id || item._id || "";
        const qty = id ? quantities[id] || 0 : 0;
        return { item, id, qty };
      })
      .filter((entry) => entry.qty > 0);
  }, [offerings, quantities]);

  const totalCount = selectedItems.reduce((sum, e) => sum + e.qty, 0);
  const subtotal = selectedItems.reduce((sum, e) => sum + e.item.price * e.qty, 0);

  const confirmedCount = useMemo(() => {
    if (sessionUser?.bookings) {
      return sessionUser.bookings.filter((b) => b.status === "confirmed").length;
    }
    const existing = getUsers().find((u) => u.phone === devoteePhone);
    return existing ? existing.bookings.filter((b) => b.status === "confirmed").length : 0;
  }, [sessionUser, devoteePhone]);

  const discount = appliedCoupon
    ? couponDiscount(appliedCoupon, subtotal, coupons)
    : 0;
  const netAfterCoupon = Math.max(subtotal - discount, 0);
  const walletBalance = sessionUser?.walletBalance ?? 0;
  const walletApplied = calculateWalletRedemption(netAfterCoupon, walletBalance, useWallet);
  const finalTotal = Math.max(Math.round((netAfterCoupon - walletApplied) * 100) / 100, 0);

  const handleApplyCoupon = (codeOverride?: string) => {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) return;
    const problem = couponProblem(
      code,
      { phone: devoteePhone, price: subtotal, poojaTitle: "Sradha Arpan" },
      coupons,
      confirmedCount
    );
    if (problem) {
      setAppliedCoupon(null);
      setCouponFeedback({ ok: false, text: problem });
      return;
    }
    setCouponInput(code);
    setAppliedCoupon(code);
    setCouponFeedback({ ok: true, text: `Coupon ${code} applied!` });
  };

  const finalizeBookingAndRedirect = async (params: {
    bookingId: string;
    authenticatedUser: UserProfile;
    method: "razorpay" | "wallet" | "simulated";
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
  }) => {
    const todayIso = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const addonsPayload = selectedItems.map(({ item, id, qty }) => ({
      id,
      name: item.name,
      price: item.price,
      quantity: qty,
      emoji: item.emoji,
      category: item.category,
      itemType: item.type || "chadhava",
    }));

    const bookingRecord: BookingRecord = {
      bookingId: params.bookingId,
      poojaSlug: "sradha-arpan",
      poojaTitle:
        addonsPayload.length === 1
          ? addonsPayload[0].name
          : `Sradha Arpan (${totalCount} Offerings)`,
      ritualType: "temple",
      date: todayIso,
      time: "Sacred Muhurat",
      panditName: "Temple Acharya",
      reason: `Sradha Arpan Offering for ${devoteeName}`,
      packageTier: "chadhava",
      gotra: params.authenticatedUser.gotra || "Kashyap",
      familyMembers: [devoteeName],
      amount: finalTotal,
      discount,
      couponCode: appliedCoupon ?? null,
      walletUsed: walletApplied || undefined,
      addonCount: totalCount,
      addons: addonsPayload,
      createdAt: new Date().toISOString(),
      status: "confirmed",
      paymentMethod: params.method,
      razorpayOrderId: params.razorpayOrderId,
      razorpayPaymentId: params.razorpayPaymentId,
      razorpaySignature: params.razorpaySignature,
    };

    const res = await submitBooking({
      name: devoteeName,
      phone: devoteePhone,
      gotra: params.authenticatedUser.gotra || "Kashyap",
      city: params.authenticatedUser.city || "India",
      email: params.authenticatedUser.email || "",
      ritualType: "temple",
      walletUsed: walletApplied,
      payment: {
        method: params.method,
        razorpayOrderId: params.razorpayOrderId,
        razorpayPaymentId: params.razorpayPaymentId,
        razorpaySignature: params.razorpaySignature,
      },
      booking: bookingRecord,
    });

    if (!res.ok) {
      setIsProcessing(false);
      setPaymentError(res.error || "Could not complete your offering. Please try again.");
      return;
    }

    router.push(`/booking/${encodeURIComponent(params.bookingId)}?phone=${encodeURIComponent(devoteePhone)}`);
  };

  const executePayment = async (authenticatedUser: UserProfile) => {
    setPaymentError("");
    setIsProcessing(true);

    const bookingId = "SK" + Math.random().toString(36).slice(2, 8).toUpperCase();
    const addonsInput = selectedItems.map(({ id, qty }) => ({ id, quantity: qty }));

    try {
      const orderResult = await createRazorpayOrderRemote({
        poojaSlug: "sradha-arpan",
        addons: addonsInput,
        couponCode: appliedCoupon,
        phone: devoteePhone,
        checkoutAmount: finalTotal,
        useWallet: walletApplied > 0,
        walletAmount: walletApplied > 0 ? walletApplied : undefined,
      });

      if (orderResult.paidByWallet) {
        await finalizeBookingAndRedirect({
          bookingId,
          authenticatedUser,
          method: "wallet",
        });
        return;
      }

      if (orderResult.configured && orderResult.orderId && orderResult.keyId) {
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          setIsProcessing(false);
          setPaymentError("Razorpay could not load. Please check your internet connection.");
          return;
        }
        const Rzp = (window as unknown as { Razorpay: new (o: object) => { open: () => void } }).Razorpay;
        if (!Rzp) {
          setIsProcessing(false);
          setPaymentError("Razorpay checkout is unavailable right now.");
          return;
        }

        const rzp = new Rzp({
          key: orderResult.keyId,
          amount: orderResult.amount,
          currency: orderResult.currency || "INR",
          order_id: orderResult.orderId,
          name: "templepujasewa",
          description: "Sradha Arpan Sacred Offering",
          prefill: {
            name: devoteeName,
            contact: devoteePhone,
          },
          theme: { color: "#047857" },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
              setPaymentError("Payment was cancelled. You can retry whenever ready.");
            },
          },
          handler: async (response: {
            razorpay_payment_id?: string;
            razorpay_order_id?: string;
            razorpay_signature?: string;
          }) => {
            if (
              !response.razorpay_payment_id ||
              !response.razorpay_order_id ||
              !response.razorpay_signature
            ) {
              setIsProcessing(false);
              setPaymentError("Payment verification details were missing.");
              return;
            }
            await finalizeBookingAndRedirect({
              bookingId,
              authenticatedUser,
              method: "razorpay",
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          },
        });
        rzp.open();
        return;
      }

      if (orderResult.error) {
        setIsProcessing(false);
        setPaymentError(orderResult.error);
        return;
      }

      // Simulated fallback when Razorpay keys are not configured
      await finalizeBookingAndRedirect({
        bookingId,
        authenticatedUser,
        method: "simulated",
      });
    } catch (err: unknown) {
      setIsProcessing(false);
      setPaymentError(
        err instanceof Error ? err.message : "Payment could not be started. Please try again."
      );
    }
  };

  const handleProceedClick = async () => {
    setPaymentError("");

    // Re-check live authentication from /api/users/me
    let currentUser = sessionUser;
    if (!currentUser) {
      try {
        const token = getDevoteeToken();
        const res = await fetch("/api/users/me", {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = (await res.json().catch(() => null)) as {
            authenticated?: boolean;
            user?: UserProfile;
          } | null;
          if (data?.authenticated && data.user) {
            currentUser = data.user;
            setSessionUser(data.user);
          }
        }
      } catch {
        // fallback to login modal
      }
    }

    if (!currentUser) {
      openLoginModal({
        initialPhone: devoteePhone,
        title: locale === "hi" ? "अर्पण पूरा करने के लिए लॉगिन करें" : "Login to Proceed to Payment",
        subtitle:
          locale === "hi"
            ? "पेमेंट और दर्शन प्रमाण सुरक्षित रखने के लिए कृपया साइन इन करें।"
            : "Sign in so your Sradha Arpan receipt & darshan proof are saved to your account.",
        onSuccess: (loggedInUser) => {
          setSessionUser(loggedInUser);
          void executePayment(loggedInUser);
        },
      });
      return;
    }

    await executePayment(currentUser);
  };

  const labels =
    locale === "hi"
      ? {
          reviewTitle: "बुकिंग की समीक्षा करें",
          whatsappNote: "आपका व्हाट्सएप नंबर",
          edit: "बदलें",
          applyCoupon: "कूपन कोड लागू करें",
          billDetails: "बिल विवरण",
          totalAmount: "कुल राशि",
          walletUse: "वॉलेट बैलेंस उपयोग करें",
        }
      : {
          reviewTitle: "Review Booking",
          whatsappNote: "Your WhatsApp Number",
          edit: "Edit",
          applyCoupon: "Apply Coupon",
          billDetails: "Bill details",
          totalAmount: "Total Amount",
          walletUse: "Use Sacred Wallet",
        };

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-28">
      {/* Top Review Header */}
      <div className="flex items-center gap-3 border-b border-saffron-200/80 pb-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to offerings"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-saffron-200 bg-white text-ink hover:bg-saffron-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
          {labels.reviewTitle}
        </h2>
      </div>

      {/* Selected Offerings + WhatsApp Card */}
      <div className="overflow-hidden rounded-2xl border border-saffron-200/90 bg-white shadow-card">
        <div className="divide-y divide-saffron-100">
          {selectedItems.map(({ item, id, qty }) => {
            const title = getLocalizedOfferingName(item, locale);
            const desc = getLocalizedOfferingDescription(item, locale);
            const tag =
              getLocalizedOfferingBadge(item, locale) ||
              getLocalizedOfferingCategory(item, locale) ||
              "Sradha Arpan";

            return (
              <div key={id} className="p-4 sm:p-5 space-y-2.5">
                <span className="text-[11px] font-bold text-rose-700 block">
                  {tag}
                </span>
                <h3 className="font-display text-sm sm:text-base font-bold text-ink">
                  {title}
                </h3>
                {desc && (
                  <p className="text-xs text-ink-soft leading-relaxed">{desc}</p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <span className="font-display text-base font-extrabold text-ink">
                    {formatINR(item.price)}
                  </span>
                  <div className="inline-flex items-center rounded-lg bg-emerald-700 text-white shadow-xs overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onDecrement(id)}
                      aria-label={`Decrease ${title}`}
                      className="px-2.5 py-1.5 hover:bg-emerald-800 transition-colors cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[24px] text-center text-xs font-bold tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onIncrement(id)}
                      aria-label={`Increase ${title}`}
                      className="px-2.5 py-1.5 hover:bg-emerald-800 transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* WhatsApp + Devotee Contact Row */}
        <div className="flex items-center justify-between gap-2 border-t border-saffron-100 bg-cream/40 px-4 py-3 text-xs">
          <div className="flex items-center gap-2 min-w-0 text-ink">
            <MessageCircle className="h-4 w-4 text-emerald-600 shrink-0" />
            <span className="font-semibold truncate">
              +91 {devoteePhone} ({devoteeName})
            </span>
            <span className="text-ink-soft hidden sm:inline">
              • {labels.whatsappNote}
            </span>
          </div>
          <button
            type="button"
            onClick={onEditContact}
            className="inline-flex items-center gap-1 font-bold text-ink-soft hover:text-saffron-700 shrink-0 cursor-pointer"
          >
            <Pencil className="h-3 w-3" />
            <span>{labels.edit}</span>
          </button>
        </div>
      </div>

      {/* Apply Coupon Row */}
      <div className="rounded-2xl border border-saffron-200 bg-amber-50/40 overflow-hidden">
        <button
          type="button"
          onClick={() => setCouponDrawerOpen((prev) => !prev)}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left cursor-pointer hover:bg-amber-50/80 transition-colors"
        >
          <span className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-ink">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-saffron-600 text-white">
              <Percent className="h-3.5 w-3.5" />
            </span>
            <span>
              {appliedCoupon ? `Applied: ${appliedCoupon} (-${formatINR(discount)})` : labels.applyCoupon}
            </span>
          </span>
          <ChevronRight
            className={`h-4 w-4 text-ink-soft transition-transform ${
              couponDrawerOpen ? "rotate-90" : ""
            }`}
          />
        </button>

        {couponDrawerOpen && (
          <div className="border-t border-saffron-200/70 bg-white px-4 py-3 space-y-2.5">
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 rounded-xl border border-saffron-200 px-3 py-2 text-xs font-semibold uppercase outline-none focus:border-saffron-500"
              />
              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponInput("");
                    setCouponFeedback(null);
                  }}
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleApplyCoupon()}
                  className="rounded-xl bg-saffron-600 px-4 py-2 text-xs font-bold text-white hover:bg-saffron-700"
                >
                  Apply
                </button>
              )}
            </div>
            {couponFeedback && (
              <p
                className={`text-[11px] font-medium ${
                  couponFeedback.ok ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {couponFeedback.text}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Wallet Redemption (if logged in with balance) */}
      {walletBalance > 0 && (
        <label className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 cursor-pointer">
          <span className="flex items-center gap-2 text-xs font-bold text-emerald-900">
            <Wallet className="h-4 w-4 text-emerald-700" />
            <span>
              {labels.walletUse} ({formatINR(walletBalance)})
            </span>
          </span>
          <input
            type="checkbox"
            checked={useWallet}
            onChange={(e) => setUseWallet(e.target.checked)}
            className="h-4 w-4 rounded border-emerald-400 text-emerald-700 focus:ring-emerald-600"
          />
        </label>
      )}

      {/* Bill Details */}
      <div className="rounded-2xl border border-saffron-200/80 bg-white p-4 sm:p-5 space-y-3 shadow-2xs">
        <h3 className="font-display text-sm font-bold text-ink">
          {labels.billDetails}
        </h3>

        <div className="space-y-2 text-xs text-ink-soft">
          {selectedItems.map(({ item, id, qty }) => (
            <div key={id} className="flex items-center justify-between gap-3">
              <span className="truncate">
                {getLocalizedOfferingName(item, locale)}
                {qty > 1 ? ` × ${qty}` : ""}
              </span>
              <span className="font-semibold text-ink shrink-0">
                {formatINR(item.price * qty)}
              </span>
            </div>
          ))}

          {discount > 0 && (
            <div className="flex items-center justify-between text-emerald-700 font-semibold">
              <span>Coupon Discount ({appliedCoupon})</span>
              <span>-{formatINR(discount)}</span>
            </div>
          )}

          {walletApplied > 0 && (
            <div className="flex items-center justify-between text-emerald-700 font-semibold">
              <span>Sacred Wallet</span>
              <span>-{formatINR(walletApplied)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-dashed border-saffron-200 pt-3 text-sm font-extrabold text-ink">
          <span>{labels.totalAmount}</span>
          <span>{formatINR(finalTotal)}</span>
        </div>
      </div>

      {paymentError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {paymentError}
        </div>
      )}

      <SradhaArpanCheckoutBar
        totalCount={totalCount}
        totalAmount={finalTotal}
        busy={isProcessing}
        onNext={() => void handleProceedClick()}
      />
    </div>
  );
}

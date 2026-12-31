"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BadgeCheck,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  MessageSquare,
  Play,
  Printer,
  Send,
  Star,
  UserRound,
  Video,
} from "lucide-react";
import { saveBookingReview, type BookingRecord } from "@/lib/storage";
import { formatINR } from "@/lib/format";
import { SITE_CONFIG, isHiddenPhoneNumber } from "@/lib/config";
import { getCatalogSiteContent } from "@/lib/catalog";
import type { BookingHolder } from "../types/receipt.types";

interface BookingReceiptProps {
  booking: BookingRecord;
  holder: BookingHolder;
}

const statusStyles: Record<string, string> = {
  confirmed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-600",
  rescheduled: "bg-amber-100 text-amber-700",
  refunded: "bg-indigo-100 text-indigo-700",
};

export default function BookingReceipt({ booking, holder }: BookingReceiptProps) {
  const [, setCopied] = useState(false);
  const [copiedRcpt, setCopiedRcpt] = useState(false);

  // Devotee Rating & Review State
  const [currentRating, setCurrentRating] = useState<number>(booking.rating || 0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState<string>(booking.review || "");
  const [isEditingReview, setIsEditingReview] = useState<boolean>(!booking.rating);
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(
    booking.rating ? "Your review has been recorded. Thank you for your blessings!" : null
  );
  const [reviewError, setReviewError] = useState<string | null>(null);

  const receiptNumber =
    booking.receiptNumber ||
    `RCPT-${booking.createdAt.slice(0, 10).replace(/-/g, "")}-${booking.bookingId.slice(-6).toUpperCase()}`;
  const orderId = booking.razorpayOrderId || `ORD-${booking.bookingId}`;
  const paymentId = booking.upiTransactionId
    ? `UTR-${booking.upiTransactionId}`
    : booking.razorpayPaymentId || "PAY-VERIFIED-SEVA";

  const rawBookingPhone = (booking.contactPhone || holder.phone || "").trim();
  const cleanBookingPhone = rawBookingPhone.replace(/\D/g, "").slice(-10);
  const displayBookingPhone = cleanBookingPhone
    ? `+91 ${cleanBookingPhone}`
    : rawBookingPhone
    ? rawBookingPhone
    : "Not Provided";

  const siteFooter = getCatalogSiteContent()?.footer;
  const cmsPhone =
    siteFooter?.phone &&
    !siteFooter.phone.includes("9988776655") &&
    !siteFooter.phone.includes("998877") &&
    !siteFooter.phone.includes("87653") &&
    !isHiddenPhoneNumber(siteFooter.phone)
      ? siteFooter.phone.trim()
      : "";
  const helplineDisplay =
    cmsPhone ||
    SITE_CONFIG.contact.phoneDisplay ||
    (SITE_CONFIG.contact.phoneRaw ? `+91 ${SITE_CONFIG.contact.phoneRaw}` : "");
  const helplineDigits = helplineDisplay.replace(/[^\d+]/g, "");
  const supportEmail = siteFooter?.email || SITE_CONFIG.contact.email;

  const copyText = async (text: string, isRcpt = false) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard fallback
    }
    if (isRcpt) {
      setCopiedRcpt(true);
      setTimeout(() => setCopiedRcpt(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentRating < 1 || currentRating > 5) {
      setReviewError("Please choose a rating between 1 and 5 stars.");
      return;
    }
    setReviewSubmitting(true);
    setReviewError(null);
    try {
      // 1. Client-side local persistence
      saveBookingReview(booking.bookingId, currentRating, reviewText, holder.phone);

      // 2. Server-side API update
      const res = await fetch(`/api/bookings/${encodeURIComponent(booking.bookingId)}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: currentRating,
          review: reviewText,
          phone: holder.phone,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit review.");
      }

      setReviewSuccess("Thank you! Your sacred experience and rating have been recorded.");
      setIsEditingReview(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error submitting review";
      setReviewError(msg);
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div
      id="receipt-card"
      className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-saffron-100 bg-white shadow-card print:border-none print:shadow-none"
    >
      {/* Receipt header */}
      <div className="relative bg-gradient-to-br from-saffron-500 to-maroon-600 px-5 py-5 sm:px-6 sm:py-5 text-center text-white print:bg-white print:text-ink print:border-b print:border-saffron-500 print:px-4 print:py-2.5">
        <div className="absolute inset-0 opacity-15 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:16px_16px] print:hidden" />
        <div className="flex flex-col items-center print:flex-row print:justify-between print:text-left gap-2">
          <span className="relative inline-flex h-11 sm:h-12 print:h-9 w-auto items-center justify-center rounded-xl bg-white px-3 py-1.5 shadow-card shrink-0">
            <Image
              src="/logo.png"
              alt="templepujasewa"
              width={160}
              height={52}
              priority
              className="h-full w-auto object-contain"
            />
          </span>
          <div>
            <h2 className="relative font-display text-lg sm:text-xl print:text-base font-bold print:text-black">
              Official Pooja Booking Receipt
            </h2>
            <p className="relative text-[11px] text-amber-100/90 print:text-ink-soft">
              templepujasewa · Verified Spiritual Platform
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyText(receiptNumber, true)}
            className="relative inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] font-bold tracking-wider backdrop-blur transition-colors hover:bg-white/25 print:bg-slate-100 print:text-black"
            aria-label="Copy receipt number"
          >
            {receiptNumber}
            {copiedRcpt ? (
              <Check className="h-3 w-3 text-emerald-300 print:text-emerald-700" />
            ) : (
              <Copy className="h-3 w-3 text-white/70 print:text-slate-600" />
            )}
          </button>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-3.5 print:p-3 print:space-y-2">
        {/* Transaction Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5 rounded-2xl border border-saffron-100 bg-cream/40 p-3 print:p-2 print:rounded-lg text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block">
              Booking No. / ID
            </span>
            <span className="font-mono font-bold text-ink">{booking.bookingId}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block">
              Order Ref
            </span>
            <span className="font-mono font-semibold text-ink truncate block">{orderId}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block">
              Payment Date
            </span>
            <span className="font-medium text-ink">
              {new Date(booking.paidAt || booking.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-soft block">
              Payment Status
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
              <Check className="h-3 w-3 text-emerald-600" /> PAID
            </span>
          </div>
        </div>

        {/* Status + Pooja Details */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-saffron-100 pb-3 print:pb-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-saffron-700 block">
              Sacred Ceremony
            </span>
            <h3 className="font-display text-base sm:text-lg print:text-sm font-bold text-ink">
              🪔 {booking.poojaTitle}
            </h3>
            <p className="mt-0.5 text-xs text-ink-soft">
              Scheduled: {booking.date} · {booking.time} · 🙏 {booking.panditName}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
              statusStyles[booking.status] ?? "bg-emerald-100 text-emerald-700"
            }`}
          >
            {booking.status}
          </span>
        </div>

        {booking.reason && (
          <p className="rounded-xl bg-amber-50 px-3.5 py-2 text-xs leading-relaxed text-amber-800 border border-amber-200 print:py-1.5 print:rounded-lg">
            <strong>Intention (Sankalp):</strong> {booking.reason}
          </p>
        )}

        {/* Devotee / Holder Information */}
        <div className="rounded-2xl border border-saffron-100 bg-white p-3.5 sm:p-4 shadow-2xs print:p-2.5 print:rounded-lg">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
            Devotee Details (Sankalp Patra)
          </p>
          <dl className="mt-2 grid gap-2 sm:grid-cols-2 print:grid-cols-2 text-xs">
            <div>
              <dt className="text-ink-soft font-medium">Devotee Name</dt>
              <dd className="font-bold text-ink text-sm mt-0.5">{holder.name}</dd>
            </div>
            <div>
              <dt className="text-ink-soft font-medium">Booking Phone Number</dt>
              <dd className="font-semibold text-ink mt-0.5">{displayBookingPhone}</dd>
            </div>
            <div>
              <dt className="text-ink-soft font-medium">Primary Gotra</dt>
              <dd className="font-semibold text-ink mt-0.5">{holder.gotra || booking.gotra || "Kashyap"}</dd>
            </div>
            <div>
              <dt className="text-ink-soft font-medium">Plan Option</dt>
              <dd className="font-semibold text-ink mt-0.5 capitalize">
                {booking.packageTier === "single"
                  ? "Single Plan (1 Devotee)"
                  : booking.packageTier === "couple"
                  ? "Couple Plan (2 Devotees)"
                  : booking.packageTier === "family"
                  ? `Family Plan (${booking.devotees?.length || "Family"} Members)`
                  : "Standard Plan"}
              </dd>
            </div>
            {booking.address && (
              <div className="sm:col-span-2">
                <dt className="text-ink-soft font-medium">Ritual Location (Devotee Home Address)</dt>
                <dd className="font-semibold text-ink mt-0.5">🏡 {booking.address}</dd>
              </div>
            )}
          </dl>

          {/* Full Devotees List for Couple / Family */}
          {booking.devotees && booking.devotees.length > 1 && (
            <div className="mt-4 pt-3 border-t border-dashed border-saffron-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-saffron-800 block mb-2">
                All Devotees for Vedic Sankalp ({booking.devotees.length}):
              </span>
              <div className="grid gap-2 sm:grid-cols-2">
                {booking.devotees.map((d, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg bg-cream/50 px-3 py-1.5 text-xs border border-saffron-100"
                  >
                    <span className="font-bold text-ink">
                      {i + 1}. {d.name}
                    </span>
                    <span className="rounded bg-saffron-100 px-2 py-0.5 text-[10px] font-semibold text-saffron-900">
                      Gotra: {d.gotra || "Kashyap"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Itemized Chadhavas / Addons */}
        {booking.addons && booking.addons.length > 0 && (() => {
          const chadhavaList = booking.addons.filter(
            (a) =>
              a.itemType === "chadhava" ||
              (!a.itemType &&
                a.category !== "Prasad Seva" &&
                a.category !== "Temple Donation" &&
                a.category !== "Anna Daan" &&
                a.category !== "Sacred Relic")
          );
          const otherAddonList = booking.addons.filter(
            (a) =>
              a.itemType === "addon" ||
              (!a.itemType &&
                (a.category === "Prasad Seva" ||
                  a.category === "Temple Donation" ||
                  a.category === "Anna Daan" ||
                  a.category === "Sacred Relic"))
          );

          return (
            <div className="rounded-2xl border border-saffron-100 bg-cream/30 p-3.5 sm:p-4 space-y-2 text-xs print:p-2.5 print:rounded-lg">
              {chadhavaList.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-saffron-800 flex items-center gap-1">
                    <span>🌸</span> Sacred Chadhavas
                  </p>
                  {chadhavaList.map((addon) => (
                    <div
                      key={addon.id}
                      className="flex justify-between items-center text-ink border-b border-dashed border-saffron-100 pb-1.5 last:border-0 last:pb-0"
                    >
                      <span>
                        {addon.emoji || "🌸"} {addon.name}{" "}
                        <span className="text-ink-soft font-mono">
                          x{addon.quantity}
                        </span>
                      </span>
                      <span className="font-semibold">
                        {formatINR(addon.price * addon.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {otherAddonList.length > 0 && (
                <div className="space-y-1.5 pt-1 border-t border-saffron-200/60">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                    <span>🍯</span> Other Add-ons & Seva
                  </p>
                  {otherAddonList.map((addon) => (
                    <div
                      key={addon.id}
                      className="flex justify-between items-center text-ink border-b border-dashed border-saffron-100 pb-1.5 last:border-0 last:pb-0"
                    >
                      <span>
                        {addon.emoji || "🍯"} {addon.name}{" "}
                        <span className="text-ink-soft font-mono">
                          x{addon.quantity}
                        </span>
                      </span>
                      <span className="font-semibold">
                        {formatINR(addon.price * addon.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* Sacred Puja Video Recording (if available) */}
        {booking.videos && booking.videos.length > 0 && (
          <div className="no-print rounded-2xl border border-saffron-200 bg-gradient-to-r from-saffron-50 via-amber-50 to-saffron-50 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-900 flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-saffron-500 text-white shadow-xs">
                  <Video className="h-3.5 w-3.5" />
                </span>
                Sacred Puja Video Recording & Darshan
              </span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                ✓ Available
              </span>
            </div>
            <div className="space-y-2">
              {booking.videos.map((vid) => (
                <div
                  key={vid.id}
                  className="rounded-xl border border-saffron-200 bg-white p-3.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink flex items-center gap-1.5">
                      📹 {vid.title}
                    </p>
                    {vid.description && (
                      <p className="text-[11px] text-ink-soft mt-0.5 leading-relaxed">
                        {vid.description}
                      </p>
                    )}
                  </div>
                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-print inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-4 py-2 text-xs font-bold text-white shadow-soft hover:from-saffron-600 hover:to-saffron-700 transition-all"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    Watch Video Recording ↗
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Financial Breakdown Table */}
        <div className="rounded-2xl border border-saffron-100 bg-cream/70 p-3.5 sm:p-4 print:p-2.5 print:rounded-lg">
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
            Payment & Financial Statement
          </p>
          <dl className="mt-2 space-y-1.5 text-xs">
            <div className="flex justify-between text-ink-soft">
              <dt>Pooja Base Seva</dt>
              <dd className="font-medium text-ink">
                {formatINR(
                  booking.amount +
                    booking.discount -
                    (booking.addons
                      ? booking.addons.reduce((sum, a) => sum + a.price * a.quantity, 0)
                      : 0)
                )}
              </dd>
            </div>

            {booking.addons && booking.addons.length > 0 && (
              <div className="flex justify-between text-ink-soft">
                <dt>Total Chadhavas / Add-ons</dt>
                <dd className="font-medium text-ink">
                  +{formatINR(
                    booking.addons.reduce((sum, a) => sum + a.price * a.quantity, 0)
                  )}
                </dd>
              </div>
            )}

            {booking.discount > 0 && booking.couponCode && (
              <div className="flex justify-between font-semibold text-emerald-600">
                <dt>Coupon Savings ({booking.couponCode})</dt>
                <dd>−{formatINR(booking.discount)}</dd>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-saffron-200 pt-2">
              <dt className="font-bold text-ink text-xs sm:text-sm">TOTAL AMOUNT PAID</dt>
              <dd className="font-display text-lg print:text-base font-bold text-saffron-700">
                {formatINR(booking.amount)}
              </dd>
            </div>
          </dl>

          <div className="mt-2.5 pt-2 border-t border-dashed border-saffron-200 flex flex-wrap items-center justify-between text-[11px] text-ink-soft">
            <span>Transaction Ref: <code className="font-mono font-semibold">{paymentId}</code></span>
            <span>
              Mode:{" "}
              {booking.paymentMethod === "upi_qr" || booking.upiTransactionId
                ? "UPI / QR Code"
                : booking.razorpayPaymentId
                ? "Razorpay Online"
                : "Confirmed Seva"}
            </span>
          </div>
        </div>

        {/* Official Footer */}
        <div className="border-t border-saffron-100 pt-2.5 text-center text-[10px] text-ink-soft space-y-1">
          <p className="font-semibold text-ink">
            Thank you for booking your sacred seva with templepujasewa.
          </p>
          {(helplineDisplay || supportEmail) && (
            <p className="text-ink-soft font-medium flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5">
              {helplineDisplay && (
                <span>
                  Customer Care:{" "}
                  <a
                    href={`tel:${helplineDigits || helplineDisplay}`}
                    className="font-bold text-ink underline-offset-2 hover:underline print:no-underline"
                  >
                    {helplineDisplay}
                  </a>
                </span>
              )}
              {supportEmail && (
                <span>
                  Email:{" "}
                  <a
                    href={`mailto:${supportEmail}`}
                    className="font-semibold text-ink underline-offset-2 hover:underline print:no-underline"
                  >
                    {supportEmail}
                  </a>
                </span>
              )}
            </p>
          )}
          <p className="text-ink-soft/70">
            This is an authentic, computer-generated official receipt. No physical signature required.
          </p>
        </div>


        {/* Devotee Rating & Experience Review (Client Feedback Phase 8) */}
        <div className="no-print rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-saffron-50/70 via-white to-amber-50/60 p-6 shadow-soft space-y-4 text-left">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-saffron-500 text-white font-bold text-sm shadow-2xs">
                ⭐
              </span>
              <div>
                <h4 className="font-display text-base font-bold text-ink">
                  Rate Your Sacred Pooja Experience
                </h4>
                <p className="text-xs text-ink-soft">
                  Share your blessings and feedback on the pandit ji recitation and arrangements
                </p>
              </div>
            </div>

            {!isEditingReview && currentRating > 0 && (
              <button
                type="button"
                onClick={() => {
                  setIsEditingReview(true);
                  setReviewSuccess(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-saffron-300 bg-white px-3 py-1.5 text-xs font-semibold text-saffron-800 hover:bg-saffron-50 shadow-2xs transition-all"
              >
                <Edit3 className="h-3.5 w-3.5 text-saffron-600" />
                <span>Edit Review</span>
              </button>
            )}
          </div>

          {reviewSuccess && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 font-medium">
              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{reviewSuccess}</span>
            </div>
          )}

          {reviewError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-medium">
              {reviewError}
            </div>
          )}

          {isEditingReview ? (
            <form onSubmit={handleReviewSubmit} className="space-y-3.5 pt-1">
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">
                  Your Overall Experience (1–5 Stars)
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setCurrentRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 rounded-lg transition-transform hover:scale-110 focus:outline-none"
                      aria-label={`${star} Star`}
                    >
                      <Star
                        className={`h-7 w-7 transition-colors ${
                          (hoverRating || currentRating) >= star
                            ? "fill-amber-400 text-amber-500 drop-shadow-xs"
                            : "fill-transparent text-slate-300 hover:text-amber-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-saffron-900">
                    {hoverRating || currentRating > 0
                      ? `${hoverRating || currentRating} of 5 Stars`
                      : "Tap to rate"}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Written Feedback / Testimonial (Optional)
                </label>
                <textarea
                  rows={3}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  maxLength={1000}
                  placeholder="Share details about the sankalp recitation, audio clarity, and devotee service..."
                  className="w-full rounded-2xl border border-saffron-200 bg-white p-3 text-xs text-ink placeholder:text-slate-400 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-300/50 shadow-2xs"
                />
                <span className="block text-right text-[10px] text-slate-400 mt-0.5">
                  {reviewText.length}/1000 characters
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                {currentRating > 0 && !booking.rating && (
                  <button
                    type="button"
                    onClick={() => setIsEditingReview(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={reviewSubmitting || currentRating === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 hover:from-saffron-600 hover:to-saffron-700 disabled:opacity-50 text-white font-bold px-5 py-2.5 text-xs shadow-soft transition-all"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{reviewSubmitting ? "Submitting..." : "Submit Review"}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="rounded-2xl border border-saffron-100 bg-white p-4 space-y-2">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-5 w-5 ${
                      currentRating >= star
                        ? "fill-amber-400 text-amber-500"
                        : "fill-transparent text-slate-200"
                    }`}
                  />
                ))}
                <span className="ml-2 text-xs font-bold text-ink">
                  {currentRating} out of 5 Stars
                </span>
              </div>
              {reviewText ? (
                <p className="text-xs text-ink-soft italic leading-relaxed">
                  &ldquo;{reviewText}&rdquo;
                </p>
              ) : (
                <p className="text-xs text-slate-400 italic">No written comment provided.</p>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="no-print mt-6 space-y-3">
          <button
            type="button"
            onClick={() => window.print()}
            title="Open the browser print dialog to save this receipt as a PDF"
            className="btn-primary !w-full"
          >
            <Printer className="h-4 w-4" />
            Download / Print PDF Receipt
          </button>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={
                holder.phone
                  ? `/profile?phone=${encodeURIComponent(holder.phone)}`
                  : cleanBookingPhone
                  ? `/profile?phone=${encodeURIComponent(cleanBookingPhone)}`
                  : "/profile"
              }
              className="btn-outline !flex-1"
            >
              <UserRound className="h-4 w-4" />
              View My Devotee Profile
            </Link>
            <Link href="/book/form" className="btn-outline !flex-1">
              <BadgeCheck className="h-4 w-4" />
              Book Another Pooja
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

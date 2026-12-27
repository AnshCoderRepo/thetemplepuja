"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, X, AlertCircle, Clock } from "lucide-react";
import { useBookingModal, useI18n } from "@/components/providers";
import { getProfileCopy } from "@/features/devotees/i18n/profileCopy";
import {
  getIncompleteBookings,
  removeIncompleteBooking,
  type IncompleteBooking,
} from "@/lib/incomplete-booking";
import { formatINR } from "@/lib/format";
import { getDevoteePhone } from "@/lib/storage";
import { getPoojaBannerImage } from "@/lib/data";
import PoojaImage from "./PoojaImage";

export interface ContinueBookingSectionProps {
  phone?: string | null;
  className?: string;
  contained?: boolean;
  defaultExpanded?: boolean;
  limit?: number; // Maximum strips to display (default 4 on home page)
  showAll?: boolean; // When true, displays all drafts without 4-item cutoff
}

export const STORAGE_EXPANDED_KEY = "ttp_continue_booking_expanded";

export default function ContinueBookingSection({
  phone,
  className = "",
  contained = true,
  defaultExpanded: _defaultExpanded = true,
  limit = 4,
  showAll = false,
}: ContinueBookingSectionProps) {
  void _defaultExpanded;
  const { locale } = useI18n();
  const copy = getProfileCopy(locale).drafts;
  const { openBooking, isOpen: isBookingModalOpen } = useBookingModal();
  const [drafts, setDrafts] = useState<IncompleteBooking[]>([]);
  const [mounted, setMounted] = useState(false);

  const refreshDrafts = useCallback(() => {
    const activePhone = phone || getDevoteePhone();
    const list = getIncompleteBookings(activePhone);
    setDrafts(list);
  }, [phone]);

  useEffect(() => {
    setMounted(true);
    refreshDrafts();

    const handleUpdate = () => {
      refreshDrafts();
    };

    window.addEventListener("incomplete-bookings-updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    window.addEventListener("devotee-updated", handleUpdate);

    return () => {
      window.removeEventListener("incomplete-bookings-updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("devotee-updated", handleUpdate);
    };
  }, [refreshDrafts]);

  if (!mounted || drafts.length === 0 || isBookingModalOpen) {
    return null;
  }

  const handleResume = (draft: IncompleteBooking) => {
    openBooking(draft.poojaSlug, draft);
  };

  const handleDismiss = (e: React.MouseEvent, bookingId: string) => {
    e.stopPropagation();
    removeIncompleteBooking(bookingId);
  };

  const effectiveLimit = showAll || !limit || limit <= 0 ? drafts.length : limit;
  const visibleDrafts = drafts.slice(0, effectiveLimit);
  const remainingCount = drafts.length - visibleDrafts.length;

  return (
    <section
      aria-label="Complete Your Booking"
      className={
        contained
          ? `container-px my-2.5 sm:my-3 ${className}`
          : `w-full my-3 ${className}`
      }
    >
      {/* Compact Header Row */}
      <div
        className={`flex items-center justify-between gap-2 mb-1.5 px-0.5 ${
          visibleDrafts.length === 1 ? "w-full sm:max-w-[380px]" : ""
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-saffron-500 to-amber-600 text-[11px] text-white shadow-2xs">
            🪔
          </span>
          <h2 className="font-display text-xs sm:text-sm font-bold text-ink truncate">
            {copy.title}
          </h2>
          <span className="inline-flex items-center rounded-full bg-saffron-100 px-1.5 py-0.5 text-[10px] font-bold text-saffron-900 border border-saffron-200 shrink-0">
            {drafts.length} {drafts.length === 1 ? copy.draftSingular : copy.draftPlural}
          </span>
        </div>

        {remainingCount > 0 && (
          <Link
            href="/profile"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-saffron-700 hover:text-saffron-800 shrink-0"
          >
            <span>+{remainingCount} {copy.more}</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>

      {/* Slim Horizontal Strip(s) - Constrained to Card Width */}
      <div className="flex flex-wrap items-stretch gap-2">
        {visibleDrafts.map((draft, idx) => {
          const isPaymentPending =
            draft.status === "pending_payment" ||
            draft.status === "payment_processing";
          const isPaymentFailed =
            draft.status === "payment_failed" || draft.status === "failed";

          return (
            <div
              key={`${draft.bookingId || "draft"}-${idx}`}
              onClick={() => handleResume(draft)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleResume(draft);
                }
              }}
              aria-label={`Complete booking for ${draft.poojaTitle}`}
              className="group flex w-full sm:w-[360px] md:w-[380px] items-center justify-between gap-2.5 sm:gap-3 rounded-xl border border-saffron-200/90 bg-gradient-to-r from-amber-50/80 via-white to-saffron-50/70 px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-xs hover:border-saffron-400 hover:shadow-sm transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron-400 select-none"
            >
              {/* Left: Mini Thumbnail + Title & Inline Meta */}
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-lg border border-saffron-200/80 bg-slate-900">
                  <PoojaImage
                    src={
                      draft.poojaImageUrl ||
                      getPoojaBannerImage({
                        slug: draft.poojaSlug,
                        title: draft.poojaTitle,
                      })
                    }
                    alt={draft.poojaTitle}
                    fallbackSize="sm"
                    showBrandText={false}
                    fit="cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    title={draft.poojaTitle}
                    className="truncate font-display text-xs sm:text-sm font-bold text-ink group-hover:text-saffron-700 transition-colors"
                  >
                    {draft.poojaTitle}
                  </p>
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-ink-soft truncate mt-0.5">
                    {isPaymentFailed ? (
                      <span className="inline-flex items-center gap-0.5 font-bold text-rose-600 shrink-0">
                        <AlertCircle className="h-2.5 w-2.5" />
                        {copy.paymentFailed}
                      </span>
                    ) : isPaymentPending ? (
                      <span className="inline-flex items-center gap-1 font-bold text-amber-700 shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                        {copy.paymentPending}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 font-semibold text-saffron-800 shrink-0">
                        <Clock className="h-2.5 w-2.5 text-saffron-600" />
                        {copy.step} {draft.step || 1}/4
                      </span>
                    )}
                    <span className="text-saffron-300">•</span>
                    <span className="font-extrabold text-ink shrink-0">
                      {formatINR(draft.amount)}
                    </span>
                    {draft.templeName && (
                      <>
                        <span className="hidden sm:inline text-saffron-300">•</span>
                        <span className="hidden sm:inline truncate">
                          {draft.templeName}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Compact Continue Button + Dismiss */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleResume(draft);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-saffron-500 to-saffron-600 hover:from-saffron-600 hover:to-saffron-700 text-white px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                >
                  <span>
                    {isPaymentPending || isPaymentFailed ? copy.payNow : copy.continueBtn}
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={(e) => handleDismiss(e, draft.bookingId)}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-ink-soft/70 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                  title={copy.dismissDraft}
                  aria-label={copy.dismissDraft}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

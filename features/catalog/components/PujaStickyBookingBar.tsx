"use client";

import { useEffect, useState } from "react";
import { Sparkles, ShieldCheck } from "lucide-react";
import { useBookingModal, useI18n } from "@/components/providers";
import type { Pooja } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { trackBookingStart } from "@/lib/meta-pixel";

interface PujaStickyBookingBarProps {
  pooja: Pooja;
  pujaTitle: string;
}

export default function PujaStickyBookingBar({
  pooja,
  pujaTitle,
}: PujaStickyBookingBarProps) {
  const { openBooking } = useBookingModal();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show when scrolled past 400px
      if (window.scrollY > 400) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleBook = () => {
    trackBookingStart({
      content_name: pooja.title,
      content_ids: [pooja.slug],
      value: pooja.price,
      currency: "INR",
    });
    openBooking(pooja.slug);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Quick Booking Bar"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-saffron-300 bg-white/95 px-4 py-3 backdrop-blur-md shadow-2xl transition-all duration-300"
    >
      <div className="container-px mx-auto flex max-w-5xl items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-saffron-800 truncate">
            <Sparkles className="h-3 w-3 text-saffron-600 shrink-0" />
            <span className="truncate">{pujaTitle}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base sm:text-lg font-extrabold text-slate-950">
              {formatINR(pooja.price)}
            </span>
            <span className="text-[10px] text-ink-soft hidden min-[400px]:inline">
              all samagri included
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleBook}
            className="btn-primary text-xs sm:text-sm font-bold !py-2.5 !px-3.5 sm:!px-6 whitespace-nowrap shadow-sm"
          >
            {pooja.ctaText || "Book Puja Now"}
          </button>
        </div>
      </div>
    </aside>
  );
}

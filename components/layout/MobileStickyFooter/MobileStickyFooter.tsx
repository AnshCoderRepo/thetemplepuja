"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Home } from "lucide-react";
import { useBookingModal, useI18n } from "@/components/providers";
import { SITE_CONFIG } from "@/lib/config";
import { shouldRenderPublicHeader } from "@/lib/public-header";
import { cn } from "@/lib/utils";

const LABELS: Record<
  string,
  { puja: string; sradhaArpan: string; home: string; blogs: string; temples: string }
> = {
  en: {
    puja: "Puja",
    sradhaArpan: "Sradha Arpan",
    home: "Home",
    blogs: "Blogs",
    temples: "Temples",
  },
  hi: {
    puja: "पूजा",
    sradhaArpan: "श्रद्धा अर्पण",
    home: "होम",
    blogs: "ब्लॉग",
    temples: "मंदिर",
  },
  te: {
    puja: "పూజ",
    sradhaArpan: "శ్రద్ధా అర్పణ",
    home: "హోమ్",
    blogs: "బ్లాగ్స్",
    temples: "దేవాలయాలు",
  },
  ta: {
    puja: "பூஜை",
    sradhaArpan: "ஸ்ரத்தா அர்ப்பண்",
    home: "முகப்பு",
    blogs: "வலைப்பதிவு",
    temples: "கோவில்கள்",
  },
};

/** Sacred Kalash / Diya Puja icon (PoojaKaro-style line art) */
function PujaThaliIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3c1.6 1.8 2.2 3.3 1.4 4.8a1.9 1.9 0 0 1-2.8 0C9.8 6.3 10.4 4.8 12 3Z" />
      <path d="M5 13c0 3.3 3.1 6 7 6s7-2.7 7-6H5Z" />
      <path d="M3.5 13h17" />
      <path d="M8 21h8" />
    </svg>
  );
}

/** Sacred Lotus / Arpan offering icon (PoojaKaro-style line art) */
function SradhaArpanIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 4c2.2 2.4 3 5.2 2.4 8-.8 1.5-1.6 2.3-2.4 2.8-.8-.5-1.6-1.3-2.4-2.8C9 9.2 9.8 6.4 12 4Z" />
      <path d="M9.6 12C7.4 10.5 5.2 10.2 3.5 11c.4 2.8 2.4 5 5.6 5.6" />
      <path d="M14.4 12c2.2-1.5 4.4-1.8 6.1-1-.4 2.8-2.4 5-5.6 5.6" />
      <path d="M6 19.5c3.5 1 8.5 1 12 0" />
    </svg>
  );
}

/** Sacred Temple Shikhara with flag icon (PoojaKaro-style line art) */
function TempleMandirIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3v3" />
      <path d="M12 3l3.2 1.2L12 5.4" />
      <path d="M9 9l3-3 3 3" />
      <path d="M7 13l2-4h6l2 4" />
      <path d="M5 20v-7h14v7" />
      <path d="M10 20v-4a2 2 0 0 1 4 0v4" />
      <path d="M3 20h18" />
    </svg>
  );
}

export default function MobileStickyFooter() {
  const pathname = usePathname();
  const { locale } = useI18n();
  const { isOpen: isBookingModalOpen } = useBookingModal();
  const [hasPageStickyBar, setHasPageStickyBar] = useState(false);

  useEffect(() => {
    const checkPageStickyBar = () => {
      const bookingBar = document.getElementById("book-now-sticky-bar");
      const quickBar = document.querySelector(
        'aside[aria-label="Quick Booking Bar"]'
      );

      const isBookingBarVisible = Boolean(
        bookingBar &&
          bookingBar.getAttribute("aria-hidden") !== "true" &&
          !bookingBar.classList.contains("translate-y-full") &&
          !bookingBar.classList.contains("pointer-events-none")
      );

      const isQuickBarVisible = Boolean(quickBar);
      setHasPageStickyBar(isBookingBarVisible || isQuickBarVisible);
    };

    checkPageStickyBar();
    window.addEventListener("scroll", checkPageStickyBar, { passive: true });
    window.addEventListener("resize", checkPageStickyBar, { passive: true });

    const observer = new MutationObserver(checkPageStickyBar);
    observer.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
    });

    return () => {
      window.removeEventListener("scroll", checkPageStickyBar);
      window.removeEventListener("resize", checkPageStickyBar);
      observer.disconnect();
    };
  }, [pathname]);

  if (!shouldRenderPublicHeader(pathname) || isBookingModalOpen) {
    return null;
  }

  const labels = LABELS[locale] || LABELS.en;

  const isPujaActive =
    pathname === "/puja" ||
    pathname?.startsWith("/puja/") ||
    pathname === "/book" ||
    pathname?.startsWith("/book/") ||
    pathname?.startsWith("/pooja/");
  const isSradhaArpanActive =
    pathname === "/sradha-arpan" ||
    pathname?.startsWith("/sradha-arpan/") ||
    pathname === "/shadra-arpan";
  const isHomeActive = pathname === "/" || pathname === "";
  const isBlogsActive = pathname === "/blog" || pathname?.startsWith("/blog/");
  const isTemplesActive =
    pathname === "/temples" || pathname?.startsWith("/temples/");

  return (
    <nav
      id="mobile-sticky-footer"
      aria-label="Mobile Navigation"
      aria-hidden={hasPageStickyBar}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-saffron-200/90 bg-white/95 backdrop-blur-md shadow-[0_-6px_24px_rgba(92,26,18,0.10)] pb-[env(safe-area-inset-bottom,0px)] transition-transform duration-300 md:hidden",
        hasPageStickyBar
          ? "translate-y-full pointer-events-none"
          : "translate-y-0"
      )}
    >
      <div
        className={cn(
          "grid h-16",
          SITE_CONFIG.features.showSradhaArpan ? "grid-cols-5" : "grid-cols-4"
        )}
      >
        {/* 1. Puja */}
        <Link
          href="/puja"
          prefetch={true}
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 text-[9.5px] sm:text-[10.5px] tracking-tight font-semibold transition-colors",
            isPujaActive
              ? "text-saffron-700 font-bold"
              : "text-ink-soft hover:text-saffron-700"
          )}
        >
          {isPujaActive && (
            <span className="absolute top-0 inset-x-3 h-0.5 rounded-b-full bg-saffron-600" />
          )}
          <span
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-xl transition-colors",
              isPujaActive ? "bg-saffron-100 text-saffron-700" : ""
            )}
          >
            <PujaThaliIcon className="h-[19px] w-[19px]" />
          </span>
          <span className="leading-none whitespace-nowrap truncate max-w-full px-0.5">
            {labels.puja}
          </span>
        </Link>

        {/* 2. Sradha Arpan (Hidden when showSradhaArpan is false) */}
        {SITE_CONFIG.features.showSradhaArpan && (
          <Link
            href="/sradha-arpan"
            prefetch={true}
            className={cn(
              "relative flex flex-col items-center justify-center gap-1 text-[9.5px] sm:text-[10.5px] tracking-tight font-semibold transition-colors",
              isSradhaArpanActive
                ? "text-saffron-700 font-bold"
                : "text-ink-soft hover:text-saffron-700"
            )}
          >
            {isSradhaArpanActive && (
              <span className="absolute top-0 inset-x-3 h-0.5 rounded-b-full bg-saffron-600" />
            )}
            <span
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-xl transition-colors",
                isSradhaArpanActive
                  ? "bg-saffron-100 text-saffron-700"
                  : "text-saffron-600"
              )}
            >
              <SradhaArpanIcon className="h-[19px] w-[19px]" />
            </span>
            <span className="leading-none whitespace-nowrap truncate max-w-full px-0.5">
              {labels.sradhaArpan}
            </span>
          </Link>
        )}

        {/* 3. Home (Center) */}
        <Link
          href="/"
          prefetch={true}
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 text-[9.5px] sm:text-[10.5px] tracking-tight font-semibold transition-colors",
            isHomeActive
              ? "text-saffron-700 font-bold"
              : "text-ink-soft hover:text-saffron-700"
          )}
        >
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border transition-all",
              isHomeActive
                ? "border-saffron-500 bg-gradient-to-br from-saffron-500 to-saffron-600 text-white shadow-sm"
                : "border-saffron-200 bg-saffron-50/70 text-saffron-700"
            )}
          >
            <Home className="h-[17px] w-[17px]" />
          </span>
          <span className="leading-none whitespace-nowrap truncate max-w-full px-0.5">
            {labels.home}
          </span>
        </Link>

        {/* 4. Blogs */}
        <Link
          href="/blog"
          prefetch={true}
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 text-[9.5px] sm:text-[10.5px] tracking-tight font-semibold transition-colors",
            isBlogsActive
              ? "text-saffron-700 font-bold"
              : "text-ink-soft hover:text-saffron-700"
          )}
        >
          {isBlogsActive && (
            <span className="absolute top-0 inset-x-3 h-0.5 rounded-b-full bg-saffron-600" />
          )}
          <span
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-xl transition-colors",
              isBlogsActive ? "bg-saffron-100 text-saffron-700" : ""
            )}
          >
            <BookOpen className="h-[18px] w-[18px]" />
          </span>
          <span className="leading-none whitespace-nowrap truncate max-w-full px-0.5">
            {labels.blogs}
          </span>
        </Link>

        {/* 5. Temples */}
        <Link
          href="/temples"
          prefetch={true}
          className={cn(
            "relative flex flex-col items-center justify-center gap-1 text-[9.5px] sm:text-[10.5px] tracking-tight font-semibold transition-colors",
            isTemplesActive
              ? "text-saffron-700 font-bold"
              : "text-ink-soft hover:text-saffron-700"
          )}
        >
          {isTemplesActive && (
            <span className="absolute top-0 inset-x-3 h-0.5 rounded-b-full bg-saffron-600" />
          )}
          <span
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-xl transition-colors",
              isTemplesActive ? "bg-saffron-100 text-saffron-700" : ""
            )}
          >
            <TempleMandirIcon className="h-[19px] w-[19px]" />
          </span>
          <span className="leading-none whitespace-nowrap truncate max-w-full px-0.5">
            {labels.temples}
          </span>
        </Link>
      </div>
    </nav>
  );
}

/**
 * Google Analytics 4 (GA4) Client Tracking Utility
 * Provides privacy-compliant, zero-PII event tracking for TemplePujaSewa.
 */

export const getGaMeasurementId = (): string =>
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
  process.env.NEXT_PUBLIC_GA_TRACKING_ID ||
  "";

export const GA_MEASUREMENT_ID = getGaMeasurementId();

// Global declaration for TypeScript to recognize gtag
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (
      command: "config" | "event" | "js" | "set",
      targetIdOrEventName: string | Date,
      params?: Record<string, unknown>
    ) => void;
  }
}

/**
 * Checks whether analytics tracking is permitted.
 * - Disables tracking on server-side.
 * - Disables tracking on /admin dashboard to avoid polluting marketing analytics.
 */
export function isAnalyticsAllowed(): boolean {
  if (typeof window === "undefined" || !window.location) return false;
  const path = window.location.pathname || "";
  if (path.startsWith("/admin")) {
    return false;
  }
  return true;
}

/**
 * Safe invocation of window.gtag
 */
function safeGtag(
  command: "event" | "config",
  eventNameOrTarget: string,
  params?: Record<string, unknown>
): void {
  if (!isAnalyticsAllowed()) return;
  const id = getGaMeasurementId();
  if (!id && !window.gtag) return;

  if (typeof window.gtag === "function") {
    window.gtag(command, eventNameOrTarget, params);
  }
}

/**
 * Track route change / pageview in GA4
 */
export const pageview = (url: string): void => {
  if (!isAnalyticsAllowed()) return;
  const id = getGaMeasurementId();
  if (!id) return;
  safeGtag("config", id, {
    page_path: url,
    page_location: typeof window !== "undefined" && window.location ? window.location.href : url,
  });
};

/**
 * Generic GA4 Event tracking
 */
export const trackEvent = (
  eventName: string,
  params: Record<string, unknown> = {}
): void => {
  safeGtag("event", eventName, params);
};

/**
 * Track Puja or Temple View (view_item)
 * Zero PII: sends only public catalog identifiers and standard price.
 */
export const trackPujaView = (item: {
  slug: string;
  title: string;
  category?: string;
  price?: number;
}): void => {
  trackEvent("view_item", {
    currency: "INR",
    value: item.price || 0,
    items: [
      {
        item_id: item.slug,
        item_name: item.title,
        item_category: item.category || "Puja Service",
        price: item.price || 0,
      },
    ],
  });
};

/**
 * Track Booking CTA Click (select_item)
 */
export const trackBookingCtaClick = (item: {
  slug: string;
  title: string;
  location?: string;
}): void => {
  trackEvent("select_item", {
    item_list_name: "Puja Catalog",
    items: [
      {
        item_id: item.slug,
        item_name: item.title,
        item_location_id: item.location || "Temple",
      },
    ],
  });
};

/**
 * Track Checkout Start (begin_checkout)
 */
export const trackCheckoutStart = (details: {
  slug: string;
  title: string;
  packagePrice: number;
}): void => {
  trackEvent("begin_checkout", {
    currency: "INR",
    value: details.packagePrice,
    items: [
      {
        item_id: details.slug,
        item_name: details.title,
        price: details.packagePrice,
      },
    ],
  });
};

/**
 * Track Successful Payment / Dakshina (purchase)
 * Note: Never includes devotee names, gotra, personal mobile numbers or emails.
 */
export const trackPaymentSuccess = (details: {
  bookingId: string;
  slug: string;
  title: string;
  amount: number;
  paymentMethod: "upi_qr" | "razorpay";
}): void => {
  trackEvent("purchase", {
    transaction_id: details.bookingId,
    value: details.amount,
    currency: "INR",
    payment_type: details.paymentMethod,
    items: [
      {
        item_id: details.slug,
        item_name: details.title,
        price: details.amount,
      },
    ],
  });
};

/**
 * Track Payment Failure (exception)
 */
export const trackPaymentFailure = (details: {
  reason: string;
  slug?: string;
  amount?: number;
}): void => {
  trackEvent("exception", {
    description: details.reason,
    fatal: false,
    item_id: details.slug || "unknown",
    value: details.amount || 0,
  });
};

import type { AdminTab } from "@/features/admin/types/admin.types";

export function normalizeAdminTab(section?: string | null): AdminTab {
  if (!section) return "analytics";
  const s = section.toLowerCase().trim();
  if (s === "analytics" || s === "dashboard" || s === "overview") return "analytics";
  if (s === "poojas" || s === "pujas" || s === "puja" || s === "catalog") return "poojas";
  if (s === "festivals" || s === "events") return "festivals";
  if (s === "temples" || s === "temple") return "temples";
  if (s === "blogs" || s === "blog" || s === "articles" || s === "article") return "blogs";
  if (s === "bookings" || s === "booking") return "bookings";
  if (s === "orders" || s === "order" || s === "payments") return "orders";
  if (s === "refunds" || s === "refund" || s === "approvals" || s === "refund-approvals") return "refunds";
  if (
    s === "devotees" ||
    s === "devotee" ||
    s === "users" ||
    s === "customers" ||
    s === "profiles"
  ) {
    return "devotees";
  }
  if (
    s === "chatbot" ||
    s === "ai" ||
    s === "ai-guide" ||
    s === "ai-chatbot" ||
    s === "training"
  ) {
    return "chatbot";
  }
  if (s === "dates" || s === "muhurats" || s === "muhurat") return "dates";
  if (s === "coupons" || s === "coupon" || s === "discounts") return "coupons";
  if (s === "addons" || s === "addon" || s === "chadhava" || s === "sradha" || s === "sradha-arpan" || s === "offerings" || s === "chadhava-offerings") return "addons";
  if (s === "gallery" || s === "our-gallery" || s === "photos" || s === "videos" || s === "media") return "gallery";
  if (s === "testimonials" || s === "reviews" || s === "feedback") return "testimonials";
  if (s === "faq" || s === "faqs" || s === "questions" || s === "help" || s === "help-center") return "faq";
  if (s === "cms" || s === "content" || s === "website-content" || s === "site-content") return "cms";
  if (s === "account" || s === "settings" || s === "profile") return "account";
  return "analytics";
}

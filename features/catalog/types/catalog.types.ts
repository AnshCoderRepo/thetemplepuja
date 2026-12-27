import type {
  Coupon,
  FestivalEvent,
  Pooja,
  PoojaDate,
  Temple,
  UpcomingEventSpec,
  Testimonial,
  SradhaArpanCampaign,
} from "@/lib/data";
import type { PlatformSettings } from "@/lib/chatbot-types";
import type { SiteContent } from "@/lib/cms-types";

export interface ResolvedCatalog {
  poojas: Pooja[];
  events: UpcomingEventSpec[];
  festivals: FestivalEvent[];
  coupons: Record<string, Coupon>;
  poojaDates: PoojaDate[];
  temples: Temple[];
  allTemples?: Temple[];
  platformSettings?: PlatformSettings;
  siteContent?: SiteContent;
  testimonials?: Testimonial[];
  sradhaArpanCampaigns?: SradhaArpanCampaign[];
}

export type CatalogSection =
  | "poojas"
  | "events"
  | "festivals"
  | "coupons"
  | "poojaDates"
  | "temples"
  | "testimonials"
  | "sradhaArpanCampaigns";

import { defaultAddons, type Addon, type Coupon, type FestivalEvent, type Pooja, type PoojaDate, type Temple, type UpcomingEventSpec, type Testimonial, type FaqItem, type SradhaArpanCampaign } from "./data";
import type { BlogPost } from "./blog-data";
import type { UserProfile } from "./storage";
import type { RefundRequest } from "./refund-types";
import type {
  ChatbotKnowledgeEntry,
  ChatbotSettings,
  PlatformSettings,
} from "./chatbot-types";
import { DEFAULT_GALLERY_ITEMS, type GalleryItem } from "./gallery-types";
import type { SiteContent } from "./cms-types";

export interface CatalogOverrides {
  poojas?: Pooja[];
  events?: UpcomingEventSpec[];
  festivals?: FestivalEvent[];
  coupons?: Record<string, Coupon>;
  poojaDates?: PoojaDate[];
  temples?: Temple[];
  blogs?: BlogPost[];
  chatbotKnowledge?: ChatbotKnowledgeEntry[];
  chatbotSettings?: ChatbotSettings;
  platformSettings?: PlatformSettings;
  testimonials?: Testimonial[];
  faqs?: FaqItem[];
  siteContent?: SiteContent;
  sradhaArpanCampaigns?: SradhaArpanCampaign[];
}

export interface AdminCreds {
  email: string;
  passwordHash: string;
}

export interface PujaSessionVideo {
  _id?: string;
  id: string;
  poojaSlug: string;
  poojaTitle: string;
  date: string;
  videoUrl: string;
  title: string;
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface StandalonePackage {
  _id?: string;
  id: string;
  name: string;
  hindiName?: string;
  teluguName?: string;
  tamilName?: string;
  price: number;
  originalPrice?: number;
  description?: string;
  hindiDescription?: string;
  teluguDescription?: string;
  tamilDescription?: string;
  features?: string[];
  devoteeLimit?: number;
  badge?: string;
  status: "draft" | "active";
  attachedPoojaSlugs: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface PersistenceStore {
  getCatalogOverrides(): Promise<CatalogOverrides>;
  saveCatalogOverrides(overrides: CatalogOverrides): Promise<void>;
  clearCatalogOverrides(
    sections: (
      | "poojas"
      | "events"
      | "festivals"
      | "coupons"
      | "poojaDates"
      | "temples"
      | "blogs"
      | "chatbotKnowledge"
      | "chatbotSettings"
      | "platformSettings"
      | "testimonials"
      | "faqs"
      | "siteContent"
      | "sradhaArpanCampaigns"
    )[]
  ): Promise<void>;
  getAdminCreds(): Promise<AdminCreds>;
  saveAdminCreds(email: string, passwordHash: string): Promise<void>;
  /** token -> expiry timestamp */
  getSessions(): Promise<Record<string, number>>;
  saveSessions(sessions: Record<string, number>): Promise<void>;
  /** Atomic per-token session operations (prevents deleteMany/insertMany races) */
  getSessionExpiry?(token: string): Promise<number | null>;
  saveSession?(token: string, expiresAt: number): Promise<void>;
  deleteSession?(token: string): Promise<void>;
  /** Devotee profiles + bookings — one document/entry per devotee. */
  getUsers(): Promise<UserProfile[]>;
  findUserByPhone(phone: string): Promise<UserProfile | undefined>;
  findUserById(id: string): Promise<UserProfile | undefined>;
  findUserByEmail?(email: string): Promise<UserProfile | undefined>;
  findUserByGoogleUid?(uid: string): Promise<UserProfile | undefined>;
  /** Create or fully replace one devotee's document. */
  saveUser(user: UserProfile): Promise<void>;
  /** Permanently remove one devotee. Returns true when a doc was removed. */
  deleteUserById(id: string): Promise<boolean>;
  /** Approval-based refund requests */
  getRefundRequests(): Promise<RefundRequest[]>;
  findRefundRequestById(id: string): Promise<RefundRequest | undefined>;
  saveRefundRequest(req: RefundRequest): Promise<void>;
  /** Independent Add-on management */
  getAddons(): Promise<Addon[]>;
  findAddonById(id: string): Promise<Addon | undefined>;
  saveAddon(addon: Addon): Promise<void>;
  deleteAddon(id: string): Promise<boolean>;
  /** Our Gallery media management */
  getGalleryItems(): Promise<GalleryItem[]>;
  findGalleryItemById(id: string): Promise<GalleryItem | undefined>;
  saveGalleryItem(item: GalleryItem): Promise<void>;
  deleteGalleryItem(id: string): Promise<boolean>;
  /** Puja Session Ceremony Videos */
  getPujaVideos(): Promise<PujaSessionVideo[]>;
  findPujaVideoById(id: string): Promise<PujaSessionVideo | undefined>;
  savePujaVideo(video: PujaSessionVideo): Promise<void>;
  deletePujaVideo(id: string): Promise<boolean>;
  /** Standalone Draft & Reusable Packages */
  getStandalonePackages(): Promise<StandalonePackage[]>;
  findStandalonePackageById(id: string): Promise<StandalonePackage | undefined>;
  saveStandalonePackage(pkg: StandalonePackage): Promise<void>;
  deleteStandalonePackage(id: string): Promise<boolean>;
}

/** In-memory store — data lives for the lifetime of the process only. */
export function createMemoryStore(): PersistenceStore {
  let overrides: CatalogOverrides = {};
  let creds: AdminCreds = { email: "", passwordHash: "" };
  let sessions: Record<string, number> = {};
  let users: UserProfile[] = [];
  let refundRequests: RefundRequest[] = [];
  let addons: Addon[] = defaultAddons.map((a) => ({ ...a }));
  let galleryItems: GalleryItem[] = DEFAULT_GALLERY_ITEMS.map((g) => ({ ...g }));
  let pujaVideos: PujaSessionVideo[] = [];
  let standalonePackages: StandalonePackage[] = [];

  // Mirrors the MongoDB store's saveUser semantics: phone-keyed, appending
  // only bookings that aren't already on the devotee, so concurrent saves on
  // the same phone merge instead of duplicating the profile.
  const saveUser = (user: UserProfile): void => {
    const cleanPhone = user.phone.trim();
    const byIdIdx = users.findIndex((u) => u.id === user.id);
    const byPhone =
      byIdIdx >= 0
        ? byIdIdx
        : cleanPhone
        ? users.findIndex((u) => u.phone === cleanPhone)
        : -1;
    if (byPhone >= 0) {
      const existing = users[byPhone];
      if (cleanPhone) existing.phone = cleanPhone;
      const existingIds = new Set(existing.bookings.map((b) => b.bookingId));
      for (const b of user.bookings) {
        if (!existingIds.has(b.bookingId)) existing.bookings.push(b);
        else {
          // Already known booking — take the incoming (possibly mutated:
          // cancelled / rescheduled / refunded) version.
          const i = existing.bookings.findIndex((x) => x.bookingId === b.bookingId);
          existing.bookings[i] = b;
        }
      }
      existing.name = user.name;
      existing.gotra = user.gotra;
      existing.city = user.city;
      existing.email = user.email;
      if (user.passwordHash) existing.passwordHash = user.passwordHash;
      if (user.generatedPassword) existing.generatedPassword = user.generatedPassword;
      if (user.videos) existing.videos = user.videos;
      if (typeof user.walletBalance === "number") existing.walletBalance = user.walletBalance;
      if (Array.isArray(user.walletTransactions)) existing.walletTransactions = user.walletTransactions;
      if (typeof user.isActivated === "boolean") existing.isActivated = user.isActivated;
      if (user.status) existing.status = user.status;
      if (user.activatedAt) existing.activatedAt = user.activatedAt;
      if (user.role) existing.role = user.role;
      if (user.entitlements) existing.entitlements = user.entitlements;
      if (user.googleUid) existing.googleUid = user.googleUid;
      if ("photoUrl" in user) existing.photoUrl = user.photoUrl || undefined;
      if (user.authProvider) existing.authProvider = user.authProvider;
      return;
    }
    const byId = users.findIndex((u) => u.id === user.id);
    if (byId >= 0) users[byId] = user;
    else users.push(user);
  };

  return {
    async getCatalogOverrides() {
      return overrides;
    },
    async saveCatalogOverrides(o) {
      overrides = { ...overrides, ...o };
    },
    async clearCatalogOverrides(sections) {
      const next: CatalogOverrides = {};
      for (const [k, v] of Object.entries(overrides)) {
        if (!sections.includes(k as (typeof sections)[number])) {
          (next as Record<string, unknown>)[k] = v;
        }
      }
      overrides = next;
    },
    async getAdminCreds() {
      return creds;
    },
    async saveAdminCreds(email, passwordHash) {
      creds = { email, passwordHash };
    },
    async getSessions() {
      return sessions;
    },
    async saveSessions(s) {
      sessions = s;
    },
    async getUsers() {
      return users;
    },
    async findUserByPhone(phone) {
      const p = phone.trim();
      const p10 = p.replace(/\D/g, "").slice(-10);
      return users.find((u) => {
        if (u.phone === p) return true;
        const u10 = u.phone.replace(/\D/g, "").slice(-10);
        return p10 && u10 && p10 === u10;
      });
    },
    async findUserById(id) {
      return users.find((u) => u.id === id);
    },
    async findUserByEmail(email) {
      const target = email.trim().toLowerCase();
      if (!target) return undefined;
      return users.find((u) => (u.email || "").trim().toLowerCase() === target);
    },
    async findUserByGoogleUid(uid) {
      const target = uid.trim();
      if (!target) return undefined;
      return users.find((u) => u.googleUid === target);
    },
    async saveUser(user) {
      saveUser(user);
    },
    async deleteUserById(id) {
      const before = users.length;
      users = users.filter((u) => u.id !== id);
      return users.length !== before;
    },
    async getRefundRequests() {
      return [...refundRequests];
    },
    async findRefundRequestById(id) {
      return refundRequests.find((r) => r.id === id);
    },
    async saveRefundRequest(req) {
      const idx = refundRequests.findIndex((r) => r.id === req.id);
      if (idx >= 0) refundRequests[idx] = req;
      else refundRequests.unshift(req);
    },
    async getAddons() {
      return [...addons];
    },
    async findAddonById(id: string) {
      return addons.find((a) => a._id === id || a.id === id);
    },
    async saveAddon(addon: Addon) {
      const id = addon._id || addon.id;
      const clean: Addon = {
        ...addon,
        _id: id,
        id,
        updatedAt: new Date().toISOString(),
      };
      if (!clean.createdAt) clean.createdAt = new Date().toISOString();
      const idx = addons.findIndex((a) => a._id === id || a.id === id);
      if (idx >= 0) addons[idx] = clean;
      else addons.push(clean);
    },
    async deleteAddon(id: string) {
      const before = addons.length;
      addons = addons.filter((a) => a._id !== id && a.id !== id);
      return addons.length !== before;
    },
    async getGalleryItems() {
      return [...galleryItems].sort((a, b) => a.displayOrder - b.displayOrder);
    },
    async findGalleryItemById(id: string) {
      return galleryItems.find((g) => g._id === id || g.id === id);
    },
    async saveGalleryItem(item: GalleryItem) {
      const id = item._id || item.id;
      const clean: GalleryItem = {
        ...item,
        _id: id,
        id,
        updatedAt: new Date().toISOString(),
      };
      if (!clean.createdAt) clean.createdAt = new Date().toISOString();
      const idx = galleryItems.findIndex((g) => g._id === id || g.id === id);
      if (idx >= 0) galleryItems[idx] = clean;
      else galleryItems.push(clean);
    },
    async deleteGalleryItem(id: string) {
      const before = galleryItems.length;
      galleryItems = galleryItems.filter((g) => g._id !== id && g.id !== id);
      return galleryItems.length !== before;
    },
    async getPujaVideos() {
      return [...pujaVideos].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    },
    async findPujaVideoById(id: string) {
      return pujaVideos.find((v) => v._id === id || v.id === id);
    },
    async savePujaVideo(video: PujaSessionVideo) {
      const id = video._id || video.id;
      const clean: PujaSessionVideo = {
        ...video,
        _id: id,
        id,
        updatedAt: new Date().toISOString(),
      };
      if (!clean.createdAt) clean.createdAt = new Date().toISOString();
      const idx = pujaVideos.findIndex((v) => v._id === id || v.id === id);
      if (idx >= 0) pujaVideos[idx] = clean;
      else pujaVideos.push(clean);
    },
    async deletePujaVideo(id: string) {
      const before = pujaVideos.length;
      pujaVideos = pujaVideos.filter((v) => v._id !== id && v.id !== id);
      return pujaVideos.length !== before;
    },
    async getStandalonePackages() {
      return [...standalonePackages].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    },
    async findStandalonePackageById(id: string) {
      return standalonePackages.find((p) => p._id === id || p.id === id);
    },
    async saveStandalonePackage(pkg: StandalonePackage) {
      const id = pkg._id || pkg.id;
      const clean: StandalonePackage = {
        ...pkg,
        _id: id,
        id,
        updatedAt: new Date().toISOString(),
      };
      if (!clean.createdAt) clean.createdAt = new Date().toISOString();
      const idx = standalonePackages.findIndex((p) => p._id === id || p.id === id);
      if (idx >= 0) standalonePackages[idx] = clean;
      else standalonePackages.push(clean);
    },
    async deleteStandalonePackage(id: string) {
      const before = standalonePackages.length;
      standalonePackages = standalonePackages.filter((p) => p._id !== id && p.id !== id);
      return standalonePackages.length !== before;
    },
  };
}

// JSON-file persistence — used as the fallback tier when MongoDB Atlas is not
// configured or unreachable, so local admin edits still survive restarts.
import fs from "fs";
import path from "path";
import type {
  AdminCreds,
  CatalogOverrides,
  PersistenceStore,
  PujaSessionVideo,
  StandalonePackage,
} from "./persistence";
import type { UserProfile } from "./storage";
import type { RefundRequest } from "./refund-types";
import type { Addon } from "./data";
import { DEFAULT_GALLERY_ITEMS, sanitizeGalleryItem, type GalleryItem } from "./gallery-types";

function dataDir(): string {
  return process.env.TTP_DATA_DIR || path.join(process.cwd(), ".data");
}

function file(name: string): string {
  return path.join(dataDir(), name);
}

function readJson<T>(name: string, fallback: T): T {
  try {
    if (!fs.existsSync(file(name))) return fallback;
    return JSON.parse(fs.readFileSync(file(name), "utf8")) as T;
  } catch {
    return fallback;
  }
}

function writeJson(name: string, data: unknown): void {
  fs.mkdirSync(dataDir(), { recursive: true });
  fs.writeFileSync(file(name), JSON.stringify(data, null, 2), "utf8");
}

export function createJsonStore(): PersistenceStore {
  function getUsersFromFile(): UserProfile[] {
    return readJson<UserProfile[]>("users.json", []);
  }

  return {
    async getCatalogOverrides(): Promise<CatalogOverrides> {
      return readJson<CatalogOverrides>("catalog.json", {});
    },
    async saveCatalogOverrides(overrides): Promise<void> {
      writeJson("catalog.json", { ...readJson<CatalogOverrides>("catalog.json", {}), ...overrides });
    },
    async clearCatalogOverrides(sections): Promise<void> {
      const current = readJson<CatalogOverrides>("catalog.json", {});
      const next: CatalogOverrides = {};
      for (const [k, v] of Object.entries(current)) {
        if (!sections.includes(k as (typeof sections)[number])) {
          (next as Record<string, unknown>)[k] = v;
        }
      }
      writeJson("catalog.json", next);
    },
    async getAdminCreds(): Promise<AdminCreds> {
      return readJson<AdminCreds>("admin.json", { email: "", passwordHash: "" });
    },
    async saveAdminCreds(email, passwordHash): Promise<void> {
      writeJson("admin.json", { email, passwordHash });
    },
    async getSessions(): Promise<Record<string, number>> {
      return readJson<Record<string, number>>("sessions.json", {});
    },
    async saveSessions(sessions): Promise<void> {
      writeJson("sessions.json", sessions);
    },
    async getUsers(): Promise<UserProfile[]> {
      return readJson<UserProfile[]>("users.json", []);
    },
    async findUserByPhone(phone): Promise<UserProfile | undefined> {
      const p = phone.trim();
      const p10 = p.replace(/\D/g, "").slice(-10);
      return getUsersFromFile().find((u) => {
        if (u.phone === p) return true;
        const u10 = u.phone.replace(/\D/g, "").slice(-10);
        return p10 && u10 && p10 === u10;
      });
    },
    async findUserById(id): Promise<UserProfile | undefined> {
      return getUsersFromFile().find((u) => u.id === id);
    },
    async findUserByEmail(email): Promise<UserProfile | undefined> {
      const target = email.trim().toLowerCase();
      if (!target) return undefined;
      return getUsersFromFile().find(
        (u) => (u.email || "").trim().toLowerCase() === target
      );
    },
    async findUserByGoogleUid(uid): Promise<UserProfile | undefined> {
      const target = uid.trim();
      if (!target) return undefined;
      return getUsersFromFile().find((u) => u.googleUid === target);
    },
    async saveUser(user): Promise<void> {
      const users = getUsersFromFile();
      // Phone-keyed merge (mirrors MongoDB) only when phone is non-empty;
      // Google-authenticated accounts without a phone merge by id instead.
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
            const i = existing.bookings.findIndex(
              (x) => x.bookingId === b.bookingId
            );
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
        writeJson("users.json", users);
        return;
      }
      const idx = users.findIndex((u) => u.id === user.id);
      if (idx >= 0) users[idx] = user;
      else users.push(user);
      writeJson("users.json", users);
    },
    async deleteUserById(id): Promise<boolean> {
      const users = getUsersFromFile();
      const next = users.filter((u) => u.id !== id);
      if (next.length === users.length) return false;
      writeJson("users.json", next);
      return true;
    },
    async getRefundRequests(): Promise<RefundRequest[]> {
      return readJson<RefundRequest[]>("refund_requests.json", []);
    },
    async findRefundRequestById(id: string): Promise<RefundRequest | undefined> {
      const list = readJson<RefundRequest[]>("refund_requests.json", []);
      return list.find((r) => r.id === id);
    },
    async saveRefundRequest(req: RefundRequest): Promise<void> {
      const list = readJson<RefundRequest[]>("refund_requests.json", []);
      const idx = list.findIndex((r) => r.id === req.id);
      if (idx >= 0) list[idx] = req;
      else list.unshift(req);
      writeJson("refund_requests.json", list);
    },
    async getAddons(): Promise<Addon[]> {
      const list = readJson<Addon[]>("addons.json", []);
      return [...list].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    },
    async findAddonById(id: string): Promise<Addon | undefined> {
      const list = await this.getAddons();
      return list.find((a) => a._id === id || a.id === id);
    },
    async saveAddon(addon: Addon): Promise<void> {
      const list = await this.getAddons();
      const id = addon._id || addon.id;
      const idx = list.findIndex((a) => a._id === id || a.id === id);
      const existingCreatedAt = idx >= 0 ? list[idx].createdAt : undefined;
      const clean: Addon = {
        ...addon,
        _id: id,
        id,
        createdAt: addon.createdAt || existingCreatedAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      if (idx >= 0) list[idx] = clean;
      else list.unshift(clean);
      writeJson("addons.json", list);
    },
    async deleteAddon(id: string): Promise<boolean> {
      const list = await this.getAddons();
      const next = list.filter((a) => a._id !== id && a.id !== id);
      if (next.length === list.length) return false;
      writeJson("addons.json", next);
      return true;
    },
    async getGalleryItems(): Promise<GalleryItem[]> {
      const list = readJson<GalleryItem[]>("gallery.json", []);
      if (!list || list.length === 0) {
        writeJson("gallery.json", DEFAULT_GALLERY_ITEMS);
        return [...DEFAULT_GALLERY_ITEMS];
      }
      return list.map(sanitizeGalleryItem).sort((a, b) => a.displayOrder - b.displayOrder);
    },
    async findGalleryItemById(id: string): Promise<GalleryItem | undefined> {
      const list = await this.getGalleryItems();
      return list.find((g) => g._id === id || g.id === id);
    },
    async saveGalleryItem(item: GalleryItem): Promise<void> {
      const list = await this.getGalleryItems();
      const sanitized = sanitizeGalleryItem(item);
      const id = sanitized._id || sanitized.id;
      const clean: GalleryItem = {
        ...sanitized,
        _id: id,
        id,
        updatedAt: new Date().toISOString(),
      };
      if (!clean.createdAt) clean.createdAt = new Date().toISOString();
      const idx = list.findIndex((g) => g._id === id || g.id === id);
      if (idx >= 0) list[idx] = clean;
      else list.push(clean);
      writeJson("gallery.json", list);
    },
    async deleteGalleryItem(id: string): Promise<boolean> {
      const list = await this.getGalleryItems();
      const next = list.filter((g) => g._id !== id && g.id !== id);
      if (next.length === list.length) return false;
      writeJson("gallery.json", next);
      return true;
    },
    async getPujaVideos(): Promise<PujaSessionVideo[]> {
      const list = readJson<PujaSessionVideo[]>("puja_videos.json", []);
      return [...list].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    },
    async findPujaVideoById(id: string): Promise<PujaSessionVideo | undefined> {
      const list = await this.getPujaVideos();
      return list.find((v) => v._id === id || v.id === id);
    },
    async savePujaVideo(video: PujaSessionVideo): Promise<void> {
      const list = await this.getPujaVideos();
      const id = video._id || video.id;
      const clean: PujaSessionVideo = {
        ...video,
        _id: id,
        id,
        updatedAt: new Date().toISOString(),
      };
      if (!clean.createdAt) clean.createdAt = new Date().toISOString();
      const idx = list.findIndex((v) => v._id === id || v.id === id);
      if (idx >= 0) list[idx] = clean;
      else list.push(clean);
      writeJson("puja_videos.json", list);
    },
    async deletePujaVideo(id: string): Promise<boolean> {
      const list = await this.getPujaVideos();
      const next = list.filter((v) => v._id !== id && v.id !== id);
      if (next.length === list.length) return false;
      writeJson("puja_videos.json", next);
      return true;
    },
    async getStandalonePackages(): Promise<StandalonePackage[]> {
      const list = readJson<StandalonePackage[]>("packages.json", []);
      return [...list].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    },
    async findStandalonePackageById(id: string): Promise<StandalonePackage | undefined> {
      const list = await this.getStandalonePackages();
      return list.find((p) => p._id === id || p.id === id);
    },
    async saveStandalonePackage(pkg: StandalonePackage): Promise<void> {
      const list = await this.getStandalonePackages();
      const id = pkg._id || pkg.id;
      const clean: StandalonePackage = {
        ...pkg,
        _id: id,
        id,
        updatedAt: new Date().toISOString(),
      };
      if (!clean.createdAt) clean.createdAt = new Date().toISOString();
      const idx = list.findIndex((p) => p._id === id || p.id === id);
      if (idx >= 0) list[idx] = clean;
      else list.push(clean);
      writeJson("packages.json", list);
    },
    async deleteStandalonePackage(id: string): Promise<boolean> {
      const list = await this.getStandalonePackages();
      const next = list.filter((p) => p._id !== id && p.id !== id);
      if (next.length === list.length) return false;
      writeJson("packages.json", next);
      return true;
    },
  };
}

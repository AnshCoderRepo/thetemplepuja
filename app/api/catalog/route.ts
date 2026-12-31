import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { withEventBookedSeats, isTempleActive, getSradhaArpanCampaignSlug, type Pooja, type Temple, type SradhaArpanCampaign } from "@/lib/data";
import { SITE_CONFIG } from "@/lib/config";
import {
  clearCatalogOverrides,
  getAllUsers,
  getCatalogCacheRevision,
  getResolvedCatalog,
  getStandalonePackages,
  isValidSessionToken,
  saveCatalogOverrides,
  type CatalogOverrideSection,
} from "@/lib/server-store";
import { normalizePoojaSlug, validateAndSanitizePoojaPackages } from "@/lib/package-snapshots";
import { broadcastRealtime } from "@/lib/realtime";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SECTIONS: CatalogOverrideSection[] = [
  "poojas",
  "events",
  "festivals",
  "coupons",
  "poojaDates",
  "temples",
  "blogs",
  "chatbotKnowledge",
  "chatbotSettings",
  "platformSettings",
  "testimonials",
  "faqs",
  "siteContent",
  "sradhaArpanCampaigns",
];

function bearerToken(req: NextRequest): string | null {
  const header = req.headers.get("authorization");
  if (header) {
    const token = header.replace(/^Bearer\s+/i, "").trim();
    if (token) return token;
  }
  const altHeader = req.headers.get("x-admin-token")?.trim();
  if (altHeader) return altHeader;
  return req.nextUrl.searchParams.get("token")?.trim() || null;
}

import { registerDataUrl } from "@/lib/media-cache";

let cachedPublicPayload: any = null;
let cachedPublicTimestamp = 0;
let cachedAdminPayload: any = null;
let cachedAdminTimestamp = 0;
let cachedRevision = -1;
const CATALOG_CACHE_TTL_MS = 60 * 1000; // 60 seconds

function invalidateCatalogApiCache(): void {
  cachedPublicPayload = null;
  cachedPublicTimestamp = 0;
  cachedAdminPayload = null;
  cachedAdminTimestamp = 0;
  cachedRevision = -1;
}

export async function GET(req: NextRequest) {
  const token = bearerToken(req);
  const isAdmin = token ? await isValidSessionToken(token) : false;
  const url = new URL(req.url);
  const includeInactive =
    isAdmin || url.searchParams.get("admin") === "1" || url.searchParams.get("all") === "1";

  const now = Date.now();
  const currentRev = getCatalogCacheRevision();
  if (includeInactive && cachedAdminPayload && cachedRevision === currentRev && now - cachedAdminTimestamp < CATALOG_CACHE_TTL_MS) {
    return NextResponse.json(cachedAdminPayload, {
      headers: {
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
      },
    });
  }

  if (!includeInactive && cachedPublicPayload && cachedRevision === currentRev && now - cachedPublicTimestamp < CATALOG_CACHE_TTL_MS) {
    return NextResponse.json(cachedPublicPayload, {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=120, stale-while-revalidate=300",
      },
    });
  }

  const catalog = await getResolvedCatalog();
  // Attach confirmed-seat counts per event so the home page and admin show
  // live, cross-device availability (remaining = capacity − confirmed seats,
  // so cancellations free a seat automatically on the next fetch).
  const users = await getAllUsers();
  const bookings = users.flatMap((u) => u.bookings);
  const allPackages = await getStandalonePackages();
  const activePackages = allPackages.filter((p) => p.status === "active");

  // Normalize base64 image strings to fast, cached binary URLs
  const allTemples = catalog.temples.map((t) => ({
    ...t,
    image: registerDataUrl(t.image) || t.image,
    gallery: t.gallery?.map((img) => registerDataUrl(img) || img),
  }));

  const activeTemplesList = allTemples.filter(isTempleActive);

  // Public visitors only receive active temples.
  // Admins receive all temples (active + inactive) so they can view and manage inactive temples.
  const publicTemples = activeTemplesList;

  const poojas = catalog.poojas.map((p) => ({
    ...p,
    imageUrl: registerDataUrl(p.imageUrl) || p.imageUrl,
  }));

  const mapCreativeBanners = (
    items?: NonNullable<NonNullable<typeof catalog.siteContent>["pageCreatives"]>["puja"]
  ) =>
    Array.isArray(items)
      ? items.map((item) => ({
          ...item,
          imageUrl: registerDataUrl(item.imageUrl) || item.imageUrl,
        }))
      : undefined;

  const siteContent = catalog.siteContent
    ? {
        ...catalog.siteContent,
        sradhaArpan: catalog.siteContent.sradhaArpan
          ? {
              ...catalog.siteContent.sradhaArpan,
              bannerImage:
                registerDataUrl(catalog.siteContent.sradhaArpan.bannerImage) ||
                catalog.siteContent.sradhaArpan.bannerImage,
            }
          : undefined,
        pageCreatives: catalog.siteContent.pageCreatives
          ? {
              puja: mapCreativeBanners(catalog.siteContent.pageCreatives.puja),
              temples: mapCreativeBanners(catalog.siteContent.pageCreatives.temples),
              blog: mapCreativeBanners(catalog.siteContent.pageCreatives.blog),
            }
          : undefined,
        footer: catalog.siteContent.footer
          ? {
              ...catalog.siteContent.footer,
              phone:
                catalog.siteContent.footer.phone?.includes("9988776655") ||
                catalog.siteContent.footer.phone?.includes("87653")
                  ? SITE_CONFIG.contact.phoneDisplay
                  : catalog.siteContent.footer.phone,
              whatsappNumber:
                catalog.siteContent.footer.whatsappNumber?.includes("9988776655") ||
                catalog.siteContent.footer.whatsappNumber?.includes("87653")
                  ? SITE_CONFIG.contact.whatsappNumber
                  : catalog.siteContent.footer.whatsappNumber,
            }
          : undefined,
      }
    : undefined;

  const allSradhaArpanCampaigns = (catalog.sradhaArpanCampaigns || []).map((c) => ({
    ...c,
    image: registerDataUrl(c.image) || c.image,
    images: c.images?.map((img) => registerDataUrl(img) || img),
  }));
  const publicSradhaArpanCampaigns = allSradhaArpanCampaigns.filter((c) => c.active !== false);

  const publicPayload = {
    ...catalog,
    siteContent: siteContent || catalog.siteContent,
    temples: publicTemples,
    allTemples,
    poojas,
    packages: activePackages,
    sradhaArpanCampaigns: publicSradhaArpanCampaigns,
    events: withEventBookedSeats(catalog.events, bookings),
  };

  const adminPayload = {
    ...catalog,
    siteContent: siteContent || catalog.siteContent,
    temples: allTemples,
    allTemples,
    poojas,
    packages: allPackages,
    sradhaArpanCampaigns: allSradhaArpanCampaigns,
    events: withEventBookedSeats(catalog.events, bookings),
  };

  cachedPublicPayload = publicPayload;
  cachedPublicTimestamp = now;
  cachedAdminPayload = adminPayload;
  cachedAdminTimestamp = now;
  cachedRevision = currentRev;

  if (includeInactive) {
    return NextResponse.json(adminPayload, {
      headers: {
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
      },
    });
  }

  return NextResponse.json(publicPayload, {
    headers: {
      "Cache-Control": "public, max-age=60, s-maxage=120, stale-while-revalidate=300",
    },
  });
}

export async function POST(req: NextRequest) {
  const token = bearerToken(req);
  if (!(await isValidSessionToken(token))) {
    return NextResponse.json(
      { error: "Unauthorized — please sign in again." },
      { status: 401 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  // Reset sections (e.g. { reset: ["poojas"] })
  if (Array.isArray(body.reset)) {
    const sections = body.reset.filter(
      (s): s is CatalogOverrideSection =>
        SECTIONS.includes(s as CatalogOverrideSection)
    );
    await clearCatalogOverrides(sections);
  }

  // Save sections (e.g. { poojas: [...], blogs: [...] })
  const overrides: Record<string, unknown> = {};
  for (const s of SECTIONS) {
    if (body[s] !== undefined) overrides[s] = body[s];
  }

  // Validate and sanitize poojas (Enforcing Temple Puja vs Home Puja & Master Package Snapshot rules)
  if (Array.isArray(overrides.poojas)) {
    const currentCatalog = await getResolvedCatalog();
    const currentTemples = Array.isArray(overrides.temples)
      ? (overrides.temples as Temple[])
      : currentCatalog.temples;
    const masterPackages = await getStandalonePackages();
    const existingBySlug = new Map<string, Pooja>();
    for (const ep of currentCatalog.poojas || []) {
      existingBySlug.set(normalizePoojaSlug(ep.slug), ep);
    }

    const newlyCreatedPoojas: Pooja[] = [];
    const existingSanitizedPoojas: Pooja[] = [];
    for (const p of overrides.poojas as Pooja[]) {
      const isHome = p.type === "home";
      const sanitizedType: "temple" | "home" = isHome ? "home" : "temple";
      const existingPooja = existingBySlug.get(normalizePoojaSlug(p.slug));
      const isBrandNew = !existingPooja && existingBySlug.size > 0;
      const resolvedCreatedAt = existingPooja
        ? (p.createdAt || existingPooja.createdAt)
        : (p.createdAt || new Date().toISOString());

      let sanitizedPackages = undefined;
      if (Array.isArray(p.packages)) {
        const pkgRes = validateAndSanitizePoojaPackages({
          poojaTitle: p.title || p.slug || "Untitled Pooja",
          poojaSlug: p.slug || "",
          incomingPackages: p.packages,
          existingPackages: existingPooja?.packages || [],
          masterPackages,
        });
        if (!pkgRes.ok) {
          return NextResponse.json(
            { ok: false, error: pkgRes.error },
            { status: 400 }
          );
        }
        sanitizedPackages = pkgRes.packages;
      }

      if (isHome) {
        // Home Puja: In-person doorstep visit, MUST NOT have temple associations
        const homeRecord: Pooja = {
          ...p,
          type: sanitizedType,
          createdAt: resolvedCreatedAt,
          packages: sanitizedPackages,
          templeId: undefined,
          templeSlug: undefined,
          templeName: undefined,
          templeSlugs: [],
        };
        if (isBrandNew) newlyCreatedPoojas.push(homeRecord);
        else existingSanitizedPoojas.push(homeRecord);
        continue;
      }

      // Temple Puja: validate temple reference against active Temple Management
      let resolvedTempleId = p.templeId ? String(p.templeId).trim() : undefined;
      let resolvedTempleSlug = p.templeSlug ? String(p.templeSlug).trim() : undefined;
      let resolvedTempleName = p.templeName ? String(p.templeName).trim() : undefined;

      const matched = currentTemples.find((t) => {
        const tid = t._id ? String(t._id) : "";
        return (
          (resolvedTempleId &&
            ((tid && tid === resolvedTempleId) ||
              (t.id && String(t.id) === resolvedTempleId) ||
              t.slug === resolvedTempleId)) ||
          (resolvedTempleSlug && t.slug === resolvedTempleSlug) ||
          (Array.isArray(p.templeSlugs) &&
            p.templeSlugs.some((ts) => ts === t.slug || (tid && ts === tid))) ||
          (resolvedTempleName &&
            (t.name.toLowerCase() === resolvedTempleName.toLowerCase() ||
              (t.hindiName && t.hindiName.toLowerCase() === resolvedTempleName.toLowerCase())))
        );
      });

      if (matched) {
        resolvedTempleId = matched._id ? String(matched._id) : (matched.id || matched.slug);
        resolvedTempleSlug = matched.slug;
        resolvedTempleName = matched.name;
      }

      const cleanImageUrl = registerDataUrl(p.imageUrl) || p.imageUrl;

      const templeRecord: Pooja = {
        ...p,
        imageUrl: cleanImageUrl,
        type: sanitizedType,
        createdAt: resolvedCreatedAt,
        packages: sanitizedPackages,
        templeId: resolvedTempleId || undefined,
        templeSlug: resolvedTempleSlug || undefined,
        templeName: resolvedTempleName || undefined,
        templeSlugs: resolvedTempleSlug
          ? [resolvedTempleSlug]
          : Array.isArray(p.templeSlugs) && p.templeSlugs.length > 0
          ? p.templeSlugs.filter(Boolean)
          : undefined,
      };
      if (isBrandNew) newlyCreatedPoojas.push(templeRecord);
      else existingSanitizedPoojas.push(templeRecord);
    }
    overrides.poojas = [...newlyCreatedPoojas, ...existingSanitizedPoojas];
  }

  // Validate and sanitize temples if provided
  if (Array.isArray(overrides.temples)) {
    overrides.temples = (overrides.temples as Temple[]).map((t) => ({
      ...t,
      active: typeof t.active === "boolean" ? t.active : isTempleActive(t),
      image: registerDataUrl(t.image) || t.image,
      gallery: t.gallery?.map((img) => registerDataUrl(img) || img),
    }));
  }

  // Validate and sanitize blogs if provided
  if (Array.isArray(overrides.blogs)) {
    overrides.blogs = overrides.blogs.map((b: any) => {
      const cleanSlug = String(b.slug || "")
        .toLowerCase()
        .trim()
        .replace(/[^\w-]/g, "")
        .replace(/--+/g, "-");
      const cleanTitle = String(b.title || "")
        .replace(/<[^>]*>?/gm, "")
        .trim();
      return {
        ...b,
        imageUrl: registerDataUrl(b.imageUrl) || b.imageUrl,
        slug: cleanSlug,
        title: cleanTitle,
        status: b.status === "draft" || b.status === "archived" ? b.status : "published",
        updatedAt: new Date().toISOString(),
      };
    }).filter((b: any) => b.title && b.slug);
  }

  // Validate and sanitize sradhaArpanCampaigns if provided
  if (Array.isArray(overrides.sradhaArpanCampaigns)) {
    overrides.sradhaArpanCampaigns = (overrides.sradhaArpanCampaigns as SradhaArpanCampaign[])
      .map((c) => {
        const cleanTitle = String(c.title || "").trim();
        const cleanSlug = getSradhaArpanCampaignSlug({
          slug: c.slug,
          id: c.id,
          title: cleanTitle,
        });
        const cleanImages = Array.isArray(c.images)
          ? Array.from(
              new Set(
                c.images
                  .map((img) => String(img || "").trim())
                  .filter(Boolean)
                  .map((img) => registerDataUrl(img) || img)
              )
            )
          : undefined;
        return {
          ...c,
          id: String(c.id || `arpan-${cleanSlug}-${Date.now().toString(36)}`).trim(),
          slug: cleanSlug,
          title: cleanTitle,
          image: c.image ? registerDataUrl(c.image) || c.image : undefined,
          images: cleanImages && cleanImages.length > 0 ? cleanImages : undefined,
          active: c.active !== false,
          offeringIds: Array.isArray(c.offeringIds)
            ? Array.from(new Set(c.offeringIds.map((oid) => String(oid).trim()).filter(Boolean)))
            : [],
          createdAt: c.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      })
      .filter((c) => c.title && c.slug)
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  }

  // Validate and sanitize faqs if provided
  if (Array.isArray(overrides.faqs)) {
    overrides.faqs = overrides.faqs
      .map((f: any, idx: number) => {
        const cleanQ = String(f.q || "").trim();
        const cleanA = String(f.a || "").trim();
        return {
          id: f.id || `faq-${Date.now()}-${idx}`,
          q: cleanQ,
          a: cleanA,
          hindiQ: f.hindiQ ? String(f.hindiQ).trim() : undefined,
          hindiA: f.hindiA ? String(f.hindiA).trim() : undefined,
          teluguQ: f.teluguQ ? String(f.teluguQ).trim() : undefined,
          teluguA: f.teluguA ? String(f.teluguA).trim() : undefined,
          tamilQ: f.tamilQ ? String(f.tamilQ).trim() : undefined,
          tamilA: f.tamilA ? String(f.tamilA).trim() : undefined,
          order: typeof f.order === "number" ? f.order : idx + 1,
          active: f.active !== false,
        };
      })
      .filter((f: any) => f.q && f.a);
  }

  if (Object.keys(overrides).length > 0) {
    try {
      await saveCatalogOverrides(
        overrides as Parameters<typeof saveCatalogOverrides>[0]
      );
    } catch (err) {
      console.error("[api/catalog] Failed to save catalog overrides:", err);
      return NextResponse.json(
        { ok: false, error: "Failed to persist catalog changes to storage." },
        { status: 500 }
      );
    }
  }

  // Clear in-memory catalog cache so new changes take effect immediately
  invalidateCatalogApiCache();

  // Revalidate Next.js cache so SSR pages and landing page update immediately
  try {
    revalidatePath("/", "layout");
    revalidatePath("/book");
    revalidatePath("/book/[service]", "page");
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    revalidatePath("/temples");
    revalidatePath("/temples/[slug]", "page");
    revalidatePath("/sradha-arpan");
    revalidatePath("/sradha-arpan/[slug]", "page");
  } catch {
    // Ignore during test/standalone execution
  }

  // Instantly notify all connected user frontend tabs and devices via SSE
  const affectedSections = [
    ...(Array.isArray(body.reset) ? body.reset : []),
    ...Object.keys(overrides),
  ].join(",");

  broadcastRealtime({
    type: "catalog_updated",
    section: affectedSections || "catalog",
  });

  return NextResponse.json({ ok: true, catalog: await getResolvedCatalog() });
}

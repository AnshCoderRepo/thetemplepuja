import { NextRequest, NextResponse } from "next/server";
import {
  findAddonById,
  getAllAddons,
  getResolvedCatalog,
  isValidSessionToken,
  saveAddon,
  deleteAddon,
  saveCatalogOverrides,
} from "@/lib/server-store";
import type { Addon } from "@/lib/data";
import { broadcastRealtime } from "@/lib/realtime";

export const dynamic = "force-dynamic";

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

/**
 * GET /api/admin/addons
 * Returns all add-ons with their active status, fixed prices, and which pujas they are assigned to.
 * Also returns totalPoojas and availablePoojas list for admin assignment UI.
 */
export async function GET(req: NextRequest) {
  const token = bearerToken(req);
  if (!(await isValidSessionToken(token))) {
    return NextResponse.json(
      { error: "Unauthorized — admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const addons = await getAllAddons();
    const catalog = await getResolvedCatalog();

    // Map each add-on to the pujas it is assigned to
    const enrichedAddons = addons.map((addon) => {
      const id = addon._id || addon.id;
      const assignedPoojas = catalog.poojas.filter((p) => {
        if (Array.isArray(addon.assignedPoojaSlugs) && addon.assignedPoojaSlugs.includes(p.slug)) {
          return true;
        }
        if (Array.isArray(p.assignedAddonIds)) {
          return p.assignedAddonIds.includes(id) || p.assignedAddonIds.includes(addon.id);
        }
        if (Array.isArray(p.chadhavaOptions)) {
          const legacySet = new Set(p.chadhavaOptions.map((s) => s.trim().toLowerCase()));
          return legacySet.has(addon.name.toLowerCase()) || legacySet.has(addon.id.toLowerCase());
        }
        return false;
      });

      return {
        ...addon,
        _id: id,
        id,
        assignedPoojaCount: assignedPoojas.length,
        assignedPoojaSlugs: assignedPoojas.map((p) => p.slug),
        assignedPoojaTitles: assignedPoojas.map((p) => p.title),
      };
    });

    const availablePoojas = catalog.poojas.map((p) => ({
      id: (p as any)._id || (p as any).id || p.slug,
      slug: p.slug,
      title: p.title,
      hindiTitle: p.hindiTitle,
      active: p.active !== false,
      emoji: p.emoji || "🪔",
    }));

    return NextResponse.json({
      ok: true,
      addons: enrichedAddons,
      totalPoojas: catalog.poojas.length,
      availablePoojas,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to retrieve add-ons." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/addons
 * Creates or updates an independent add-on record in MongoDB.
 */
export async function POST(req: NextRequest) {
  const token = bearerToken(req);
  if (!(await isValidSessionToken(token))) {
    return NextResponse.json(
      { error: "Unauthorized — admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as Partial<Addon>;
    const name = String(body.name || "").trim();

    if (!name) {
      return NextResponse.json(
        { error: "Add-on name is required." },
        { status: 400 }
      );
    }

    if (body.price === undefined || body.price === null || isNaN(Number(body.price)) || Number(body.price) < 0) {
      return NextResponse.json(
        { error: "A valid non-negative fixed price is required." },
        { status: 400 }
      );
    }

    const price = Math.round(Number(body.price));
    const now = new Date().toISOString();

    // Use existing stable id or generate a new stable slug-based identifier
    const incomingId = String(body._id || body.id || "").trim();
    const id = incomingId || `addon-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;
    const existing = incomingId ? await findAddonById(id) : undefined;

    const assignedPoojaSlugs = Array.isArray(body.assignedPoojaSlugs)
      ? Array.from(new Set(body.assignedPoojaSlugs.map((s) => String(s).trim()).filter(Boolean)))
      : undefined;

    const parentArpanSlugs = Array.isArray(body.parentArpanSlugs)
      ? Array.from(new Set(body.parentArpanSlugs.map((s) => String(s).trim()).filter(Boolean)))
      : undefined;

    const sanitizedImages = Array.isArray(body.images)
      ? Array.from(new Set(body.images.map((s) => String(s || "").trim()).filter(Boolean)))
      : undefined;

    const addonRecord: Addon = {
      _id: id,
      id,
      name,
      hindiName: body.hindiName?.trim() || undefined,
      teluguName: body.teluguName?.trim() || undefined,
      tamilName: body.tamilName?.trim() || undefined,
      details: body.details?.trim() || undefined,
      hindiDetails: body.hindiDetails?.trim() || undefined,
      teluguDetails: body.teluguDetails?.trim() || undefined,
      tamilDetails: body.tamilDetails?.trim() || undefined,
      description: body.description?.trim() || "",
      fullDescription: body.fullDescription?.trim() || undefined,
      hindiFullDescription: body.hindiFullDescription?.trim() || undefined,
      teluguFullDescription: body.teluguFullDescription?.trim() || undefined,
      tamilFullDescription: body.tamilFullDescription?.trim() || undefined,
      hindiDescription: body.hindiDescription?.trim() || undefined,
      teluguDescription: body.teluguDescription?.trim() || undefined,
      tamilDescription: body.tamilDescription?.trim() || undefined,
      price,
      currency: (body.currency && String(body.currency).trim()) || "INR",
      active: body.active !== false,
      emoji: body.emoji?.trim() || "🌸",
      category: body.category?.trim() || "Chadhava Seva",
      hindiCategory: body.hindiCategory?.trim() || undefined,
      teluguCategory: body.teluguCategory?.trim() || undefined,
      tamilCategory: body.tamilCategory?.trim() || undefined,
      image: body.image?.trim() || undefined,
      images: sanitizedImages && sanitizedImages.length > 0 ? sanitizedImages : undefined,
      type: body.type === "addon" ? "addon" : "chadhava",
      badge: body.badge?.trim() || undefined,
      hindiBadge: body.hindiBadge?.trim() || undefined,
      teluguBadge: body.teluguBadge?.trim() || undefined,
      tamilBadge: body.tamilBadge?.trim() || undefined,
      assignedPoojaSlugs: assignedPoojaSlugs,
      parentArpanSlugs: parentArpanSlugs,
      createdAt: body.createdAt || existing?.createdAt || now,
      updatedAt: now,
    };

    await saveAddon(addonRecord);

    // If explicit parent Sradha Arpan assignments were submitted, sync sradhaArpanCampaigns in catalog
    if (parentArpanSlugs !== undefined) {
      try {
        const catalog = await getResolvedCatalog();
        const campaigns = catalog.sradhaArpanCampaigns || [];
        if (campaigns.length > 0) {
          let campaignsChanged = false;
          const targetCampaignSlugs = new Set(parentArpanSlugs.map((s) => s.toLowerCase()));
          const updatedCampaigns = campaigns.map((campaign) => {
            const cSlug = String(campaign.slug || campaign.id || "").trim().toLowerCase();
            const cId = String(campaign.id || "").trim().toLowerCase();
            const currentOfferings = Array.isArray(campaign.offeringIds) ? [...campaign.offeringIds] : [];
            const hasCurrent =
              currentOfferings.includes(id) ||
              currentOfferings.includes(addonRecord._id) ||
              currentOfferings.includes(addonRecord.id);
            const shouldHave = targetCampaignSlugs.has(cSlug) || (Boolean(cId) && targetCampaignSlugs.has(cId));

            if (shouldHave && !hasCurrent) {
              campaignsChanged = true;
              return {
                ...campaign,
                offeringIds: [...currentOfferings, id],
                updatedAt: now,
              };
            } else if (!shouldHave && hasCurrent) {
              campaignsChanged = true;
              return {
                ...campaign,
                offeringIds: currentOfferings.filter(
                  (oid) => oid !== id && oid !== addonRecord._id && oid !== addonRecord.id
                ),
                updatedAt: now,
              };
            }
            return campaign;
          });

          if (campaignsChanged) {
            await saveCatalogOverrides({ sradhaArpanCampaigns: updatedCampaigns });
            broadcastRealtime({
              type: "catalog_updated",
              section: "sradhaArpanCampaigns",
            });
          }
        }
      } catch (syncErr) {
        console.error("[addons-post] Error syncing parent Sradha Arpan campaigns:", syncErr);
      }
    }

    // If explicit puja assignments were submitted, sync all poojas in catalog
    if (assignedPoojaSlugs !== undefined) {
      try {
        const catalog = await getResolvedCatalog();
        let poojasChanged = false;
        const targetSlugSet = new Set(assignedPoojaSlugs);

        const updatedPoojas = catalog.poojas.map((p) => {
          const currentIds = p.assignedAddonIds ? [...p.assignedAddonIds] : [];
          const hasCurrentId = currentIds.includes(id) || currentIds.includes(addonRecord._id) || currentIds.includes(addonRecord.id);
          const shouldHave = targetSlugSet.has(p.slug);

          if (shouldHave && !hasCurrentId) {
            poojasChanged = true;
            return {
              ...p,
              assignedAddonIds: [...currentIds, id],
            };
          } else if (!shouldHave && hasCurrentId) {
            poojasChanged = true;
            return {
              ...p,
              assignedAddonIds: currentIds.filter(
                (aid) => aid !== id && aid !== addonRecord._id && aid !== addonRecord.id
              ),
            };
          }
          return p;
        });

        if (poojasChanged) {
          await saveCatalogOverrides({ poojas: updatedPoojas });
          broadcastRealtime({
            type: "catalog_updated",
            section: "poojas",
          });
        }
      } catch (syncErr) {
        console.error("[addons-post] Error syncing assigned pujas in catalog:", syncErr);
      }
    }

    broadcastRealtime({
      type: "catalog_updated",
      section: "addons",
    });

    return NextResponse.json({
      ok: true,
      addon: addonRecord,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to save add-on." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/addons
 * Explicitly deletes an add-on record from MongoDB.
 * Critical Rule: Puja deletion never triggers this; only explicit admin action can delete an add-on.
 * Automatically cleans up assignment references in pujas so no broken references remain.
 */
export async function DELETE(req: NextRequest) {
  const token = bearerToken(req);
  if (!(await isValidSessionToken(token))) {
    return NextResponse.json(
      { error: "Unauthorized — admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = req.nextUrl;
    let id = searchParams.get("id");
    if (!id) {
      const body = await req.json().catch(() => ({}));
      id = body?.id || body?._id;
    }

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Add-on ID is required for deletion." },
        { status: 400 }
      );
    }

    const trimmedId = id.trim();
    const deleted = await deleteAddon(trimmedId);

    // Clean up offering references from Parent Sradha Arpan campaigns
    try {
      const catalog = await getResolvedCatalog();
      const campaigns = catalog.sradhaArpanCampaigns || [];
      let campaignsChanged = false;
      const updatedCampaigns = campaigns.map((c) => {
        if (!Array.isArray(c.offeringIds) || !c.offeringIds.includes(trimmedId)) {
          return c;
        }
        campaignsChanged = true;
        return {
          ...c,
          offeringIds: c.offeringIds.filter((oid) => oid !== trimmedId),
          updatedAt: new Date().toISOString(),
        };
      });
      if (campaignsChanged) {
        await saveCatalogOverrides({ sradhaArpanCampaigns: updatedCampaigns });
        broadcastRealtime({
          type: "catalog_updated",
          section: "sradhaArpanCampaigns",
        });
      }
    } catch (syncErr) {
      console.error("[addons-delete] Error cleaning up Sradha Arpan references:", syncErr);
    }

    broadcastRealtime({
      type: "catalog_updated",
      section: "addons",
    });

    return NextResponse.json({
      ok: true,
      deleted,
      id: trimmedId,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete add-on." },
      { status: 500 }
    );
  }
}

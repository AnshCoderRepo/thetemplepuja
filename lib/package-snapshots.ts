import type { Pooja, PoojaPackage } from "./data";
import type { StandalonePackage } from "./persistence";

/** Normalize a Pooja slug consistently across UI, API routes, and DB lookups. */
export function normalizePoojaSlug(slug?: string | null): string {
  return String(slug || "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "-");
}

function slugifyPackageToken(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Generate a collision-free instance ID for a Pooja package snapshot. */
export function generatePoojaPackageInstanceId(
  baseNameOrId: string,
  existingIds?: Set<string>
): string {
  const base = slugifyPackageToken(baseNameOrId) || "pkg";
  let candidate = `${base}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  if (!existingIds) return candidate;
  while (existingIds.has(candidate)) {
    candidate = `${base}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }
  return candidate;
}

/**
 * Determine whether a Master Package is eligible to be selected for a given Pooja
 * based on its active status and `attachedPoojaSlugs` assignment rules.
 */
export function isMasterPackageEligibleForPooja(
  master: Pick<StandalonePackage, "status" | "attachedPoojaSlugs">,
  poojaSlug?: string | null
): boolean {
  if (master.status !== "active") return false;
  const assigned = Array.isArray(master.attachedPoojaSlugs)
    ? master.attachedPoojaSlugs.map((s) => normalizePoojaSlug(s)).filter(Boolean)
    : [];

  if (assigned.includes("all")) return true;

  const targetSlug = normalizePoojaSlug(poojaSlug);
  if (!targetSlug) return false;
  return assigned.includes(targetSlug);
}

/**
 * Create an independent PoojaPackage snapshot from a persisted Master Package.
 * Any subsequent Pooja-specific customization stays isolated inside the Pooja.
 */
export function createMasterPackageSnapshot(
  master: StandalonePackage,
  overrides?: Partial<PoojaPackage>,
  existingIds?: Set<string>
): PoojaPackage {
  const masterId = String(master.id || master._id || "").trim();
  const baseFeatures = Array.isArray(master.features) ? [...master.features] : [];
  const customFeatures = Array.isArray(overrides?.features)
    ? overrides.features.map(String).map((s) => s.trim()).filter(Boolean)
    : Array.isArray(overrides?.benefits)
    ? overrides.benefits.map(String).map((s) => s.trim()).filter(Boolean)
    : undefined;
  const resolvedFeatures = customFeatures !== undefined ? customFeatures : baseFeatures;

  const resolvedPrice =
    overrides?.price !== undefined && Number.isFinite(Number(overrides.price)) && Number(overrides.price) >= 0
      ? Number(overrides.price)
      : master.price;

  const resolvedOriginalPrice =
    overrides?.originalPrice !== undefined
      ? Number.isFinite(Number(overrides.originalPrice)) && Number(overrides.originalPrice) > 0
        ? Number(overrides.originalPrice)
        : undefined
      : master.originalPrice;

  const instanceId =
    overrides?.id && overrides.id.trim()
      ? overrides.id.trim()
      : generatePoojaPackageInstanceId(master.name || masterId, existingIds);

  const resolvedBadge =
    overrides?.badge !== undefined ? overrides.badge.trim() || undefined : master.badge;

  const resolvedName =
    overrides?.name && overrides.name.trim() ? overrides.name.trim() : master.name;

  const resolvedDescription =
    overrides?.description !== undefined
      ? overrides.description.trim() || undefined
      : master.description;

  return {
    id: instanceId,
    sourcePackageId: masterId,
    sourceType: "master",
    name: resolvedName,
    hindiName:
      overrides?.hindiName !== undefined ? overrides.hindiName.trim() || undefined : master.hindiName,
    teluguName:
      overrides?.teluguName !== undefined ? overrides.teluguName.trim() || undefined : master.teluguName,
    tamilName:
      overrides?.tamilName !== undefined ? overrides.tamilName.trim() || undefined : master.tamilName,
    price: resolvedPrice,
    originalPrice: resolvedOriginalPrice,
    description: resolvedDescription,
    hindiDescription:
      overrides?.hindiDescription !== undefined
        ? overrides.hindiDescription.trim() || undefined
        : master.hindiDescription,
    teluguDescription:
      overrides?.teluguDescription !== undefined
        ? overrides.teluguDescription.trim() || undefined
        : master.teluguDescription,
    tamilDescription:
      overrides?.tamilDescription !== undefined
        ? overrides.tamilDescription.trim() || undefined
        : master.tamilDescription,
    features: resolvedFeatures,
    benefits: [...resolvedFeatures],
    devoteeLimit:
      overrides?.devoteeLimit !== undefined && Number(overrides.devoteeLimit) > 0
        ? Number(overrides.devoteeLimit)
        : master.devoteeLimit,
    badge: resolvedBadge,
    isPopular:
      overrides?.isPopular !== undefined
        ? Boolean(overrides.isPopular)
        : Boolean(resolvedBadge?.toLowerCase().includes("popular")) || undefined,
  };
}

/**
 * Find all persisted Poojas that contain a snapshot referencing `masterPackageId`
 * via `sourcePackageId`. Used to enforce referential deletion protection.
 */
export function findPoojasUsingMasterPackage(
  masterPackageId: string,
  poojas: Pooja[]
): { slug: string; title: string }[] {
  const targetId = String(masterPackageId || "").trim();
  if (!targetId) return [];

  const matches: { slug: string; title: string }[] = [];
  for (const pooja of poojas) {
    if (!Array.isArray(pooja.packages)) continue;
    const usesPackage = pooja.packages.some(
      (pkg) => pkg.sourcePackageId && String(pkg.sourcePackageId).trim() === targetId
    );
    if (usesPackage) {
      matches.push({ slug: pooja.slug, title: pooja.title });
    }
  }
  return matches;
}

/** Build a lookup map of masterPackageId -> associated Poojas ({ slug, title }[]). */
export function buildMasterPackageUsageMap(
  poojas: Pooja[]
): Map<string, { slug: string; title: string }[]> {
  const map = new Map<string, { slug: string; title: string }[]>();
  for (const pooja of poojas) {
    if (!Array.isArray(pooja.packages)) continue;
    const seenForPooja = new Set<string>();
    for (const pkg of pooja.packages) {
      const srcId = pkg.sourcePackageId ? String(pkg.sourcePackageId).trim() : "";
      if (!srcId || seenForPooja.has(srcId)) continue;
      seenForPooja.add(srcId);
      const list = map.get(srcId) || [];
      list.push({ slug: pooja.slug, title: pooja.title });
      map.set(srcId, list);
    }
  }
  return map;
}

export interface SanitizePackagesResult {
  ok: true;
  packages: PoojaPackage[];
}

export interface SanitizePackagesError {
  ok: false;
  error: string;
}

/**
 * Resolve effective packages for a Pooja:
 * - When the Pooja already has explicit packages (`pooja.packages.length > 0`), return strictly
 *   those Pooja-specific snapshots/tiers so unselected Master Packages never auto-attach.
 * - When `pooja.packages` is empty, only fall back to active Master Packages that explicitly
 *   list this Pooja's slug in `attachedPoojaSlugs` ("all" grants Step 7 selector availability
 *   without auto-attaching every master package onto every Pooja).
 */
export function resolveEffectivePackagesForPooja(
  pooja: Pooja,
  masterPackages: StandalonePackage[] = []
): PoojaPackage[] {
  const embedded = Array.isArray(pooja.packages) ? pooja.packages : [];
  if (embedded.length > 0) {
    const seenIds = new Set<string>();
    const out: PoojaPackage[] = [];
    for (const ep of embedded) {
      const id = String(ep.id || slugifyPackageToken(ep.name) || "").trim();
      if (!id || !seenIds.has(id)) {
        if (id) seenIds.add(id);
        out.push(ep);
      }
    }
    return out;
  }

  const targetSlug = normalizePoojaSlug(pooja.slug);
  if (!targetSlug) return [];

  const seenIds = new Set<string>();
  const combined: PoojaPackage[] = [];

  for (const mp of masterPackages) {
    if (mp.status !== "active") continue;
    const explicitSlugs = Array.isArray(mp.attachedPoojaSlugs)
      ? mp.attachedPoojaSlugs.map((s) => normalizePoojaSlug(s)).filter(Boolean)
      : [];
    if (!explicitSlugs.includes(targetSlug)) continue;

    const masterId = String(mp.id || mp._id || "").trim();
    const id = masterId || slugifyPackageToken(mp.name);
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    combined.push({
      id: mp.id,
      sourcePackageId: masterId,
      sourceType: "master",
      name: mp.name,
      hindiName: mp.hindiName,
      teluguName: mp.teluguName,
      tamilName: mp.tamilName,
      price: mp.price,
      originalPrice: mp.originalPrice,
      description: mp.description,
      hindiDescription: mp.hindiDescription,
      teluguDescription: mp.teluguDescription,
      tamilDescription: mp.tamilDescription,
      features: mp.features,
      benefits: mp.features,
      devoteeLimit: mp.devoteeLimit,
      badge: mp.badge,
      isPopular: mp.badge?.toLowerCase().includes("popular"),
    });
  }

  return combined;
}

export interface PackageFilterOption {
  key: string;
  name: string;
  count: number;
}

/**
 * Collect distinct package options across a list of Poojas for search/filter dropdowns.
 */
export function getPoojaPackageFilterOptions(
  poojas: Pooja[],
  masterPackages: StandalonePackage[] = []
): PackageFilterOption[] {
  const counts = new Map<string, { name: string; count: number }>();

  for (const pooja of poojas) {
    const effective = resolveEffectivePackagesForPooja(pooja, masterPackages);
    const seenForPooja = new Set<string>();
    for (const pkg of effective) {
      const cleanName = String(pkg.name || "").trim();
      const key = cleanName.toLowerCase();
      if (!key || seenForPooja.has(key)) continue;
      seenForPooja.add(key);
      const prev = counts.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        counts.set(key, { name: cleanName, count: 1 });
      }
    }
  }

  return Array.from(counts.entries())
    .map(([key, val]) => ({ key, name: val.name, count: val.count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/**
 * Server-side validation and snapshot sanitization when saving a Pooja's packages:
 * - Rejects duplicate `sourcePackageId` references on the same Pooja.
 * - Preserves already-persisted snapshots on existing Poojas without breaking if the
 *   upstream master was later edited, drafted, or reassigned.
 * - For newly added `sourceType === "master"` packages, verifies active status and
 *   `attachedPoojaSlugs` eligibility against the server's persisted master record, then
 *   constructs the snapshot authoritatively from the master template + allowed overrides.
 */
export function validateAndSanitizePoojaPackages(params: {
  poojaTitle: string;
  poojaSlug: string;
  incomingPackages: PoojaPackage[];
  existingPackages?: PoojaPackage[];
  masterPackages: StandalonePackage[];
}): SanitizePackagesResult | SanitizePackagesError {
  const { poojaTitle, poojaSlug, incomingPackages, existingPackages = [], masterPackages } = params;

  const masterById = new Map<string, StandalonePackage>();
  for (const m of masterPackages) {
    const id = String(m.id || m._id || "").trim();
    if (id) masterById.set(id, m);
  }

  const existingById = new Map<string, PoojaPackage>();
  const existingBySourceId = new Map<string, PoojaPackage>();
  for (const ep of existingPackages) {
    if (ep.id) existingById.set(String(ep.id).trim(), ep);
    if (ep.sourcePackageId) existingBySourceId.set(String(ep.sourcePackageId).trim(), ep);
  }

  const seenMasterIds = new Set<string>();
  const usedInstanceIds = new Set<string>();
  const sanitized: PoojaPackage[] = [];

  for (const raw of incomingPackages) {
    const sourceId = raw.sourcePackageId ? String(raw.sourcePackageId).trim() : "";
    const isMaster = raw.sourceType === "master" || Boolean(sourceId);

    if (isMaster) {
      if (!sourceId) {
        return {
          ok: false,
          error: `Pooja "${poojaTitle}" contains a master-sourced package missing sourcePackageId.`,
        };
      }
      if (seenMasterIds.has(sourceId)) {
        return {
          ok: false,
          error: `Duplicate master package "${raw.name || sourceId}" is not allowed on the same Pooja ("${poojaTitle}").`,
        };
      }
      seenMasterIds.add(sourceId);

      const persistedExisting =
        (raw.id ? existingById.get(String(raw.id).trim()) : undefined) ||
        existingBySourceId.get(sourceId);

      if (persistedExisting && persistedExisting.sourcePackageId === sourceId) {
        // Previously persisted snapshot — preserve independent customizations even if master changed
        const cleanFeatures = Array.isArray(raw.features)
          ? raw.features.map(String).map((s) => s.trim()).filter(Boolean)
          : Array.isArray(raw.benefits)
          ? raw.benefits.map(String).map((s) => s.trim()).filter(Boolean)
          : persistedExisting.features || persistedExisting.benefits || [];

        const rawId = raw.id ? String(raw.id).trim() : persistedExisting.id || "";
        const instanceId =
          rawId && !usedInstanceIds.has(rawId)
            ? rawId
            : generatePoojaPackageInstanceId(raw.name || sourceId, usedInstanceIds);
        usedInstanceIds.add(instanceId);

        const price = Number(raw.price);
        if (!Number.isFinite(price) || price < 0) {
          return {
            ok: false,
            error: `Invalid price on package "${raw.name || sourceId}" in Pooja "${poojaTitle}".`,
          };
        }

        sanitized.push({
          ...persistedExisting,
          ...raw,
          id: instanceId,
          sourcePackageId: sourceId,
          sourceType: "master",
          name: String(raw.name || persistedExisting.name).trim(),
          price,
          originalPrice:
            raw.originalPrice !== undefined && Number(raw.originalPrice) > 0
              ? Number(raw.originalPrice)
              : undefined,
          features: cleanFeatures,
          benefits: [...cleanFeatures],
        });
        continue;
      }

      // Newly attached master package — validate strictly against persisted master record
      const master = masterById.get(sourceId);
      if (!master) {
        return {
          ok: false,
          error: `Selected master package "${sourceId}" was not found for Pooja "${poojaTitle}".`,
        };
      }
      if (!isMasterPackageEligibleForPooja(master, poojaSlug)) {
        return {
          ok: false,
          error: `Master package "${master.name}" is either inactive or not eligible for Pooja "${poojaTitle}".`,
        };
      }

      const snapshot = createMasterPackageSnapshot(master, raw, usedInstanceIds);
      if (snapshot.id) usedInstanceIds.add(snapshot.id);
      sanitized.push(snapshot);
      continue;
    }

    // Manual or legacy embedded package
    const cleanName = String(raw.name || "").trim();
    if (!cleanName) continue;
    const rawId = raw.id ? String(raw.id).trim() : "";
    const slugBase = slugifyPackageToken(cleanName) || "pkg";
    let instanceId = rawId || slugBase;
    if (usedInstanceIds.has(instanceId)) {
      instanceId = generatePoojaPackageInstanceId(cleanName, usedInstanceIds);
    }
    usedInstanceIds.add(instanceId);

    const price = Number(raw.price);
    const safePrice = Number.isFinite(price) && price >= 0 ? price : 0;
    const cleanFeatures = Array.isArray(raw.features)
      ? raw.features.map(String).map((s) => s.trim()).filter(Boolean)
      : Array.isArray(raw.benefits)
      ? raw.benefits.map(String).map((s) => s.trim()).filter(Boolean)
      : undefined;

    sanitized.push({
      id: instanceId,
      sourceType: "manual",
      name: cleanName,
      price: safePrice,
      originalPrice:
        raw.originalPrice !== undefined && Number(raw.originalPrice) > 0
          ? Number(raw.originalPrice)
          : undefined,
      description: raw.description ? String(raw.description).trim() : undefined,
      hindiName: raw.hindiName ? String(raw.hindiName).trim() : undefined,
      teluguName: raw.teluguName ? String(raw.teluguName).trim() : undefined,
      tamilName: raw.tamilName ? String(raw.tamilName).trim() : undefined,
      hindiDescription: raw.hindiDescription ? String(raw.hindiDescription).trim() : undefined,
      teluguDescription: raw.teluguDescription ? String(raw.teluguDescription).trim() : undefined,
      tamilDescription: raw.tamilDescription ? String(raw.tamilDescription).trim() : undefined,
      features: cleanFeatures,
      benefits: cleanFeatures ? [...cleanFeatures] : undefined,
      devoteeLimit:
        raw.devoteeLimit !== undefined && Number(raw.devoteeLimit) > 0
          ? Number(raw.devoteeLimit)
          : undefined,
      badge: raw.badge ? String(raw.badge).trim() : undefined,
      isPopular: raw.isPopular ? true : undefined,
    });
  }

  return { ok: true, packages: sanitized };
}

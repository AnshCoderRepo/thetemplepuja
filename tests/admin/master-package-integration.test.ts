import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { Pooja } from "@/lib/data";
import type { StandalonePackage } from "@/lib/persistence";
import {
  createMasterPackageSnapshot,
  findPoojasUsingMasterPackage,
  getPoojaPackageFilterOptions,
  isMasterPackageEligibleForPooja,
  resolveEffectivePackagesForPooja,
} from "@/lib/package-snapshots";
import { duplicatePooja } from "@/lib/pooja-duplicate";

const originalMongoUri = process.env.MONGODB_URI;

let store: typeof import("@/lib/server-store");
let adminPackagesRoute: typeof import("@/app/api/admin/packages/route");
let catalogRoute: typeof import("@/app/api/catalog/route");
let publicPackagesRoute: typeof import("@/app/api/packages/route");
let adminToken = "";

function makePooja(slug: string, title: string, packages: Pooja["packages"] = []): Pooja {
  return {
    slug,
    title,
    hindiTitle: title,
    emoji: "🪔",
    gradient: "from-saffron-500 to-saffron-700",
    price: 1101,
    duration: "1.5 hours",
    bestMuhurat: "Shukla Paksha",
    description: `${title} description`,
    benefits: ["Peace and prosperity"],
    active: true,
    type: "temple",
    packages,
  };
}

beforeAll(() => {
  process.env.TTP_STORE = "memory";
  delete process.env.MONGODB_URI;
});

afterAll(() => {
  delete process.env.TTP_STORE;
  if (originalMongoUri) process.env.MONGODB_URI = originalMongoUri;
  else delete process.env.MONGODB_URI;
});

beforeEach(async () => {
  vi.resetModules();
  process.env.TTP_STORE = "memory";
  delete process.env.MONGODB_URI;
  store = await import("@/lib/server-store");
  adminPackagesRoute = await import("@/app/api/admin/packages/route");
  catalogRoute = await import("@/app/api/catalog/route");
  publicPackagesRoute = await import("@/app/api/packages/route");
  adminToken = await store.createSessionToken();
});

describe("Master Package Integration with Pooja Management", () => {
  it("filters active & assignment-eligible master packages for Step 7 selector", async () => {
    await store.saveStandalonePackage({
      id: "master-all-active",
      name: "Sampoorna Seva",
      hindiName: "संपूर्ण सेवा",
      price: 5100,
      originalPrice: 6500,
      description: "Complete temple seva",
      features: ["Gotra Sankalp", "HD Video", "Prasad Delivery"],
      devoteeLimit: 5,
      badge: "Popular",
      status: "active",
      attachedPoojaSlugs: ["all"],
      createdAt: new Date().toISOString(),
    });

    await store.saveStandalonePackage({
      id: "master-shiva-only",
      name: "Rudra Special",
      price: 3100,
      status: "active",
      attachedPoojaSlugs: ["rudrabhishek"],
      createdAt: new Date().toISOString(),
    });

    await store.saveStandalonePackage({
      id: "master-draft",
      name: "Hidden Draft Package",
      price: 999,
      status: "draft",
      attachedPoojaSlugs: ["all"],
      createdAt: new Date().toISOString(),
    });

    const reqRudra = new NextRequest(
      "http://localhost:3000/api/admin/packages?poojaSlug=rudrabhishek&activeOnly=1",
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const resRudra = await adminPackagesRoute.GET(reqRudra);
    expect(resRudra.status).toBe(200);
    const dataRudra = await resRudra.json();
    const rudraIds = (dataRudra.packages as StandalonePackage[]).map((p) => p.id);
    expect(rudraIds).toContain("master-all-active");
    expect(rudraIds).toContain("master-shiva-only");
    expect(rudraIds).not.toContain("master-draft");

    const reqGanesh = new NextRequest(
      "http://localhost:3000/api/admin/packages?poojaSlug=ganesh-pooja&activeOnly=1",
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const resGanesh = await adminPackagesRoute.GET(reqGanesh);
    const dataGanesh = await resGanesh.json();
    const ganeshIds = (dataGanesh.packages as StandalonePackage[]).map((p) => p.id);
    expect(ganeshIds).toContain("master-all-active");
    expect(ganeshIds).not.toContain("master-shiva-only");
    expect(ganeshIds).not.toContain("master-draft");
  });

  it("creates independent snapshots reused across multiple Poojas without mutating master or sibling copies", async () => {
    const master: StandalonePackage = {
      id: "master-prem-01",
      name: "Premium Seva",
      hindiName: "प्रीमियम सेवा",
      teluguName: "ప్రీమియం సేవ",
      tamilName: "பிரீமியம் சேவை",
      price: 5100,
      originalPrice: 6100,
      description: "Original master description",
      features: ["Original Feature 1", "Original Feature 2"],
      devoteeLimit: 4,
      badge: "Best Value",
      status: "active",
      attachedPoojaSlugs: ["all"],
      createdAt: new Date().toISOString(),
    };
    await store.saveStandalonePackage(master);

    // 1. Admin copies master into Pooja 1 and customizes price + description + features, alongside a manual package
    const rudraSnap = createMasterPackageSnapshot(master, {
      price: 6100,
      description: "Rudrabhishek-specific description",
      features: ["Rudrabhishek Special Feature"],
    });
    const manualPkg = {
      id: "manual-indiv",
      sourceType: "manual" as const,
      name: "Individual Sankalp",
      price: 1101,
      description: "Manual single sankalp",
    };

    // 2. Admin copies the same master into Pooja 2 with original master values
    const mahaSnap = createMasterPackageSnapshot(master);

    const pooja1 = makePooja("rudrabhishek", "Rudrabhishek", [manualPkg, rudraSnap]);
    const pooja2 = makePooja("mahamrityunjaya", "Mahamrityunjaya", [mahaSnap]);

    const saveRes = await catalogRoute.POST(
      new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ poojas: [pooja1, pooja2] }),
      })
    );
    expect(saveRes.status).toBe(200);
    const saveData = await saveRes.json();
    const savedPoojas = saveData.catalog.poojas as Pooja[];

    const savedP1 = savedPoojas.find((p) => p.slug === "rudrabhishek")!;
    const savedP2 = savedPoojas.find((p) => p.slug === "mahamrityunjaya")!;

    expect(savedP1.packages).toHaveLength(2);
    expect(savedP1.packages![0].sourceType).toBe("manual");
    expect(savedP1.packages![0].sourcePackageId).toBeUndefined();
    expect(savedP1.packages![1].sourceType).toBe("master");
    expect(savedP1.packages![1].sourcePackageId).toBe("master-prem-01");
    expect(savedP1.packages![1].price).toBe(6100);
    expect(savedP1.packages![1].description).toBe("Rudrabhishek-specific description");
    expect(savedP1.packages![1].features).toEqual(["Rudrabhishek Special Feature"]);

    expect(savedP2.packages![0].price).toBe(5100);
    expect(savedP2.packages![0].description).toBe("Original master description");
    expect(savedP2.packages![0].id).not.toBe(savedP1.packages![1].id);

    // Master package remains unchanged
    const masterAfter = await store.findStandalonePackageById("master-prem-01");
    expect(masterAfter?.price).toBe(5100);
    expect(masterAfter?.description).toBe("Original master description");

    // 3. Updating master package later does NOT mutate existing Pooja snapshots or public API output
    await store.saveStandalonePackage({
      ...master,
      price: 7500,
      description: "Updated Master v2",
    });

    const pubRes1 = await publicPackagesRoute.GET(
      new NextRequest("http://localhost:3000/api/packages?poojaSlug=rudrabhishek")
    );
    const pubData1 = await pubRes1.json();
    const pubMasterCopy1 = (pubData1.packages as Pooja["packages"])!.find(
      (p) => p.sourcePackageId === "master-prem-01"
    );
    expect(pubMasterCopy1?.price).toBe(6100);
    expect(pubMasterCopy1?.description).toBe("Rudrabhishek-specific description");
    // Ensure public endpoint does not duplicate the master package from attachedPoojaSlugs: ["all"]
    expect(
      (pubData1.packages as NonNullable<Pooja["packages"]>).filter(
        (p) => p.sourcePackageId === "master-prem-01" || p.id === "master-prem-01"
      )
    ).toHaveLength(1);

    // 4. Adding the updated master package to a 3rd Pooja receives the latest master values (7500)
    const latestMaster = (await store.findStandalonePackageById("master-prem-01"))!;
    const pooja3Snap = createMasterPackageSnapshot(latestMaster);
    expect(pooja3Snap.price).toBe(7500);
    expect(pooja3Snap.description).toBe("Updated Master v2");
  });

  it("enforces referential deletion protection using sourcePackageId and allows deletion after removal", async () => {
    const master: StandalonePackage = {
      id: "master-protected-01",
      name: "Protected Master Tier",
      price: 2501,
      status: "active",
      attachedPoojaSlugs: ["all"],
      createdAt: new Date().toISOString(),
    };
    await store.saveStandalonePackage(master);

    const p1 = makePooja("pooja-a", "Pooja A", [createMasterPackageSnapshot(master)]);
    const p2 = makePooja("pooja-b", "Pooja B", [createMasterPackageSnapshot(master)]);

    await catalogRoute.POST(
      new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ poojas: [p1, p2] }),
      })
    );

    // Blocked while in use by 2 Poojas
    const delBlockedRes = await adminPackagesRoute.DELETE(
      new NextRequest("http://localhost:3000/api/admin/packages?id=master-protected-01", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      })
    );
    expect(delBlockedRes.status).toBe(409);
    const delBlockedData = await delBlockedRes.json();
    expect(delBlockedData.usageCount).toBe(2);
    expect(delBlockedData.error).toContain("being used by 2 Poojas");

    // Remove association from Pooja A only -> still protected (1 Pooja left)
    await catalogRoute.POST(
      new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          poojas: [{ ...p1, packages: [] }, p2],
        }),
      })
    );

    // Master still exists and Pooja B still retains its snapshot
    const stillMaster = await store.findStandalonePackageById("master-protected-01");
    expect(stillMaster).toBeDefined();

    const delBlockedOne = await adminPackagesRoute.DELETE(
      new NextRequest("http://localhost:3000/api/admin/packages?id=master-protected-01", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      })
    );
    expect(delBlockedOne.status).toBe(409);

    // Remove association from Pooja B too -> deletion now succeeds
    await catalogRoute.POST(
      new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          poojas: [{ ...p1, packages: [] }, { ...p2, packages: [] }],
        }),
      })
    );

    const delOkRes = await adminPackagesRoute.DELETE(
      new NextRequest("http://localhost:3000/api/admin/packages?id=master-protected-01", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      })
    );
    expect(delOkRes.status).toBe(200);
    expect(await store.findStandalonePackageById("master-protected-01")).toBeUndefined();
  });

  it("blocks duplicate master selections, draft masters, and ineligible slug-restricted assignments server-side", async () => {
    await store.saveStandalonePackage({
      id: "master-draft-block",
      name: "Draft Only",
      price: 1100,
      status: "draft",
      attachedPoojaSlugs: ["all"],
      createdAt: new Date().toISOString(),
    });
    await store.saveStandalonePackage({
      id: "master-restricted",
      name: "Kashi Only Package",
      price: 3100,
      status: "active",
      attachedPoojaSlugs: ["kashi-rudrabhishek"],
      createdAt: new Date().toISOString(),
    });
    const activeAll: StandalonePackage = {
      id: "master-valid",
      name: "Valid Global Package",
      price: 2100,
      status: "active",
      attachedPoojaSlugs: ["all"],
      createdAt: new Date().toISOString(),
    };
    await store.saveStandalonePackage(activeAll);

    // 1. Draft master rejection
    const draftSave = await catalogRoute.POST(
      new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          poojas: [
            makePooja("test-pooja", "Test Pooja", [
              { id: "snap-1", sourcePackageId: "master-draft-block", sourceType: "master", name: "Fake", price: 1 },
            ]),
          ],
        }),
      })
    );
    expect(draftSave.status).toBe(400);

    // 2. Slug restriction bypass rejection
    const restrictedSave = await catalogRoute.POST(
      new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          poojas: [
            makePooja("ganesh-archana", "Ganesh Archana", [
              { id: "snap-2", sourcePackageId: "master-restricted", sourceType: "master", name: "Kashi Only", price: 3100 },
            ]),
          ],
        }),
      })
    );
    expect(restrictedSave.status).toBe(400);

    // 3. Duplicate sourcePackageId on same Pooja rejection
    const dupSave = await catalogRoute.POST(
      new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          poojas: [
            makePooja("test-pooja", "Test Pooja", [
              createMasterPackageSnapshot(activeAll, { id: "copy-1" }),
              createMasterPackageSnapshot(activeAll, { id: "copy-2" }),
            ]),
          ],
        }),
      })
    );
    expect(dupSave.status).toBe(400);
    const dupData = await dupSave.json();
    expect(dupData.error).toContain("Duplicate master package");
  });

  it("preserves legacy embedded packages without sourceType/sourcePackageId and handles Pooja duplication cleanly", async () => {
    const legacyPooja = makePooja("legacy-puja", "Legacy Puja", [
      { id: "legacy-tier", name: "Legacy Tier", price: 1501, description: "Old embedded package" },
    ]);

    const saveRes = await catalogRoute.POST(
      new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ poojas: [legacyPooja] }),
      })
    );
    expect(saveRes.status).toBe(200);
    const data = await saveRes.json();
    const savedLegacy = (data.catalog.poojas as Pooja[]).find((p) => p.slug === "legacy-puja")!;
    expect(savedLegacy.packages![0].sourceType).toBe("manual");
    expect(savedLegacy.packages![0].price).toBe(1501);

    // Duplication assigns fresh package IDs cleanly
    const duplicated = duplicatePooja(savedLegacy, [savedLegacy]);
    expect(duplicated.packages![0].id).not.toBe(savedLegacy.packages![0].id);

    expect(isMasterPackageEligibleForPooja({ status: "draft", attachedPoojaSlugs: ["all"] }, "any")).toBe(false);
    expect(findPoojasUsingMasterPackage("nonexistent", [savedLegacy])).toHaveLength(0);
  });

  it("resolves effective packages without auto-attaching unselected 'all' master packages onto Poojas", async () => {
    const masterAll1: StandalonePackage = {
      id: "master-filter-01",
      name: "Sampoorna Seva",
      hindiName: "संपूर्ण सेवा",
      price: 5100,
      status: "active",
      attachedPoojaSlugs: ["all"],
      createdAt: new Date().toISOString(),
    };
    const masterAll2: StandalonePackage = {
      id: "master-filter-02",
      name: "Couple Seva",
      price: 2100,
      status: "active",
      attachedPoojaSlugs: ["all"],
      createdAt: new Date().toISOString(),
    };
    const masterExplicit: StandalonePackage = {
      id: "master-explicit-03",
      name: "Katha Explicit",
      price: 1501,
      status: "active",
      attachedPoojaSlugs: ["satyanarayan"],
      createdAt: new Date().toISOString(),
    };
    await store.saveStandalonePackage(masterAll1);
    await store.saveStandalonePackage(masterAll2);
    await store.saveStandalonePackage(masterExplicit);

    // Pooja 1 has ONLY masterAll1 selected -> public API and resolver must return ONLY that 1 package (never auto-inject masterAll2!)
    const rudraCustom = createMasterPackageSnapshot(masterAll1, { price: 6100 });
    const pooja1 = makePooja("rudrabhishek", "Rudrabhishek", [rudraCustom]);
    const pooja2 = makePooja("satyanarayan", "Satyanarayan Katha", []);

    await catalogRoute.POST(
      new NextRequest("http://localhost:3000/api/catalog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ poojas: [pooja1, pooja2] }),
      })
    );

    const p1Resolved = resolveEffectivePackagesForPooja(pooja1, [masterAll1, masterAll2, masterExplicit]);
    expect(p1Resolved).toHaveLength(1);
    expect(p1Resolved[0].price).toBe(6100);

    const pubP1 = await (
      await publicPackagesRoute.GET(
        new NextRequest("http://localhost:3000/api/packages?poojaSlug=rudrabhishek")
      )
    ).json();
    expect(pubP1.packages).toHaveLength(1);
    expect(pubP1.packages[0].sourcePackageId).toBe("master-filter-01");

    // Pooja 2 has empty packages -> explicit slug attachment works while unselected "all" masters do NOT auto-attach
    const p2Resolved = resolveEffectivePackagesForPooja(pooja2, [masterAll1, masterAll2, masterExplicit]);
    expect(p2Resolved).toHaveLength(1);
    expect(p2Resolved[0].name).toBe("Katha Explicit");

    const options = getPoojaPackageFilterOptions([pooja1, pooja2], [masterAll1, masterAll2, masterExplicit]);
    expect(options.find((o) => o.name === "Sampoorna Seva")?.count).toBe(1);
    expect(options.find((o) => o.name === "Couple Seva")).toBeUndefined();
    expect(options.find((o) => o.name === "Katha Explicit")?.count).toBe(1);
  });
});

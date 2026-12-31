"use client";

import { useEffect, useMemo, useState } from "react";
import NextImage from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Filter,
  Flame,
  Globe,
  Image as ImageIcon,
  Languages,
  Layers,
  LayoutGrid,
  Link2,
  Loader2,
  MapPin,
  MoreVertical,
  Package,
  Pencil,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from "lucide-react";
import { fetchAdminAddons, fetchAdminPackages, fetchCatalog, refreshCatalog, saveAdminAddon, saveCatalogSection, type EnrichedAddon } from "@/lib/api";
import {
  isDemoSlug,
  isPoojaActive,
  isPoojaInHero,
  isPoojaInHeroCard,
  isPoojaInCatalog,
  poojas as staticPoojas,
  resolvePoojaTemple,
  isTempleActive,
  getPoojaSchedule,
  getPoojaBannerImage,
  type Addon,
  type Pooja,
  type PoojaPackage,
  type Temple,
} from "@/lib/data";

const STATIC_POOJA_SLUGS = new Set(staticPoojas.map((p) => p.slug.toLowerCase().trim()));
const RECENT_CREATED_CUTOFF_MS = Date.parse("2026-12-31T00:00:00.000Z");
import { duplicatePooja } from "@/lib/pooja-duplicate";
import { getIndiaDateISO } from "@/lib/puja-sort";
import { formatINR } from "@/lib/format";
import { PoojaImage, PoojaImageFallback } from "@/components/common";
import ConfirmDialog from "./ConfirmDialog";
import ServiceCardEditModal from "./ServiceCardEditModal";
import PoojaMasterPackageModal from "./PoojaMasterPackageModal";
import { BulkPoojaModal } from "./bulk";
import {
  createMasterPackageSnapshot,
  generatePoojaPackageInstanceId,
  getPoojaPackageFilterOptions,
  resolveEffectivePackagesForPooja,
} from "@/lib/package-snapshots";
import type { StandalonePackage } from "@/lib/persistence";
import {
  DateInput,
  dateToDaysFromToday,
  daysFromTodayToDate,
  toISODateString,
} from "./manager-ui";

const WIZARD_STEPS = [
  { id: 1, label: "Basic Info", icon: BookOpen },
  { id: 2, label: "Media", icon: Flame },
  { id: 3, label: "Scheduling", icon: Calendar },
  { id: 4, label: "Availability", icon: Users },
  { id: 5, label: "Relationships", icon: MapPin },
  { id: 6, label: "Content", icon: Layers },
  { id: 7, label: "Packages", icon: Package },
  { id: 8, label: "Review", icon: Check },
] as const;

const CATEGORIES = [
  "Rashifal Pooja",
  "Dosha Nivaran",
  "Festival Special",
  "Havan & Yagya",
  "Health & Healing",
  "Wealth & Prosperity",
  "Family & Home",
];



const AVAILABLE_DEITIES = [
  "Lord Shiva",
  "Lord Ganesha",
  "Lord Hanuman",
  "Goddess Lakshmi",
  "Goddess Durga",
  "Goddess Saraswati",
  "Lord Vishnu / Satyanarayan",
  "Navagraha Devatas",
  "Lord Shani",
  "Lord Kuber",
];

const CHADHAVA_OFFERINGS = [
  "Contribute to Bhojan for 11 Brahmins",
  "Bappa Ji Janeu – Red/Yellow Cloth Arpan",
  "Panchamrit Abhishek Offering",
  "Bilva Patra & 108 Dhatura Mala",
  "Sindoor & Hanuman Chola Seva",
  "108 Lotus Flowers Archana",
];

interface PoojaDraft {
  slug: string;
  title: string;
  hindiTitle: string;
  teluguTitle: string;
  tamilTitle: string;
  category: string;
  type: "temple" | "home";
  online: boolean;
  liveStreamUrl: string;
  price: string;
  duration: string;
  bestMuhurat: string;
  startDate: string;
  description: string;
  hindiDescription: string;
  teluguDescription: string;
  tamilDescription: string;
  benefits: string[];
  hindiBenefits: string[];
  teluguBenefits: string[];
  tamilBenefits: string[];
  emoji: string;
  gradient: string;
  imageUrl: string;
  daysFromToday: string;
  eventTime: string;
  seats: string;
  capacity: string;
  live: boolean;
  deities: string[];
  templeId: string;
  templeSlug: string;
  templeName: string;
  templeSlugs: string[];
  chadhavaOptions: string[];
  assignedAddonIds: string[];
  packages: PoojaPackage[];
  active: boolean;
  showInHero: boolean;
  showInHeroCard: boolean;
  showInCatalog: boolean;
  badge: string;
  showBadge: boolean;
  displayOrder: string;
  ctaText: string;
  ctaLink: string;
  seoTitle: string;
  seoDescription: string;
  significance: string;
  samagri: string;
  faqs: { question: string; answer: string }[];
}

const emptyDraft: PoojaDraft = {
  slug: "",
  title: "",
  hindiTitle: "",
  teluguTitle: "",
  tamilTitle: "",
  category: "Rashifal Pooja",
  type: "temple",
  online: true,
  liveStreamUrl: "",
  price: "1101",
  duration: "Flexible",
  bestMuhurat: "Shukla Paksha Auspicious Muhurat",
  startDate: "2026-10-04",
  description: "",
  hindiDescription: "",
  teluguDescription: "",
  tamilDescription: "",
  benefits: ["Inner peace & spiritual protection", "Removal of persistent obstacles"],
  hindiBenefits: ["आत्मिक शांति और सुरक्षा", "कठिन बाधाओं का निवारण"],
  teluguBenefits: ["శాంతి మరియు దైవిక రక్షణ", "సకల విఘ్న నివారణ"],
  tamilBenefits: ["மன அமைதி மற்றும் பாதுகாப்பு", "தடைகள் நீங்குதல்"],
  emoji: "🪔",
  gradient: "from-saffron-500 to-saffron-700",
  imageUrl: "",
  daysFromToday: "",
  eventTime: "7:00 PM IST",
  seats: "20 spots open",
  capacity: "",
  live: false,
  deities: ["Lord Shiva"],
  templeId: "",
  templeSlug: "",
  templeName: "",
  templeSlugs: [],
  chadhavaOptions: ["Contribute to Bhojan for 11 Brahmins"],
  assignedAddonIds: [],
  packages: [],
  active: true,
  showInHero: false,
  showInHeroCard: false,
  showInCatalog: true,
  badge: "",
  showBadge: true,
  displayOrder: "",
  ctaText: "",
  ctaLink: "",
  seoTitle: "",
  seoDescription: "",
  significance: "",
  samagri: "",
  faqs: [],
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getUniqueSlug(
  baseText: string,
  existingList: { slug: string }[],
  currentSlugToIgnore?: string | null
): string {
  const cleanBase = slugify(baseText) || "pooja";
  let candidate = cleanBase;
  let counter = 2;

  const isTaken = (s: string) =>
    existingList.some(
      (p) =>
        p.slug.toLowerCase().trim() === s.toLowerCase().trim() &&
        p.slug.toLowerCase().trim() !== currentSlugToIgnore?.toLowerCase().trim()
    );

  while (isTaken(candidate)) {
    candidate = `${cleanBase}-${counter}`;
    counter++;
  }

  return candidate;
}

export default function PoojasManager({
  token,
  onAuthError,
  onRefresh,
}: {
  token: string;
  onAuthError: () => void;
  onRefresh?: () => void;
}) {
  const [list, setList] = useState<Pooja[]>([]);
  const [temples, setTemples] = useState<Temple[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "temple" | "home">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [deityFilter, setDeityFilter] = useState<string>("all");
  const [packageFilter, setPackageFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("default");
  const [masterPackages, setMasterPackages] = useState<StandalonePackage[]>([]);
  const [quickPackageTargetPooja, setQuickPackageTargetPooja] = useState<Pooja | null>(null);

  // View Mode: Cards Grid vs Table & Dedicated Card Edit Modal State
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [editingCardPooja, setEditingCardPooja] = useState<Pooja | null>(null);

  // Bulk Puja Creation Modal & Dropdown state
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkModalMode, setBulkModalMode] = useState<"form" | "excel">("form");
  const [bulkDropdownOpen, setBulkDropdownOpen] = useState(false);
  
  // Wizard state
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [isDuplicating, setIsDuplicating] = useState(false);
  const [sourcePoojaTitle, setSourcePoojaTitle] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [draft, setDraft] = useState<PoojaDraft>(emptyDraft);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const isSlugConflict = useMemo(() => {
    const s = draft.slug.trim().toLowerCase();
    if (!s) return false;
    return list.some(
      (p) =>
        p.slug.trim().toLowerCase() === s &&
        p.slug.trim().toLowerCase() !== editingSlug?.trim().toLowerCase()
    );
  }, [draft.slug, list, editingSlug]);
  const [newBenefit, setNewBenefit] = useState("");
  const [newPackage, setNewPackage] = useState<PoojaPackage>({
    name: "",
    price: 501,
    description: "",
    sourceType: "manual",
  });
  const [isMasterPackageModalOpen, setIsMasterPackageModalOpen] = useState(false);
  const [editingPackageIdx, setEditingPackageIdx] = useState<number | null>(null);
  const [packageFeatureDraft, setPackageFeatureDraft] = useState("");
  const [packageStepNotice, setPackageStepNotice] = useState<string | null>(null);
  const [translatingTarget, setTranslatingTarget] = useState<"all" | "title" | "description" | "benefits" | null>(null);
  const isTranslating = translatingTarget !== null;

  // Custom Relationships ("Others") state
  const [customDeities, setCustomDeities] = useState<string[]>([]);
  const [newCustomDeity, setNewCustomDeity] = useState("");
  const [isAddingDeity, setIsAddingDeity] = useState(false);

  const [customChadhavas, setCustomChadhavas] = useState<string[]>([]);
  const [newCustomChadhava, setNewCustomChadhava] = useState("");
  const [isAddingChadhava, setIsAddingChadhava] = useState(false);

  const [isAddingTemple, setIsAddingTemple] = useState(false);
  const [newTempleName, setNewTempleName] = useState("");
  const [newTempleCity, setNewTempleCity] = useState("");
  const [newTempleState, setNewTempleState] = useState("");

  // Searchable Temple Dropdown state
  const [isTempleDropdownOpen, setIsTempleDropdownOpen] = useState(false);
  const [templeDropdownSearch, setTempleDropdownSearch] = useState("");

  const filteredTemples = useMemo(() => {
    if (!templeDropdownSearch.trim()) return temples;
    const q = templeDropdownSearch.trim().toLowerCase();
    return temples.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.hindiName && t.hindiName.toLowerCase().includes(q)) ||
        (t.city && t.city.toLowerCase().includes(q)) ||
        (t.state && t.state.toLowerCase().includes(q)) ||
        (t.deity && t.deity.toLowerCase().includes(q))
    );
  }, [temples, templeDropdownSearch]);

  const selectedTemple = useMemo(() => {
    if (draft.templeId) {
      const byId = temples.find((t) => {
        const tid = t._id ? String(t._id) : "";
        return (
          (tid && tid === draft.templeId) ||
          (t.id && String(t.id) === draft.templeId) ||
          t.slug === draft.templeId
        );
      });
      if (byId) return byId;
    }
    if (draft.templeSlug) {
      const bySlug = temples.find((t) => t.slug === draft.templeSlug);
      if (bySlug) return bySlug;
    }
    if (draft.templeSlugs && draft.templeSlugs.length > 0) {
      const bySlugs = temples.find((t) => draft.templeSlugs.includes(t.slug));
      if (bySlugs) return bySlugs;
    }
    return null;
  }, [temples, draft.templeId, draft.templeSlug, draft.templeSlugs]);

  const handleSelectTemple = (t: Temple) => {
    const stableId = t._id ? String(t._id) : (t.id || t.slug);
    setDraft((prev) => ({
      ...prev,
      templeId: stableId,
      templeSlug: t.slug,
      templeName: t.name,
      templeSlugs: [t.slug],
    }));
    setIsTempleDropdownOpen(false);
    setTempleDropdownSearch("");
  };

  const handleClearTemple = () => {
    setDraft((prev) => ({
      ...prev,
      templeId: "",
      templeSlug: "",
      templeName: "",
      templeSlugs: [],
    }));
    setIsTempleDropdownOpen(false);
    setTempleDropdownSearch("");
  };

  const renderTempleDropdown = () => (
    <div className="relative">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsTempleDropdownOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsTempleDropdownOpen((prev) => !prev);
          }
        }}
        className={`w-full flex items-center justify-between rounded-xl border bg-white px-3.5 py-2.5 text-xs transition-all cursor-pointer shadow-2xs ${
          isTempleDropdownOpen
            ? "border-saffron-500 ring-2 ring-saffron-100"
            : "border-saffron-200 hover:border-saffron-300"
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          <span className="text-sm shrink-0">🛕</span>
          {selectedTemple ? (
            <div className="truncate text-left">
              <span className="font-bold text-ink truncate block">
                {selectedTemple.name}
              </span>
              <span className="text-[11px] text-ink-soft truncate block">
                {selectedTemple.city}, {selectedTemple.state} • {selectedTemple.deity}
              </span>
            </div>
          ) : (
            <span className="text-ink-soft/70">
              Select temple from Temple Management database (optional)...
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          {selectedTemple && (
            <button
              type="button"
              title="Remove temple association"
              onClick={(e) => {
                e.stopPropagation();
                handleClearTemple();
              }}
              className="p-1 rounded-md text-ink-soft hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <ChevronDown
            className={`h-4 w-4 text-ink-soft transition-transform duration-200 ${
              isTempleDropdownOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {isTempleDropdownOpen && (
        <>
          <div
            className="fixed inset-0 z-20"
            onClick={() => {
              setIsTempleDropdownOpen(false);
              setTempleDropdownSearch("");
            }}
          />

          <div className="absolute left-0 right-0 top-full mt-1.5 z-30 max-h-72 overflow-hidden rounded-2xl border border-saffron-200 bg-white shadow-xl flex flex-col animate-fadeIn">
            <div className="p-2.5 border-b border-saffron-100 bg-saffron-50/40 flex items-center gap-2">
              <Search className="h-4 w-4 text-saffron-600 shrink-0" />
              <input
                type="text"
                autoFocus
                value={templeDropdownSearch}
                onChange={(e) => setTempleDropdownSearch(e.target.value)}
                placeholder="Search by temple name, city, state, deity..."
                className="w-full bg-transparent text-xs text-ink placeholder:text-ink-soft/50 focus:outline-none"
              />
              {templeDropdownSearch && (
                <button
                  type="button"
                  onClick={() => setTempleDropdownSearch("")}
                  className="text-ink-soft hover:text-ink text-xs"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="overflow-y-auto py-1 divide-y divide-saffron-50 max-h-60">
              <button
                type="button"
                onClick={handleClearTemple}
                className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between transition-colors ${
                  !selectedTemple
                    ? "bg-saffron-50/60 font-bold text-saffron-800"
                    : "text-ink-soft hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>🚫</span>
                  <span>— No Temple Assigned (General / Home Puja) —</span>
                </span>
                {!selectedTemple && <Check className="h-3.5 w-3.5 text-saffron-600" />}
              </button>

              {filteredTemples.map((temple) => {
                const isSelected =
                  selectedTemple?.slug === temple.slug ||
                  (temple._id && draft.templeId === String(temple._id));
                return (
                  <button
                    key={temple.slug || (temple._id ? String(temple._id) : temple.name)}
                    type="button"
                    onClick={() => handleSelectTemple(temple)}
                    className={`w-full px-3.5 py-2.5 text-left text-xs flex items-start justify-between gap-2 transition-colors ${
                      isSelected
                        ? "bg-saffron-50/80 text-saffron-900 font-bold"
                        : "text-ink hover:bg-saffron-50/40"
                    }`}
                  >
                    <div className="space-y-0.5 truncate">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-amber-600">🛕</span>
                        <span className="font-semibold text-ink truncate">{temple.name}</span>
                        {temple.hindiName && (
                          <span className="text-[11px] text-saffron-700 font-normal truncate">
                            ({temple.hindiName})
                          </span>
                        )}
                        {!isTempleActive(temple) && (
                          <span className="ml-1 px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-ink-soft truncate pl-5">
                        📍 {temple.city}, {temple.state} • {temple.deity}
                      </p>
                    </div>
                    {isSelected && (
                      <span className="shrink-0 p-1 rounded-full bg-saffron-500 text-white mt-0.5">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}

              {filteredTemples.length === 0 && (
                <div className="p-4 text-center text-xs text-ink-soft">
                  No temples found matching &ldquo;{templeDropdownSearch}&rdquo;.
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );

  // Media Banner upload state
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Pooja | null>(null);
  const [activeActionMenu, setActiveActionMenu] = useState<string | null>(null);

  // Pagination (9 cards / rows per page for even 3x3 desktop grid)
  const [page, setPage] = useState(1);
  const rowsPerPage = 9;

  const [availableAddons, setAvailableAddons] = useState<EnrichedAddon[]>([]);
  const [addonSearch, setAddonSearch] = useState("");
  const [newAddonPrice, setNewAddonPrice] = useState("251");
  const [newAddonCategory, setNewAddonCategory] = useState("Chadhava Seva");

  const allAddonsList = useMemo(() => {
    return availableAddons;
  }, [availableAddons]);

  const filteredAvailableAddons = useMemo(() => {
    if (!addonSearch.trim()) return allAddonsList;
    const q = addonSearch.trim().toLowerCase();
    return allAddonsList.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.category && a.category.toLowerCase().includes(q)) ||
        (a.description && a.description.toLowerCase().includes(q))
    );
  }, [allAddonsList, addonSearch]);

  const assignedAddons = useMemo(() => {
    return draft.assignedAddonIds.map((id) => {
      const match = allAddonsList.find((a) => (a._id || a.id) === id);
      if (match) return match;
      return {
        _id: id,
        id,
        name: id,
        price: 0,
        category: "Add-on",
        active: true,
      } as EnrichedAddon;
    });
  }, [draft.assignedAddonIds, allAddonsList]);

  useEffect(() => {
    let live = true;
    fetchCatalog().then((c) => {
      if (live) {
        setList(c.poojas || []);
        const templePool = Array.isArray(c.allTemples) ? c.allTemples : c.temples;
        if (templePool) setTemples(templePool);
        if (Array.isArray(c.packages)) setMasterPackages(c.packages);
      }
    });
    if (token) {
      fetchAdminAddons(token).then((res) => {
        if (live && res.ok) {
          setAvailableAddons(res.addons);
        }
      });
      fetchAdminPackages(token, { activeOnly: true }).then((res) => {
        if (live && res.ok) {
          setMasterPackages(res.packages as StandalonePackage[]);
        }
      });
    }
    return () => {
      live = false;
    };
  }, [token]);

  useEffect(() => {
    const handleCatalogUpdate = () => {
      if (token) {
        fetchAdminAddons(token).then((res) => {
          if (res.ok) setAvailableAddons(res.addons);
        });
        fetchAdminPackages(token, { activeOnly: true }).then((res) => {
          if (res.ok) setMasterPackages(res.packages as StandalonePackage[]);
        });
      }
    };
    window.addEventListener("catalog-updated", handleCatalogUpdate);
    return () => window.removeEventListener("catalog-updated", handleCatalogUpdate);
  }, [token]);

  const showNotification = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 4000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setIsUploadingImage(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const rawDataUrl = event.target?.result as string;
      if (!rawDataUrl) {
        setIsUploadingImage(false);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const optimizedUrl = canvas.toDataURL("image/jpeg", 0.82);
          setDraft((prev) => ({ ...prev, imageUrl: optimizedUrl }));
        } else {
          setDraft((prev) => ({ ...prev, imageUrl: rawDataUrl }));
        }
        setIsUploadingImage(false);
        showNotification("🖼️ Banner image uploaded successfully from your computer!");
      };
      img.onerror = () => {
        setDraft((prev) => ({ ...prev, imageUrl: rawDataUrl }));
        setIsUploadingImage(false);
        showNotification("🖼️ Banner image attached!");
      };
      img.src = rawDataUrl;
    };
    reader.onerror = () => {
      setUploadError("Could not read image file. Please try another image.");
      setIsUploadingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomDeity = () => {
    const trimmed = newCustomDeity.trim();
    if (!trimmed) return;
    if (!customDeities.includes(trimmed)) {
      setCustomDeities((prev) => [...prev, trimmed]);
    }
    if (!draft.deities.includes(trimmed)) {
      setDraft((prev) => ({ ...prev, deities: [...prev.deities, trimmed] }));
    }
    setNewCustomDeity("");
    setIsAddingDeity(false);
    showNotification(`✨ Added custom deity: "${trimmed}"`);
  };

  const handleAddCustomChadhava = async () => {
    const trimmed = newCustomChadhava.trim();
    if (!trimmed) return;
    const priceNum = Number(newAddonPrice) || 251;
    const category = newAddonCategory || "Chadhava Seva";

    let createdId = "";
    try {
      const res = await saveAdminAddon(
        {
          name: trimmed,
          price: priceNum,
          category,
          active: true,
        },
        token
      );
      if (res.ok && res.addon) {
        const created = res.addon;
        createdId = created._id || created.id;
        setAvailableAddons((prev) => [created as EnrichedAddon, ...prev.filter((a) => (a._id || a.id) !== createdId)]);
      }
    } catch (e) {
      console.warn("Could not save addon to server, using local fallback:", e);
    }

    if (!createdId) {
      createdId = `addon-${slugify(trimmed) || "custom"}-${Date.now().toString(36)}`;
      const fallbackAddon: EnrichedAddon = {
        _id: createdId,
        id: createdId,
        name: trimmed,
        description: trimmed,
        price: priceNum,
        category,
        active: true,
        currency: "INR",
        assignedPoojaCount: 1,
        assignedPoojaSlugs: [draft.slug],
        assignedPoojaTitles: [draft.title || "Current Puja"],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setAvailableAddons((prev) => [fallbackAddon, ...prev]);
    }

    if (!draft.assignedAddonIds.includes(createdId)) {
      setDraft((prev) => ({
        ...prev,
        assignedAddonIds: [...prev.assignedAddonIds, createdId],
        chadhavaOptions: Array.from(new Set([...prev.chadhavaOptions, trimmed])),
      }));
    }
    setNewCustomChadhava("");
    setIsAddingChadhava(false);
    showNotification(`🌸 Created add-on "${trimmed}" (₹${priceNum}) and assigned to puja!`);
  };

  const handleToggleAddonAssignment = (addonId: string) => {
    setDraft((prev) => {
      const isAssigned = prev.assignedAddonIds.includes(addonId);
      const nextAssigned = isAssigned
        ? prev.assignedAddonIds.filter((id) => id !== addonId)
        : [...prev.assignedAddonIds, addonId];
      return { ...prev, assignedAddonIds: nextAssigned };
    });
  };

  const handleRemoveAddonAssignment = (addonId: string) => {
    setDraft((prev) => ({
      ...prev,
      assignedAddonIds: prev.assignedAddonIds.filter((id) => id !== addonId),
    }));
  };

  const handleAddCustomTemple = async () => {
    const trimmedName = newTempleName.trim();
    const trimmedCity = newTempleCity.trim() || "India";
    const trimmedState = newTempleState.trim() || "India";
    if (!trimmedName) return;

    const baseSlug = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const slug = baseSlug || `temple-${Date.now().toString(36)}`;

    const newTemple: Temple = {
      slug,
      name: trimmedName,
      hindiName: trimmedName,
      city: trimmedCity,
      state: trimmedState,
      address: `${trimmedName}, ${trimmedCity}`,
      deity: draft.deities[0] || "Lord Shiva",
      pincode: "110001",
      description: `Sacred pilgrimage shrine of ${trimmedName} located in ${trimmedCity}.`,
      timings: "5:30 AM – 9:00 PM",
      active: true,
      poojaSlugs: [draft.slug],
    };

    const nextTemples = [...temples.filter((t) => t.slug !== slug), newTemple];
    setTemples(nextTemples);
    setDraft((prev) => ({
      ...prev,
      templeId: slug,
      templeSlug: slug,
      templeName: trimmedName,
      templeSlugs: [slug],
    }));

    try {
      await saveCatalogSection("temples", nextTemples, token);
    } catch {
      // Local state is updated
    }

    setNewTempleName("");
    setNewTempleCity("");
    setNewTempleState("");
    setIsAddingTemple(false);
    showNotification(`🛕 Added new temple: "${trimmedName}" (${trimmedCity})`);
  };

  const translateTitleOnly = async () => {
    const srcTitle = draft.title.trim() || draft.hindiTitle.trim() || draft.teluguTitle.trim() || draft.tamilTitle.trim();
    if (!srcTitle) {
      setError("Please enter the Puja Name in at least one language first to translate.");
      return;
    }
    const sourceLang = draft.title.trim() ? "en" : draft.hindiTitle.trim() ? "hi" : draft.teluguTitle.trim() ? "te" : "ta";
    const targets = ["en", "hi", "te", "ta"].filter((l) => l !== sourceLang);
    setTranslatingTarget("title");
    setError("");
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: srcTitle, source: sourceLang, targets }),
      });
      const data = await res.json();
      if (data.ok && data.translations) {
        setDraft((prev) => ({
          ...prev,
          title: sourceLang === "en" ? srcTitle : data.translations.en || prev.title || srcTitle,
          hindiTitle: sourceLang === "hi" ? srcTitle : data.translations.hi || prev.hindiTitle || srcTitle,
          teluguTitle: sourceLang === "te" ? srcTitle : data.translations.te || prev.teluguTitle || srcTitle,
          tamilTitle: sourceLang === "ta" ? srcTitle : data.translations.ta || prev.tamilTitle || srcTitle,
        }));
        showNotification("✨ Puja Name translated across all languages!");
      } else {
        setError(data.error || "Failed to translate Puja Name.");
      }
    } catch (e) {
      console.error("Title translate error:", e);
      setError("Could not complete title translation.");
    } finally {
      setTranslatingTarget(null);
    }
  };

  const translateDescriptionOnly = async () => {
    const srcDesc = draft.description.trim() || draft.hindiDescription.trim() || draft.teluguDescription.trim() || draft.tamilDescription.trim();
    if (!srcDesc) {
      setError("Please enter the Spiritual Description in at least one language first to translate.");
      return;
    }
    const sourceLang = draft.description.trim() ? "en" : draft.hindiDescription.trim() ? "hi" : draft.teluguDescription.trim() ? "te" : "ta";
    const targets = ["en", "hi", "te", "ta"].filter((l) => l !== sourceLang);
    setTranslatingTarget("description");
    setError("");
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: srcDesc, source: sourceLang, targets }),
      });
      const data = await res.json();
      if (data.ok && data.translations) {
        setDraft((prev) => ({
          ...prev,
          description: sourceLang === "en" ? srcDesc : data.translations.en || prev.description || srcDesc,
          hindiDescription: sourceLang === "hi" ? srcDesc : data.translations.hi || prev.hindiDescription || srcDesc,
          teluguDescription: sourceLang === "te" ? srcDesc : data.translations.te || prev.teluguDescription || srcDesc,
          tamilDescription: sourceLang === "ta" ? srcDesc : data.translations.ta || prev.tamilDescription || srcDesc,
        }));
        showNotification("✨ Spiritual Description translated across all languages!");
      } else {
        setError(data.error || "Failed to translate description.");
      }
    } catch (e) {
      console.error("Description translate error:", e);
      setError("Could not complete description translation.");
    } finally {
      setTranslatingTarget(null);
    }
  };

  const translateBenefitsOnly = async () => {
    const hasEn = draft.benefits.filter(Boolean).length > 0;
    const hasHi = draft.hindiBenefits.filter(Boolean).length > 0;
    const hasTe = draft.teluguBenefits.filter(Boolean).length > 0;
    const hasTa = draft.tamilBenefits.filter(Boolean).length > 0;

    if (!hasEn && !hasHi && !hasTe && !hasTa) {
      setError("Please add at least one Devotee Benefit in any language first to translate.");
      return;
    }

    const sourceLang = hasEn ? "en" : hasHi ? "hi" : hasTe ? "te" : "ta";
    const srcTexts = hasEn ? draft.benefits : hasHi ? draft.hindiBenefits : hasTe ? draft.teluguBenefits : draft.tamilBenefits;
    const targets = ["en", "hi", "te", "ta"].filter((l) => l !== sourceLang);

    setTranslatingTarget("benefits");
    setError("");
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts: srcTexts, source: sourceLang, targets }),
      });
      const data = await res.json();
      if (data.ok && data.translations) {
        setDraft((prev) => ({
          ...prev,
          benefits: sourceLang === "en" ? srcTexts : data.translations.en || prev.benefits || srcTexts,
          hindiBenefits: sourceLang === "hi" ? srcTexts : data.translations.hi || prev.hindiBenefits || srcTexts,
          teluguBenefits: sourceLang === "te" ? srcTexts : data.translations.te || prev.teluguBenefits || srcTexts,
          tamilBenefits: sourceLang === "ta" ? srcTexts : data.translations.ta || prev.tamilBenefits || srcTexts,
        }));
        showNotification("✨ Devotee Benefits translated across all languages!");
      } else {
        setError(data.error || "Failed to translate benefits.");
      }
    } catch (e) {
      console.error("Benefits translate error:", e);
      setError("Could not complete benefits translation.");
    } finally {
      setTranslatingTarget(null);
    }
  };

  const autoTranslateAll = async () => {
    const srcTitle = draft.title.trim() || draft.hindiTitle.trim() || draft.teluguTitle.trim() || draft.tamilTitle.trim();
    const srcDesc = draft.description.trim() || draft.hindiDescription.trim() || draft.teluguDescription.trim() || draft.tamilDescription.trim();

    if (!srcTitle && !srcDesc) {
      setError("Please enter the Title or Description in at least one language first to translate.");
      return;
    }

    setTranslatingTarget("all");
    setError("");
    try {
      // 1. Translate Title
      if (srcTitle) {
        const sourceLang = draft.title.trim() ? "en" : draft.hindiTitle.trim() ? "hi" : draft.teluguTitle.trim() ? "te" : "ta";
        const targets = ["en", "hi", "te", "ta"].filter((l) => l !== sourceLang);
        const resTitle = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: srcTitle, source: sourceLang, targets }),
        });
        const dataTitle = await resTitle.json();
        if (dataTitle.ok && dataTitle.translations) {
          setDraft((prev) => ({
            ...prev,
            title: sourceLang === "en" ? srcTitle : dataTitle.translations.en || prev.title || srcTitle,
            hindiTitle: sourceLang === "hi" ? srcTitle : dataTitle.translations.hi || prev.hindiTitle || srcTitle,
            teluguTitle: sourceLang === "te" ? srcTitle : dataTitle.translations.te || prev.teluguTitle || srcTitle,
            tamilTitle: sourceLang === "ta" ? srcTitle : dataTitle.translations.ta || prev.tamilTitle || srcTitle,
          }));
        }
      }

      // 2. Translate Description
      if (srcDesc) {
        const sourceLang = draft.description.trim() ? "en" : draft.hindiDescription.trim() ? "hi" : draft.teluguDescription.trim() ? "te" : "ta";
        const targets = ["en", "hi", "te", "ta"].filter((l) => l !== sourceLang);
        const resDesc = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: srcDesc, source: sourceLang, targets }),
        });
        const dataDesc = await resDesc.json();
        if (dataDesc.ok && dataDesc.translations) {
          setDraft((prev) => ({
            ...prev,
            description: sourceLang === "en" ? srcDesc : dataDesc.translations.en || prev.description || srcDesc,
            hindiDescription: sourceLang === "hi" ? srcDesc : dataDesc.translations.hi || prev.hindiDescription || srcDesc,
            teluguDescription: sourceLang === "te" ? srcDesc : dataDesc.translations.te || prev.teluguDescription || srcDesc,
            tamilDescription: sourceLang === "ta" ? srcDesc : dataDesc.translations.ta || prev.tamilDescription || srcDesc,
          }));
        }
      }

      // 3. Translate Benefits
      const hasEn = draft.benefits.filter(Boolean).length > 0;
      const hasHi = draft.hindiBenefits.filter(Boolean).length > 0;
      if (hasEn || hasHi) {
        const sourceLang = hasEn ? "en" : "hi";
        const srcTexts = hasEn ? draft.benefits : draft.hindiBenefits;
        const targets = ["en", "hi", "te", "ta"].filter((l) => l !== sourceLang);
        const resBen = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texts: srcTexts, source: sourceLang, targets }),
        });
        const dataBen = await resBen.json();
        if (dataBen.ok && dataBen.translations) {
          setDraft((prev) => ({
            ...prev,
            benefits: sourceLang === "en" ? srcTexts : dataBen.translations.en || prev.benefits || srcTexts,
            hindiBenefits: sourceLang === "hi" ? srcTexts : dataBen.translations.hi || prev.hindiBenefits || srcTexts,
            teluguBenefits: dataBen.translations.te || prev.teluguBenefits,
            tamilBenefits: dataBen.translations.ta || prev.tamilBenefits,
          }));
        }
      }

      showNotification("✨ All content translated and synchronized across all languages!");
    } catch (e) {
      console.error("Auto-translate error:", e);
      setError("Could not complete automatic translation. Please try again.");
    } finally {
      setTranslatingTarget(null);
    }
  };

  const startAdd = () => {
    setEditingSlug(null);
    setIsDuplicating(false);
    setSourcePoojaTitle("");
    setSlugManuallyEdited(false);
    setDraft({
      ...emptyDraft,
      startDate: getIndiaDateISO() || emptyDraft.startDate,
    });
    setEditingPackageIdx(null);
    setPackageFeatureDraft("");
    setPackageStepNotice(null);
    setIsMasterPackageModalOpen(false);
    setCurrentStep(1);
    setError("");
    setIsWizardOpen(true);
  };

  const startEdit = (p: Pooja) => {
    setEditingSlug(p.slug);
    setIsDuplicating(false);
    setSourcePoojaTitle("");
    setSlugManuallyEdited(true);

    const isHome = p.type === "home";
    const assignedTemple = isHome ? null : resolvePoojaTemple(p, temples);
    const resolvedTempleId = isHome ? "" : (p.templeId || (assignedTemple ? (assignedTemple._id ? String(assignedTemple._id) : (assignedTemple.id || assignedTemple.slug)) : ""));
    const resolvedTempleSlug = isHome ? "" : (p.templeSlug || (assignedTemple ? assignedTemple.slug : (p.templeSlugs?.[0] ?? "")));
    const resolvedTempleName = isHome ? "" : (p.templeName || (assignedTemple ? assignedTemple.name : ""));

    setDraft({
      slug: p.slug,
      title: p.title,
      hindiTitle: p.hindiTitle ?? "",
      teluguTitle: p.teluguTitle ?? "",
      tamilTitle: p.tamilTitle ?? "",
      category: p.category ?? "Rashifal Pooja",
      type: p.type ?? "temple",
      online: p.online ?? true,
      liveStreamUrl: p.liveStreamUrl ?? "",
      price: String(p.price),
      duration: p.duration ?? "1.5 hours",
      bestMuhurat: p.bestMuhurat ?? "",
      startDate: toISODateString(p.startDate) || p.startDate || "2026-10-04",
      description: p.description ?? "",
      hindiDescription: p.hindiDescription ?? "",
      teluguDescription: p.teluguDescription ?? "",
      tamilDescription: p.tamilDescription ?? "",
      benefits: p.benefits ? [...p.benefits] : [],
      hindiBenefits: p.hindiBenefits ? [...p.hindiBenefits] : [],
      teluguBenefits: p.teluguBenefits ? [...p.teluguBenefits] : [],
      tamilBenefits: p.tamilBenefits ? [...p.tamilBenefits] : [],
      emoji: p.emoji ?? "🪔",
      gradient: p.gradient ?? "from-saffron-500 to-saffron-700",
      imageUrl: p.imageUrl ?? "",
      daysFromToday: p.daysFromToday !== undefined ? String(p.daysFromToday) : "",
      eventTime: p.eventTime ?? "7:00 PM IST",
      seats: p.seats ?? "20 spots open",
      capacity: p.capacity !== undefined ? String(p.capacity) : "",
      live: p.live ?? false,
      deities: p.deities ? [...p.deities] : ["Lord Shiva"],
      templeId: isHome ? "" : resolvedTempleId,
      templeSlug: isHome ? "" : resolvedTempleSlug,
      templeName: isHome ? "" : resolvedTempleName,
      templeSlugs: isHome ? [] : (p.templeSlugs && p.templeSlugs.length > 0 ? [...p.templeSlugs] : (resolvedTempleSlug ? [resolvedTempleSlug] : [])),
      assignedAddonIds: p.assignedAddonIds ? [...p.assignedAddonIds] : [],
      chadhavaOptions: p.chadhavaOptions ? [...p.chadhavaOptions] : [],
      packages: p.packages && p.packages.length > 0
        ? p.packages.map((pkg) => ({
            ...pkg,
            id: pkg.id || slugify(pkg.name) || `pkg-${Math.random().toString(36).slice(2, 7)}`,
            sourceType: pkg.sourceType || (pkg.sourcePackageId ? "master" : "manual"),
            features: pkg.features ? [...pkg.features] : pkg.benefits ? [...pkg.benefits] : undefined,
            benefits: pkg.benefits ? [...pkg.benefits] : pkg.features ? [...pkg.features] : undefined,
          }))
        : [],
      active: isPoojaActive(p),
      showInHero:
        p.showInHero !== undefined
          ? Boolean(p.showInHero)
          : p.slug === "satyanarayan-katha" || p.slug === "rudrabhishek",
      showInHeroCard:
        p.showInHeroCard !== undefined
          ? Boolean(p.showInHeroCard)
          : p.slug === "satyanarayan-katha",
      showInCatalog: p.showInCatalog !== false,
      badge: p.badge ?? "",
      showBadge: p.showBadge !== false,
      displayOrder: p.displayOrder !== undefined ? String(p.displayOrder) : "",
      ctaText: p.ctaText ?? "",
      ctaLink: p.ctaLink ?? "",
      seoTitle: p.seoTitle ?? "",
      seoDescription: p.seoDescription ?? "",
      significance: p.significance ?? "",
      samagri: p.samagri ? p.samagri.join("\n") : "",
      faqs: p.faqs ? [...p.faqs] : [],
    });
    setEditingPackageIdx(null);
    setPackageFeatureDraft("");
    setPackageStepNotice(null);
    setIsMasterPackageModalOpen(false);
    setCurrentStep(1);
    setError("");
    setIsWizardOpen(true);
  };

  const startDuplicate = (p: Pooja) => {
    const duplicated = duplicatePooja(p, list, { activeDefault: false });
    setEditingSlug(null); // CRITICAL: null ensures saving appends a brand-new, separate puja record
    setIsDuplicating(true);
    setSourcePoojaTitle(p.title);
    setSlugManuallyEdited(true);

    const isHome = duplicated.type === "home";
    const assignedTemple = isHome ? null : resolvePoojaTemple(duplicated, temples);
    const resolvedTempleId = isHome ? "" : (duplicated.templeId || (assignedTemple ? (assignedTemple._id ? String(assignedTemple._id) : (assignedTemple.id || assignedTemple.slug)) : ""));
    const resolvedTempleSlug = isHome ? "" : (duplicated.templeSlug || (assignedTemple ? assignedTemple.slug : (duplicated.templeSlugs?.[0] ?? "")));
    const resolvedTempleName = isHome ? "" : (duplicated.templeName || (assignedTemple ? assignedTemple.name : ""));

    setDraft({
      slug: duplicated.slug,
      title: duplicated.title,
      hindiTitle: duplicated.hindiTitle ?? "",
      teluguTitle: duplicated.teluguTitle ?? "",
      tamilTitle: duplicated.tamilTitle ?? "",
      category: duplicated.category ?? "Rashifal Pooja",
      type: duplicated.type ?? "temple",
      online: duplicated.online ?? true,
      liveStreamUrl: duplicated.liveStreamUrl ?? "",
      price: String(duplicated.price),
      duration: duplicated.duration ?? "1.5 hours",
      bestMuhurat: duplicated.bestMuhurat ?? "",
      startDate: toISODateString(duplicated.startDate) || duplicated.startDate || "2026-10-04",
      description: duplicated.description ?? "",
      hindiDescription: duplicated.hindiDescription ?? "",
      teluguDescription: duplicated.teluguDescription ?? "",
      tamilDescription: duplicated.tamilDescription ?? "",
      benefits: duplicated.benefits ? [...duplicated.benefits] : [],
      hindiBenefits: duplicated.hindiBenefits ? [...duplicated.hindiBenefits] : [],
      teluguBenefits: duplicated.teluguBenefits ? [...duplicated.teluguBenefits] : [],
      tamilBenefits: duplicated.tamilBenefits ? [...duplicated.tamilBenefits] : [],
      emoji: duplicated.emoji ?? "🪔",
      gradient: duplicated.gradient ?? "from-saffron-500 to-saffron-700",
      imageUrl: duplicated.imageUrl ?? "",
      daysFromToday: duplicated.daysFromToday !== undefined ? String(duplicated.daysFromToday) : "",
      eventTime: duplicated.eventTime ?? "7:00 PM IST",
      seats: duplicated.seats ?? "20 spots open",
      capacity: duplicated.capacity !== undefined ? String(duplicated.capacity) : "",
      live: duplicated.live ?? false,
      deities: duplicated.deities ? [...duplicated.deities] : ["Lord Shiva"],
      templeId: isHome ? "" : resolvedTempleId,
      templeSlug: isHome ? "" : resolvedTempleSlug,
      templeName: isHome ? "" : resolvedTempleName,
      templeSlugs: isHome ? [] : (duplicated.templeSlugs && duplicated.templeSlugs.length > 0 ? [...duplicated.templeSlugs] : (resolvedTempleSlug ? [resolvedTempleSlug] : [])),
      assignedAddonIds: duplicated.assignedAddonIds ? [...duplicated.assignedAddonIds] : [],
      chadhavaOptions: duplicated.chadhavaOptions ? [...duplicated.chadhavaOptions] : [],
      packages: duplicated.packages && duplicated.packages.length > 0
        ? duplicated.packages.map((pkg) => ({
            ...pkg,
            id: pkg.id || slugify(pkg.name) || `pkg-${Math.random().toString(36).slice(2, 7)}`,
            sourceType: pkg.sourceType || (pkg.sourcePackageId ? "master" : "manual"),
          }))
        : [],
      active: false, // SAFE DEFAULT: Hidden / Draft by default
      showInHero: Boolean(duplicated.showInHero),
      showInHeroCard: Boolean(duplicated.showInHeroCard),
      showInCatalog: duplicated.showInCatalog !== false,
      badge: duplicated.badge ?? "",
      showBadge: duplicated.showBadge !== false,
      displayOrder: duplicated.displayOrder !== undefined ? String(duplicated.displayOrder) : "",
      ctaText: duplicated.ctaText ?? "",
      ctaLink: duplicated.ctaLink ?? "",
      seoTitle: duplicated.seoTitle ?? "",
      seoDescription: duplicated.seoDescription ?? "",
      significance: duplicated.significance ?? "",
      samagri: duplicated.samagri ? duplicated.samagri.join("\n") : "",
      faqs: duplicated.faqs ? [...duplicated.faqs] : [],
    });

    setEditingPackageIdx(null);
    setPackageFeatureDraft("");
    setPackageStepNotice(null);
    setIsMasterPackageModalOpen(false);
    setCurrentStep(1);
    setError("");
    setIsWizardOpen(true);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const c = await refreshCatalog();
      if (c.poojas) {
        setList(c.poojas);
      }
      const templePool = Array.isArray(c.allTemples) ? c.allTemples : c.temples;
      if (templePool) setTemples(templePool);
      onRefresh?.();
      showNotification("Puja Catalog refreshed with latest server data.");
    } catch (err) {
      console.error("Refresh catalog error:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSaveCard = async (updatedPooja: Pooja) => {
    const exists = list.some((p) => p.slug === updatedPooja.slug);
    const next = exists
      ? list.map((p) => (p.slug === updatedPooja.slug ? updatedPooja : p))
      : [updatedPooja, ...list];

    const res = await saveCatalogSection("poojas", next, token);
    if (!res.ok) {
      if (res.status === 401) onAuthError();
      throw new Error(res.error || "Failed to save service card");
    }

    setList(next);
    showNotification(`Card "${updatedPooja.title}" updated successfully!`);
    onRefresh?.();
  };

  const handleDeleteCard = async (target: Pooja) => {
    const next = list.filter((p) => p.slug !== target.slug);
    const res = await saveCatalogSection("poojas", next, token);
    if (!res.ok) {
      if (res.status === 401) onAuthError();
      throw new Error(res.error || "Failed to delete service card");
    }
    setList(next);
    showNotification(`Card "${target.title}" removed from catalog.`);
    onRefresh?.();
  };

  const toggleStatus = async (slug: string) => {
    const target = list.find((p) => p.slug === slug);
    if (!target) return;
    const nextActive = !isPoojaActive(target);
    const next = list.map((p) => (p.slug === slug ? { ...p, active: nextActive } : p));
    const res = await saveCatalogSection("poojas", next, token);
    if (!res.ok) {
      if (res.status === 401) onAuthError();
      return;
    }
    setList(next);
    showNotification(
      nextActive
        ? `🟢 Puja "${target.title}" is now ACTIVE & visible on the website!`
        : `⚪ Puja "${target.title}" is now HIDDEN from the website. You can edit and reactivate it anytime.`
    );
    setActiveActionMenu(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const next = list.filter((p) => p.slug !== deleteTarget.slug);
    const res = await saveCatalogSection("poojas", next, token);
    if (!res.ok) {
      if (res.status === 401) onAuthError();
      return;
    }
    setList(next);
    setDeleteTarget(null);
    setActiveActionMenu(null);
    showNotification("Pooja removed from catalog.");
  };

  const validateCurrentStep = (): boolean => {
    setError("");
    if (currentStep === 1) {
      if (!draft.title.trim()) {
        setError("Puja Name (English) is required.");
        return false;
      }
      
      // Auto-populate or sanitize slug so admin is never blocked
      let effectiveSlug = slugify(draft.slug.trim());
      if (!effectiveSlug) {
        effectiveSlug = getUniqueSlug(draft.title.trim(), list, editingSlug);
        setDraft((prev) => ({ ...prev, slug: effectiveSlug }));
      } else if (effectiveSlug !== draft.slug.trim()) {
        setDraft((prev) => ({ ...prev, slug: effectiveSlug }));
      }

      // If user typed a slug that conflicts with another puja, auto-disambiguate
      const hasConflict = list.some(
        (p) =>
          p.slug.trim().toLowerCase() === effectiveSlug &&
          p.slug.trim().toLowerCase() !== editingSlug?.trim().toLowerCase()
      );
      if (hasConflict) {
        effectiveSlug = getUniqueSlug(effectiveSlug, list, editingSlug);
        setDraft((prev) => ({ ...prev, slug: effectiveSlug }));
      }

      if (!draft.description.trim()) {
        setError("Description is required.");
        return false;
      }
    }
    if (currentStep === 3) {
      const price = Number(draft.price);
      if (Number.isNaN(price) || price <= 0) {
        setError("Base Price must be a valid positive number.");
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (!validateCurrentStep()) return;
    if (currentStep < 8) setCurrentStep(currentStep + 1);
  };

  const handlePrevStep = () => {
    setError("");
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const autoTranslateHindi = () => {
    if (!draft.title) return;
    // Helpful spiritual translation dictionary for quick transliteration
    const dict: Record<string, string> = {
      "ganesh": "गणेश",
      "shiva": "शिव",
      "rudrabhishek": "रुद्राभिषेक",
      "satyanarayan": "सत्यनारायण",
      "katha": "कथा",
      "pooja": "पूजा",
      "puja": "पूजा",
      "hanuman": "हनुमान",
      "shani": "शनि",
      "dev": "देव",
      "lakshmi": "लक्ष्मी",
      "durga": "दुर्गा",
      "navgraha": "नवग्रह",
      "shanti": "शांति",
      "jap": "जाप",
      "mool": "मूल",
      "mantra": "मंत्र",
      "anushthan": "अनुष्ठान",
    };
    const words = draft.title.toLowerCase().split(/\s+/);
    const translated = words.map((w) => dict[w] || w).join(" ");
    setDraft({ ...draft, hindiTitle: translated.charAt(0).toUpperCase() + translated.slice(1) });
  };

  const savePooja = async () => {
    if (!validateCurrentStep()) return;
    setSaving(true);
    setError("");

    let finalSlug = slugify(draft.slug.trim());
    if (!finalSlug) {
      finalSlug = getUniqueSlug(draft.title.trim(), list, editingSlug);
    }
    const hasConflict = list.some(
      (p) =>
        p.slug.trim().toLowerCase() === finalSlug &&
        p.slug.trim().toLowerCase() !== editingSlug?.trim().toLowerCase()
    );
    if (hasConflict) {
      finalSlug = getUniqueSlug(finalSlug, list, editingSlug);
    }

    const pooja: Pooja = {
      slug: finalSlug,
      title: draft.title.trim(),
      hindiTitle: draft.hindiTitle.trim() || draft.title.trim(),
      teluguTitle: draft.teluguTitle.trim() || undefined,
      tamilTitle: draft.tamilTitle.trim() || undefined,
      category: draft.category,
      type: draft.type,
      online: draft.online,
      liveStreamUrl: draft.liveStreamUrl.trim() || undefined,
      price: Number(draft.price) || 1101,
      duration: draft.duration.trim() || "Flexible",
      bestMuhurat: draft.bestMuhurat.trim() || "Auspicious Muhurat",
      startDate: toISODateString(draft.startDate) || draft.startDate.trim() || "2026-10-04",
      description: draft.description.trim(),
      hindiDescription: draft.hindiDescription.trim() || undefined,
      teluguDescription: draft.teluguDescription.trim() || undefined,
      tamilDescription: draft.tamilDescription.trim() || undefined,
      benefits: draft.benefits.filter(Boolean),
      hindiBenefits: draft.hindiBenefits.filter(Boolean).length > 0 ? draft.hindiBenefits.filter(Boolean) : undefined,
      teluguBenefits: draft.teluguBenefits.filter(Boolean).length > 0 ? draft.teluguBenefits.filter(Boolean) : undefined,
      tamilBenefits: draft.tamilBenefits.filter(Boolean).length > 0 ? draft.tamilBenefits.filter(Boolean) : undefined,
      emoji: draft.emoji.trim() || "🪔",
      gradient: draft.gradient,
      imageUrl: draft.imageUrl.trim() || undefined,
      deities: draft.deities,
      templeId: draft.type === "home" ? undefined : (draft.templeId.trim() || undefined),
      templeSlug: draft.type === "home" ? undefined : (draft.templeSlug.trim() || undefined),
      templeName: draft.type === "home" ? undefined : (draft.templeName.trim() || undefined),
      templeSlugs:
        draft.type === "home"
          ? []
          : draft.templeSlug.trim()
          ? [draft.templeSlug.trim()]
          : draft.templeSlugs.filter(Boolean),
      assignedAddonIds: draft.assignedAddonIds,
      chadhavaOptions: draft.chadhavaOptions,
      packages:
        draft.packages.length > 0
          ? draft.packages.map((pkg) => {
              const sourceType: "master" | "manual" =
                pkg.sourceType === "master" || Boolean(pkg.sourcePackageId) ? "master" : "manual";
              const features = pkg.features
                ? pkg.features.filter(Boolean)
                : pkg.benefits
                ? pkg.benefits.filter(Boolean)
                : undefined;
              return {
                ...pkg,
                id: pkg.id || slugify(pkg.name) || `pkg-${Math.random().toString(36).slice(2, 7)}`,
                sourceType,
                sourcePackageId: sourceType === "master" ? pkg.sourcePackageId : undefined,
                features,
                benefits: features ? [...features] : undefined,
              };
            })
          : [],
      active: draft.active,
      showInHero: draft.showInHero,
      showInHeroCard: draft.showInHeroCard,
      showInCatalog: draft.showInCatalog,
      badge: draft.badge.trim() || undefined,
      showBadge: draft.showBadge,
      displayOrder: draft.displayOrder.trim() && !Number.isNaN(Number(draft.displayOrder)) ? Number(draft.displayOrder) : undefined,
      ctaText: draft.ctaText.trim() || undefined,
      ctaLink: draft.ctaLink.trim() || undefined,
      seoTitle: draft.seoTitle.trim() || undefined,
      seoDescription: draft.seoDescription.trim() || undefined,
      significance: draft.significance.trim() || undefined,
      samagri: draft.samagri.trim()
        ? draft.samagri
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
      faqs:
        draft.faqs.filter((f) => f.question.trim() && f.answer.trim()).length > 0
          ? draft.faqs.filter((f) => f.question.trim() && f.answer.trim())
          : undefined,
      createdAt: editingSlug
        ? list.find(
            (p) => p.slug.trim().toLowerCase() === editingSlug.trim().toLowerCase()
          )?.createdAt
        : new Date().toISOString(),
      isNew: editingSlug
        ? list.find(
            (p) => p.slug.trim().toLowerCase() === editingSlug.trim().toLowerCase()
          )?.isNew
        : true,
    };

    if (draft.daysFromToday.trim() && !Number.isNaN(Number(draft.daysFromToday))) {
      pooja.daysFromToday = Number(draft.daysFromToday);
      pooja.eventTime = draft.eventTime.trim() || undefined;
      pooja.seats = draft.seats.trim() || undefined;
      if (draft.capacity.trim() && !Number.isNaN(Number(draft.capacity))) {
        pooja.capacity = Number(draft.capacity);
      }
      pooja.live = draft.live;
    }

    const next = editingSlug
      ? list.map((p) =>
          p.slug.trim().toLowerCase() === editingSlug.trim().toLowerCase() ? pooja : p
        )
      : [pooja, ...list];

    const res = await saveCatalogSection("poojas", next, token);
    setSaving(false);

    if (!res.ok) {
      if (res.status === 401) {
        onAuthError();
        return;
      }
      setError(res.error ?? "Failed to save puja changes.");
      return;
    }

    const wasDuplicating = isDuplicating;
    const duplicatedTitle = pooja.title;
    setList(next);
    if (!editingSlug) {
      setPage(1);
    }
    setIsWizardOpen(false);
    setDraft(emptyDraft);
    setEditingSlug(null);
    setIsDuplicating(false);
    setSourcePoojaTitle("");
    setSlugManuallyEdited(false);
    showNotification(
      editingSlug
        ? "Puja updated successfully!"
        : wasDuplicating
        ? `📋 Duplicated puja "${duplicatedTitle}" created as a Hidden Draft! You can review or activate it anytime.`
        : "New Puja ceremony published!"
    );
  };

  const dynamicCategories = useMemo(() => {
    const set = new Set<string>();
    CATEGORIES.forEach((c) => set.add(c));
    list.forEach((p) => {
      if (p.category && p.category.trim()) set.add(p.category.trim());
    });
    return Array.from(set);
  }, [list]);

  const dynamicDeities = useMemo(() => {
    const set = new Set<string>();
    AVAILABLE_DEITIES.forEach((d) => set.add(d));
    list.forEach((p) => {
      if (p.deities && Array.isArray(p.deities)) {
        p.deities.forEach((d) => {
          if (d && d.trim()) set.add(d.trim());
        });
      }
    });
    return Array.from(set);
  }, [list]);

  const effectivePackagesBySlug = useMemo(() => {
    const map = new Map<string, PoojaPackage[]>();
    for (const p of list) {
      map.set(p.slug, resolveEffectivePackagesForPooja(p, masterPackages));
    }
    return map;
  }, [list, masterPackages]);

  const packageFilterOptions = useMemo(
    () => getPoojaPackageFilterOptions(list, masterPackages),
    [list, masterPackages]
  );

  const hasActiveFilters = Boolean(
    search.trim() ||
    typeFilter !== "all" ||
    categoryFilter !== "all" ||
    statusFilter !== "all" ||
    deityFilter !== "all" ||
    packageFilter !== "all" ||
    sortBy !== "default"
  );

  const resetAllFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setStatusFilter("all");
    setDeityFilter("all");
    setPackageFilter("all");
    setSortBy("default");
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const result = list.filter((p) => {
      const effectivePkgs = effectivePackagesBySlug.get(p.slug) || [];
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.hindiTitle && p.hindiTitle.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.deities && p.deities.some((d) => d.toLowerCase().includes(q))) ||
        effectivePkgs.some(
          (pkg) =>
            pkg.name.toLowerCase().includes(q) ||
            (pkg.hindiName && pkg.hindiName.toLowerCase().includes(q)) ||
            (pkg.teluguName && pkg.teluguName.toLowerCase().includes(q)) ||
            (pkg.tamilName && pkg.tamilName.toLowerCase().includes(q))
        );

      const matchesType =
        typeFilter === "all" ||
        (typeFilter === "temple" && (p.type === "temple" || !p.type)) ||
        (typeFilter === "home" && p.type === "home");

      const matchesCat =
        categoryFilter === "all" ||
        (p.category ? p.category.toLowerCase().trim() === categoryFilter.toLowerCase().trim() : false);

      const matchesDeity =
        deityFilter === "all" ||
        (p.deities && p.deities.some((d) => d.toLowerCase().trim() === deityFilter.toLowerCase().trim()));

      const matchesPackage =
        packageFilter === "all" ||
        effectivePkgs.some((pkg) => pkg.name.trim().toLowerCase() === packageFilter);

      const active = isPoojaActive(p);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && active) ||
        (statusFilter === "inactive" && !active);

      return matchesSearch && matchesType && matchesCat && matchesDeity && matchesPackage && matchesStatus;
    });

    if (sortBy === "name-asc") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "name-desc") {
      result.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortBy === "price-asc") {
      result.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    } else {
      const indexMap = new Map<string, number>();
      list.forEach((item, idx) => indexMap.set(item.slug, idx));

      const getAdminRank = (p: Pooja): [number, number] => {
        const ts = p.createdAt ? Date.parse(p.createdAt) : NaN;
        const idx = indexMap.get(p.slug) ?? 0;
        const isStatic = STATIC_POOJA_SLUGS.has(p.slug.toLowerCase().trim());

        // Tier 0: Newly created items (createdAt >= 2026-12-31) -> newest timestamp first
        if (Number.isFinite(ts) && ts >= RECENT_CREATED_CUTOFF_MS) {
          return [0, -ts];
        }
        // Tier 1: Legacy custom (non-static) items lacking createdAt -> most recently appended (highest index) first
        if (!Number.isFinite(ts) && !isStatic) {
          return [1, -idx];
        }
        // Tier 2: Older timestamped items -> newest timestamp first
        if (Number.isFinite(ts)) {
          return [2, -ts];
        }
        // Tier 3: Built-in static catalog items -> preserve original sequence
        return [3, idx];
      };

      result.sort((a, b) => {
        const [tierA, subA] = getAdminRank(a);
        const [tierB, subB] = getAdminRank(b);
        if (tierA !== tierB) return tierA - tierB;
        return subA - subB;
      });
    }

    return result;
  }, [list, search, typeFilter, categoryFilter, deityFilter, packageFilter, statusFilter, sortBy, effectivePackagesBySlug]);

  const activeCount = list.filter((p) => isPoojaActive(p)).length;
  const inactiveCount = list.filter((p) => !isPoojaActive(p)).length;
  const templeCount = list.filter((p) => p.type === "temple" || !p.type).length;
  const homeCount = list.filter((p) => p.type === "home").length;
  const totalPages = Math.ceil(filtered.length / rowsPerPage) || 1;
  const paginated = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  return (
    <div className="space-y-6">
      {/* ────────────────── WIZARD MODAL ────────────────── */}
      {isWizardOpen ? (
        <div className="rounded-3xl border border-saffron-200 bg-white shadow-xl overflow-hidden animate-fadeIn">
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-saffron-100 bg-gradient-to-r from-orange-50/50 via-white to-purple-50/30 px-6 py-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsWizardOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-saffron-200 bg-white text-ink-soft hover:bg-saffron-50"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <h2 className="text-lg font-bold text-ink">
                  {editingSlug
                    ? "Edit Puja Ceremony"
                    : isDuplicating
                    ? "Duplicate Puja Ceremony (Draft)"
                    : "Create New Puja"}
                </h2>
                <p className="text-xs text-ink-soft">
                  {editingSlug
                    ? "Update an existing puja ceremony in your digital catalog"
                    : isDuplicating
                    ? "Review and customize copied details before saving as a separate draft puja"
                    : "Add or update a puja ceremony in your digital catalog"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsWizardOpen(false);
                setIsDuplicating(false);
                setSourcePoojaTitle("");
              }}
              className="text-ink-soft/60 hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 min-h-[580px]">
            {/* Step Navigation Sidebar */}
            <div className="border-r border-saffron-100 bg-cream/30 p-4 space-y-1.5">
              {WIZARD_STEPS.map((step) => {
                const isCurrent = currentStep === step.id;
                const isPassed = currentStep > step.id;
                const Icon = step.icon;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      if (validateCurrentStep()) setCurrentStep(step.id);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-xs font-semibold transition-all text-left ${
                      isCurrent
                        ? "bg-gradient-to-r from-saffron-500 to-saffron-600 text-white shadow-md shadow-saffron-500/20"
                        : isPassed
                        ? "bg-white text-saffron-800 border border-saffron-100"
                        : "text-ink-soft hover:bg-white/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{step.label}</span>
                    </div>
                    {isPassed && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                  </button>
                );
              })}
            </div>

            {/* Step Content Form */}
            <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col justify-between">
              <div className="space-y-6 max-w-3xl">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 font-medium">
                    {error}
                  </div>
                )}

                {/* ── STEP 1: Basic Info ── */}
                {currentStep === 1 && (
                  <div className="space-y-5">
                    {/* Duplication Banner */}
                    {isDuplicating && (
                      <div className="flex items-start gap-3 rounded-2xl border border-purple-200 bg-purple-50/90 p-3.5 text-xs text-purple-900 font-medium shadow-xs animate-fadeIn">
                        <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-purple-200 text-purple-800 shrink-0 mt-0.5">
                          <Copy className="h-4 w-4" />
                        </div>
                        <div className="space-y-0.5">
                          <div className="font-bold text-purple-950">
                            Duplicating Ceremony from &quot;{sourcePoojaTitle}&quot;
                          </div>
                          <p className="text-purple-800 text-[11px] leading-relaxed">
                            A unique slug has been generated and publish status defaults to{" "}
                            <span className="font-bold underline decoration-purple-400">Hidden (Draft)</span>.
                            Original bookings and transaction counts are excluded. You can modify any details across all 8 steps before saving.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-saffron-100">
                      <div>
                        <h3 className="text-base font-bold text-ink">Basic Info & Multilingual Content</h3>
                        <p className="text-xs text-ink-soft">Step 1 of 8 — Enter in English or all 4 languages, or 1-click Auto-Translate</p>
                      </div>
                      <button
                        type="button"
                        onClick={autoTranslateAll}
                        disabled={translatingTarget !== null || (!draft.title.trim() && !draft.description.trim())}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-saffron-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-purple-500/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {translatingTarget === "all" ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Translating All to 3 Languages…</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                            <span>✨ AI Auto-Translate All (Title, Content & Benefits)</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-4">
                      {/* English Title */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-ink">
                            Puja Name (English) *
                          </label>
                          <button
                            type="button"
                            onClick={translateTitleOnly}
                            disabled={translatingTarget !== null || !draft.title.trim()}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 via-indigo-600 to-saffron-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Translate English name into Hindi, Telugu, and Tamil"
                          >
                            {translatingTarget === "title" ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span>Translating Name…</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="h-3 w-3 text-amber-300" />
                                <span>✨ AI Auto-Translate Name</span>
                              </>
                            )}
                          </button>
                        </div>
                        <input
                          type="text"
                          value={draft.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!slugManuallyEdited) {
                              const autoSlug = slugify(val);
                              setDraft((prev) => ({ ...prev, title: val, slug: autoSlug }));
                            } else {
                              setDraft((prev) => ({ ...prev, title: val }));
                            }
                          }}
                          placeholder="e.g. Rahu-Ketu Mool Mantra Jap & Shanti Anushthan"
                          className="w-full rounded-xl border border-saffron-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-saffron-500 focus:outline-none"
                        />
                      </div>

                      {/* URL Slug (Customizable, Unique, with Realtime Feedback) */}
                      <div className="rounded-2xl border border-saffron-200/90 bg-cream/30 p-3.5 sm:p-4 space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                          <div>
                            <label className="block text-xs font-bold text-ink">
                              Puja URL Slug *
                            </label>
                            <p className="text-[11px] text-ink-soft">
                              Public booking link: <span className="font-mono text-saffron-800 font-semibold">/puja/{draft.slug || "your-slug"}</span>
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const generated = getUniqueSlug(draft.title || "pooja", list, editingSlug);
                                setDraft((prev) => ({ ...prev, slug: generated }));
                                setSlugManuallyEdited(false);
                                setError("");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-saffron-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-saffron-700 shadow-2xs hover:bg-saffron-50 transition-colors"
                              title="Sync slug with Puja Name"
                            >
                              <RefreshCw className="h-3 w-3" />
                              <span>Sync with Name</span>
                            </button>

                            {isSlugConflict && (
                              <button
                                type="button"
                                onClick={() => {
                                  const unique = getUniqueSlug(draft.slug || draft.title || "pooja", list, editingSlug);
                                  setDraft((prev) => ({ ...prev, slug: unique }));
                                  setError("");
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-500 to-saffron-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:from-amber-600 hover:to-saffron-700 transition-colors"
                                title="Auto-generate a unique slug that does not conflict"
                              >
                                <Sparkles className="h-3 w-3" />
                                <span>⚡ Make Unique</span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="relative">
                          <input
                            type="text"
                            value={draft.slug}
                            onChange={(e) => {
                              const val = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                              setDraft((prev) => ({ ...prev, slug: val }));
                              setSlugManuallyEdited(true);
                              setError("");
                            }}
                            placeholder="e.g. rahu-ketu-jap-anushthan"
                            className={`w-full rounded-xl border bg-white px-3.5 py-2 text-xs font-mono text-ink focus:outline-none ${
                              isSlugConflict
                                ? "border-amber-400 bg-amber-50/20 focus:border-amber-500"
                                : "border-saffron-200 focus:border-saffron-500"
                            }`}
                          />
                        </div>

                        {/* Realtime Status Badges */}
                        <div className="flex items-center gap-2 pt-0.5 text-[11px]">
                          {isSlugConflict ? (
                            <span className="flex items-center gap-1 text-amber-700 font-medium">
                              <span>⚠️ This slug is used by another puja. Click &ldquo;⚡ Make Unique&rdquo; or edit freely.</span>
                            </span>
                          ) : draft.slug.trim() ? (
                            <span className="flex items-center gap-1 text-emerald-700 font-medium">
                              <span>✓ Slug is available & ready</span>
                            </span>
                          ) : (
                            <span className="text-ink-soft">Enter lowercase letters, numbers, and hyphens.</span>
                          )}
                        </div>
                      </div>

                      {/* 3 Regional Language Titles */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-2xl border border-saffron-100 bg-saffron-50/40">
                        <div>
                          <label className="block text-[11px] font-bold text-saffron-900 mb-1">
                            🇮🇳 हिन्दी Name (Hindi)
                          </label>
                          <input
                            type="text"
                            value={draft.hindiTitle}
                            onChange={(e) => setDraft({ ...draft, hindiTitle: e.target.value })}
                            placeholder="पूजा का नाम (हिंदी)"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-saffron-900 mb-1">
                            🇮🇳 తెలుగు Name (Telugu)
                          </label>
                          <input
                            type="text"
                            value={draft.teluguTitle}
                            onChange={(e) => setDraft({ ...draft, teluguTitle: e.target.value })}
                            placeholder="పూజ పేరు (తెలుగు)"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-saffron-900 mb-1">
                            🇮🇳 தமிழ் Name (Tamil)
                          </label>
                          <input
                            type="text"
                            value={draft.tamilTitle}
                            onChange={(e) => setDraft({ ...draft, tamilTitle: e.target.value })}
                            placeholder="பூஜை பெயர் (தமிழ்)"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-ink mb-1">Category</label>
                          <select
                            value={draft.category}
                            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                            className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-saffron-500 focus:outline-none"
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-ink mb-1">Ritual Type</label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setDraft({ ...draft, type: "temple" })}
                              className={`flex-1 rounded-xl py-2.5 text-xs font-bold border transition-all ${
                                draft.type === "temple"
                                  ? "border-saffron-500 bg-saffron-50 text-saffron-700 shadow-sm"
                                  : "border-slate-200 text-ink-soft hover:bg-slate-50"
                              }`}
                            >
                              🛕 Temple
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  type: "home",
                                  templeId: "",
                                  templeSlug: "",
                                  templeName: "",
                                  templeSlugs: [],
                                })
                              }
                              className={`flex-1 rounded-xl py-2.5 text-xs font-bold border transition-all ${
                                draft.type === "home"
                                  ? "border-saffron-500 bg-saffron-50 text-saffron-700 shadow-sm"
                                  : "border-slate-200 text-ink-soft hover:bg-slate-50"
                              }`}
                            >
                              🏠 Home
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Associated Temple Dropdown (Only shown for Temple Pujas) */}
                      {draft.type === "temple" && (
                        <div className="rounded-2xl border border-saffron-100 bg-amber-50/30 p-3.5 space-y-1.5 animate-fadeIn">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-bold text-ink flex items-center gap-1.5">
                              <span>🛕</span>
                              <span>Associated Temple (Shown on Homepage Card Badge)</span>
                            </label>
                            {selectedTemple && (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Check className="h-3 w-3" /> Linked to Temple
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-ink-soft">
                            Select the temple from the Temple Management module. Its name will display as an elegant badge on the homepage card banner.
                          </p>
                          {renderTempleDropdown()}
                        </div>
                      )}

                      {/* English Description */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-ink">
                            Spiritual Description / Content (English) *
                          </label>
                          <button
                            type="button"
                            onClick={translateDescriptionOnly}
                            disabled={translatingTarget !== null || !draft.description.trim()}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 via-indigo-600 to-saffron-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Translate English content into Hindi, Telugu, and Tamil"
                          >
                            {translatingTarget === "description" ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span>Translating Content…</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="h-3 w-3 text-amber-300" />
                                <span>✨ AI Auto-Translate Content (Hindi, Telugu, Tamil)</span>
                              </>
                            )}
                          </button>
                        </div>
                        <textarea
                          rows={3}
                          value={draft.description}
                          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                          placeholder="Brings deep mental peace, emotional stability & removes shadow planet dosha..."
                          className="w-full rounded-xl border border-saffron-200 bg-white px-4 py-2 text-sm text-ink focus:border-saffron-500 focus:outline-none"
                        />
                      </div>

                      {/* 3 Regional Descriptions */}
                      <div className="space-y-3 p-3.5 rounded-2xl border border-saffron-100 bg-saffron-50/40">
                        <div>
                          <label className="block text-[11px] font-bold text-saffron-900 mb-1">
                            🇮🇳 हिन्दी Description (Hindi)
                          </label>
                          <textarea
                            rows={2}
                            value={draft.hindiDescription}
                            onChange={(e) => setDraft({ ...draft, hindiDescription: e.target.value })}
                            placeholder="पूजा का आध्यात्मिक विवरण (हिंदी)"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-saffron-900 mb-1">
                              🇮🇳 తెలుగు Description (Telugu)
                            </label>
                            <textarea
                              rows={2}
                              value={draft.teluguDescription}
                              onChange={(e) => setDraft({ ...draft, teluguDescription: e.target.value })}
                              placeholder="ఆధ్యాత్మిక వివరాలు (తెలుగు)"
                              className="w-full rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-saffron-900 mb-1">
                              🇮🇳 தமிழ் Description (Tamil)
                            </label>
                            <textarea
                              rows={2}
                              value={draft.tamilDescription}
                              onChange={(e) => setDraft({ ...draft, tamilDescription: e.target.value })}
                              placeholder="ஆன்மீக விளக்கம் (தமிழ்)"
                              className="w-full rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Visibility / Show & Hide Toggle */}
                      <div className="rounded-2xl border border-saffron-200 bg-gradient-to-r from-orange-50/50 to-amber-50/40 p-4 flex items-center justify-between gap-4 shadow-sm">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-ink">Website Visibility (Show / Hide)</span>
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                draft.active
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                  : "bg-slate-200 text-slate-700 border border-slate-300"
                              }`}
                            >
                              {draft.active ? "🟢 Active (Visible to Devotees)" : "⚪ Hidden (Admin Draft)"}
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-soft mt-0.5">
                            {draft.active
                              ? "Visible on the public website and available for devotees to book."
                              : "Hidden from the public website. You can edit this puja anytime and reactivate it for future dates/festivals without recreating it."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDraft({ ...draft, active: !draft.active })}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            draft.active ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                          title={draft.active ? "Click to set as hidden" : "Click to set as active"}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              draft.active ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Display Settings — Where should this puja appear? */}
                      <div className="rounded-2xl border border-saffron-200 bg-gradient-to-r from-orange-50/50 to-amber-50/40 p-4 space-y-3 shadow-sm">
                        <div className="border-b border-saffron-200/60 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-ink">
                              Display Settings — Where should this puja appear?
                            </span>
                            <span className="inline-block rounded-full bg-saffron-100 text-saffron-800 border border-saffron-300 px-2 py-0.5 text-[10px] font-bold">
                              Placement Control
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-soft mt-0.5">
                            Choose the independent placements across the home hero section, hero featured card, and public puja catalog.
                          </p>
                        </div>

                        <div className="space-y-2.5 pt-1">
                          {/* Checkbox 1: Hero Section */}
                          <label className="flex items-start gap-3 rounded-xl border border-saffron-100/80 bg-white/80 p-3 hover:bg-white cursor-pointer transition-colors">
                            <input
                              type="checkbox"
                              id="showInHero"
                              name="showInHero"
                              checked={draft.showInHero}
                              onChange={(e) => setDraft({ ...draft, showInHero: e.target.checked })}
                              className="mt-0.5 h-4 w-4 rounded border-saffron-300 text-saffron-600 focus:ring-saffron-500 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <span className="text-xs font-bold text-ink block">
                                Show in Hero Section (Featured Sacred Rituals)
                              </span>
                              <span className="text-[11px] text-ink-soft block mt-0.5">
                                Appears under Featured Sacred Rituals in the landing page hero banner.
                              </span>
                            </div>
                          </label>

                          {/* Checkbox 2: Hero Featured Puja Card */}
                          <label className="flex items-start gap-3 rounded-xl border border-saffron-100/80 bg-white/80 p-3 hover:bg-white cursor-pointer transition-colors">
                            <input
                              type="checkbox"
                              id="showInHeroCard"
                              name="showInHeroCard"
                              checked={draft.showInHeroCard}
                              onChange={(e) => setDraft({ ...draft, showInHeroCard: e.target.checked })}
                              className="mt-0.5 h-4 w-4 rounded border-saffron-300 text-saffron-600 focus:ring-saffron-500 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <span className="text-xs font-bold text-ink block">
                                Show in Hero Featured Puja Card (right-side booking card)
                              </span>
                              <span className="text-[11px] text-ink-soft block mt-0.5">
                                Featured in the right-side booking card next to Lord Ganesha.
                              </span>
                            </div>
                          </label>

                          {/* Checkbox 3: Puja Catalog */}
                          <label className="flex items-start gap-3 rounded-xl border border-saffron-100/80 bg-white/80 p-3 hover:bg-white cursor-pointer transition-colors">
                            <input
                              type="checkbox"
                              id="showInCatalog"
                              name="showInCatalog"
                              checked={draft.showInCatalog}
                              onChange={(e) => setDraft({ ...draft, showInCatalog: e.target.checked })}
                              className="mt-0.5 h-4 w-4 rounded border-saffron-300 text-saffron-600 focus:ring-saffron-500 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <span className="text-xs font-bold text-ink block">
                                Show in Puja Catalog
                              </span>
                              <span className="text-[11px] text-ink-soft block mt-0.5">
                                Listed in the public Puja Catalog and search listings.
                              </span>
                            </div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 2: Media ── */}
                {currentStep === 2 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-base font-bold text-ink">Media & Visual Aesthetics</h3>
                      <p className="text-xs text-ink-soft">Step 2 of 8 — Banner image, sacred fallback, and icon</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1">Icon / Emoji</label>
                        <input
                          type="text"
                          value={draft.emoji}
                          onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
                          className="w-24 rounded-xl border border-saffron-200 bg-white px-4 py-2 text-center text-2xl focus:border-saffron-500 focus:outline-none"
                        />
                      </div>

                      {/* Banner Image Option: URL or Computer Upload */}
                      <div className="rounded-2xl border border-saffron-200 bg-cream/20 p-4 space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                          <div>
                            <label className="block text-xs font-bold text-ink">
                              Puja Banner Image
                            </label>
                            <p className="text-[11px] text-ink-soft">
                              Upload an auspicious photo from your computer or provide a web URL
                            </p>
                          </div>
                          {draft.imageUrl && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                              ✓ Banner Attached
                            </span>
                          )}
                        </div>

                        {/* Upload from Computer & URL Inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* Option A: Upload from Computer */}
                          <div className="flex flex-col justify-center rounded-xl border-2 border-dashed border-saffron-300 bg-white p-3.5 text-center hover:bg-saffron-50/30 transition-colors relative">
                            <input
                              type="file"
                              id="banner-file-input"
                              accept="image/*"
                              onChange={handleImageUpload}
                              disabled={isUploadingImage}
                              className="sr-only"
                            />
                            <label
                              htmlFor="banner-file-input"
                              className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
                            >
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-saffron-100 text-saffron-700">
                                {isUploadingImage ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Upload className="h-4 w-4" />
                                )}
                              </div>
                              <span className="text-xs font-bold text-ink">
                                {isUploadingImage ? "Processing Image..." : "Upload from Computer"}
                              </span>
                              <span className="text-[10px] text-ink-soft">
                                PNG, JPG, WebP (Local file • No API keys needed)
                              </span>
                            </label>
                          </div>

                          {/* Option B: Enter Image URL */}
                          <div className="flex flex-col justify-center rounded-xl border border-saffron-200 bg-white p-3.5 space-y-1.5">
                            <label className="text-xs font-bold text-ink flex items-center gap-1.5">
                              <Link2 className="h-3.5 w-3.5 text-saffron-600" />
                              Or Paste Web Image URL
                            </label>
                            <input
                              type="url"
                              value={draft.imageUrl}
                              onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                              placeholder="https://images.unsplash.com/... or CDN link"
                              className="w-full rounded-lg border border-saffron-200 bg-cream/30 px-3 py-2 text-xs text-ink focus:border-saffron-500 focus:bg-white focus:outline-none font-mono"
                            />
                            <span className="text-[10px] text-ink-soft">
                              Paste any public web image address
                            </span>
                          </div>
                        </div>

                        {uploadError && (
                          <p className="text-xs font-semibold text-rose-600">{uploadError}</p>
                        )}

                        {/* Image Preview if available */}
                        {draft.imageUrl ? (
                          <div className="relative rounded-2xl overflow-hidden border border-saffron-200 bg-slate-950 aspect-[16/7] max-h-48 group flex items-center justify-center">
                            {/* Ambient backdrop */}
                            <NextImage
                              src={draft.imageUrl}
                              alt=""
                              aria-hidden="true"
                              fill
                              sizes="(max-width: 768px) 100vw, 400px"
                              className="object-cover blur-md opacity-35 scale-110 pointer-events-none"
                              unoptimized
                            />
                            {/* Uncropped unzoomed preview */}
                            <NextImage
                              src={draft.imageUrl}
                              alt="Banner Preview"
                              fill
                              sizes="(max-width: 768px) 100vw, 400px"
                              className="relative z-0 object-contain"
                              unoptimized
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end justify-between p-3 text-white pointer-events-none">
                              <span className="text-xs font-bold bg-black/50 backdrop-blur px-2.5 py-1 rounded-lg border border-white/20">
                                🖼️ Active Banner Preview
                              </span>
                              <button
                                type="button"
                                onClick={() => setDraft({ ...draft, imageUrl: "" })}
                                className="inline-flex items-center gap-1 rounded-lg bg-red-600/90 hover:bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm transition-colors"
                              >
                                <Trash2 className="h-3 w-3" /> Remove Image
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {/* Live Fallback Preview */}
                            <div className="relative rounded-2xl overflow-hidden border border-saffron-200 aspect-[16/7] max-h-48 flex items-center justify-center">
                              <PoojaImageFallback size="md" />
                              <div className="absolute top-2.5 left-2.5 z-20">
                                <span className="rounded-lg bg-black/60 backdrop-blur px-2.5 py-1 text-[10px] font-bold text-amber-200 border border-white/20 flex items-center gap-1 shadow-xs">
                                  <span>ॐ</span> Default Sacred Fallback Active (Om + TPS Logo)
                                </span>
                              </div>
                            </div>
                            <div className="rounded-xl bg-amber-50/80 border border-amber-200/70 p-3 text-[11px] text-amber-950 flex items-start gap-2">
                              <span className="text-sm">💡</span>
                              <div className="space-y-0.5">
                                <p className="font-bold">Sacred Fallback Active:</p>
                                <p className="text-amber-900/80 leading-relaxed">
                                  Uploading a photo is optional. When no custom banner image is provided, devotees will automatically see the sacred <strong>Om (ॐ) symbol with the official TPS logo</strong> across the catalog and booking pages.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 3: Scheduling ── */}
                {currentStep === 3 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-base font-bold text-ink">Pricing & Muhurat Scheduling</h3>
                      <p className="text-xs text-ink-soft">Step 3 of 8 — Set baseline seva cost, auspicious timings, and muhurat</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1">Base Price (INR) *</label>
                        <input
                          type="number"
                          value={draft.price}
                          onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                          className="w-full rounded-xl border border-saffron-200 bg-white px-4 py-2.5 text-sm text-ink font-semibold focus:border-saffron-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-ink mb-1 flex items-center justify-between">
                          <span>Ritual Duration</span>
                          <span className="text-[10px] text-ink-soft font-normal">Optional (flexible length)</span>
                        </label>
                        <input
                          type="text"
                          value={draft.duration}
                          onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
                          placeholder="e.g. Flexible"
                          className="w-full rounded-xl border border-saffron-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-saffron-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-ink mb-1">Best Shubh Muhurat</label>
                        <input
                          type="text"
                          value={draft.bestMuhurat}
                          onChange={(e) => setDraft({ ...draft, bestMuhurat: e.target.value })}
                          placeholder="e.g. Wednesday & Amavasya"
                          className="w-full rounded-xl border border-saffron-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-saffron-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-ink mb-1 flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-saffron-600" />
                          Next Scheduled Date (Calendar)
                        </label>
                        <DateInput
                          value={draft.startDate}
                          onChange={(val) => setDraft({ ...draft, startDate: val })}
                          placeholder="Select auspicious date from calendar"
                        />
                        <p className="mt-1 text-[11px] text-ink-soft">
                          Choose the date directly from the calendar. Automatically scheduled for devotee bookings.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 4: Availability ── */}
                {currentStep === 4 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-base font-bold text-ink">Availability & Carousel Events</h3>
                      <p className="text-xs text-ink-soft">Step 4 of 8 — Configure live event carousel and capacity</p>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl border border-saffron-200 bg-cream/30 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              id="online-toggle"
                              checked={draft.online}
                              onChange={(e) => setDraft({ ...draft, online: e.target.checked })}
                              className="h-4 w-4 rounded border-saffron-300 text-saffron-600 focus:ring-saffron-500"
                            />
                            <label htmlFor="online-toggle" className="text-xs font-bold text-ink cursor-pointer">
                              🔴 Online Livestream Participation Available
                            </label>
                          </div>
                          <span className="text-[11px] font-semibold text-saffron-800 bg-saffron-100/70 px-2.5 py-0.5 rounded-full">
                            Live Broadcast
                          </span>
                        </div>

                        {draft.online && (
                          <div className="pt-2.5 border-t border-saffron-200/80 space-y-2">
                            <label className="block text-xs font-bold text-ink flex items-center justify-between">
                              <span className="flex items-center gap-1.5">
                                <Video className="h-3.5 w-3.5 text-rose-600" />
                                Live Platform Stream Link (YouTube / Zoom / Google Meet)
                              </span>
                              <span className="text-[10px] text-ink-soft font-normal">
                                Optional — Can add now or edit later
                              </span>
                            </label>
                            <input
                              type="url"
                              value={draft.liveStreamUrl}
                              onChange={(e) => setDraft({ ...draft, liveStreamUrl: e.target.value })}
                              placeholder="e.g. https://youtube.com/live/... or https://zoom.us/j/..."
                              className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none font-mono"
                            />
                            <div className="rounded-xl bg-amber-50/90 border border-amber-200/90 p-2.5 text-[11px] text-amber-950 flex items-start gap-2">
                              <span className="text-sm">🪔</span>
                              <div className="space-y-0.5">
                                <p className="font-bold">
                                  {draft.liveStreamUrl.trim()
                                    ? "🟢 Live Link is set! Devotees will be able to watch the ceremony live."
                                    : "⏳ Live Link not provided yet: Devotees will see 'We will be live at the time of puja. So stay relaxed.'"}
                                </p>
                                <p className="text-[10px] text-amber-900/80 leading-relaxed">
                                  You can save the puja now and easily click <strong>Edit</strong> later before the ritual to paste the live link.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-ink mb-1 flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-saffron-600" />
                            Carousel Event Date (Calendar)
                          </label>
                          <DateInput
                            value={draft.daysFromToday ? daysFromTodayToDate(draft.daysFromToday) : ""}
                            onChange={(val) => {
                              if (!val) {
                                setDraft({ ...draft, daysFromToday: "" });
                              } else {
                                const days = dateToDaysFromToday(val);
                                setDraft({ ...draft, daysFromToday: String(days) });
                              }
                            }}
                            placeholder="Select live event date from calendar"
                          />
                          <div className="flex items-center gap-2 pt-1 text-[11px] text-ink-soft">
                            <span>Or Days from Today:</span>
                            <input
                              type="number"
                              min={0}
                              max={90}
                              value={draft.daysFromToday}
                              onChange={(e) => setDraft({ ...draft, daysFromToday: e.target.value })}
                              placeholder="e.g. 5"
                              className="w-20 rounded-lg border border-saffron-200 bg-white px-2.5 py-1 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                            />
                            <span className="text-ink-soft/70">(auto-synced)</span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-ink mb-1">Event Timing</label>
                          <input
                            type="text"
                            value={draft.eventTime}
                            onChange={(e) => setDraft({ ...draft, eventTime: e.target.value })}
                            placeholder="e.g. 7:00 PM IST"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-saffron-500 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-ink mb-1">Max Devotee Capacity</label>
                          <input
                            type="number"
                            value={draft.capacity}
                            onChange={(e) => setDraft({ ...draft, capacity: e.target.value })}
                            placeholder="e.g. 50"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-saffron-500 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-ink mb-1">Seats Label</label>
                          <input
                            type="text"
                            value={draft.seats}
                            onChange={(e) => setDraft({ ...draft, seats: e.target.value })}
                            placeholder="e.g. Only 12 seats left"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-saffron-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 5: Relationships (Matching Screenshot 5) ── */}
                {currentStep === 5 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-ink">Relationships</h3>
                      <p className="text-xs text-ink-soft">
                        Step 5 of 8 — Connect Deities, Chadhavas, and Temples. Use &quot;+ Other&quot; to add any custom deity, temple, or offering.
                      </p>
                    </div>

                    <div className="space-y-5">
                      {/* Deities Multi-Select with + Other Deity Option */}
                      <div className="rounded-2xl border border-saffron-100 bg-cream/20 p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-ink">
                            Presiding Deities
                          </label>
                          <button
                            type="button"
                            onClick={() => setIsAddingDeity(!isAddingDeity)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 px-2.5 py-1 rounded-lg transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                            {isAddingDeity ? "Cancel" : "+ Other Deity / God"}
                          </button>
                        </div>

                        {/* Inline Custom Deity Input */}
                        {isAddingDeity && (
                          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-purple-200 shadow-xs animate-fadeIn">
                            <input
                              type="text"
                              value={newCustomDeity}
                              onChange={(e) => setNewCustomDeity(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddCustomDeity();
                                }
                              }}
                              placeholder="Type custom deity (e.g. Lord Murugan, Radha Krishna, Kuldevi...)"
                              className="flex-1 rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink focus:border-purple-600 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={handleAddCustomDeity}
                              className="rounded-lg bg-purple-700 hover:bg-purple-800 text-white font-bold px-3 py-1.5 text-xs shadow-xs"
                            >
                              Add Deity
                            </button>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {Array.from(new Set([...AVAILABLE_DEITIES, ...customDeities, ...draft.deities])).map((deity) => {
                            const selected = draft.deities.includes(deity);
                            return (
                              <button
                                key={deity}
                                type="button"
                                onClick={() => {
                                  const deities = selected
                                    ? draft.deities.filter((d) => d !== deity)
                                    : [...draft.deities, deity];
                                  setDraft({ ...draft, deities });
                                }}
                                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                                  selected
                                    ? "bg-purple-600 text-white shadow-sm"
                                    : "bg-white text-ink-soft hover:bg-slate-100 border border-saffron-100"
                                }`}
                              >
                                {deity} {selected && "✓"}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Temples Selection with + Other Temple Option */}
                      <div className="rounded-2xl border border-saffron-100 bg-cream/20 p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-ink">
                            Sacred Temples
                          </label>
                          <button
                            type="button"
                            onClick={() => setIsAddingTemple(!isAddingTemple)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 px-2.5 py-1 rounded-lg transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                            {isAddingTemple ? "Cancel" : "+ Other Temple"}
                          </button>
                        </div>

                        {renderTempleDropdown()}

                        {/* Inline Custom Temple Form */}
                        {isAddingTemple && (
                          <div className="p-3 rounded-xl bg-white border border-purple-200 shadow-xs space-y-2.5 animate-fadeIn">
                            <span className="text-xs font-bold text-ink block">
                              Add Custom Temple / Pilgrimage Place
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={newTempleName}
                                onChange={(e) => setNewTempleName(e.target.value)}
                                placeholder="Temple Name (e.g. Khatu Shyam Mandir)"
                                className="rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink focus:border-purple-600 focus:outline-none"
                              />
                              <input
                                type="text"
                                value={newTempleCity}
                                onChange={(e) => setNewTempleCity(e.target.value)}
                                placeholder="City (e.g. Sikar)"
                                className="rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink focus:border-purple-600 focus:outline-none"
                              />
                              <input
                                type="text"
                                value={newTempleState}
                                onChange={(e) => setNewTempleState(e.target.value)}
                                placeholder="State (e.g. Rajasthan)"
                                className="rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink focus:border-purple-600 focus:outline-none"
                              />
                            </div>
                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setIsAddingTemple(false)}
                                className="rounded-lg px-2.5 py-1 text-xs text-ink-soft hover:bg-slate-100"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={handleAddCustomTemple}
                                disabled={!newTempleName.trim()}
                                className="rounded-lg bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white font-bold px-3 py-1 text-xs shadow-xs"
                              >
                                Add & Select Temple
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="space-y-1.5 pt-1">
                          <span className="text-[11px] font-semibold text-ink-soft block">
                            Or quick-select from existing temples:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {temples.map((temple) => {
                              const selected =
                                selectedTemple?.slug === temple.slug ||
                                draft.templeSlugs.includes(temple.slug) ||
                                (temple._id && draft.templeId === String(temple._id));
                              return (
                                <button
                                  key={temple.slug}
                                  type="button"
                                  onClick={() => {
                                    if (selected) {
                                      handleClearTemple();
                                    } else {
                                      handleSelectTemple(temple);
                                    }
                                  }}
                                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                                    selected
                                      ? "bg-purple-700 text-white shadow-sm"
                                      : "bg-white text-purple-700 hover:bg-purple-50 border border-purple-100"
                                  }`}
                                >
                                  🛕 {temple.name} ({temple.city}) {selected && "✓"}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Manage Puja Add-ons Section */}
                      <div className="rounded-2xl border border-saffron-100 bg-white p-4 space-y-4 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-saffron-100 pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <label className="text-xs font-bold text-ink flex items-center gap-1.5">
                                <span>🌸</span>
                                <span>Manage Puja Add-ons</span>
                              </label>
                              <span className="text-[11px] font-semibold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                                {draft.assignedAddonIds.length} Assigned
                              </span>
                            </div>
                            <p className="text-[11px] text-ink-soft mt-0.5">
                              Devotees booking this puja will see ONLY the active add-ons assigned here.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsAddingChadhava(!isAddingChadhava)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 px-3 py-1.5 rounded-xl transition-all shrink-0 self-start sm:self-auto"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            {isAddingChadhava ? "Cancel" : "+ Create & Assign Add-on"}
                          </button>
                        </div>

                        {/* Inline Create New Add-on Form */}
                        {isAddingChadhava && (
                          <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-200 space-y-3 animate-fadeIn">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-purple-900">Create New Add-on & Assign to this Puja</span>
                              <span className="text-[10px] text-purple-700">Creates an independent database record</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <div className="sm:col-span-2">
                                <label className="block text-[10px] font-semibold text-ink-soft mb-1">Add-on Name *</label>
                                <input
                                  type="text"
                                  value={newCustomChadhava}
                                  onChange={(e) => setNewCustomChadhava(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      handleAddCustomChadhava();
                                    }
                                  }}
                                  placeholder="e.g. Rudrabhishek Samagri, 108 Belpatra Mala, Gau Seva"
                                  className="w-full rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink focus:border-purple-600 focus:outline-none bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-ink-soft mb-1">Fixed Price (₹) *</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={newAddonPrice}
                                  onChange={(e) => setNewAddonPrice(e.target.value)}
                                  placeholder="251"
                                  className="w-full rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink focus:border-purple-600 focus:outline-none bg-white font-mono"
                                />
                              </div>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] text-ink-soft">Category:</span>
                                {["Chadhava Seva", "Brahmin Bhojan", "Gau Seva", "Special Sankalp"].map((cat) => (
                                  <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setNewAddonCategory(cat)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                                      newAddonCategory === cat
                                        ? "bg-purple-700 text-white"
                                        : "bg-white text-ink-soft hover:bg-purple-100/50 border border-purple-100"
                                    }`}
                                  >
                                    {cat}
                                  </button>
                                ))}
                              </div>
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setIsAddingChadhava(false)}
                                  className="rounded-lg px-2.5 py-1 text-xs text-ink-soft hover:bg-slate-100"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={handleAddCustomChadhava}
                                  disabled={!newCustomChadhava.trim()}
                                  className="rounded-lg bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white font-bold px-3 py-1.5 text-xs shadow-xs"
                                >
                                  Save & Assign
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Currently Assigned Add-ons for this Puja */}
                        <div className="space-y-2">
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                            Assigned to this Puja ({draft.assignedAddonIds.length})
                          </label>
                          {assignedAddons.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-center">
                              <p className="text-xs text-ink-soft">
                                No add-ons assigned to this puja yet.
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                Select from the library below or create a new add-on above.
                              </p>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {assignedAddons.map((addon) => {
                                const addonId = addon._id || addon.id;
                                return (
                                  <div
                                    key={addonId}
                                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-purple-200 bg-purple-50/40 hover:bg-purple-50 transition-colors"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-xs font-bold text-ink truncate">{addon.name}</span>
                                        {!addon.active && (
                                          <span className="text-[9px] bg-red-100 text-red-700 px-1 py-0.2 rounded font-semibold">
                                            Inactive
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-xs font-extrabold text-purple-800 font-mono">
                                          ₹{addon.price}
                                        </span>
                                        {addon.category && (
                                          <span className="text-[10px] text-ink-soft bg-white/80 px-1.5 py-0.2 rounded border border-purple-100">
                                            {addon.category}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveAddonAssignment(addonId)}
                                      title="Remove from this puja (does not delete the add-on)"
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-rose-600 bg-white hover:bg-rose-50 border border-rose-200 transition-colors shrink-0"
                                    >
                                      <X className="h-3 w-3" />
                                      <span>Remove</span>
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Search & Assign Available Add-ons */}
                        <div className="space-y-2 pt-2 border-t border-saffron-100">
                          <div className="flex items-center justify-between gap-2">
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                              Available Add-ons Library
                            </label>
                            <span className="text-[10px] text-ink-soft">
                              {filteredAvailableAddons.length} available
                            </span>
                          </div>

                          {/* Search bar */}
                          <div className="relative">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                            <input
                              type="text"
                              value={addonSearch}
                              onChange={(e) => setAddonSearch(e.target.value)}
                              placeholder="Search add-ons by name or category..."
                              className="w-full rounded-xl border border-saffron-200 pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-slate-400 focus:border-purple-600 focus:outline-none bg-white"
                            />
                            {addonSearch && (
                              <button
                                type="button"
                                onClick={() => setAddonSearch("")}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                              >
                                ✕
                              </button>
                            )}
                          </div>

                          {/* Add-ons List */}
                          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100">
                            {filteredAvailableAddons.length === 0 ? (
                              <div className="py-4 text-center text-xs text-ink-soft">
                                No add-ons found matching &ldquo;{addonSearch}&rdquo;.
                              </div>
                            ) : (
                              filteredAvailableAddons.map((addon) => {
                                const addonId = addon._id || addon.id;
                                const isAssigned = draft.assignedAddonIds.includes(addonId);
                                return (
                                  <div
                                    key={addonId}
                                    className={`flex items-center justify-between gap-2 py-2 px-2.5 rounded-lg transition-colors ${
                                      isAssigned ? "bg-purple-50/50" : "hover:bg-slate-50"
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold text-ink truncate">{addon.name}</span>
                                        <span className="text-xs font-bold text-purple-800 font-mono">
                                          ₹{addon.price}
                                        </span>
                                        {addon.category && (
                                          <span className="text-[10px] text-ink-soft bg-slate-100 px-1.5 py-0.5 rounded">
                                            {addon.category}
                                          </span>
                                        )}
                                        {!addon.active && (
                                          <span className="text-[9px] bg-amber-100 text-amber-800 px-1 py-0.2 rounded font-semibold">
                                            Inactive
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleToggleAddonAssignment(addonId)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all shrink-0 ${
                                        isAssigned
                                          ? "bg-purple-700 text-white shadow-xs hover:bg-purple-800"
                                          : "bg-white text-purple-700 border border-purple-200 hover:bg-purple-50"
                                      }`}
                                    >
                                      {isAssigned ? (
                                        <>
                                          <Check className="h-3 w-3" />
                                          <span>Assigned</span>
                                        </>
                                      ) : (
                                        <>
                                          <Plus className="h-3 w-3" />
                                          <span>Assign</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 6: Content ── */}
                {currentStep === 6 && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-saffron-100">
                      <div>
                        <h3 className="text-base font-bold text-ink">Content & Spiritual Benefits</h3>
                        <p className="text-xs text-ink-soft">Step 6 of 8 — Benefits devotees receive (available in all 4 languages)</p>
                      </div>
                      <button
                        type="button"
                        onClick={autoTranslateAll}
                        disabled={isTranslating || draft.benefits.length === 0}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-saffron-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:scale-105 active:scale-95 disabled:opacity-50"
                      >
                        {isTranslating ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Translating…</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                            <span>✨ AI Translate Benefits</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* English Benefits */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold text-ink">
                          Devotee Benefits (English)
                        </label>
                        <button
                          type="button"
                          onClick={translateBenefitsOnly}
                          disabled={translatingTarget !== null || draft.benefits.length === 0}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 via-indigo-600 to-saffron-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Translate English benefits into Hindi, Telugu, and Tamil"
                        >
                          {translatingTarget === "benefits" ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" />
                              <span>Translating Benefits…</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-3 w-3 text-amber-300" />
                              <span>✨ AI Auto-Translate Benefits (Hindi, Telugu, Tamil)</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newBenefit}
                          onChange={(e) => setNewBenefit(e.target.value)}
                          placeholder="e.g. Removal of planetary obstacles and bad dreams"
                          className="flex-1 rounded-xl border border-saffron-200 bg-white px-4 py-2 text-sm text-ink focus:border-saffron-500 focus:outline-none"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              if (!newBenefit.trim()) return;
                              setDraft({ ...draft, benefits: [...draft.benefits, newBenefit.trim()] });
                              setNewBenefit("");
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newBenefit.trim()) return;
                            setDraft({ ...draft, benefits: [...draft.benefits, newBenefit.trim()] });
                            setNewBenefit("");
                          }}
                          className="rounded-xl bg-saffron-500 px-4 py-2 text-xs font-bold text-white hover:bg-saffron-600"
                        >
                          + Add
                        </button>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        {draft.benefits.map((benefit, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between rounded-xl bg-saffron-50/60 px-3 py-1.5 text-xs text-ink font-medium border border-saffron-100"
                          >
                            <span className="flex items-center gap-2">
                              <Sparkles className="h-3 w-3 text-amber-500" />
                              {benefit}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const next = draft.benefits.filter((_, i) => i !== idx);
                                setDraft({ ...draft, benefits: next });
                              }}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Regional Language Translated Benefits Display */}
                    {(draft.hindiBenefits.length > 0 || draft.teluguBenefits.length > 0 || draft.tamilBenefits.length > 0) && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-2xl border border-saffron-100 bg-saffron-50/30">
                        {/* Hindi Benefits */}
                        <div>
                          <span className="block text-[11px] font-bold text-saffron-900 mb-1.5">
                            🇮🇳 हिन्दी Benefits ({draft.hindiBenefits.length})
                          </span>
                          <div className="space-y-1">
                            {draft.hindiBenefits.map((b, i) => (
                              <div key={i} className="rounded-lg bg-white px-2.5 py-1 text-[11px] text-ink border border-saffron-100">
                                {b}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Telugu Benefits */}
                        <div>
                          <span className="block text-[11px] font-bold text-saffron-900 mb-1.5">
                            🇮🇳 తెలుగు Benefits ({draft.teluguBenefits.length})
                          </span>
                          <div className="space-y-1">
                            {draft.teluguBenefits.map((b, i) => (
                              <div key={i} className="rounded-lg bg-white px-2.5 py-1 text-[11px] text-ink border border-saffron-100">
                                {b}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Tamil Benefits */}
                        <div>
                          <span className="block text-[11px] font-bold text-saffron-900 mb-1.5">
                            🇮🇳 தமிழ் Benefits ({draft.tamilBenefits.length})
                          </span>
                          <div className="space-y-1">
                            {draft.tamilBenefits.map((b, i) => (
                              <div key={i} className="rounded-lg bg-white px-2.5 py-1 text-[11px] text-ink border border-saffron-100">
                                {b}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SEO & Deep Spiritual Content (Custom Meta, Significance, Samagri) */}
                    <div className="pt-4 border-t border-saffron-100 space-y-4">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-saffron-600" />
                          SEO & Spiritual Content (Optional Deep Customization)
                        </h4>
                        <p className="text-[11px] text-ink-soft">
                          Customize unique SEO meta tags, puranic significance, and sacred samagri. Leave blank to automatically use authentic Vedic repository defaults.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-ink mb-1">
                            Custom SEO Title (Meta Title)
                          </label>
                          <input
                            type="text"
                            value={draft.seoTitle}
                            onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                            placeholder="e.g. Rudrabhishek Online Booking | Verified Pandit Ji – TemplePujaSewa"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-ink mb-1">
                            Custom SEO Description (Meta Description)
                          </label>
                          <input
                            type="text"
                            value={draft.seoDescription}
                            onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                            placeholder="Concise 155-character summary for Google search snippets"
                            className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-ink mb-1">
                          Scriptural & Puranic Significance
                        </label>
                        <textarea
                          rows={3}
                          value={draft.significance}
                          onChange={(e) => setDraft({ ...draft, significance: e.target.value })}
                          placeholder="Spiritual origins, puranic lore, or scriptural references (e.g. Skanda Purana, Shiva Purana)..."
                          className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-ink mb-1">
                          Sacred Samagri & Offerings (One per line)
                        </label>
                        <textarea
                          rows={3}
                          value={draft.samagri}
                          onChange={(e) => setDraft({ ...draft, samagri: e.target.value })}
                          placeholder="Pure Gangajal&#10;Panchamrit (Milk, Curd, Ghee, Honey, Sugar)&#10;Bilva Patra & Dhatura&#10;A2 Desi Cow Ghee"
                          className="w-full rounded-xl border border-saffron-200 bg-white px-3.5 py-2 text-xs text-ink focus:border-saffron-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 7: Packages ── */}
                {currentStep === 7 && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-ink">Packages & Seva Tiers</h3>
                        <p className="text-xs text-ink-soft">
                          Step 7 of 8 — Combine master package snapshots with custom manual tiers
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPackageStepNotice(null);
                          setIsMasterPackageModalOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-saffron-300 bg-gradient-to-r from-amber-50 to-saffron-50 px-4 py-2 text-xs font-bold text-saffron-900 shadow-xs hover:border-saffron-400 hover:bg-saffron-100 transition-colors cursor-pointer shrink-0"
                      >
                        <Package className="h-3.5 w-3.5 text-saffron-600" />
                        <span>+ Add Existing Package</span>
                      </button>
                    </div>

                    {packageStepNotice && (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-950">
                        <span>{packageStepNotice}</span>
                        <button
                          type="button"
                          onClick={() => setPackageStepNotice(null)}
                          className="text-amber-700 hover:text-amber-950 font-bold cursor-pointer"
                          aria-label="Dismiss package notice"
                        >
                          ✕
                        </button>
                      </div>
                    )}

                    <div className="space-y-4">
                      {/* Preserved Manual Quick-Add Builder */}
                      <div className="rounded-2xl border border-saffron-100 bg-cream/40 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                            Create Manual Package
                          </span>
                          <span className="text-[10px] text-ink-soft">
                            Added directly to this Pooja only
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <input
                            type="text"
                            value={newPackage.name}
                            onChange={(e) => setNewPackage({ ...newPackage, name: e.target.value })}
                            placeholder="Package Name"
                            className="rounded-lg border border-saffron-200 bg-white px-3 py-1.5 text-xs text-ink focus:outline-none focus:border-saffron-400"
                          />
                          <input
                            type="number"
                            value={newPackage.price}
                            onChange={(e) =>
                              setNewPackage({ ...newPackage, price: Number(e.target.value) || 0 })
                            }
                            placeholder="Price (₹)"
                            className="rounded-lg border border-saffron-200 bg-white px-3 py-1.5 text-xs text-ink focus:outline-none focus:border-saffron-400"
                          />
                          <input
                            type="text"
                            value={newPackage.description || ""}
                            onChange={(e) =>
                              setNewPackage({ ...newPackage, description: e.target.value })
                            }
                            placeholder="Short description (optional)"
                            className="rounded-lg border border-saffron-200 bg-white px-3 py-1.5 text-xs text-ink focus:outline-none focus:border-saffron-400"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newPackage.name.trim()) return;
                              const existingIds = new Set(
                                draft.packages.map((p) => p.id).filter((id): id is string => Boolean(id))
                              );
                              const pkgId = generatePoojaPackageInstanceId(
                                newPackage.name.trim(),
                                existingIds
                              );
                              const pkgWithId: PoojaPackage = {
                                ...newPackage,
                                id: pkgId,
                                sourceType: "manual",
                                sourcePackageId: undefined,
                                name: newPackage.name.trim(),
                                description: newPackage.description?.trim() || undefined,
                              };
                              setDraft({ ...draft, packages: [...draft.packages, pkgWithId] });
                              setNewPackage({
                                name: "",
                                price: 501,
                                description: "",
                                sourceType: "manual",
                              });
                            }}
                            className="rounded-lg bg-saffron-500 py-1.5 px-3 text-xs font-bold text-white hover:bg-saffron-600 cursor-pointer"
                          >
                            + Add Package Tier
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {draft.packages.length === 0 && (
                          <div className="col-span-full rounded-2xl border-2 border-dashed border-saffron-200/80 bg-saffron-50/30 p-5 text-center space-y-1">
                            <p className="text-xs font-bold text-ink">No Custom Packages Configured</p>
                            <p className="text-[11px] text-ink-soft">
                              Devotees will book this puja with the single standard Dakshina ({formatINR(Number(draft.price) || 0)}). Add a manual tier above or click &quot;+ Add Existing Package&quot; to copy from Master Packages.
                            </p>
                          </div>
                        )}
                        {draft.packages.map((pkg, idx) => {
                          const isMaster =
                            pkg.sourceType === "master" || Boolean(pkg.sourcePackageId);
                          const isEditingCard = editingPackageIdx === idx;
                          const pkgFeatures = Array.isArray(pkg.features)
                            ? pkg.features
                            : Array.isArray(pkg.benefits)
                            ? pkg.benefits
                            : [];

                          const updatePackageAt = (patch: Partial<PoojaPackage>) => {
                            const next = draft.packages.map((item, i) =>
                              i === idx ? { ...item, ...patch } : item
                            );
                            setDraft({ ...draft, packages: next });
                          };

                          return (
                            <div
                              key={pkg.id || `${pkg.name}-${idx}`}
                              className={`rounded-2xl border bg-white p-4 shadow-sm flex flex-col justify-between space-y-3 ${
                                isEditingCard
                                  ? "col-span-full border-saffron-400 ring-2 ring-saffron-200"
                                  : "border-saffron-100"
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                                          isMaster
                                            ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                                            : "bg-amber-50 text-amber-800 border-amber-200"
                                        }`}
                                      >
                                        {isMaster ? "Master Package" : "Manual Package"}
                                      </span>
                                      {pkg.badge && (
                                        <span className="rounded-full bg-saffron-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                          {pkg.badge}
                                        </span>
                                      )}
                                      {pkg.devoteeLimit && (
                                        <span className="text-[10px] font-semibold text-ink-soft">
                                          👥 Max {pkg.devoteeLimit}
                                        </span>
                                      )}
                                    </div>
                                    <h4 className="text-sm font-bold text-ink">{pkg.name}</h4>
                                    {pkg.hindiName && (
                                      <p className="text-[11px] font-semibold text-saffron-700">
                                        {pkg.hindiName}
                                      </p>
                                    )}
                                  </div>

                                  <div className="text-right shrink-0">
                                    <span className="font-bold text-saffron-700 text-sm block">
                                      {formatINR(pkg.price)}
                                    </span>
                                    {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                                      <span className="text-[11px] text-ink-soft line-through">
                                        {formatINR(pkg.originalPrice)}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {pkg.description && !isEditingCard && (
                                  <p className="text-[11px] text-ink-soft leading-relaxed">
                                    {pkg.description}
                                  </p>
                                )}

                                {pkgFeatures.length > 0 && !isEditingCard && (
                                  <div className="flex flex-wrap gap-1">
                                    {pkgFeatures.slice(0, 3).map((feat, fIdx) => (
                                      <span
                                        key={fIdx}
                                        className="rounded-md bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 text-[10px] text-emerald-900"
                                      >
                                        ✓ {feat}
                                      </span>
                                    ))}
                                    {pkgFeatures.length > 3 && (
                                      <span className="text-[10px] font-semibold text-saffron-700 px-1">
                                        +{pkgFeatures.length - 3} more
                                      </span>
                                    )}
                                  </div>
                                )}

                                {/* Independent Snapshot Inline Editor */}
                                {isEditingCard && (
                                  <div className="mt-3 pt-3 border-t border-saffron-100 space-y-3">
                                    {isMaster && (
                                      <p className="rounded-xl bg-indigo-50/70 border border-indigo-200 px-3 py-1.5 text-[11px] text-indigo-900">
                                        Independent Pooja snapshot — changes saved here only apply to this Pooja and will not affect the original Master Package.
                                      </p>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div>
                                        <label className="block text-[11px] font-bold text-ink mb-1">
                                          Package Name (English) *
                                        </label>
                                        <input
                                          type="text"
                                          value={pkg.name}
                                          onChange={(e) =>
                                            updatePackageAt({ name: e.target.value })
                                          }
                                          className="w-full rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-bold text-ink mb-1">
                                          Hindi Name (Optional)
                                        </label>
                                        <input
                                          type="text"
                                          value={pkg.hindiName || ""}
                                          onChange={(e) =>
                                            updatePackageAt({
                                              hindiName: e.target.value || undefined,
                                            })
                                          }
                                          className="w-full rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink"
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                      <div>
                                        <label className="block text-[11px] font-bold text-ink mb-1">
                                          Price (₹) *
                                        </label>
                                        <input
                                          type="number"
                                          value={pkg.price}
                                          onChange={(e) =>
                                            updatePackageAt({
                                              price: Math.max(0, Number(e.target.value) || 0),
                                            })
                                          }
                                          className="w-full rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-bold text-ink mb-1">
                                          Original Price (₹)
                                        </label>
                                        <input
                                          type="number"
                                          value={pkg.originalPrice ?? ""}
                                          onChange={(e) =>
                                            updatePackageAt({
                                              originalPrice: e.target.value
                                                ? Number(e.target.value)
                                                : undefined,
                                            })
                                          }
                                          placeholder="Optional"
                                          className="w-full rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-bold text-ink mb-1">
                                          Devotee Limit
                                        </label>
                                        <select
                                          value={pkg.devoteeLimit || 1}
                                          onChange={(e) =>
                                            updatePackageAt({
                                              devoteeLimit: Number(e.target.value) || 1,
                                            })
                                          }
                                          className="w-full rounded-lg border border-saffron-200 px-2.5 py-1.5 text-xs text-ink bg-white"
                                        >
                                          <option value={1}>1 Devotee</option>
                                          <option value={2}>2 Devotees</option>
                                          <option value={3}>3 Devotees</option>
                                          <option value={4}>4 Devotees</option>
                                          <option value={5}>5 Devotees</option>
                                          <option value={8}>8 Devotees</option>
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block text-[11px] font-bold text-ink mb-1">
                                          Badge
                                        </label>
                                        <input
                                          type="text"
                                          value={pkg.badge || ""}
                                          onChange={(e) =>
                                            updatePackageAt({
                                              badge: e.target.value || undefined,
                                            })
                                          }
                                          placeholder="Popular / Best Value"
                                          className="w-full rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink"
                                        />
                                      </div>
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-bold text-ink mb-1">
                                        Description
                                      </label>
                                      <textarea
                                        rows={2}
                                        value={pkg.description || ""}
                                        onChange={(e) =>
                                          updatePackageAt({
                                            description: e.target.value || undefined,
                                          })
                                        }
                                        className="w-full rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink"
                                      />
                                    </div>

                                    {/* Pooja-Specific Features Editor */}
                                    <div className="space-y-1.5">
                                      <label className="block text-[11px] font-bold text-ink">
                                        Features & Benefits (Pooja-Specific)
                                      </label>
                                      <div className="flex gap-2">
                                        <input
                                          type="text"
                                          value={packageFeatureDraft}
                                          onChange={(e) => setPackageFeatureDraft(e.target.value)}
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                              e.preventDefault();
                                              const val = packageFeatureDraft.trim();
                                              if (!val) return;
                                              const nextFeats = [...pkgFeatures, val];
                                              updatePackageAt({
                                                features: nextFeats,
                                                benefits: nextFeats,
                                              });
                                              setPackageFeatureDraft("");
                                            }
                                          }}
                                          placeholder="Add feature bullet..."
                                          className="flex-1 rounded-lg border border-saffron-200 px-3 py-1.5 text-xs text-ink"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const val = packageFeatureDraft.trim();
                                            if (!val) return;
                                            const nextFeats = [...pkgFeatures, val];
                                            updatePackageAt({
                                              features: nextFeats,
                                              benefits: nextFeats,
                                            });
                                            setPackageFeatureDraft("");
                                          }}
                                          className="rounded-lg bg-saffron-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-saffron-600 cursor-pointer"
                                        >
                                          + Add
                                        </button>
                                      </div>
                                      {pkgFeatures.length > 0 && (
                                        <div className="space-y-1 max-h-32 overflow-y-auto pt-1">
                                          {pkgFeatures.map((feat, fIdx) => (
                                            <div
                                              key={fIdx}
                                              className="flex items-center justify-between rounded-lg border border-saffron-100 bg-amber-50/40 px-2.5 py-1 text-[11px] text-ink"
                                            >
                                              <span className="truncate">✓ {feat}</span>
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  const nextFeats = pkgFeatures.filter(
                                                    (_, j) => j !== fIdx
                                                  );
                                                  updatePackageAt({
                                                    features: nextFeats,
                                                    benefits: nextFeats,
                                                  });
                                                }}
                                                className="text-red-500 hover:text-red-700 font-bold ml-2 cursor-pointer"
                                              >
                                                ✕
                                              </button>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>

                                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={Boolean(pkg.isPopular)}
                                        onChange={(e) =>
                                          updatePackageAt({ isPopular: e.target.checked })
                                        }
                                        className="rounded text-saffron-600"
                                      />
                                      <span>Highlight as Popular Package</span>
                                    </label>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-2 border-t border-saffron-100/70">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPackageFeatureDraft("");
                                    setEditingPackageIdx(isEditingCard ? null : idx);
                                  }}
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-saffron-700 hover:text-saffron-900 cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3" />
                                  <span>{isEditingCard ? "Done Editing" : "Customize Details"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingPackageIdx === idx) setEditingPackageIdx(null);
                                    const next = draft.packages.filter((_, i) => i !== idx);
                                    setDraft({ ...draft, packages: next });
                                  }}
                                  className="text-[11px] text-red-500 font-semibold hover:underline cursor-pointer"
                                >
                                  Remove Tier
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 8: Review & Publish ── */}
                {currentStep === 8 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-base font-bold text-ink">Review & Confirmation</h3>
                      <p className="text-xs text-ink-soft">Step 8 of 8 — Verify everything before publishing</p>
                    </div>

                    <div className="rounded-2xl border border-saffron-200 bg-gradient-to-br from-orange-50/40 via-white to-amber-50/30 p-5 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{draft.emoji}</span>
                          <div>
                            <h4 className="text-base font-bold text-ink">{draft.title}</h4>
                            <p className="text-xs font-medium text-saffron-700">{draft.hindiTitle}</p>
                          </div>
                        </div>
                        <span className="text-base font-bold text-saffron-700">
                          {formatINR(Number(draft.price) || 0)}
                        </span>
                      </div>

                      <p className="text-xs text-ink-soft border-t border-saffron-100 pt-3">
                        {draft.description}
                      </p>

                      <div className="flex flex-wrap gap-2 text-[11px]">
                        <span className="rounded-md bg-saffron-100 px-2 py-1 font-semibold text-saffron-800">
                          📁 {draft.category}
                        </span>
                        <span className="rounded-md bg-purple-100 px-2 py-1 font-semibold text-purple-800">
                          {draft.type === "temple" ? "🛕 Temple Puja" : "🏡 Home Puja"}
                        </span>
                        {draft.type === "temple" ? (
                          draft.templeName ? (
                            <span className="rounded-md bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 border border-amber-300/60 flex items-center gap-1">
                              🛕 {draft.templeName}
                            </span>
                          ) : (
                            <span className="rounded-md bg-slate-100 px-2 py-1 font-semibold text-slate-600">
                              No Temple Assigned
                            </span>
                          )
                        ) : (
                          <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-900 border border-emerald-300/60 flex items-center gap-1">
                            🏡 Devotee Doorstep Visit
                          </span>
                        )}
                        <span className="rounded-md bg-emerald-100 px-2 py-1 font-semibold text-emerald-800">
                          {draft.online ? "🔴 Online" : "📍 In-Person"}
                        </span>
                        {draft.online && (
                          <span
                            className={`rounded-md px-2 py-1 font-semibold ${
                              draft.liveStreamUrl.trim()
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {draft.liveStreamUrl.trim()
                              ? "📹 Live Link Set"
                              : "⏳ Live Link Pending (Shows soothing notice)"}
                          </span>
                        )}
                        <span className="rounded-md bg-emerald-50 px-2 py-1 font-semibold text-emerald-800 border border-emerald-200/60">
                          🕉️ Authentic Vedic Seva
                        </span>
                      </div>

                      {/* Status Confirmation Card */}
                      <div className="rounded-xl border border-saffron-200 bg-white p-3.5 flex items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-ink">Publish Status</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                draft.active
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {draft.active ? "🟢 Active (Visible on site)" : "⚪ Inactive (Hidden)"}
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-soft mt-0.5">
                            {draft.active
                              ? "Will appear immediately on the website for devotees to book."
                              : "Will be saved as hidden draft in admin catalog. Devotees won't see it."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDraft({ ...draft, active: !draft.active })}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            draft.active ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              draft.active ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Display Placements Confirmation Card */}
                      <div className="rounded-xl border border-saffron-200 bg-white p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-ink">Display Placements</span>
                          <button
                            type="button"
                            onClick={() => setCurrentStep(1)}
                            className="text-[11px] font-semibold text-saffron-600 hover:text-saffron-700 underline"
                          >
                            Edit
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-0.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium border ${
                              draft.showInHero
                                ? "bg-amber-50 text-amber-900 border-amber-300"
                                : "bg-slate-50 text-slate-400 border-slate-200 line-through"
                            }`}
                          >
                            {draft.showInHero ? "✓" : "✕"} Hero Sacred Rituals
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium border ${
                              draft.showInHeroCard
                                ? "bg-amber-50 text-amber-900 border-amber-300"
                                : "bg-slate-50 text-slate-400 border-slate-200 line-through"
                            }`}
                          >
                            {draft.showInHeroCard ? "✓" : "✕"} Hero Featured Card
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium border ${
                              draft.showInCatalog
                                ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                                : "bg-slate-50 text-slate-400 border-slate-200 line-through"
                            }`}
                          >
                            {draft.showInCatalog ? "✓" : "✕"} Puja Catalog
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Wizard Bottom Navigation Buttons */}
              <div className="flex items-center justify-between pt-6 mt-6 border-t border-saffron-100">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={currentStep === 1}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-saffron-200 px-4 py-2 text-xs font-semibold text-ink-soft hover:bg-saffron-50 disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsWizardOpen(false);
                      setIsDuplicating(false);
                      setSourcePoojaTitle("");
                    }}
                    className="rounded-xl px-4 py-2 text-xs font-medium text-ink-soft hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  {currentStep < 8 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 px-5 py-2 text-xs font-bold text-white hover:bg-saffron-600 shadow-md shadow-saffron-500/20"
                    >
                      Next Step <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={savePooja}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-6 py-2.5 text-xs font-bold text-white hover:from-saffron-600 hover:to-saffron-700 shadow-md shadow-saffron-500/20 disabled:opacity-50"
                    >
                      {saving
                        ? "Saving..."
                        : editingSlug
                        ? "Save Changes"
                        : isDuplicating
                        ? "Save Duplicate (Draft)"
                        : "Publish Ceremony"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <PoojaMasterPackageModal
            isOpen={isMasterPackageModalOpen}
            token={token}
            poojaSlug={draft.slug}
            poojaTitle={draft.title}
            existingSourcePackageIds={
              new Set(
                draft.packages
                  .map((p) => p.sourcePackageId)
                  .filter((id): id is string => Boolean(id))
              )
            }
            onClose={() => setIsMasterPackageModalOpen(false)}
            onAuthError={onAuthError}
            onSelectPackages={(selected: StandalonePackage[]) => {
              const existingIds = new Set(
                draft.packages.map((p) => p.id).filter((id): id is string => Boolean(id))
              );
              const existingMasterIds = new Set(
                draft.packages
                  .map((p) => p.sourcePackageId)
                  .filter((id): id is string => Boolean(id))
              );
              const added: PoojaPackage[] = [];
              const skippedNames: string[] = [];

              for (const master of selected) {
                const masterId = String(master.id || master._id || "").trim();
                if (!masterId) continue;
                if (existingMasterIds.has(masterId)) {
                  skippedNames.push(master.name);
                  continue;
                }
                const snap = createMasterPackageSnapshot(master, undefined, existingIds);
                if (snap.id) existingIds.add(snap.id);
                existingMasterIds.add(masterId);
                added.push(snap);
              }

              if (added.length > 0) {
                setDraft((prev) => ({
                  ...prev,
                  packages: [...prev.packages, ...added],
                }));
                setEditingPackageIdx(draft.packages.length);
                setPackageFeatureDraft("");
              }

              if (skippedNames.length > 0) {
                setPackageStepNotice(
                  `Skipped duplicate master ${
                    skippedNames.length === 1 ? "package" : "packages"
                  }: ${skippedNames.join(", ")}. Each master package can only be added once per Pooja.`
                );
              } else if (added.length > 0) {
                setPackageStepNotice(null);
              }
            }}
          />
        </div>
      ) : (
        /* ────────────────── CATALOG TABLE VIEW (Matching Screenshot 1) ────────────────── */
        <div className="space-y-5">
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-purple-900 flex items-center gap-2">
                Puja Catalog
              </h2>
              <p className="text-xs text-ink-soft mt-0.5">
                Manage your puja ceremonies with advanced filtering and bulk actions
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-cream/80 p-1 border border-saffron-200 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all ${
                    viewMode === "cards"
                      ? "bg-white text-saffron-900 shadow-xs font-bold"
                      : "text-ink-soft hover:text-ink"
                  }`}
                  title="Switch to Service Cards View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Service Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all ${
                    viewMode === "table"
                      ? "bg-white text-saffron-900 shadow-xs font-bold"
                      : "text-ink-soft hover:text-ink"
                  }`}
                  title="Switch to Table View"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Table View</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-saffron-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft shadow-xs hover:bg-saffron-50 hover:text-saffron-800 disabled:opacity-50 transition-colors"
                title="Refresh Puja Catalog in place"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-saffron-600 ${isRefreshing ? "animate-spin" : ""}`} />
                <span>{isRefreshing ? "Refreshing…" : "Refresh"}</span>
              </button>

              {/* Create Multiple Pujas Dropdown Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBulkDropdownOpen(!bulkDropdownOpen)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-saffron-500 bg-amber-50/70 hover:bg-amber-100/80 px-4 py-2 text-sm font-bold text-saffron-900 shadow-sm transition-all"
                >
                  <Sparkles className="h-4 w-4 text-saffron-600" />
                  <span>Create Multiple Pujas</span>
                  <ChevronDown className={`h-3.5 w-3.5 text-saffron-700 transition-transform ${bulkDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {bulkDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setBulkDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white p-2 shadow-xl border border-saffron-200 z-40 animate-fadeIn">
                      <button
                        type="button"
                        onClick={() => {
                          setBulkDropdownOpen(false);
                          setBulkModalMode("form");
                          setBulkModalOpen(true);
                        }}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl text-left hover:bg-saffron-50 transition-colors group"
                      >
                        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-saffron-100 text-saffron-700 shrink-0 group-hover:bg-saffron-600 group-hover:text-white transition-colors">
                          <Layers className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 group-hover:text-saffron-900">
                            Bulk Create (Dynamic Form)
                          </div>
                          <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                            Add multiple Puja entries dynamically on the same page.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setBulkDropdownOpen(false);
                          setBulkModalMode("excel");
                          setBulkModalOpen(true);
                        }}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl text-left hover:bg-saffron-50 transition-colors group mt-1"
                      >
                        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-100 text-emerald-700 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <FileSpreadsheet className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-900">
                            Import from Excel (.xlsx)
                          </div>
                          <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                            Upload spreadsheet with multiple Puja records & validation.
                          </div>
                        </div>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Single Puja Creation Wizard Button (Preserved) */}
              <button
                type="button"
                onClick={startAdd}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-saffron-500/20 hover:from-saffron-600 hover:to-saffron-700"
              >
                <Plus className="h-4 w-4" />
                + New Puja
              </button>
            </div>
          </div>

          {success && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 animate-fadeIn">
              <Check className="h-4 w-4 text-emerald-600" />
              {success}
            </div>
          )}

          {/* ── Enhanced 2-Row Filter & Search Console ── */}
          <div className="bg-white rounded-3xl border border-saffron-100 shadow-sm p-4 space-y-3.5">
            {/* Row 1: Search Bar & Sort & Metrics */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Spacious Full Search Input */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-saffron-600/60" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search pujas or packages by name, deity, category, benefits or slug..."
                  className="w-full pl-10 pr-9 py-2.5 text-xs rounded-2xl border border-saffron-200 bg-cream/30 text-ink placeholder:text-ink-soft/50 focus:border-saffron-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-saffron-100 transition-all font-medium"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => { setSearch(""); setPage(1); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft/40 hover:text-ink p-0.5 rounded-md"
                    title="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Sort Dropdown & Result Count */}
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="flex items-center gap-1.5 text-xs">
                  <ArrowUpDown className="h-3.5 w-3.5 text-saffron-600" />
                  <select
                    value={sortBy}
                    onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                    className="rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs font-semibold text-ink focus:border-saffron-500 focus:outline-none shadow-xs"
                  >
                    <option value="default">Default Order</option>
                    <option value="name-asc">Name (A → Z)</option>
                    <option value="name-desc">Name (Z → A)</option>
                    <option value="price-asc">Price (Low → High)</option>
                    <option value="price-desc">Price (High → Low)</option>
                  </select>
                </div>

                <div className="flex items-center rounded-xl bg-saffron-50 px-3 py-2 text-xs font-bold text-saffron-900 border border-saffron-200 whitespace-nowrap">
                  {filtered.length} of {list.length} Pujas
                </div>
              </div>
            </div>

            {/* Row 2: Filter Controls (Status, Type, Category, Deity) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-saffron-100/70">
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Status Segmented Control */}
                <div className="inline-flex rounded-xl bg-cream/70 p-1 border border-saffron-200 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => { setStatusFilter("all"); setPage(1); }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                      statusFilter === "all"
                        ? "bg-white text-saffron-900 shadow-xs font-bold"
                        : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    All ({list.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => { setStatusFilter("active"); setPage(1); }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                      statusFilter === "active"
                        ? "bg-emerald-600 text-white shadow-xs font-bold"
                        : "text-emerald-700 hover:text-emerald-800"
                    }`}
                  >
                    🟢 Active ({activeCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => { setStatusFilter("inactive"); setPage(1); }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                      statusFilter === "inactive"
                        ? "bg-slate-700 text-white shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-800"
                    }`}
                  >
                    ⚪ Hidden ({inactiveCount})
                  </button>
                </div>

                {/* Type Filter */}
                <div className="inline-flex rounded-xl bg-cream/70 p-1 border border-saffron-200 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => { setTypeFilter("all"); setPage(1); }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                      typeFilter === "all"
                        ? "bg-white text-saffron-900 shadow-xs font-bold"
                        : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    All Types
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTypeFilter("temple"); setPage(1); }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                      typeFilter === "temple"
                        ? "bg-saffron-500 text-white shadow-xs font-bold"
                        : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    🛕 Temple ({templeCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTypeFilter("home"); setPage(1); }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                      typeFilter === "home"
                        ? "bg-saffron-500 text-white shadow-xs font-bold"
                        : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    🏠 Home ({homeCount})
                  </button>
                </div>

                {/* Dynamic Category Dropdown with Item Counts */}
                <div className="relative">
                  <select
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setPage(1);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold focus:outline-none transition-all shadow-xs ${
                      categoryFilter !== "all"
                        ? "border-saffron-500 bg-saffron-50 text-saffron-900 ring-1 ring-saffron-400 font-bold"
                        : "border-saffron-200 bg-white text-ink-soft hover:border-saffron-400"
                    }`}
                  >
                    <option value="all">📁 All Categories</option>
                    {dynamicCategories.map((cat) => {
                      const count = list.filter((p) => p.category?.toLowerCase() === cat.toLowerCase()).length;
                      return (
                        <option key={cat} value={cat}>
                          {cat} {count > 0 ? `(${count})` : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Dynamic Deity Dropdown */}
                <div className="relative">
                  <select
                    value={deityFilter}
                    onChange={(e) => {
                      setDeityFilter(e.target.value);
                      setPage(1);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold focus:outline-none transition-all shadow-xs ${
                      deityFilter !== "all"
                        ? "border-purple-500 bg-purple-50 text-purple-900 ring-1 ring-purple-400 font-bold"
                        : "border-saffron-200 bg-white text-ink-soft hover:border-saffron-400"
                    }`}
                  >
                    <option value="all">🔱 All Deities</option>
                    {dynamicDeities.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dynamic Package Dropdown */}
                {packageFilterOptions.length > 0 && (
                  <div className="relative">
                    <select
                      value={packageFilter}
                      onChange={(e) => {
                        setPackageFilter(e.target.value);
                        setPage(1);
                      }}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold focus:outline-none transition-all shadow-xs ${
                        packageFilter !== "all"
                          ? "border-indigo-500 bg-indigo-50 text-indigo-900 ring-1 ring-indigo-400 font-bold"
                          : "border-saffron-200 bg-white text-ink-soft hover:border-saffron-400"
                      }`}
                    >
                      <option value="all">📦 All Packages</option>
                      {packageFilterOptions.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          📦 {opt.name} ({opt.count})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Reset Filters Action Button */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/80 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 transition-all shrink-0"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Filters
                </button>
              )}
            </div>

            {/* Active Filters Summary Chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-saffron-100/60 text-xs">
                <span className="text-[11px] font-bold text-ink-soft uppercase tracking-wider mr-1">
                  Active Filters:
                </span>
                {search && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-saffron-100/80 px-2 py-0.5 text-xs font-semibold text-saffron-900">
                    Query: &ldquo;{search}&rdquo;
                    <button type="button" onClick={() => { setSearch(""); setPage(1); }}>
                      <X className="h-3 w-3 hover:text-red-600" />
                    </button>
                  </span>
                )}
                {statusFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-saffron-100/80 px-2 py-0.5 text-xs font-semibold text-saffron-900">
                    Status: {statusFilter === "active" ? "Active" : "Hidden"}
                    <button type="button" onClick={() => { setStatusFilter("all"); setPage(1); }}>
                      <X className="h-3 w-3 hover:text-red-600" />
                    </button>
                  </span>
                )}
                {typeFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-saffron-100/80 px-2 py-0.5 text-xs font-semibold text-saffron-900">
                    Type: {typeFilter === "temple" ? "Temple" : "Home"}
                    <button type="button" onClick={() => { setTypeFilter("all"); setPage(1); }}>
                      <X className="h-3 w-3 hover:text-red-600" />
                    </button>
                  </span>
                )}
                {categoryFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-saffron-100/80 px-2 py-0.5 text-xs font-semibold text-saffron-900">
                    Category: {categoryFilter}
                    <button type="button" onClick={() => { setCategoryFilter("all"); setPage(1); }}>
                      <X className="h-3 w-3 hover:text-red-600" />
                    </button>
                  </span>
                )}
                {deityFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-purple-100/80 px-2 py-0.5 text-xs font-semibold text-purple-900">
                    Deity: {deityFilter}
                    <button type="button" onClick={() => { setDeityFilter("all"); setPage(1); }}>
                      <X className="h-3 w-3 hover:text-red-600" />
                    </button>
                  </span>
                )}
                {packageFilter !== "all" && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-100/80 px-2 py-0.5 text-xs font-semibold text-indigo-900">
                    Package: {packageFilterOptions.find((o) => o.key === packageFilter)?.name || packageFilter}
                    <button type="button" onClick={() => { setPackageFilter("all"); setPage(1); }}>
                      <X className="h-3 w-3 hover:text-red-600" />
                    </button>
                  </span>
                )}
                {sortBy !== "default" && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800">
                    Sorted: {sortBy}
                    <button type="button" onClick={() => { setSortBy("default"); setPage(1); }}>
                      <X className="h-3 w-3 hover:text-red-600" />
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* ────────────────── VIEW MODE: CARDS vs TABLE ────────────────── */}
          {viewMode === "cards" ? (
            /* ── SERVICE CARDS GRID VIEW ── */
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {paginated.length === 0 ? (
                  <div className="col-span-full rounded-3xl border border-saffron-100 bg-white p-12 text-center text-ink-soft">
                    <div className="flex flex-col items-center justify-center gap-3 max-w-sm mx-auto">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron-50 border border-saffron-200 text-2xl">
                        🔍
                      </div>
                      <h4 className="text-sm font-bold text-ink">No service cards match your filters</h4>
                      <p className="text-xs text-ink-soft">
                        We couldn&apos;t find any service cards matching your current filter combination.
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={resetAllFilters}
                          className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-saffron-600 transition-all"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reset All Filters
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  paginated.map((pooja) => {
                    const active = isPoojaActive(pooja);
                    const hasCustomBadge = Boolean(pooja.badge && pooja.badge.trim());
                    const showBadge = pooja.showBadge !== false;
                    const displayBadge = hasCustomBadge ? pooja.badge : (isDemoSlug(pooja.slug) ? "DEMO" : null);

                    return (
                      <div
                        key={pooja.slug}
                        className={`group relative flex flex-col justify-between rounded-2xl border bg-white shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md ${
                          active
                            ? "border-saffron-200 hover:border-saffron-300"
                            : "border-slate-200 bg-slate-50/70 opacity-90 hover:opacity-100"
                        }`}
                      >
                        {/* Card Image Banner */}
                        <div className="relative aspect-16/9 w-full bg-slate-100 overflow-hidden border-b border-saffron-100/70">
                          {(() => {
                            const bannerSrc = pooja.imageUrl?.trim() || getPoojaBannerImage(pooja);
                            return bannerSrc ? (
                              <PoojaImage
                                src={bannerSrc}
                                alt={pooja.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className={`h-full w-full flex items-center justify-center text-4xl bg-gradient-to-br ${pooja.gradient || "from-saffron-500 to-saffron-700"}`}>
                                <span>{pooja.emoji || "🪔"}</span>
                              </div>
                            );
                          })()}

                          {/* Overlay Gradient for readability */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

                          {/* Top Overlays: Badges + Active/Inactive Switch */}
                          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {displayBadge && (
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${
                                    showBadge
                                      ? "bg-red-600 text-white animate-pulse"
                                      : "bg-slate-800/90 text-slate-300 border border-slate-600 line-through"
                                  }`}
                                  title={showBadge ? `Badge "${displayBadge}" is visible to public` : `Badge "${displayBadge}" is hidden by admin toggle`}
                                >
                                  {displayBadge}
                                  {!showBadge && <EyeOff className="h-2.5 w-2.5 text-slate-400" />}
                                </span>
                              )}
                              {pooja.displayOrder !== undefined && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/90 backdrop-blur-xs text-ink shadow-sm border border-saffron-200">
                                  Order #{pooja.displayOrder}
                                </span>
                              )}
                            </div>

                            {/* Active / Inactive Quick Toggle */}
                            <button
                              type="button"
                              onClick={() => toggleStatus(pooja.slug)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm backdrop-blur-xs transition-colors ${
                                active
                                  ? "bg-emerald-600/95 text-white hover:bg-emerald-700"
                                  : "bg-slate-800/95 text-white hover:bg-slate-900"
                              }`}
                              title={active ? "Active: Click to Hide from public website" : "Hidden: Click to Activate on public website"}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-300" : "bg-slate-400"}`} />
                              <span>{active ? "Active" : "Hidden"}</span>
                            </button>
                          </div>

                          {/* Bottom Image Info: Price & Format */}
                          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
                            <span className="inline-flex items-center rounded-lg bg-black/75 backdrop-blur-xs px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                              {formatINR(pooja.price)}
                            </span>
                            <span className="inline-flex items-center rounded-lg bg-white/95 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold text-saffron-900 shadow-xs">
                              {pooja.online !== false ? "Online Puja" : "Temple Puja"}
                            </span>
                          </div>
                        </div>

                        {/* Card Content Body */}
                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] text-ink-soft">
                              <span className="font-semibold text-saffron-700">{pooja.category || "General"}</span>
                              <span className="text-[10px] text-ink-soft/70 truncate max-w-[140px]">/{pooja.slug}</span>
                            </div>
                            <h3
                              title={pooja.title}
                              className="font-bold text-ink text-sm leading-snug line-clamp-2 min-h-[2.5rem] break-words"
                            >
                              {pooja.title}
                            </h3>
                            {pooja.hindiTitle && (
                              <p className="text-[11px] text-saffron-700 font-medium truncate">
                                {pooja.hindiTitle}
                              </p>
                            )}
                            <p className="text-xs text-ink-soft line-clamp-2 pt-0.5">
                              {pooja.description}
                            </p>

                            {/* Placement Badges */}
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              {isPoojaInHero(pooja) && (
                                <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                  <span>✨</span> Hero
                                </span>
                              )}
                              {isPoojaInHeroCard(pooja) && (
                                <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold bg-purple-50 text-purple-800 border border-purple-200">
                                  <span>🎴</span> Hero Card
                                </span>
                              )}
                              {isPoojaInCatalog(pooja) && (
                                <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                  <span>📖</span> Catalog
                                </span>
                              )}
                              {!isPoojaInHero(pooja) && !isPoojaInHeroCard(pooja) && !isPoojaInCatalog(pooja) && (
                                <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium bg-slate-100 text-slate-500">
                                  No Placements
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Assigned & Master Packages Preview */}
                          {(() => {
                            const effectivePkgs = effectivePackagesBySlug.get(pooja.slug) || [];
                            return (
                              <div className="rounded-xl bg-indigo-50/50 p-2.5 border border-indigo-100 text-[11px] space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-[10px] uppercase tracking-wider text-indigo-900">
                                    Packages ({effectivePkgs.length})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setQuickPackageTargetPooja(pooja)}
                                    className="inline-flex items-center gap-1 rounded-md bg-white border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-800 hover:bg-indigo-100 transition-colors cursor-pointer"
                                  >
                                    <Plus className="h-2.5 w-2.5" />
                                    <span>Assign Package</span>
                                  </button>
                                </div>
                                {effectivePkgs.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {effectivePkgs.slice(0, 3).map((pkg, pIdx) => (
                                      <span
                                        key={pkg.id || pIdx}
                                        className="rounded-md bg-white border border-indigo-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-ink"
                                      >
                                        {pkg.name} • {formatINR(pkg.price)}
                                      </span>
                                    ))}
                                    {effectivePkgs.length > 3 && (
                                      <span className="text-[10px] font-semibold text-indigo-700 px-1">
                                        +{effectivePkgs.length - 3} more
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-[10px] text-ink-soft">No packages selected yet</p>
                                )}
                              </div>
                            );
                          })()}

                          {/* CTA Info Preview */}
                          <div className="rounded-xl bg-saffron-50/70 p-2.5 border border-saffron-100 text-[11px] space-y-0.5">
                            <div className="flex items-center justify-between text-ink-soft">
                              <span className="font-semibold text-[10px] uppercase tracking-wider text-saffron-800">CTA Button</span>
                              <span className="text-[10px] truncate max-w-[150px] text-ink-soft/80">{pooja.ctaLink || `/book/${pooja.slug}`}</span>
                            </div>
                            <div className="font-bold text-saffron-900 truncate">
                              {pooja.ctaText || "Book Ceremony →"}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="pt-2 border-t border-saffron-100 flex items-center justify-between gap-2">
                            {/* Primary Edit Service Card Action */}
                            <button
                              type="button"
                              onClick={() => setEditingCardPooja(pooja)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-3 py-2 text-xs font-bold text-white shadow-xs hover:from-saffron-600 hover:to-saffron-700 transition-all"
                              title="Edit Service Card details (Title, Description, Image, Badge, CTA, Order)"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit Card</span>
                            </button>

                            {/* Secondary Actions */}
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEdit(pooja)}
                                className="p-2 rounded-xl border border-saffron-200 text-saffron-800 hover:bg-saffron-50 transition-colors"
                                title="Full Ceremony Wizard (8 Steps: Packages, Temples, Deities)"
                              >
                                <BookOpen className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => startDuplicate(pooja)}
                                className="p-2 rounded-xl border border-purple-200 text-purple-700 hover:bg-purple-50 transition-colors"
                                title="Duplicate Puja"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(pooja)}
                                className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                                title="Delete Puja"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            /* ── TABLE VIEW ── */
            <div className="overflow-hidden rounded-2xl border border-saffron-100 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-ink">
                  <thead className="border-b border-saffron-100 bg-cream/40 text-[11px] font-bold text-ink-soft uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3.5 w-12 text-center">Icon</th>
                      <th className="px-4 py-3.5">Puja Details</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5 text-center">Status (Show/Hide)</th>
                      <th className="px-4 py-3.5 text-center">Format</th>
                      <th className="px-4 py-3.5">Price & Muhurat</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-saffron-50">
                    {paginated.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-12 text-center text-ink-soft">
                          <div className="flex flex-col items-center justify-center gap-3 max-w-sm mx-auto">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron-50 border border-saffron-200 text-2xl">
                              🔍
                            </div>
                            <h4 className="text-sm font-bold text-ink">No pujas match your filters</h4>
                            <p className="text-xs text-ink-soft">
                              We couldn&apos;t find any puja ceremonies matching your current filter combination.
                            </p>
                            {hasActiveFilters && (
                              <button
                                type="button"
                                onClick={resetAllFilters}
                                className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-saffron-600 transition-all"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reset All Filters
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginated.map((pooja) => {
                        const active = isPoojaActive(pooja);
                        return (
                          <tr
                            key={pooja.slug}
                            className={`transition-colors ${
                              active
                                ? "hover:bg-orange-50/30"
                                : "bg-slate-50/50 opacity-80 hover:bg-slate-100/50"
                            }`}
                          >
                            <td className="px-4 py-3.5 text-center">
                              {(() => {
                                const rowSrc = pooja.imageUrl?.trim() || getPoojaBannerImage(pooja);
                                return rowSrc ? (
                                  <div className="inline-flex h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-saffron-200/90 shadow-2xs bg-white">
                                    <PoojaImage
                                      src={rowSrc}
                                      alt={pooja.title}
                                      fallbackSize="sm"
                                      showBrandText={false}
                                    />
                                  </div>
                                ) : (
                                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-saffron-100 text-lg shadow-sm">
                                    {pooja.emoji}
                                  </span>
                                );
                              })()}
                            </td>
                            <td className="px-4 py-3.5 max-w-xs">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-ink text-xs leading-snug">
                                  {pooja.title}
                                </span>
                                {!active && (
                                  <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[9px] font-bold text-slate-700">
                                    HIDDEN
                                  </span>
                                )}
                              </div>
                              {pooja.hindiTitle && (
                                <div className="text-[11px] text-saffron-700 font-medium">
                                  {pooja.hindiTitle}
                                </div>
                              )}
                              <div className="text-[10px] text-ink-soft/70 line-clamp-1 mt-0.5">
                                {pooja.description}
                              </div>
                              {/* Placement Badges in table */}
                              <div className="flex flex-wrap items-center gap-1 mt-1">
                                {isPoojaInHero(pooja) && (
                                  <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-semibold bg-amber-50 text-amber-800 border border-amber-200" title="Visible in Hero Section (Featured Sacred Rituals)">
                                    ✨ Hero
                                  </span>
                                )}
                                {isPoojaInHeroCard(pooja) && (
                                  <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-semibold bg-purple-50 text-purple-800 border border-purple-200" title="Visible in Hero Featured Puja Card (right-side booking card)">
                                    🎴 Hero Card
                                  </span>
                                )}
                                {isPoojaInCatalog(pooja) && (
                                  <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200" title="Visible in public Puja Catalog">
                                    📖 Catalog
                                  </span>
                                )}
                                {!isPoojaInHero(pooja) && !isPoojaInHeroCard(pooja) && !isPoojaInCatalog(pooja) && (
                                  <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-medium bg-slate-100 text-slate-500" title="Hidden from all public placements">
                                    No Placements
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="inline-block rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-ink-soft border border-saffron-100">
                                {pooja.category ?? "Rashifal Pooja"}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              <button
                                type="button"
                                onClick={() => toggleStatus(pooja.slug)}
                                className={`group inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold transition-all shadow-sm ${
                                  active
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100"
                                    : "bg-slate-100 text-slate-600 border border-slate-300 hover:bg-slate-200"
                                }`}
                                title={
                                  active
                                    ? "🟢 Active & Visible on website. Click to Hide/Deactivate."
                                    : "⚪ Hidden from website. Click to Show/Activate."
                                }
                              >
                                <span
                                  className={`relative inline-block h-3.5 w-6 rounded-full transition-colors ${
                                    active ? "bg-emerald-500" : "bg-slate-300"
                                  }`}
                                >
                                  <span
                                    className={`absolute top-0.5 left-0.5 h-2.5 w-2.5 rounded-full bg-white transition-transform ${
                                      active ? "translate-x-2.5" : "translate-x-0"
                                    }`}
                                  />
                                </span>
                                <span>{active ? "Active" : "Hidden"}</span>
                              </button>
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold text-saffron-800">
                                {pooja.online !== false ? "Online" : "Temple"}
                              </span>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-bold text-ink">
                                {formatINR(pooja.price)}
                              </div>
                              <div className="text-[10px] text-ink-soft">
                                {pooja.bestMuhurat || "Auspicious"}
                              </div>
                              {(effectivePackagesBySlug.get(pooja.slug)?.length || 0) > 0 && (
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {(effectivePackagesBySlug.get(pooja.slug) || []).slice(0, 2).map((pkg, pIdx) => (
                                    <span
                                      key={pkg.id || pIdx}
                                      className="rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-800"
                                    >
                                      {pkg.name} ({formatINR(pkg.price)})
                                    </span>
                                  ))}
                                  {(effectivePackagesBySlug.get(pooja.slug)?.length || 0) > 2 && (
                                    <span className="text-[9px] font-semibold text-indigo-700">
                                      +{(effectivePackagesBySlug.get(pooja.slug)?.length || 0) - 2}
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-right relative">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Edit Service Card Button */}
                                <button
                                  type="button"
                                  onClick={() => setEditingCardPooja(pooja)}
                                  className="p-1.5 rounded-lg border border-saffron-300 bg-saffron-50 text-saffron-700 hover:bg-saffron-100 transition-colors"
                                  title="Edit Service Card details (Title, Description, Image, Badge, CTA, Order)"
                                  aria-label={`Edit Card ${pooja.title}`}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                {/* Duplicate Button */}
                                <button
                                  type="button"
                                  onClick={() => startDuplicate(pooja)}
                                  className="p-1.5 rounded-lg border border-purple-200 text-purple-700 hover:bg-purple-100 transition-colors"
                                  title="Duplicate Puja Ceremony"
                                  aria-label={`Duplicate ${pooja.title}`}
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
                                {/* Quick Assign Master Packages Button */}
                                <button
                                  type="button"
                                  onClick={() => setQuickPackageTargetPooja(pooja)}
                                  className="p-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                                  title="Select & Assign Master Packages to this Puja"
                                  aria-label={`Assign Packages to ${pooja.title}`}
                                >
                                  <Package className="h-3.5 w-3.5" />
                                </button>
                                {/* Full Wizard Button */}
                                <button
                                  type="button"
                                  onClick={() => startEdit(pooja)}
                                  className="p-1.5 rounded-lg border border-saffron-200 text-saffron-700 hover:bg-saffron-100"
                                  title="Full Wizard (8 Steps: Packages, Temples, Deities)"
                                  aria-label={`Full Wizard for ${pooja.title}`}
                                >
                                  <BookOpen className="h-3.5 w-3.5" />
                                </button>
                                {/* Delete Button */}
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(pooja)}
                                  className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50"
                                  title="Delete Puja Ceremony"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Shared Pagination Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-saffron-100 px-4 py-3 bg-white text-xs text-ink-soft shadow-xs">
            <div>
              Showing {filtered.length > 0 ? (page - 1) * rowsPerPage + 1 : 0} to{" "}
              {Math.min(page * rowsPerPage, filtered.length)} of {filtered.length} results
            </div>
            <div className="flex items-center gap-3">
              <span>Page {page} of {totalPages}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="rounded-lg border border-saffron-200 bg-white px-2.5 py-1 text-xs font-bold disabled:opacity-40 hover:bg-saffron-50 transition-colors"
                >
                  &lt;
                </button>
                <button
                  type="button"
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="rounded-lg border border-saffron-200 bg-white px-2.5 py-1 text-xs font-bold disabled:opacity-40 hover:bg-saffron-50 transition-colors"
                >
                  &gt;
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Service Card Edit Modal */}
      <ServiceCardEditModal
        isOpen={Boolean(editingCardPooja)}
        pooja={editingCardPooja}
        onClose={() => setEditingCardPooja(null)}
        onSave={handleSaveCard}
        onDelete={handleDeleteCard}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Puja Ceremony"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? Existing devotee booking history will remain historically valid.`}
        confirmLabel="Yes, Delete Puja"
        danger={true}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Quick Master Package Selector from Catalog List */}
      <PoojaMasterPackageModal
        isOpen={Boolean(quickPackageTargetPooja)}
        token={token}
        poojaSlug={quickPackageTargetPooja?.slug || ""}
        poojaTitle={quickPackageTargetPooja?.title || ""}
        existingSourcePackageIds={
          new Set(
            (quickPackageTargetPooja?.packages || [])
              .map((p) => p.sourcePackageId)
              .filter((id): id is string => Boolean(id))
          )
        }
        onClose={() => setQuickPackageTargetPooja(null)}
        onAuthError={onAuthError}
        onSelectPackages={async (selected: StandalonePackage[]) => {
          if (!quickPackageTargetPooja || selected.length === 0) return;
          const existingPkgs = Array.isArray(quickPackageTargetPooja.packages)
            ? quickPackageTargetPooja.packages
            : [];
          const existingIds = new Set(
            existingPkgs.map((p) => p.id).filter((id): id is string => Boolean(id))
          );
          const existingMasterIds = new Set(
            existingPkgs.map((p) => p.sourcePackageId).filter((id): id is string => Boolean(id))
          );

          const added: PoojaPackage[] = [];
          for (const master of selected) {
            const masterId = String(master.id || master._id || "").trim();
            if (!masterId || existingMasterIds.has(masterId)) continue;
            const snap = createMasterPackageSnapshot(master, undefined, existingIds);
            if (snap.id) existingIds.add(snap.id);
            existingMasterIds.add(masterId);
            added.push(snap);
          }

          if (added.length === 0) return;

          const updatedList = list.map((item) =>
            item.slug === quickPackageTargetPooja.slug
              ? { ...item, packages: [...existingPkgs, ...added] }
              : item
          );

          const res = await saveCatalogSection("poojas", updatedList, token);
          if (!res.ok) {
            if (res.status === 401) {
              onAuthError();
              return;
            }
            setError(res.error || "Failed to assign selected packages.");
            return;
          }
          setList(updatedList);
          setQuickPackageTargetPooja(null);
          showNotification(
            `Assigned ${added.length} master ${added.length === 1 ? "package" : "packages"} to "${quickPackageTargetPooja.title}"!`
          );
        }}
      />

      {/* Bulk Puja Creation Modal */}
      <BulkPoojaModal
        isOpen={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        token={token}
        temples={temples}
        categories={dynamicCategories}
        initialMode={bulkModalMode}
        onSuccess={() => {
          setPage(1);
          void handleRefresh();
          setSuccess("Bulk Puja operation completed successfully.");
        }}
      />
    </div>
  );
}

"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Image from "next/image";
import {
  Pencil,
  Plus,
  Trash2,
  X,
  Search,
  CheckCircle2,
  AlertCircle,
  Layers,
  Sparkles,
  ExternalLink,
  Upload,
  ImageIcon,
  FolderHeart,
} from "lucide-react";
import {
  fetchAdminAddons,
  fetchCatalog,
  saveAdminAddon,
  saveCatalogSection,
  deleteAdminAddon,
  type EnrichedAddon,
  type AvailablePoojaOption,
} from "@/lib/api";
import { DEFAULT_SITE_CONTENT, type SiteContent } from "@/lib/cms-types";
import { isConfiguredImageSource } from "@/lib/image-utils";
import { translateFieldsToAllLanguages } from "@/lib/translate-client";
import {
  getSradhaArpanCampaignSlug,
  type Addon,
  type SradhaArpanCampaign,
} from "@/lib/data";
import { formatINR } from "@/lib/format";
import {
  Field,
  ManagerCard,
  ManagerHeader,
  NumberInput,
  SelectInput,
  TextAreaInput,
  TextInput,
  Toggle,
} from "./manager-ui";
import SradhaArpanCampaignModal, {
  campaignToDraft,
  createEmptyCampaignDraft,
  type SradhaArpanCampaignDraft,
} from "./SradhaArpanCampaignModal";
import ArpanOfferingsModal from "./ArpanOfferingsModal";

interface AddonDraft {
  _id?: string;
  name: string;
  hindiName: string;
  teluguName: string;
  tamilName: string;
  badge: string;
  hindiBadge: string;
  teluguBadge: string;
  tamilBadge: string;
  details: string;
  hindiDetails: string;
  teluguDetails: string;
  tamilDetails: string;
  price: string;
  currency: string;
  category: string;
  emoji: string;
  image: string;
  images: string[];
  description: string;
  fullDescription: string;
  hindiFullDescription: string;
  teluguFullDescription: string;
  tamilFullDescription: string;
  hindiDescription: string;
  teluguDescription: string;
  tamilDescription: string;
  type: "chadhava" | "addon";
  active: boolean;
  assignedPoojaSlugs: string[];
  parentArpanSlugs: string[];
}

const emptyDraft: AddonDraft = {
  name: "",
  hindiName: "",
  teluguName: "",
  tamilName: "",
  badge: "",
  hindiBadge: "",
  teluguBadge: "",
  tamilBadge: "",
  details: "",
  hindiDetails: "",
  teluguDetails: "",
  tamilDetails: "",
  price: "251",
  currency: "INR",
  category: "Chadhava Seva",
  emoji: "🌸",
  image: "",
  images: [],
  description: "",
  fullDescription: "",
  hindiFullDescription: "",
  teluguFullDescription: "",
  tamilFullDescription: "",
  hindiDescription: "",
  teluguDescription: "",
  tamilDescription: "",
  type: "chadhava",
  active: true,
  assignedPoojaSlugs: [],
  parentArpanSlugs: [],
};

async function compressUploadedImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file (JPG, PNG, or WebP).");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5MB.");
  }
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => resolve(String(ev.target?.result || ""));
    reader.onerror = () => reject(new Error("Could not read selected image."));
    reader.readAsDataURL(file);
  });
  return new Promise<string>((resolve) => {
    const img = document.createElement("img");
    img.onload = () => {
      const maxDim = 1400;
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
      resolve(
        ctx
          ? (ctx.drawImage(img, 0, 0, width, height), canvas.toDataURL("image/jpeg", 0.85))
          : rawDataUrl
      );
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

const CATEGORIES = [
  "Chadhava Seva",
  "Abhishek Seva",
  "Prasad Seva",
  "Chola Seva",
  "Archana Seva",
  "Bhojan Seva",
  "Temple Donation",
  "Sacred Relic",
  "Samagri",
];

const COMMON_EMOJIS = ["🌸", "🥛", "🍯", "🚩", "🌺", "🥥", "🙏", "🪔", "🪙", "🌿", "🕉️", "🔔"];

export default function AddonsManager({
  token,
  onAuthError,
  onRefresh,
}: {
  token: string;
  onAuthError: () => void;
  onRefresh?: () => void;
}) {
  const [addons, setAddons] = useState<EnrichedAddon[]>([]);
  const [campaigns, setCampaigns] = useState<SradhaArpanCampaign[]>([]);
  const [activeMode, setActiveMode] = useState<"arpan_cards" | "offerings">("arpan_cards");
  const [campaignDraft, setCampaignDraft] = useState<SradhaArpanCampaignDraft | null>(null);
  const [campaignDeleteId, setCampaignDeleteId] = useState<string | null>(null);
  const [managingOfferingsCampaignId, setManagingOfferingsCampaignId] = useState<string | null>(null);
  const [addonLangTab, setAddonLangTab] = useState<"hi" | "te" | "ta">("hi");
  const [isTranslatingAddon, setIsTranslatingAddon] = useState(false);

  const [totalPoojas, setTotalPoojas] = useState<number>(0);
  const [availablePoojas, setAvailablePoojas] = useState<AvailablePoojaOption[]>([]);
  const [pujaSearch, setPujaSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "chadhava" | "addon">("all");
  const [extraImageInput, setExtraImageInput] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AddonDraft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Sradha Arpan Hero Creative state (stored in siteContent.sradhaArpan)
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [creativeUrl, setCreativeUrl] = useState("");
  const [creativeTitle, setCreativeTitle] = useState("");
  const [creativeSubtitle, setCreativeSubtitle] = useState("");
  const [creativeSaving, setCreativeSaving] = useState(false);
  const [creativeMsg, setCreativeMsg] = useState("");

  const loadCampaigns = useCallback(async () => {
    try {
      const res = await fetch("/api/catalog?admin=1", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const body = (await res.json()) as {
          siteContent?: SiteContent;
          sradhaArpanCampaigns?: SradhaArpanCampaign[];
        };
        if (Array.isArray(body.sradhaArpanCampaigns)) {
          setCampaigns(
            [...body.sradhaArpanCampaigns].sort((a, b) =>
              (b.createdAt || "").localeCompare(a.createdAt || "")
            )
          );
        }
        if (body.siteContent) {
          setSiteContent(body.siteContent);
          setCreativeUrl(body.siteContent.sradhaArpan?.bannerImage || "");
          setCreativeTitle(body.siteContent.sradhaArpan?.title || "");
          setCreativeSubtitle(body.siteContent.sradhaArpan?.subtitle || "");
        }
        return;
      }
    } catch {
      // Fallback below
    }
    fetchCatalog()
      .then((c) => {
        if (Array.isArray(c.sradhaArpanCampaigns)) {
          setCampaigns(
            [...c.sradhaArpanCampaigns].sort((a, b) =>
              (b.createdAt || "").localeCompare(a.createdAt || "")
            )
          );
        }
        if (c.siteContent) {
          setSiteContent(c.siteContent);
          setCreativeUrl(c.siteContent.sradhaArpan?.bannerImage || "");
          setCreativeTitle(c.siteContent.sradhaArpan?.title || "");
          setCreativeSubtitle(c.siteContent.sradhaArpan?.subtitle || "");
        }
      })
      .catch(() => {});
  }, [token]);

  const loadAddons = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminAddons(token);
    setLoading(false);
    if (!res.ok) {
      if (res.status === 401) {
        onAuthError();
        return;
      }
      setError(res.error || "Failed to load add-ons.");
      return;
    }
    setAddons(
      [...(res.addons || [])].sort((a, b) =>
        (b.createdAt || "").localeCompare(a.createdAt || "")
      )
    );
    if (typeof res.totalPoojas === "number") {
      setTotalPoojas(res.totalPoojas);
    }
    if (res.availablePoojas && Array.isArray(res.availablePoojas)) {
      setAvailablePoojas(res.availablePoojas);
    }
  }, [token, onAuthError]);

  useEffect(() => {
    if (token) {
      loadAddons();
      loadCampaigns();
    }
  }, [token, loadAddons, loadCampaigns]);

  const handleCreativeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setError(null);
      const compressed = await compressUploadedImage(file);
      setCreativeUrl(compressed);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to upload creative image.");
    }
  };

  const handleDraftImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setError(null);
      const compressed = await compressUploadedImage(file);
      setDraft((prev) => ({ ...prev, image: compressed }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to upload Arpan image.");
    }
  };

  const handleDraftGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setError(null);
      const compressed = await compressUploadedImage(file);
      setDraft((prev) => ({
        ...prev,
        images: prev.images.includes(compressed) ? prev.images : [...prev.images, compressed],
      }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to upload gallery image.");
    }
  };

  const persistSradhaArpanHero = async (
    nextBannerImage: string,
    msgText: string
  ) => {
    setCreativeSaving(true);
    setCreativeMsg("");
    setError(null);
    const nextSiteContent: SiteContent = {
      ...siteContent,
      sradhaArpan: {
        ...siteContent.sradhaArpan,
        bannerImage: nextBannerImage.trim(),
        title: creativeTitle.trim() || undefined,
        subtitle: creativeSubtitle.trim() || undefined,
      },
    };
    const res = await saveCatalogSection("siteContent", nextSiteContent, token);
    setCreativeSaving(false);
    if (!res.ok) {
      if (res.status === 401) {
        onAuthError();
        return;
      }
      setError(res.error || "Failed to save Sradha Arpan creative.");
      return;
    }
    setSiteContent(nextSiteContent);
    setCreativeUrl(nextBannerImage.trim());
    setCreativeMsg(msgText);
    setTimeout(() => setCreativeMsg(""), 3500);
    onRefresh?.();
  };

  // Real-time catalog update listener
  useEffect(() => {
    const handleUpdate = () => {
      if (token) {
        loadAddons();
        loadCampaigns();
      }
    };
    window.addEventListener("catalog-updated", handleUpdate);
    return () => window.removeEventListener("catalog-updated", handleUpdate);
  }, [token, loadAddons, loadCampaigns]);

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      if (statusFilter === "active" && c.active === false) return false;
      if (statusFilter === "inactive" && c.active !== false) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        (c.hindiTitle && c.hindiTitle.toLowerCase().includes(q)) ||
        (c.details && c.details.toLowerCase().includes(q)) ||
        (c.description && c.description.toLowerCase().includes(q))
      );
    });
  }, [campaigns, statusFilter, search]);

  const chadhavaOfferingsList = useMemo(
    () => addons.filter((a) => a.type !== "addon"),
    [addons]
  );

  const handleOpenCreateCampaign = () => {
    setError(null);
    setCampaignDraft(createEmptyCampaignDraft());
  };

  const handleOpenEditCampaign = (c: SradhaArpanCampaign) => {
    setError(null);
    // Merge any offerings linked via addon.parentArpanSlugs as well
    const cSlug = getSradhaArpanCampaignSlug(c).toLowerCase();
    const linkedFromAddons = addons
      .filter((a) =>
        Array.isArray(a.parentArpanSlugs) &&
        a.parentArpanSlugs.some((s) => s.toLowerCase() === cSlug || s.toLowerCase() === c.id.toLowerCase())
      )
      .map((a) => a._id || a.id);
    const mergedOfferingIds = Array.from(new Set([...(c.offeringIds || []), ...linkedFromAddons]));
    setCampaignDraft(campaignToDraft({ ...c, offeringIds: mergedOfferingIds }));
  };

  const saveCampaignRecord = async (openOfferingsAfter = false) => {
    if (!campaignDraft) return;
    if (!campaignDraft.title.trim()) {
      setError("Sradha Arpan card title is required.");
      return;
    }
    setSaving(true);
    setError(null);

    const now = new Date().toISOString();
    const generatedSlug = getSradhaArpanCampaignSlug({
      slug: campaignDraft.slug,
      id: campaignDraft.id,
      title: campaignDraft.title,
    });
    const campaignId = campaignDraft.id || `arpan-${generatedSlug}-${Date.now().toString(36)}`;

    const record: SradhaArpanCampaign = {
      id: campaignId,
      slug: generatedSlug,
      title: campaignDraft.title.trim(),
      hindiTitle: campaignDraft.hindiTitle.trim() || undefined,
      teluguTitle: campaignDraft.teluguTitle.trim() || undefined,
      tamilTitle: campaignDraft.tamilTitle.trim() || undefined,
      badge: campaignDraft.badge.trim() || undefined,
      hindiBadge: campaignDraft.hindiBadge.trim() || undefined,
      teluguBadge: campaignDraft.teluguBadge.trim() || undefined,
      tamilBadge: campaignDraft.tamilBadge.trim() || undefined,
      details: campaignDraft.details.trim() || undefined,
      hindiDetails: campaignDraft.hindiDetails.trim() || undefined,
      teluguDetails: campaignDraft.teluguDetails.trim() || undefined,
      tamilDetails: campaignDraft.tamilDetails.trim() || undefined,
      description: campaignDraft.description.trim(),
      hindiDescription: campaignDraft.hindiDescription.trim() || undefined,
      teluguDescription: campaignDraft.teluguDescription.trim() || undefined,
      tamilDescription: campaignDraft.tamilDescription.trim() || undefined,
      fullDescription: campaignDraft.fullDescription.trim() || undefined,
      hindiFullDescription: campaignDraft.hindiFullDescription.trim() || undefined,
      teluguFullDescription: campaignDraft.teluguFullDescription.trim() || undefined,
      tamilFullDescription: campaignDraft.tamilFullDescription.trim() || undefined,
      ctaLabel: campaignDraft.ctaLabel.trim() || undefined,
      hindiCtaLabel: campaignDraft.hindiCtaLabel.trim() || undefined,
      teluguCtaLabel: campaignDraft.teluguCtaLabel.trim() || undefined,
      tamilCtaLabel: campaignDraft.tamilCtaLabel.trim() || undefined,
      image: campaignDraft.image.trim() || undefined,
      images: campaignDraft.images.filter(Boolean),
      emoji: campaignDraft.emoji.trim() || "🙏",
      active: campaignDraft.active,
      offeringIds: Array.from(new Set(campaignDraft.offeringIds.filter(Boolean))),
      createdAt: campaignDraft.createdAt || now,
      updatedAt: now,
    };

    const nextList = campaignDraft.id
      ? campaigns.map((c) => (c.id === campaignDraft.id ? record : c))
      : [record, ...campaigns];

    const sortedNext = [...nextList].sort((a, b) =>
      (b.createdAt || "").localeCompare(a.createdAt || "")
    );

    const res = await saveCatalogSection("sradhaArpanCampaigns", sortedNext, token);
    setSaving(false);
    if (!res.ok) {
      if (res.status === 401) {
        onAuthError();
        return;
      }
      setError(res.error || "Failed to save Sradha Arpan card.");
      return;
    }

    setCampaigns(sortedNext);
    setCampaignDraft(null);
    if (openOfferingsAfter) {
      setManagingOfferingsCampaignId(record.id);
    }
    onRefresh?.();
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCampaignRecord(false);
  };

  const handleSyncCampaignOffering = async (
    savedAddon: Addon,
    campaign: SradhaArpanCampaign
  ) => {
    const aid = String(savedAddon._id || savedAddon.id);
    setAddons((prev) => {
      const exists = prev.some((a) => (a._id || a.id) === aid);
      const enriched: EnrichedAddon = {
        ...savedAddon,
        _id: aid,
        id: aid,
        assignedPoojaCount: savedAddon.assignedPoojaSlugs?.length || 0,
      };
      const updated = exists
        ? prev.map((a) => ((a._id || a.id) === aid ? { ...a, ...enriched } : a))
        : [enriched, ...prev];
      return updated.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    });

    if (!campaign.offeringIds.includes(aid)) {
      const nextCampaigns = campaigns.map((c) =>
        c.id === campaign.id
          ? {
              ...c,
              offeringIds: [...c.offeringIds, aid],
              updatedAt: new Date().toISOString(),
            }
          : c
      );
      const res = await saveCatalogSection("sradhaArpanCampaigns", nextCampaigns, token);
      if (res.ok) {
        setCampaigns(nextCampaigns);
      }
    }
    onRefresh?.();
  };

  const handleRemoveCampaignOffering = async (
    deletedAddonId: string,
    campaign: SradhaArpanCampaign
  ) => {
    setAddons((prev) => prev.filter((a) => (a._id || a.id) !== deletedAddonId));
    const nextCampaigns = campaigns.map((c) =>
      c.id === campaign.id || c.offeringIds.includes(deletedAddonId)
        ? {
            ...c,
            offeringIds: c.offeringIds.filter((oid) => oid !== deletedAddonId),
            updatedAt: new Date().toISOString(),
          }
        : c
    );
    const res = await saveCatalogSection("sradhaArpanCampaigns", nextCampaigns, token);
    if (res.ok) {
      setCampaigns(nextCampaigns);
    }
    onRefresh?.();
  };

  const managingOfferingsCampaign = useMemo(
    () => campaigns.find((c) => c.id === managingOfferingsCampaignId) ?? null,
    [campaigns, managingOfferingsCampaignId]
  );

  const handleToggleCampaignActive = async (c: SradhaArpanCampaign) => {
    const nextList = campaigns.map((item) =>
      item.id === c.id ? { ...item, active: c.active === false, updatedAt: new Date().toISOString() } : item
    );
    const res = await saveCatalogSection("sradhaArpanCampaigns", nextList, token);
    if (res.ok) {
      setCampaigns(nextList);
      onRefresh?.();
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    setSaving(true);
    const nextList = campaigns.filter((c) => c.id !== id);
    const res = await saveCatalogSection("sradhaArpanCampaigns", nextList, token);
    setSaving(false);
    setCampaignDeleteId(null);
    if (!res.ok) {
      if (res.status === 401) {
        onAuthError();
        return;
      }
      setError(res.error || "Failed to delete Sradha Arpan card.");
      return;
    }
    setCampaigns(nextList);
    onRefresh?.();
  };

  const handleAutoTranslateAddon = async () => {
    if (!draft.name.trim()) {
      setError("Please enter the English offering / add-on name first.");
      return;
    }
    setIsTranslatingAddon(true);
    setError(null);
    try {
      const tr = await translateFieldsToAllLanguages({
        name: draft.name.trim(),
        badge: draft.badge.trim(),
        details: draft.details.trim(),
        description: draft.description.trim(),
        fullDescription: draft.fullDescription.trim(),
      });
      setDraft((prev) => ({
        ...prev,
        hindiName: tr.hi?.name || prev.hindiName,
        teluguName: tr.te?.name || prev.teluguName,
        tamilName: tr.ta?.name || prev.tamilName,
        hindiBadge: tr.hi?.badge || prev.hindiBadge,
        teluguBadge: tr.te?.badge || prev.teluguBadge,
        tamilBadge: tr.ta?.badge || prev.tamilBadge,
        hindiDetails: tr.hi?.details || prev.hindiDetails,
        teluguDetails: tr.te?.details || prev.teluguDetails,
        tamilDetails: tr.ta?.details || prev.tamilDetails,
        hindiDescription: tr.hi?.description || prev.hindiDescription,
        teluguDescription: tr.te?.description || prev.teluguDescription,
        tamilDescription: tr.ta?.description || prev.tamilDescription,
        hindiFullDescription: tr.hi?.fullDescription || prev.hindiFullDescription,
        teluguFullDescription: tr.te?.fullDescription || prev.teluguFullDescription,
        tamilFullDescription: tr.ta?.fullDescription || prev.tamilFullDescription,
      }));
    } catch {
      setError("Failed to auto-translate offering fields.");
    } finally {
      setIsTranslatingAddon(false);
    }
  };

  const filteredAddons = useMemo(() => {
    return addons.filter((addon) => {
      if (typeFilter === "chadhava" && addon.type === "addon") return false;
      if (typeFilter === "addon" && addon.type !== "addon") return false;
      if (statusFilter === "active" && addon.active === false) return false;
      if (statusFilter === "inactive" && addon.active !== false) return false;
      if (!search.trim()) return true;

      const q = search.trim().toLowerCase();
      return (
        addon.name.toLowerCase().includes(q) ||
        (addon.hindiName && addon.hindiName.toLowerCase().includes(q)) ||
        (addon.details && addon.details.toLowerCase().includes(q)) ||
        (addon.category && addon.category.toLowerCase().includes(q)) ||
        (addon.description && addon.description.toLowerCase().includes(q)) ||
        (addon.assignedPoojaTitles && addon.assignedPoojaTitles.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }, [addons, search, statusFilter, typeFilter]);

  const handleOpenCreate = () => {
    setDraft(emptyDraft);
    setEditingId(null);
    setPujaSearch("");
    setExtraImageInput("");
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (addon: EnrichedAddon) => {
    const addonId = addon._id || addon.id;
    setEditingId(addonId);
    const parentSlugsFromCampaigns = campaigns
      .filter((c) => Array.isArray(c.offeringIds) && c.offeringIds.includes(addonId))
      .map((c) => getSradhaArpanCampaignSlug(c));
    const mergedParents = Array.from(
      new Set([...(addon.parentArpanSlugs || []), ...parentSlugsFromCampaigns])
    );

    setDraft({
      _id: addonId,
      name: addon.name,
      hindiName: addon.hindiName || "",
      teluguName: addon.teluguName || "",
      tamilName: addon.tamilName || "",
      badge: addon.badge || "",
      hindiBadge: addon.hindiBadge || "",
      teluguBadge: addon.teluguBadge || "",
      tamilBadge: addon.tamilBadge || "",
      details: addon.details || "",
      hindiDetails: addon.hindiDetails || "",
      teluguDetails: addon.teluguDetails || "",
      tamilDetails: addon.tamilDetails || "",
      price: String(addon.price),
      currency: addon.currency || "INR",
      category: addon.category || "Chadhava Seva",
      emoji: addon.emoji || "🌸",
      image: addon.image || "",
      images: Array.isArray(addon.images) ? [...addon.images] : [],
      description: addon.description || "",
      fullDescription: addon.fullDescription || "",
      hindiFullDescription: addon.hindiFullDescription || "",
      teluguFullDescription: addon.teluguFullDescription || "",
      tamilFullDescription: addon.tamilFullDescription || "",
      hindiDescription: addon.hindiDescription || "",
      teluguDescription: addon.teluguDescription || "",
      tamilDescription: addon.tamilDescription || "",
      type: addon.type === "addon" ? "addon" : "chadhava",
      active: addon.active !== false,
      assignedPoojaSlugs: addon.assignedPoojaSlugs ? [...addon.assignedPoojaSlugs] : [],
      parentArpanSlugs: mergedParents,
    });
    setPujaSearch("");
    setExtraImageInput("");
    setAddonLangTab("hi");
    setError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError("Add-on name is required.");
      return;
    }
    const numPrice = Number(draft.price);
    if (isNaN(numPrice) || numPrice < 0) {
      setError("Please enter a valid non-negative fixed price.");
      return;
    }

    setSaving(true);
    setError(null);

    const payload: Partial<Addon & { assignedPoojaSlugs?: string[]; parentArpanSlugs?: string[] }> = {
      _id: editingId || draft._id,
      id: editingId || draft._id,
      name: draft.name.trim(),
      hindiName: draft.hindiName.trim() || undefined,
      teluguName: draft.teluguName.trim() || undefined,
      tamilName: draft.tamilName.trim() || undefined,
      badge: draft.badge.trim() || undefined,
      hindiBadge: draft.hindiBadge.trim() || undefined,
      teluguBadge: draft.teluguBadge.trim() || undefined,
      tamilBadge: draft.tamilBadge.trim() || undefined,
      details: draft.details.trim() || undefined,
      hindiDetails: draft.hindiDetails.trim() || undefined,
      teluguDetails: draft.teluguDetails.trim() || undefined,
      tamilDetails: draft.tamilDetails.trim() || undefined,
      price: Math.round(numPrice),
      currency: draft.currency || "INR",
      category: draft.category.trim() || "Chadhava Seva",
      emoji: draft.emoji.trim() || "🌸",
      image: draft.image.trim() || undefined,
      images: draft.images.filter(Boolean),
      description: draft.description.trim(),
      fullDescription: draft.fullDescription.trim() || undefined,
      hindiFullDescription: draft.hindiFullDescription.trim() || undefined,
      teluguFullDescription: draft.teluguFullDescription.trim() || undefined,
      tamilFullDescription: draft.tamilFullDescription.trim() || undefined,
      hindiDescription: draft.hindiDescription.trim() || undefined,
      teluguDescription: draft.teluguDescription.trim() || undefined,
      tamilDescription: draft.tamilDescription.trim() || undefined,
      type: draft.type,
      active: draft.active,
      assignedPoojaSlugs: draft.assignedPoojaSlugs,
      parentArpanSlugs: draft.parentArpanSlugs,
    };

    const res = await saveAdminAddon(payload, token);
    setSaving(false);

    if (!res.ok) {
      if (res.status === 401) {
        onAuthError();
        return;
      }
      setError(res.error || "Failed to save add-on.");
      return;
    }

    setIsModalOpen(false);
    await Promise.all([loadAddons(), loadCampaigns()]);
    if (onRefresh) onRefresh();
  };

  const handleToggleActive = async (addon: EnrichedAddon) => {
    const nextActive = addon.active === false;
    const res = await saveAdminAddon(
      {
        ...addon,
        _id: addon._id || addon.id,
        id: addon._id || addon.id,
        name: addon.name,
        price: addon.price,
        active: nextActive,
      },
      token
    );
    if (res.ok) {
      setAddons((prev) =>
        prev.map((a) =>
          (a._id || a.id) === (addon._id || addon.id) ? { ...a, active: nextActive } : a
        )
      );
      if (onRefresh) onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    const res = await deleteAdminAddon(id, token);
    setSaving(false);
    setDeleteConfirmId(null);

    if (!res.ok) {
      if (res.status === 401) {
        onAuthError();
        return;
      }
      setError(res.error || "Failed to delete add-on.");
      return;
    }

    setAddons((prev) => prev.filter((a) => (a._id || a.id) !== id));
    if (onRefresh) onRefresh();
  };

  return (
    <div className="space-y-6">
      <ManagerHeader
        title="Sradha Arpan & Puja Add-ons"
        subtitle="Manage Parent Sradha Arpan cards on /sradha-arpan and the Child Chadhava offerings inside each card."
        count={activeMode === "arpan_cards" ? campaigns.length : addons.length}
        onAdd={activeMode === "arpan_cards" ? handleOpenCreateCampaign : handleOpenCreate}
        onReset={() => {
          loadAddons();
          loadCampaigns();
        }}
        addLabel={
          activeMode === "arpan_cards"
            ? "+ Create Sradha Arpan Card"
            : "+ Add Chadhava / Puja Add-on"
        }
      />

      {/* Mode Switcher: Parent Cards vs Child Chadhava Offerings */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-saffron-200/80 bg-white p-2 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveMode("arpan_cards")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
            activeMode === "arpan_cards"
              ? "bg-emerald-700 text-white shadow-xs"
              : "text-ink-soft hover:bg-cream/60"
          }`}
        >
          <FolderHeart className="h-4 w-4" />
          <span>Sradha Arpan Cards (Parents)</span>
          <span className="rounded-full bg-black/15 px-2 py-0.5 text-[10px]">
            {campaigns.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMode("offerings")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
            activeMode === "offerings"
              ? "bg-saffron-600 text-white shadow-xs"
              : "text-ink-soft hover:bg-cream/60"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Chadhava Offerings &amp; Puja Add-ons (Children)</span>
          <span className="rounded-full bg-black/15 px-2 py-0.5 text-[10px]">
            {addons.length}
          </span>
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-xs">
          <span className="text-xs font-bold text-emerald-900 block uppercase tracking-wider">Parent Arpan Cards</span>
          <span className="font-display text-2xl font-black text-emerald-800 mt-1 block">{campaigns.length}</span>
        </div>
        <div className="rounded-2xl border border-saffron-100 bg-white p-4 shadow-xs">
          <span className="text-xs font-bold text-ink-soft block uppercase tracking-wider">Chadhava Offerings</span>
          <span className="font-display text-2xl font-black text-ink mt-1 block">{addons.length}</span>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 shadow-xs">
          <span className="text-xs font-bold text-emerald-800 block uppercase tracking-wider">Active Offerings</span>
          <span className="font-display text-2xl font-black text-emerald-700 mt-1 block">
            {addons.filter((a) => a.active !== false).length}
          </span>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
          <span className="text-xs font-bold text-amber-900 block uppercase tracking-wider">Total Pujas on Site</span>
          <span className="font-display text-2xl font-black text-amber-800 mt-1 block">
            {totalPoojas || availablePoojas.length}
          </span>
        </div>
        <div className="rounded-2xl border border-purple-100 bg-purple-50/40 p-4 shadow-xs">
          <span className="text-xs font-bold text-purple-800 block uppercase tracking-wider">Puja Assignments</span>
          <span className="font-display text-2xl font-black text-purple-700 mt-1 block">
            {addons.reduce((sum, a) => sum + (a.assignedPoojaCount || 0), 0)}
          </span>
        </div>
      </div>

      {/* Sradha Arpan Hero Creative Management */}
      <div className="rounded-2xl border border-saffron-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-saffron-100 pb-3">
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold text-ink flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-saffron-600" />
              Sradha Arpan Hero Creative Banner
            </h3>
            <p className="text-xs text-ink-soft mt-0.5">
              Upload or paste a creative banner to show inside the Sradha Arpan (Chadhava) mini-hero section. You can add or remove it anytime.
            </p>
          </div>
          {creativeUrl && (
            <button
              type="button"
              disabled={creativeSaving}
              onClick={() => persistSradhaArpanHero("", "Sradha Arpan creative removed.")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove Creative
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5">
            {creativeUrl ? (
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-saffron-200 bg-slate-900">
                <Image
                  src={creativeUrl}
                  alt="Sradha Arpan Hero Creative"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                  unoptimized={!isConfiguredImageSource(creativeUrl)}
                />
              </div>
            ) : (
              <div className="flex aspect-[16/9] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-saffron-200 bg-cream/40 text-center p-4">
                <ImageIcon className="h-7 w-7 text-saffron-400 mb-1.5" />
                <p className="text-xs font-semibold text-ink-soft">No creative banner set</p>
                <p className="text-[11px] text-ink-soft/70">Upload an image or paste a URL</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-saffron-300 bg-saffron-50 px-3.5 py-2 font-bold text-saffron-900 hover:bg-saffron-100 transition-colors cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-saffron-700" />
                <span>Upload Creative Image</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleCreativeFileUpload}
                  className="hidden"
                />
              </label>
              <span className="text-[11px] text-ink-soft">or paste URL below</span>
            </div>

            <input
              type="text"
              value={creativeUrl}
              onChange={(e) => setCreativeUrl(e.target.value)}
              placeholder="https://... or /images/chadhava-banner.jpg"
              className="w-full px-3 py-2 rounded-xl border border-saffron-200 bg-cream/30 text-ink focus:border-saffron-500 focus:bg-white focus:outline-none"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={creativeTitle}
                onChange={(e) => setCreativeTitle(e.target.value)}
                placeholder="Section title (default: Sradha Arpan)"
                className="w-full px-3 py-2 rounded-xl border border-saffron-200 bg-cream/30 text-ink focus:border-saffron-500 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={creativeSubtitle}
                onChange={(e) => setCreativeSubtitle(e.target.value)}
                placeholder="Optional subtitle"
                className="w-full px-3 py-2 rounded-xl border border-saffron-200 bg-cream/30 text-ink focus:border-saffron-500 focus:bg-white focus:outline-none"
              />
            </div>

            {creativeMsg && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                ✅ {creativeMsg}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={creativeSaving}
                onClick={() =>
                  persistSradhaArpanHero(creativeUrl, "Sradha Arpan hero creative saved!")
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:from-saffron-600 hover:to-saffron-700 transition-all disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {creativeSaving ? "Saving..." : "Save Sradha Arpan Creative"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-saffron-100 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              activeMode === "arpan_cards"
                ? "Search Parent Sradha Arpan cards by title, details or description..."
                : "Search add-on or Chadhava by name, category, or assigned puja..."
            }
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-saffron-100 bg-cream/30 text-ink placeholder:text-ink-soft/50 focus:border-saffron-400 focus:bg-white focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 overflow-x-auto pb-1 sm:pb-0">
          {activeMode === "offerings" &&
            (["all", "chadhava", "addon"] as const).map((tf) => {
              const label =
                tf === "all"
                  ? "All Types"
                  : tf === "chadhava"
                  ? "Chadhava"
                  : "Puja Add-ons";
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTypeFilter(tf)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    typeFilter === tf
                      ? "bg-maroon-800 text-white shadow-xs"
                      : "bg-cream/40 text-ink-soft hover:bg-cream/80"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          {(["all", "active", "inactive"] as const).map((filter) => {
            const targetList = activeMode === "arpan_cards" ? campaigns : addons;
            const count =
              filter === "all"
                ? targetList.length
                : filter === "active"
                ? targetList.filter((a) => a.active !== false).length
                : targetList.filter((a) => a.active === false).length;

            return (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold capitalize transition-all cursor-pointer ${
                  statusFilter === filter
                    ? "bg-saffron-600 text-white shadow-xs"
                    : "bg-cream/40 text-ink-soft hover:bg-cream/80"
                }`}
              >
                {filter} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs font-semibold text-red-700 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Parent Sradha Arpan Cards OR Child Chadhava Offerings List */}
      {activeMode === "arpan_cards" ? (
        filteredCampaigns.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-emerald-300 bg-emerald-50/20 p-12 text-center space-y-2">
            <span className="text-3xl block">🙏</span>
            <h4 className="text-sm font-bold text-ink">
              {search ? "No Sradha Arpan cards match your search" : "No Parent Sradha Arpan Cards Created Yet"}
            </h4>
            <p className="text-xs text-ink-soft max-w-md mx-auto">
              Create a Parent Sradha Arpan Card with image, title, details, and assign Chadhava offerings inside it. Devotees will browse these cards on /sradha-arpan.
            </p>
            <button
              type="button"
              onClick={handleOpenCreateCampaign}
              className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 text-white px-4 py-2 text-xs font-bold shadow-xs hover:bg-emerald-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create First Sradha Arpan Card</span>
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCampaigns.map((camp) => {
              const cSlug = getSradhaArpanCampaignSlug(camp);
              const linkedCount = addons.filter((a) => {
                const aid = a._id || a.id;
                return (
                  camp.offeringIds.includes(aid) ||
                  (Array.isArray(a.parentArpanSlugs) &&
                    a.parentArpanSlugs.some(
                      (s) => s.toLowerCase() === cSlug.toLowerCase() || s.toLowerCase() === camp.id.toLowerCase()
                    ))
                );
              }).length;

              return (
                <div
                  key={camp.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4.5 transition-all bg-white shadow-xs ${
                    camp.active === false
                      ? "opacity-65 border-slate-200 bg-slate-50/50"
                      : "border-emerald-200/80 hover:border-emerald-400 hover:shadow-card"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        {camp.badge || "Parent Arpan Card"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleCampaignActive(camp)}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors cursor-pointer ${
                          camp.active !== false
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600 border border-slate-300"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${camp.active !== false ? "bg-emerald-500" : "bg-slate-400"}`} />
                        {camp.active !== false ? "Active" : "Inactive"}
                      </button>
                    </div>

                    {camp.image && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-saffron-100 bg-stone-900">
                        <Image
                          src={camp.image}
                          alt={camp.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                          unoptimized={!isConfiguredImageSource(camp.image)}
                        />
                      </div>
                    )}

                    <div>
                      <h4 className="text-sm font-bold text-ink leading-snug line-clamp-2">
                        {camp.title}
                      </h4>
                      {camp.details && (
                        <p className="text-[11px] font-semibold text-saffron-800 mt-1 line-clamp-1">
                          {camp.details}
                        </p>
                      )}
                      {camp.description && (
                        <p className="text-xs text-ink-soft line-clamp-2 mt-1 leading-relaxed">
                          {camp.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-saffron-50 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-ink-soft">Child Offerings Inside:</span>
                      <span className="font-extrabold text-emerald-800">{linkedCount}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-saffron-100/70 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setManagingOfferingsCampaignId(camp.id)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3 py-2 text-xs font-bold text-white shadow-xs transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Manage Offerings ({linkedCount})</span>
                    </button>

                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={`/sradha-arpan/${cSlug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                      >
                        <span>View Page</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEditCampaign(camp)}
                          className="p-1.5 rounded-lg text-ink-soft hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                          title="Edit Sradha Arpan Card"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCampaignDeleteId(camp.id)}
                          className="p-1.5 rounded-lg text-ink-soft hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Sradha Arpan Card"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : loading ? (
        <div className="min-h-[300px] flex items-center justify-center">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-ink-soft">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-saffron-500 border-t-transparent" />
            <span>Loading add-ons from MongoDB...</span>
          </div>
        </div>
      ) : filteredAddons.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-saffron-200 bg-cream/20 p-12 text-center">
          <span className="text-3xl">🌸</span>
          <h4 className="mt-2 text-sm font-bold text-ink">No add-ons found</h4>
          <p className="mt-1 text-xs text-ink-soft">
            {search ? "No add-on matching your search query." : "No add-ons created yet."}
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 text-white px-3.5 py-1.5 text-xs font-bold shadow-xs hover:bg-saffron-600"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Add-on</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAddons.map((addon) => {
            const isAssigned = (addon.assignedPoojaCount || 0) > 0;
            return (
              <div
                key={addon._id || addon.id}
                className={`flex flex-col justify-between rounded-2xl border p-4.5 transition-all bg-white shadow-xs ${
                  addon.active === false
                    ? "opacity-65 border-slate-200 bg-slate-50/50"
                    : "border-saffron-100 hover:border-saffron-300 hover:shadow-card"
                }`}
              >
                <div className="space-y-3">
                  {/* Top Bar: Category & Active Toggle */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-saffron-50 border border-saffron-200/80 px-2.5 py-0.5 text-[10px] font-bold text-saffron-800">
                      {addon.category || "Chadhava Seva"}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(addon)}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors ${
                        addon.active !== false
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-300"
                      }`}
                      title="Click to toggle active status"
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${addon.active !== false ? "bg-emerald-500" : "bg-slate-400"}`} />
                      {addon.active !== false ? "Active" : "Inactive"}
                    </button>
                  </div>

                  {/* Card Image Thumbnail Preview (if set) */}
                  {addon.image && (
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-saffron-100 bg-stone-900">
                      <Image
                        src={addon.image}
                        alt={addon.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                        unoptimized={!isConfiguredImageSource(addon.image)}
                      />
                    </div>
                  )}

                  {/* Main Add-on Info */}
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream border border-saffron-100 text-2xl shadow-xs">
                      {addon.emoji || "🌸"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-ink leading-tight truncate">
                        {addon.name}
                      </h4>
                      {addon.hindiName && (
                        <p className="text-[11px] text-ink-soft/80 truncate mt-0.5">
                          {addon.hindiName}
                        </p>
                      )}
                      {addon.details && (
                        <p className="text-[11px] font-semibold text-saffron-700 truncate mt-0.5">
                          {addon.details}
                        </p>
                      )}
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="font-display text-base font-extrabold text-saffron-900">
                          {formatINR(addon.price)}
                        </span>
                        <span className="text-[10px] text-ink-soft">fixed</span>
                      </div>
                    </div>
                  </div>

                  {addon.description && (
                    <p className="text-xs text-ink-soft line-clamp-2 leading-relaxed">
                      {addon.description}
                    </p>
                  )}

                  {/* Puja Assignments Display */}
                  <div className="pt-2 border-t border-saffron-50">
                    <div className="flex items-center justify-between text-[11px] font-bold text-ink-soft mb-1.5">
                      <span>Assigned to Pujas</span>
                      <span className="text-saffron-800 font-extrabold">
                        {addon.assignedPoojaCount || 0}
                      </span>
                    </div>

                    {isAssigned ? (
                      <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                        {(addon.assignedPoojaTitles || []).map((pTitle, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-md bg-purple-50 border border-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700 truncate max-w-[150px]"
                            title={pTitle}
                          >
                            🪔 {pTitle}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-ink-soft/60 italic block">
                        Not assigned to any puja yet
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-saffron-100/70 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-ink-soft/70 font-mono">
                    ID: {(addon._id || addon.id).slice(0, 14)}...
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(addon)}
                      className="p-1.5 rounded-lg text-ink-soft hover:text-purple-700 hover:bg-purple-50 transition-colors"
                      title="Edit details"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(addon._id || addon.id)}
                      className="p-1.5 rounded-lg text-ink-soft hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete add-on record"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl border border-saffron-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-saffron-100">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-saffron-50 text-xl border border-saffron-200">
                  {draft.emoji || "🌸"}
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-ink">
                    {editingId ? "Edit Add-on Details" : "Create New Puja Add-on"}
                  </h3>
                  <p className="text-xs text-ink-soft">
                    {editingId ? "Update fixed price, assigned pujas, status or details" : "Creates an independent MongoDB record and binds to selected pujas"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-ink-soft hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field label="Add-on Name (English) *">
                  <TextInput
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="e.g. Special Silver Chhatra"
                  />
                </Field>

                <Field label="Hindi Name (Optional)">
                  <TextInput
                    value={draft.hindiName}
                    onChange={(e) => setDraft({ ...draft, hindiName: e.target.value })}
                    placeholder="e.g. विशेष रजत छत्र"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Field label="Fixed Price (₹) *">
                  <NumberInput
                    value={draft.price}
                    onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                    placeholder="251"
                  />
                </Field>

                <Field label="Category">
                  <SelectInput
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                    options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                  />
                </Field>

                <Field label="Type">
                  <SelectInput
                    value={draft.type}
                    onChange={(e) => setDraft({ ...draft, type: e.target.value as "chadhava" | "addon" })}
                    options={[
                      { value: "chadhava", label: "Chadhava" },
                      { value: "addon", label: "Other Add-on" },
                    ]}
                  />
                </Field>
              </div>

              {/* Emoji Selector */}
              <div>
                <label className="block text-xs font-bold text-ink mb-1.5">Icon / Emoji</label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {COMMON_EMOJIS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setDraft({ ...draft, emoji: e })}
                      className={`h-8 w-8 rounded-lg text-lg flex items-center justify-center transition-transform cursor-pointer ${
                        draft.emoji === e
                          ? "bg-saffron-500 text-white scale-110 shadow-xs"
                          : "bg-cream/50 hover:bg-cream border border-saffron-100"
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                  <input
                    type="text"
                    value={draft.emoji}
                    onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
                    className="w-12 h-8 text-center text-sm rounded-lg border border-saffron-200 bg-white"
                    maxLength={4}
                  />
                </div>
              </div>

              {/* Primary Card Image Upload + URL Preview */}
              <div className="rounded-2xl border border-saffron-200 bg-cream/30 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-ink">
                    Arpan Card Image (Upload or URL)
                  </label>
                  {draft.image && (
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, image: "" }))}
                      className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove Image
                    </button>
                  )}
                </div>

                {draft.image && (
                  <div className="relative aspect-[16/9] w-full max-w-sm overflow-hidden rounded-xl border border-saffron-200 bg-stone-900">
                    <Image
                      src={draft.image}
                      alt={draft.name || "Arpan image preview"}
                      fill
                      sizes="384px"
                      className="object-cover"
                      unoptimized={!isConfiguredImageSource(draft.image)}
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-saffron-300 bg-white px-3 py-1.5 text-xs font-bold text-saffron-900 hover:bg-saffron-50 transition-colors cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-saffron-700" />
                    <span>Upload Card Image</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleDraftImageUpload}
                      className="hidden"
                    />
                  </label>
                  <div className="flex-1 min-w-[200px]">
                    <TextInput
                      value={draft.image}
                      onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                      placeholder="https://... or /images/..."
                    />
                  </div>
                </div>

                {/* Extra Carousel Gallery Images */}
                <div className="pt-2 border-t border-saffron-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-ink-soft">
                      Additional Detail Page Gallery Images ({draft.images.length})
                    </span>
                    <label className="inline-flex items-center gap-1 rounded-lg border border-saffron-200 bg-white px-2.5 py-1 text-[11px] font-bold text-saffron-800 hover:bg-saffron-50 cursor-pointer">
                      <Plus className="h-3 w-3" />
                      <span>Upload Slide</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleDraftGalleryUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <TextInput
                      value={extraImageInput}
                      onChange={(e) => setExtraImageInput(e.target.value)}
                      placeholder="Or paste extra gallery image URL..."
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const url = extraImageInput.trim();
                        if (!url) return;
                        setDraft((prev) => ({
                          ...prev,
                          images: prev.images.includes(url) ? prev.images : [...prev.images, url],
                        }));
                        setExtraImageInput("");
                      }}
                      className="rounded-xl border border-saffron-300 bg-white px-3 text-xs font-bold text-saffron-800 hover:bg-saffron-50 shrink-0 cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>

                  {draft.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {draft.images.map((imgSrc, idx) => (
                        <div
                          key={`${imgSrc.slice(0, 24)}-${idx}`}
                          className="relative h-14 w-20 overflow-hidden rounded-lg border border-saffron-200 bg-stone-900"
                        >
                          <Image
                            src={imgSrc}
                            alt={`Gallery ${idx + 1}`}
                            fill
                            sizes="80px"
                            className="object-cover"
                            unoptimized={!isConfiguredImageSource(imgSrc)}
                          />
                          <button
                            type="button"
                            aria-label={`Remove gallery image ${idx + 1}`}
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                images: prev.images.filter((_, i) => i !== idx),
                              }))
                            }
                            className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white text-[10px] hover:bg-red-600 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field label="Highlight / Details Line (Date, Temple, etc.)">
                  <TextInput
                    value={draft.details}
                    onChange={(e) => setDraft({ ...draft, details: e.target.value })}
                    placeholder="e.g. 31st December • Kashi Temple"
                  />
                </Field>

                <Field label="Badge Tag (Optional)">
                  <TextInput
                    value={draft.badge}
                    onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
                    placeholder="e.g. Special Combo Chadhava"
                  />
                </Field>
              </div>

              <Field label="Short Card Description (Shown on Sradha Arpan Card)">
                <TextAreaInput
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  rows={2}
                  placeholder="Brief summary shown on the main Sradha Arpan card..."
                />
              </Field>

              <Field label="Full Details / Story (Shown Inside Offering Page)">
                <TextAreaInput
                  value={draft.fullDescription}
                  onChange={(e) => setDraft({ ...draft, fullDescription: e.target.value })}
                  rows={4}
                  placeholder="Detailed ritual significance, sankalp process, and what devotees receive..."
                />
              </Field>

              {/* AI Auto-Translate for Child Chadhava Offering */}
              <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-indigo-950">
                      AI Translations (HI / TE / TA)
                    </p>
                    <p className="text-[11px] text-indigo-800/80">
                      Auto-translate name, badge, details & descriptions to Hindi, Telugu & Tamil.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isTranslatingAddon}
                    onClick={handleAutoTranslateAddon}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{isTranslatingAddon ? "Translating..." : "AI Auto-Translate"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 border-b border-indigo-200/70 pb-2">
                  {([
                    { id: "hi", label: "Hindi (हिंदी)" },
                    { id: "te", label: "Telugu (తెలుగు)" },
                    { id: "ta", label: "Tamil (தமிழ்)" },
                  ] as const).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setAddonLangTab(t.id)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                        addonLangTab === t.id
                          ? "bg-indigo-600 text-white"
                          : "bg-white text-indigo-900 border border-indigo-200/70"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {addonLangTab === "hi" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Field label="Hindi Name">
                      <TextInput
                        value={draft.hindiName}
                        onChange={(e) => setDraft({ ...draft, hindiName: e.target.value })}
                      />
                    </Field>
                    <Field label="Hindi Details">
                      <TextInput
                        value={draft.hindiDetails}
                        onChange={(e) => setDraft({ ...draft, hindiDetails: e.target.value })}
                      />
                    </Field>
                    <Field label="Hindi Badge">
                      <TextInput
                        value={draft.hindiBadge}
                        onChange={(e) => setDraft({ ...draft, hindiBadge: e.target.value })}
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="Hindi Description">
                        <TextAreaInput
                          rows={2}
                          value={draft.hindiDescription}
                          onChange={(e) => setDraft({ ...draft, hindiDescription: e.target.value })}
                        />
                      </Field>
                    </div>
                  </div>
                )}

                {addonLangTab === "te" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Field label="Telugu Name">
                      <TextInput
                        value={draft.teluguName}
                        onChange={(e) => setDraft({ ...draft, teluguName: e.target.value })}
                      />
                    </Field>
                    <Field label="Telugu Details">
                      <TextInput
                        value={draft.teluguDetails}
                        onChange={(e) => setDraft({ ...draft, teluguDetails: e.target.value })}
                      />
                    </Field>
                    <Field label="Telugu Badge">
                      <TextInput
                        value={draft.teluguBadge}
                        onChange={(e) => setDraft({ ...draft, teluguBadge: e.target.value })}
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="Telugu Description">
                        <TextAreaInput
                          rows={2}
                          value={draft.teluguDescription}
                          onChange={(e) => setDraft({ ...draft, teluguDescription: e.target.value })}
                        />
                      </Field>
                    </div>
                  </div>
                )}

                {addonLangTab === "ta" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Field label="Tamil Name">
                      <TextInput
                        value={draft.tamilName}
                        onChange={(e) => setDraft({ ...draft, tamilName: e.target.value })}
                      />
                    </Field>
                    <Field label="Tamil Details">
                      <TextInput
                        value={draft.tamilDetails}
                        onChange={(e) => setDraft({ ...draft, tamilDetails: e.target.value })}
                      />
                    </Field>
                    <Field label="Tamil Badge">
                      <TextInput
                        value={draft.tamilBadge}
                        onChange={(e) => setDraft({ ...draft, tamilBadge: e.target.value })}
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label="Tamil Description">
                        <TextAreaInput
                          rows={2}
                          value={draft.tamilDescription}
                          onChange={(e) => setDraft({ ...draft, tamilDescription: e.target.value })}
                        />
                      </Field>
                    </div>
                  </div>
                )}
              </div>

              {/* Assign to Parent Sradha Arpan Cards */}
              {campaigns.length > 0 && (
                <div className="pt-3 border-t border-saffron-100 space-y-2">
                  <div>
                    <label className="block text-xs font-bold text-ink">
                      Assign Inside Parent Sradha Arpan Cards
                    </label>
                    <span className="text-[11px] text-ink-soft">
                      Selected cards will list this Chadhava offering inside their detail page.
                    </span>
                  </div>
                  <div className="max-h-40 overflow-y-auto rounded-xl border border-emerald-200 bg-emerald-50/20 p-2 space-y-1.5">
                    {campaigns.map((camp) => {
                      const cSlug = getSradhaArpanCampaignSlug(camp);
                      const checked =
                        draft.parentArpanSlugs.includes(cSlug) ||
                        draft.parentArpanSlugs.includes(camp.id);
                      return (
                        <label
                          key={camp.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-2 text-xs cursor-pointer transition-all ${
                            checked
                              ? "border-emerald-400 bg-emerald-50 font-semibold text-emerald-950"
                              : "border-slate-200 bg-white text-ink hover:border-emerald-300"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  parentArpanSlugs: checked
                                    ? prev.parentArpanSlugs.filter(
                                        (s) => s !== cSlug && s !== camp.id
                                      )
                                    : [...prev.parentArpanSlugs, cSlug],
                                }))
                              }
                              className="h-4 w-4 rounded text-emerald-600 cursor-pointer shrink-0"
                            />
                            <span className="truncate font-bold">{camp.title}</span>
                          </div>
                          <span
                            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold ${
                              camp.active !== false
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {camp.active !== false ? "Active" : "Inactive"}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Puja Assignments Section */}
              <div className="pt-3 border-t border-saffron-100 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                  <div>
                    <label className="block text-xs font-bold text-ink">
                      Assign to Specific Pujas
                    </label>
                    <span className="text-[11px] text-ink-soft">
                      {draft.assignedPoojaSlugs.length} of {totalPoojas || availablePoojas.length} pujas selected • This chadava will only display on selected pujas
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          assignedPoojaSlugs: availablePoojas.map((p) => p.slug),
                        }))
                      }
                      className="text-[11px] font-bold text-saffron-700 bg-saffron-50 hover:bg-saffron-100 border border-saffron-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          assignedPoojaSlugs: [],
                        }))
                      }
                      className="text-[11px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                {/* Puja Search inside Modal */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft/50" />
                  <input
                    type="text"
                    value={pujaSearch}
                    onChange={(e) => setPujaSearch(e.target.value)}
                    placeholder="Search puja by title, deity or slug to assign..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-saffron-200 bg-cream/30 text-ink placeholder:text-ink-soft/50 focus:border-saffron-400 focus:bg-white focus:outline-none"
                  />
                  {pujaSearch && (
                    <button
                      type="button"
                      onClick={() => setPujaSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink text-xs cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Scrollable Puja Selection List */}
                <div className="max-h-52 overflow-y-auto rounded-xl border border-saffron-200 bg-cream/20 p-2 space-y-1.5">
                  {availablePoojas
                    .filter(
                      (p) =>
                        !pujaSearch.trim() ||
                        p.title.toLowerCase().includes(pujaSearch.toLowerCase()) ||
                        p.slug.toLowerCase().includes(pujaSearch.toLowerCase()) ||
                        (p.hindiTitle && p.hindiTitle.toLowerCase().includes(pujaSearch.toLowerCase()))
                    )
                    .map((pooja) => {
                      const isChecked = draft.assignedPoojaSlugs.includes(pooja.slug);
                      return (
                        <label
                          key={pooja.id || pooja.slug}
                          className={`flex items-center justify-between gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                            isChecked
                              ? "bg-purple-50 border-purple-300 shadow-xs font-semibold text-purple-950"
                              : "bg-white border-slate-200 text-ink hover:border-saffron-300 hover:bg-saffron-50/40"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                setDraft((prev) => {
                                  const next = isChecked
                                    ? prev.assignedPoojaSlugs.filter((s) => s !== pooja.slug)
                                    : [...prev.assignedPoojaSlugs, pooja.slug];
                                  return { ...prev, assignedPoojaSlugs: next };
                                });
                              }}
                              className="h-4 w-4 rounded border-saffron-300 text-purple-600 focus:ring-purple-500 shrink-0 cursor-pointer"
                            />
                            <span className="text-base shrink-0">{pooja.emoji || "🪔"}</span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold leading-tight">{pooja.title}</p>
                              {pooja.hindiTitle && (
                                <p className="truncate text-[10px] text-ink-soft/70">{pooja.hindiTitle}</p>
                              )}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold ${
                              pooja.active
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {pooja.active ? "Active" : "Inactive"}
                          </span>
                        </label>
                      );
                    })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-saffron-100">
                <Toggle
                  label="Active Status (checked = active & bookable)"
                  checked={draft.active}
                  onChange={(checked) => setDraft((prev) => ({ ...prev, active: checked }))}
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-saffron-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-saffron-200 px-4 py-2 text-xs font-bold text-ink-soft hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-saffron-500/20 hover:from-saffron-600 hover:to-saffron-700 disabled:opacity-50"
                >
                  {saving ? "Saving to MongoDB..." : editingId ? "Update Add-on" : "Create Add-on"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Parent Sradha Arpan Card Create / Edit Modal */}
      {campaignDraft && (
        <SradhaArpanCampaignModal
          token={token}
          draft={campaignDraft}
          onChangeDraft={(updater) =>
            setCampaignDraft((prev) => (prev ? updater(prev) : prev))
          }
          chadhavaOfferings={chadhavaOfferingsList}
          saving={saving}
          error={error}
          onSetError={setError}
          onClose={() => setCampaignDraft(null)}
          onSave={handleSaveCampaign}
          onSaveAndManageOfferings={() => saveCampaignRecord(true)}
          onCompressImage={compressUploadedImage}
          onCreatedOffering={(newAddon) => {
            setAddons((prev) => [
              { ...newAddon, assignedPoojaCount: 0, assignedPoojaSlugs: [], assignedPoojaTitles: [] },
              ...prev,
            ]);
          }}
        />
      )}

      {/* Dedicated Per-Arpan Offerings Manager Modal */}
      {managingOfferingsCampaign && (
        <ArpanOfferingsModal
          token={token}
          campaign={managingOfferingsCampaign}
          allAddons={addons}
          onClose={() => setManagingOfferingsCampaignId(null)}
          onCompressImage={compressUploadedImage}
          onOfferingSaved={handleSyncCampaignOffering}
          onOfferingDeleted={handleRemoveCampaignOffering}
        />
      )}

      {/* Parent Sradha Arpan Delete Confirmation Modal */}
      {campaignDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-red-100 text-center space-y-4">
            <span className="flex h-12 w-12 mx-auto items-center justify-center rounded-full bg-red-100 text-red-600 text-xl">
              ⚠️
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-ink">Delete Parent Sradha Arpan Card?</h3>
              <p className="text-xs text-ink-soft mt-1 leading-relaxed">
                Are you sure you want to remove this Sradha Arpan card? Its Child Chadhava offerings will remain safely preserved in the database.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCampaignDeleteId(null)}
                className="rounded-xl border border-saffron-200 px-4 py-2 text-xs font-bold text-ink-soft hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDeleteCampaign(campaignDeleteId)}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Deleting..." : "Yes, Delete Card"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-red-100 text-center space-y-4">
            <span className="flex h-12 w-12 mx-auto items-center justify-center rounded-full bg-red-100 text-red-600 text-xl">
              ⚠️
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-ink">Delete Add-on Record?</h3>
              <p className="text-xs text-ink-soft mt-1 leading-relaxed">
                Are you sure you want to permanently delete this add-on? It will be safely removed from all assigned pujas. Existing completed booking snapshots will remain preserved.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="rounded-xl border border-saffron-200 px-4 py-2 text-xs font-bold text-ink-soft hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDelete(deleteConfirmId)}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
              >
                {saving ? "Deleting..." : "Yes, Delete Record"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

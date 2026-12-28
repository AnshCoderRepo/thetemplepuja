"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  ImageIcon,
  Languages,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  DEFAULT_SITE_CONTENT,
  type PageCreativeBanner,
  type PageCreativeTarget,
  type SiteContent,
} from "@/lib/cms-types";
import type { Pooja } from "@/lib/data";
import { isConfiguredImageSource } from "@/lib/image-utils";
import {
  CREATIVE_BASE_FIELDS,
  CREATIVE_FIELD_MAP,
  resolveCreativeSourceLocale,
  type CreativeLocalizedKey,
} from "@/lib/cms-creatives";
import {
  translateFieldsToAllLanguages,
  type SupportedLocale,
} from "@/lib/translate-client";
import { Field, ManagerCard, TextInput } from "./manager-ui";

const PAGE_META: Array<{
  key: PageCreativeTarget;
  label: string;
  routeHint: string;
  defaultLink: string;
}> = [
    { key: "puja", label: "Puja Page", routeHint: "/puja & /book", defaultLink: "#pooja-catalog" },
    { key: "temples", label: "Temples Page", routeHint: "/temples", defaultLink: "#temples-grid" },
    { key: "blog", label: "Blog Page", routeHint: "/blog", defaultLink: "#blog-grid" },
  ];

const GRADIENT_PRESETS: Array<{ label: string; value: string; swatch: string }> = [
  {
    label: "Royal Purple",
    value: "from-[#2e1065] via-[#4c1d95] to-[#6d28d9]",
    swatch: "bg-gradient-to-r from-[#2e1065] to-[#6d28d9]",
  },
  {
    label: "Sacred Crimson",
    value: "from-[#6b1420] via-[#881337] to-[#9f1239]",
    swatch: "bg-gradient-to-r from-[#6b1420] to-[#9f1239]",
  },
  {
    label: "Deep Saffron",
    value: "from-[#7c2d12] via-[#b45309] to-[#d97706]",
    swatch: "bg-gradient-to-r from-[#7c2d12] to-[#d97706]",
  },
  {
    label: "Temple Emerald",
    value: "from-[#064e3b] via-[#047857] to-[#0d9488]",
    swatch: "bg-gradient-to-r from-[#064e3b] to-[#0d9488]",
  },
];

async function compressBannerImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a JPG, PNG, or WebP image.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB.");
  }
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(String(e.target?.result || ""));
    reader.onerror = () => reject(new Error("Could not read image file."));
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
          : raw
      );
    };
    img.onerror = () => resolve(raw);
    img.src = raw;
  });
}

function emptyCreative(page: PageCreativeTarget): PageCreativeBanner {
  return {
    id: `${page}-creative-${Date.now().toString(36)}`,
    page,
    displayMode: "artwork_card",
    themeGradient: GRADIENT_PRESETS[0].value,
    imageUrl: "",
    badge: "",
    hindiBadge: "",
    teluguBadge: "",
    tamilBadge: "",
    title: "",
    hindiTitle: "",
    teluguTitle: "",
    tamilTitle: "",
    subtitle: "",
    hindiSubtitle: "",
    teluguSubtitle: "",
    tamilSubtitle: "",
    ctaText: "Explore Now",
    hindiCtaText: "अभी देखें",
    teluguCtaText: "ఇప్పుడు చూడండి",
    tamilCtaText: "இப்போது காண்க",
    ctaLink: PAGE_META.find((p) => p.key === page)?.defaultLink || "",
    active: true,
    createdAt: new Date().toISOString(),
  };
}

interface CmsPageCreativesEditorProps {
  content: SiteContent;
  poojas: Pooja[];
  isSaving: boolean;
  onSave: (updated: SiteContent) => Promise<void> | void;
  onError: (msg: string) => void;
  onNotify: (msg: string) => void;
}

export default function CmsPageCreativesEditor({
  content,
  poojas,
  isSaving,
  onSave,
  onError,
  onNotify,
}: CmsPageCreativesEditorProps) {
  const [selectedPage, setSelectedPage] = useState<PageCreativeTarget>("puja");
  const [editingBanner, setEditingBanner] = useState<PageCreativeBanner | null>(null);
  const [originalBanner, setOriginalBanner] = useState<PageCreativeBanner | null>(null);
  const [manuallyEditedFields, setManuallyEditedFields] = useState<Set<CreativeLocalizedKey>>(
    () => new Set()
  );
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [langTab, setLangTab] = useState<SupportedLocale>("en");
  const [translating, setTranslating] = useState(false);

  const openEditor = (banner: PageCreativeBanner, index: number | null) => {
    const copy = { ...banner };
    setEditingIndex(index);
    setEditingBanner(copy);
    setOriginalBanner(copy);
    setManuallyEditedFields(new Set());
    setLangTab("en");
  };

  const closeEditor = () => {
    setEditingBanner(null);
    setOriginalBanner(null);
    setManuallyEditedFields(new Set());
    setEditingIndex(null);
  };

  const updateLocalizedField = (
    baseField: (typeof CREATIVE_BASE_FIELDS)[number],
    loc: SupportedLocale,
    value: string
  ) => {
    if (!editingBanner) return;
    const targetKey = CREATIVE_FIELD_MAP[baseField][loc];
    setEditingBanner({
      ...editingBanner,
      [targetKey]: value,
    });
    setManuallyEditedFields((prev) => {
      const next = new Set(prev);
      next.add(targetKey);
      return next;
    });
  };

  const getBannersForPage = (page: PageCreativeTarget): PageCreativeBanner[] => {
    const custom = content.pageCreatives?.[page];
    if (Array.isArray(custom)) return custom;
    return DEFAULT_SITE_CONTENT.pageCreatives?.[page] || [];
  };

  const currentBanners = getBannersForPage(selectedPage);

  const savePageList = async (page: PageCreativeTarget, nextList: PageCreativeBanner[]) => {
    const updated: SiteContent = {
      ...content,
      pageCreatives: {
        puja: content.pageCreatives?.puja ?? DEFAULT_SITE_CONTENT.pageCreatives?.puja,
        temples: content.pageCreatives?.temples ?? DEFAULT_SITE_CONTENT.pageCreatives?.temples,
        blog: content.pageCreatives?.blog ?? DEFAULT_SITE_CONTENT.pageCreatives?.blog,
        ...content.pageCreatives,
        [page]: nextList,
      },
    };
    await onSave(updated);
  };

  const handleToggleActive = async (idx: number) => {
    const next = [...currentBanners];
    next[idx] = { ...next[idx], active: next[idx].active === false };
    await savePageList(selectedPage, next);
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= currentBanners.length) return;
    const next = [...currentBanners];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    await savePageList(selectedPage, next);
  };

  const handleDelete = async (idx: number) => {
    const next = currentBanners.filter((_, i) => i !== idx);
    await savePageList(selectedPage, next);
    if (editingIndex === idx) {
      closeEditor();
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editingBanner) return;
    try {
      onError("");
      const compressed = await compressBannerImage(file);
      setEditingBanner({ ...editingBanner, imageUrl: compressed });
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : "Failed to upload creative image.");
    }
  };

  const handleAutoTranslate = async () => {
    if (!editingBanner) return;
    const sourceLocale = resolveCreativeSourceLocale(editingBanner, langTab);
    const fieldsToTranslate: Record<string, string> = {
      badge: String(editingBanner[CREATIVE_FIELD_MAP.badge[sourceLocale]] || "").trim(),
      title: String(editingBanner[CREATIVE_FIELD_MAP.title[sourceLocale]] || "").trim(),
      subtitle: String(editingBanner[CREATIVE_FIELD_MAP.subtitle[sourceLocale]] || "").trim(),
      ctaText: String(editingBanner[CREATIVE_FIELD_MAP.ctaText[sourceLocale]] || "").trim(),
    };

    if (
      !fieldsToTranslate.badge &&
      !fieldsToTranslate.title &&
      !fieldsToTranslate.subtitle &&
      !fieldsToTranslate.ctaText
    ) {
      onError("Enter at least a Title or Subtitle before running AI Auto-Translate.");
      return;
    }

    setTranslating(true);
    onError("");
    try {
      const translated = await translateFieldsToAllLanguages(
        fieldsToTranslate,
        sourceLocale
      );

      const nextBanner: PageCreativeBanner = { ...editingBanner };
      const clearedManual = new Set(manuallyEditedFields);

      for (const baseField of CREATIVE_BASE_FIELDS) {
        const sourceValue = fieldsToTranslate[baseField];
        for (const loc of ["en", "hi", "te", "ta"] as const) {
          const targetKey = CREATIVE_FIELD_MAP[baseField][loc];
          if (!sourceValue) {
            nextBanner[targetKey] = "";
            continue;
          }
          if (loc === sourceLocale) {
            nextBanner[targetKey] = sourceValue;
          } else {
            const nextVal = String(translated[loc]?.[baseField] || "").trim();
            nextBanner[targetKey] = nextVal || String(nextBanner[targetKey] || "").trim() || sourceValue;
            clearedManual.delete(targetKey);
          }
        }
      }

      setEditingBanner(nextBanner);
      setManuallyEditedFields(clearedManual);

      // Verify that at least one target language produced an actual translation when source had words
      const primarySourceText =
        fieldsToTranslate.title || fieldsToTranslate.subtitle || fieldsToTranslate.badge || "";
      const primaryKey = fieldsToTranslate.title
        ? "title"
        : fieldsToTranslate.subtitle
        ? "subtitle"
        : "badge";
      const hasTranslatedOutput = (["en", "hi", "te", "ta"] as const)
        .filter((l) => l !== sourceLocale)
        .some((l) => {
          const val = String(nextBanner[CREATIVE_FIELD_MAP[primaryKey][l]] || "").trim();
          return Boolean(val && val.toLowerCase() !== primarySourceText.toLowerCase());
        });

      if (primarySourceText && !hasTranslatedOutput) {
        onError(
          "AI translation service returned unchanged text. Check server network access or configure GEMINI_API_KEY in .env."
        );
      } else {
        onNotify(
          `Creative banner text translated from ${sourceLocale.toUpperCase()} to EN, HI, TE, and TA.`
        );
      }
    } catch {
      onError("Failed to translate creative banner fields.");
    } finally {
      setTranslating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!editingBanner) return;
    const isFullImage = editingBanner.displayMode === "full_banner";
    const sourceLocale = resolveCreativeSourceLocale(editingBanner, langTab);
    const hasAnyTitle = Boolean(
      editingBanner.title?.trim() ||
      editingBanner.hindiTitle?.trim() ||
      editingBanner.teluguTitle?.trim() ||
      editingBanner.tamilTitle?.trim()
    );

    if (isFullImage && !editingBanner.imageUrl?.trim()) {
      onError("Please upload or paste an image URL for Full-Width Creative Image mode.");
      return;
    }
    if (!isFullImage && !hasAnyTitle && !editingBanner.imageUrl?.trim()) {
      onError("Please enter a Title or upload a creative image.");
      return;
    }

    // Automatically translate missing or source-changed fields when saving so header titles
    // always stay synchronized across EN, HI, TE, and TA even if AI Auto-Translate wasn't clicked manually.
    let finalBanner: PageCreativeBanner = { ...editingBanner };
    const fieldsNeedingSync: Record<string, string> = {};
    const targetNeedMap: Record<string, Set<SupportedLocale>> = {};

    for (const baseField of CREATIVE_BASE_FIELDS) {
      const sourceKey = CREATIVE_FIELD_MAP[baseField][sourceLocale];
      const sourceVal = String(finalBanner[sourceKey] || "").trim();
      const origSourceVal = String(originalBanner?.[sourceKey] || "").trim();
      const sourceChanged = Boolean(sourceVal && sourceVal !== origSourceVal);
      if (!sourceVal) continue;

      const missingTargets = new Set<SupportedLocale>();
      for (const loc of ["en", "hi", "te", "ta"] as const) {
        if (loc === sourceLocale) continue;
        const targetKey = CREATIVE_FIELD_MAP[baseField][loc];
        const currentTargetVal = String(finalBanner[targetKey] || "").trim();
        const targetWasManuallyEdited = manuallyEditedFields.has(targetKey);
        const untranslatedLatinCopy =
          loc !== "en" &&
          sourceLocale === "en" &&
          /[A-Za-z]{3,}/.test(sourceVal) &&
          !/[\u0900-\u0D7F]/.test(currentTargetVal) &&
          currentTargetVal.toLowerCase() === sourceVal.toLowerCase();
        if (!currentTargetVal || (sourceChanged && !targetWasManuallyEdited) || (untranslatedLatinCopy && !targetWasManuallyEdited)) {
          missingTargets.add(loc);
        }
      }

      if (missingTargets.size > 0) {
        fieldsNeedingSync[baseField] = sourceVal;
        targetNeedMap[baseField] = missingTargets;
      }
    }

    if (Object.keys(fieldsNeedingSync).length > 0) {
      setTranslating(true);
      try {
        const translated = await translateFieldsToAllLanguages(
          fieldsNeedingSync,
          sourceLocale
        );
        for (const baseField of Object.keys(fieldsNeedingSync) as Array<
          (typeof CREATIVE_BASE_FIELDS)[number]
        >) {
          for (const loc of targetNeedMap[baseField]) {
            const targetKey = CREATIVE_FIELD_MAP[baseField][loc];
            const translatedValue = String(translated[loc]?.[baseField] || "").trim();
            if (translatedValue) {
              finalBanner[targetKey] = translatedValue;
            }
          }
        }
      } catch {
        // Non-blocking fallback: still persist the saved creative even if translation API failed
      } finally {
        setTranslating(false);
      }
    }

    const next = [...currentBanners];
    if (editingIndex !== null && editingIndex >= 0 && editingIndex < next.length) {
      next[editingIndex] = finalBanner;
    } else {
      next.unshift(finalBanner);
    }
    await savePageList(selectedPage, next);
    closeEditor();
  };

  return (
    <ManagerCard>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-saffron-100 mb-4">
        <div>
          <h3 className="font-display text-base font-bold text-ink flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-saffron-600" />
            <span>Page Header Creative Banners (Puja, Temples &amp; Blog)</span>
          </h3>
          <p className="text-xs text-ink-soft mt-0.5">
            Administer promotional creative headers separately for Puja, Temples, and Blog (auto-sliding 2-up grid on desktop, swipeable carousel on mobile).
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor(emptyCreative(selectedPage), null)}
          className="btn-primary !py-2 !px-3.5 text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Creative Banner</span>
        </button>
      </div>

      {/* Page Selector Tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {PAGE_META.map((pm) => {
          const count = getBannersForPage(pm.key).length;
          const isSelected = selectedPage === pm.key;
          return (
            <button
              key={pm.key}
              type="button"
              onClick={() => {
                setSelectedPage(pm.key);
                closeEditor();
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${isSelected
                ? "bg-saffron-600 text-white shadow-xs"
                : "bg-cream border border-saffron-200 text-ink hover:bg-saffron-50"
                }`}
            >
              <span>{pm.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${isSelected ? "bg-white/20 text-white" : "bg-saffron-100 text-saffron-900"
                  }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Add / Edit Creative Form */}
      {editingBanner && (
        <div className="mb-6 rounded-2xl border border-saffron-300 bg-saffron-50/40 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-saffron-200/70 pb-3">
            <h4 className="font-display text-sm font-bold text-ink">
              {editingIndex !== null ? "Edit Creative Banner" : `New Creative Banner for ${PAGE_META.find((p) => p.key === selectedPage)?.label}`}
            </h4>
            <button
              type="button"
              onClick={closeEditor}
              className="rounded-lg p-1.5 text-ink-soft hover:bg-white hover:text-ink cursor-pointer"
              aria-label="Close creative editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Creative Layout Mode">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setEditingBanner({ ...editingBanner, displayMode: "artwork_card" })
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${editingBanner.displayMode !== "full_banner"
                    ? "border-saffron-500 bg-white text-saffron-900 shadow-xs"
                    : "border-slate-200 bg-white/60 text-ink-soft"
                    }`}
                >
                  Artwork + Text Card
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditingBanner({ ...editingBanner, displayMode: "full_banner" })
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${editingBanner.displayMode === "full_banner"
                    ? "border-saffron-500 bg-white text-saffron-900 shadow-xs"
                    : "border-slate-200 bg-white/60 text-ink-soft"
                    }`}
                >
                  Full Banner Image
                </button>
              </div>
            </Field>

            {editingBanner.displayMode !== "full_banner" && (
              <Field label="Card Gradient Background">
                <div className="flex flex-wrap gap-2">
                  {GRADIENT_PRESETS.map((gp) => (
                    <button
                      key={gp.value}
                      type="button"
                      onClick={() =>
                        setEditingBanner({ ...editingBanner, themeGradient: gp.value })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-all cursor-pointer ${editingBanner.themeGradient === gp.value
                        ? "border-saffron-600 bg-white ring-2 ring-saffron-200 text-ink"
                        : "border-slate-200 bg-white text-ink-soft"
                        }`}
                    >
                      <span className={`h-3.5 w-3.5 rounded-full ${gp.swatch}`} />
                      <span>{gp.label}</span>
                    </button>
                  ))}
                </div>
              </Field>
            )}
          </div>

          {/* Image Upload + URL */}
          <div className="space-y-2 rounded-xl border border-saffron-200/80 bg-white p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-ink">
                  {editingBanner.displayMode === "full_banner"
                    ? "Creative Banner Image (Recommended: 1280 × 540 px)"
                    : "Right-Side Artwork Image (Optional — Recommended: 600 × 600 px)"}
                </p>
                <p className="text-[11px] text-ink-soft">
                  JPG, PNG, or WebP up to 5 MB (auto-compressed on upload).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-saffron-300 bg-saffron-50 px-3 py-1.5 text-xs font-bold text-saffron-900 hover:bg-saffron-100 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadImage}
                    className="hidden"
                  />
                </label>
                {editingBanner.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setEditingBanner({ ...editingBanner, imageUrl: "" })}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            <TextInput
              value={editingBanner.imageUrl || ""}
              onChange={(e) =>
                setEditingBanner({ ...editingBanner, imageUrl: e.target.value })
              }
              placeholder="Or paste image URL (https://... or /festivals/...)"
            />
          </div>

          {/* Multi-language Content Controls + AI Translate */}
          <div className="space-y-3 rounded-xl border border-saffron-200/80 bg-white p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(["en", "hi", "te", "ta"] as const).map((l) => {
                  const hasCopy = Boolean(
                    String(editingBanner[CREATIVE_FIELD_MAP.title[l]] || "").trim() ||
                    String(editingBanner[CREATIVE_FIELD_MAP.subtitle[l]] || "").trim()
                  );
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLangTab(l)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold uppercase cursor-pointer ${langTab === l
                        ? "bg-saffron-500 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                    >
                      <span>{l}</span>
                      {hasCopy && (
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${langTab === l ? "bg-white" : "bg-emerald-500"
                            }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={translating}
                onClick={handleAutoTranslate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 hover:bg-saffron-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{translating ? "Translating..." : "AI Auto-Translate (HI / TE / TA)"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label={`Badge Pill (${langTab.toUpperCase()})`}>
                <TextInput
                  value={String(editingBanner[CREATIVE_FIELD_MAP.badge[langTab]] || "")}
                  onChange={(e) => updateLocalizedField("badge", langTab, e.target.value)}
                  placeholder="e.g. Triyugi Narayan Special"
                />
              </Field>

              <Field label={`Heading Title (${langTab.toUpperCase()})`}>
                <TextInput
                  value={String(editingBanner[CREATIVE_FIELD_MAP.title[langTab]] || "")}
                  onChange={(e) => updateLocalizedField("title", langTab, e.target.value)}
                  placeholder="e.g. Shiv Prem Prapti Puja"
                />
              </Field>

              <Field label={`Subtitle (${langTab.toUpperCase()})`}>
                <TextInput
                  value={String(editingBanner[CREATIVE_FIELD_MAP.subtitle[langTab]] || "")}
                  onChange={(e) => updateLocalizedField("subtitle", langTab, e.target.value)}
                  placeholder="Short inspiring line..."
                />
              </Field>

              <Field label={`Button Label (${langTab.toUpperCase()})`}>
                <TextInput
                  value={String(editingBanner[CREATIVE_FIELD_MAP.ctaText[langTab]] || "")}
                  onChange={(e) => updateLocalizedField("ctaText", langTab, e.target.value)}
                  placeholder="e.g. Book Now"
                />
              </Field>
            </div>

            <Field label="Click Destination URL / Route">
              <div className="space-y-2">
                <TextInput
                  value={editingBanner.ctaLink || ""}
                  onChange={(e) =>
                    setEditingBanner({ ...editingBanner, ctaLink: e.target.value })
                  }
                  placeholder="/puja/rudrabhishek or #pooja-catalog"
                />
                {poojas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {poojas.slice(0, 4).map((p) => (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() =>
                          setEditingBanner({
                            ...editingBanner,
                            ctaLink: `/puja/${p.slug}`,
                          })
                        }
                        className="rounded-lg border border-saffron-200 bg-cream px-2 py-0.5 text-[10px] font-semibold text-ink-soft hover:bg-saffron-100 hover:text-ink cursor-pointer"
                      >
                        /puja/{p.slug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </Field>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={closeEditor}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSaving || translating}
              onClick={handleSaveDraft}
              className="btn-primary !py-2 !px-4 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{translating ? "Translating..." : isSaving ? "Saving..." : "Save Creative"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Existing Creative Cards List */}
      {currentBanners.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-saffron-200 bg-cream/40 p-8 text-center space-y-2">
          <Sparkles className="mx-auto h-7 w-7 text-saffron-400" />
          <p className="text-xs font-semibold text-ink">
            No creative banners configured for this page yet.
          </p>
          <p className="text-[11px] text-ink-soft">
            Click &ldquo;Add Creative Banner&rdquo; above to add custom visual creatives for this page.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentBanners.map((b, idx) => (
            <div
              key={b.id || idx}
              className={`rounded-2xl border p-3 bg-white space-y-3 transition-opacity ${b.active === false ? "border-slate-200 opacity-60" : "border-saffron-200"
                }`}
            >
              {/* Compact Visual Preview */}
              <div
                className={`relative flex items-center overflow-hidden rounded-xl min-h-[120px] p-4 ${b.displayMode === "full_banner" && b.imageUrl
                  ? "bg-stone-900"
                  : `bg-gradient-to-r ${b.themeGradient || GRADIENT_PRESETS[0].value}`
                  }`}
              >
                {b.imageUrl && b.displayMode === "full_banner" && (
                  <Image
                    src={b.imageUrl}
                    alt={b.title || "Creative Banner"}
                    fill
                    sizes="400px"
                    className="object-cover"
                    unoptimized={!isConfiguredImageSource(b.imageUrl)}
                  />
                )}
                <div className="relative z-10 max-w-[68%] space-y-1">
                  {b.badge && (
                    <span className="inline-block rounded bg-white/20 px-2 py-0.5 text-[10px] font-semibold text-amber-100">
                      {b.badge}
                    </span>
                  )}
                  <p className="text-sm font-extrabold text-white leading-snug line-clamp-1">
                    {b.title || "(Full-Image Banner)"}
                  </p>
                  {b.subtitle && (
                    <p className="text-[11px] text-white/80 line-clamp-1">
                      {b.subtitle}
                    </p>
                  )}
                  {b.ctaText && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[10px] font-bold text-[#4c1d95] mt-1">
                      {b.ctaText} <ArrowRight className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>
                {b.imageUrl && b.displayMode !== "full_banner" && (
                  <div className="absolute inset-y-2 right-2 w-[30%] overflow-hidden rounded-lg">
                    <Image
                      src={b.imageUrl}
                      alt={b.title || "Artwork"}
                      fill
                      sizes="140px"
                      className="object-cover"
                      unoptimized={!isConfiguredImageSource(b.imageUrl)}
                    />
                  </div>
                )}
              </div>

              {/* Translation Completeness Badges */}
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                {(
                  [
                    { label: "EN", filled: Boolean(b.title?.trim() || b.subtitle?.trim()) },
                    { label: "HI", filled: Boolean(b.hindiTitle?.trim() || b.hindiSubtitle?.trim()) },
                    { label: "TE", filled: Boolean(b.teluguTitle?.trim() || b.teluguSubtitle?.trim()) },
                    { label: "TA", filled: Boolean(b.tamilTitle?.trim() || b.tamilSubtitle?.trim()) },
                  ] as const
                ).map((st) => (
                  <span
                    key={st.label}
                    className={`rounded px-1.5 py-0.5 ${st.filled
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-100 text-slate-400 border border-slate-200"
                      }`}
                  >
                    {st.label} {st.filled ? "✓" : "—"}
                  </span>
                ))}
              </div>

              {/* Card Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[11px] text-ink-soft font-mono truncate max-w-[160px]">
                  {b.ctaLink || "No link"}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0 || isSaving}
                    title="Move left / up"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === currentBanners.length - 1 || isSaving}
                    title="Move right / down"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(idx)}
                    disabled={isSaving}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {b.active === false ? (
                      <>
                        <EyeOff className="h-3 w-3 text-slate-400" /> Hidden
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3 text-emerald-600" /> Live
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditor(b, idx)}
                    className="rounded-lg border border-saffron-200 bg-saffron-50 p-1.5 text-saffron-800 hover:bg-saffron-100 cursor-pointer"
                    title="Edit creative"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(idx)}
                    disabled={isSaving}
                    className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 cursor-pointer"
                    title="Delete creative"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </ManagerCard>
  );
}

"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { Plus, Search, Sparkles, Upload, X } from "lucide-react";
import type { Addon, SradhaArpanCampaign } from "@/lib/data";
import { getSradhaArpanCampaignSlug } from "@/lib/data";
import { saveAdminAddon, type EnrichedAddon } from "@/lib/api";
import { isConfiguredImageSource } from "@/lib/image-utils";
import { translateFieldsToAllLanguages } from "@/lib/translate-client";
import { formatINR } from "@/lib/format";
import {
  Field,
  NumberInput,
  TextAreaInput,
  TextInput,
  Toggle,
} from "./manager-ui";

export interface SradhaArpanCampaignDraft {
  id?: string;
  slug: string;
  title: string;
  hindiTitle: string;
  teluguTitle: string;
  tamilTitle: string;
  badge: string;
  hindiBadge: string;
  teluguBadge: string;
  tamilBadge: string;
  details: string;
  hindiDetails: string;
  teluguDetails: string;
  tamilDetails: string;
  description: string;
  hindiDescription: string;
  teluguDescription: string;
  tamilDescription: string;
  fullDescription: string;
  hindiFullDescription: string;
  teluguFullDescription: string;
  tamilFullDescription: string;
  ctaLabel: string;
  hindiCtaLabel: string;
  teluguCtaLabel: string;
  tamilCtaLabel: string;
  image: string;
  images: string[];
  emoji: string;
  active: boolean;
  offeringIds: string[];
  createdAt?: string;
}

export function createEmptyCampaignDraft(): SradhaArpanCampaignDraft {
  return {
    slug: "",
    title: "",
    hindiTitle: "",
    teluguTitle: "",
    tamilTitle: "",
    badge: "",
    hindiBadge: "",
    teluguBadge: "",
    tamilBadge: "",
    details: "",
    hindiDetails: "",
    teluguDetails: "",
    tamilDetails: "",
    description: "",
    hindiDescription: "",
    teluguDescription: "",
    tamilDescription: "",
    fullDescription: "",
    hindiFullDescription: "",
    teluguFullDescription: "",
    tamilFullDescription: "",
    ctaLabel: "Book Chadhava",
    hindiCtaLabel: "चढ़ावा बुक करें",
    teluguCtaLabel: "చఢావా బుక్ చేయండి",
    tamilCtaLabel: "சடாவா முன்பதிவு",
    image: "",
    images: [],
    emoji: "🙏",
    active: true,
    offeringIds: [],
  };
}

export function campaignToDraft(c: SradhaArpanCampaign): SradhaArpanCampaignDraft {
  return {
    id: c.id,
    slug: c.slug,
    title: c.title || "",
    hindiTitle: c.hindiTitle || "",
    teluguTitle: c.teluguTitle || "",
    tamilTitle: c.tamilTitle || "",
    badge: c.badge || "",
    hindiBadge: c.hindiBadge || "",
    teluguBadge: c.teluguBadge || "",
    tamilBadge: c.tamilBadge || "",
    details: c.details || "",
    hindiDetails: c.hindiDetails || "",
    teluguDetails: c.teluguDetails || "",
    tamilDetails: c.tamilDetails || "",
    description: c.description || "",
    hindiDescription: c.hindiDescription || "",
    teluguDescription: c.teluguDescription || "",
    tamilDescription: c.tamilDescription || "",
    fullDescription: c.fullDescription || "",
    hindiFullDescription: c.hindiFullDescription || "",
    teluguFullDescription: c.teluguFullDescription || "",
    tamilFullDescription: c.tamilFullDescription || "",
    ctaLabel: c.ctaLabel || "Book Chadhava",
    hindiCtaLabel: c.hindiCtaLabel || "",
    teluguCtaLabel: c.teluguCtaLabel || "",
    tamilCtaLabel: c.tamilCtaLabel || "",
    image: c.image || "",
    images: Array.isArray(c.images) ? [...c.images] : [],
    emoji: c.emoji || "🙏",
    active: c.active !== false,
    offeringIds: Array.isArray(c.offeringIds) ? [...c.offeringIds] : [],
    createdAt: c.createdAt,
  };
}

interface SradhaArpanCampaignModalProps {
  token: string;
  draft: SradhaArpanCampaignDraft;
  onChangeDraft: (updater: (prev: SradhaArpanCampaignDraft) => SradhaArpanCampaignDraft) => void;
  chadhavaOfferings: EnrichedAddon[];
  saving: boolean;
  error: string | null;
  onSetError: (msg: string | null) => void;
  onClose: () => void;
  onSave: (e: React.FormEvent) => void;
  onSaveAndManageOfferings?: () => void;
  onCompressImage: (file: File) => Promise<string>;
  onCreatedOffering: (addon: Addon) => void;
}

export default function SradhaArpanCampaignModal({
  token,
  draft,
  onChangeDraft,
  chadhavaOfferings,
  saving,
  error,
  onSetError,
  onClose,
  onSave,
  onSaveAndManageOfferings,
  onCompressImage,
  onCreatedOffering,
}: SradhaArpanCampaignModalProps) {
  const [offeringSearch, setOfferingSearch] = useState("");
  const [extraSlideUrl, setExtraSlideUrl] = useState("");
  const [langTab, setLangTab] = useState<"hi" | "te" | "ta">("hi");
  const [isTranslating, setIsTranslating] = useState(false);

  // Quick-add Child Chadhava Offering inline form
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickName, setQuickName] = useState("");
  const [quickPrice, setQuickPrice] = useState("151");
  const [quickDetails, setQuickDetails] = useState("");
  const [quickDescription, setQuickDescription] = useState("");
  const [quickBadge, setQuickBadge] = useState("");
  const [quickImage, setQuickImage] = useState("");
  const [quickSaving, setQuickSaving] = useState(false);

  const filteredOfferings = useMemo(() => {
    if (!offeringSearch.trim()) return chadhavaOfferings;
    const q = offeringSearch.trim().toLowerCase();
    return chadhavaOfferings.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.hindiName && a.hindiName.toLowerCase().includes(q)) ||
        (a.details && a.details.toLowerCase().includes(q))
    );
  }, [chadhavaOfferings, offeringSearch]);

  const handlePrimaryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      onSetError(null);
      const img = await onCompressImage(file);
      onChangeDraft((prev) => ({ ...prev, image: img }));
    } catch (err: unknown) {
      onSetError(err instanceof Error ? err.message : "Failed to upload image.");
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      onSetError(null);
      const img = await onCompressImage(file);
      onChangeDraft((prev) => ({
        ...prev,
        images: prev.images.includes(img) ? prev.images : [...prev.images, img],
      }));
    } catch (err: unknown) {
      onSetError(err instanceof Error ? err.message : "Failed to upload slide.");
    }
  };

  const handleAutoTranslate = async () => {
    if (!draft.title.trim()) {
      onSetError("Please enter the English Sradha Arpan Card Title first.");
      return;
    }
    setIsTranslating(true);
    onSetError(null);
    try {
      const translated = await translateFieldsToAllLanguages({
        title: draft.title.trim(),
        badge: draft.badge.trim(),
        details: draft.details.trim(),
        description: draft.description.trim(),
        fullDescription: draft.fullDescription.trim(),
        ctaLabel: draft.ctaLabel.trim() || "Book Chadhava",
      });

      onChangeDraft((prev) => ({
        ...prev,
        hindiTitle: translated.hi?.title || prev.hindiTitle,
        teluguTitle: translated.te?.title || prev.teluguTitle,
        tamilTitle: translated.ta?.title || prev.tamilTitle,
        hindiBadge: translated.hi?.badge || prev.hindiBadge,
        teluguBadge: translated.te?.badge || prev.teluguBadge,
        tamilBadge: translated.ta?.badge || prev.tamilBadge,
        hindiDetails: translated.hi?.details || prev.hindiDetails,
        teluguDetails: translated.te?.details || prev.teluguDetails,
        tamilDetails: translated.ta?.details || prev.tamilDetails,
        hindiDescription: translated.hi?.description || prev.hindiDescription,
        teluguDescription: translated.te?.description || prev.teluguDescription,
        tamilDescription: translated.ta?.description || prev.tamilDescription,
        hindiFullDescription: translated.hi?.fullDescription || prev.hindiFullDescription,
        teluguFullDescription: translated.te?.fullDescription || prev.teluguFullDescription,
        tamilFullDescription: translated.ta?.fullDescription || prev.tamilFullDescription,
        hindiCtaLabel: translated.hi?.ctaLabel || prev.hindiCtaLabel,
        teluguCtaLabel: translated.te?.ctaLabel || prev.teluguCtaLabel,
        tamilCtaLabel: translated.ta?.ctaLabel || prev.tamilCtaLabel,
      }));
    } catch (err) {
      console.error("[SradhaArpanCampaignModal] Translation error:", err);
      onSetError("AI translation failed. You can still type translations manually.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleQuickCreateOffering = async () => {
    if (!quickName.trim()) {
      onSetError("Offering name is required.");
      return;
    }
    const numPrice = Number(quickPrice);
    if (isNaN(numPrice) || numPrice < 0) {
      onSetError("Please enter a valid price for the offering.");
      return;
    }
    setQuickSaving(true);
    onSetError(null);
    try {
      let hiName: string | undefined;
      let teName: string | undefined;
      let taName: string | undefined;
      let hiDetails: string | undefined;
      let teDetails: string | undefined;
      let taDetails: string | undefined;
      let hiDesc: string | undefined;
      let teDesc: string | undefined;
      let taDesc: string | undefined;
      let hiBadge: string | undefined;
      let teBadge: string | undefined;
      let taBadge: string | undefined;

      try {
        const tr = await translateFieldsToAllLanguages({
          name: quickName.trim(),
          details: quickDetails.trim(),
          description: quickDescription.trim(),
          badge: quickBadge.trim(),
        });
        hiName = tr.hi?.name;
        teName = tr.te?.name;
        taName = tr.ta?.name;
        hiDetails = tr.hi?.details;
        teDetails = tr.te?.details;
        taDetails = tr.ta?.details;
        hiDesc = tr.hi?.description;
        teDesc = tr.te?.description;
        taDesc = tr.ta?.description;
        hiBadge = tr.hi?.badge;
        teBadge = tr.te?.badge;
        taBadge = tr.ta?.badge;
      } catch {
        // Non-blocking: save English offering even if AI translation API is unavailable
      }

      const targetParentSlug = getSradhaArpanCampaignSlug({
        slug: draft.slug,
        id: draft.id,
        title: draft.title || quickName,
      });

      const res = await saveAdminAddon(
        {
          name: quickName.trim(),
          hindiName: hiName || undefined,
          teluguName: teName || undefined,
          tamilName: taName || undefined,
          details: quickDetails.trim() || undefined,
          hindiDetails: hiDetails || undefined,
          teluguDetails: teDetails || undefined,
          tamilDetails: taDetails || undefined,
          description: quickDescription.trim(),
          hindiDescription: hiDesc || undefined,
          teluguDescription: teDesc || undefined,
          tamilDescription: taDesc || undefined,
          badge: quickBadge.trim() || undefined,
          hindiBadge: hiBadge || undefined,
          teluguBadge: teBadge || undefined,
          tamilBadge: taBadge || undefined,
          price: Math.round(numPrice),
          currency: "INR",
          category: "Chadhava Seva",
          emoji: "🪷",
          image: quickImage.trim() || undefined,
          type: "chadhava",
          active: true,
          parentArpanSlugs: targetParentSlug ? [targetParentSlug] : undefined,
        },
        token
      );

      if (!res.ok || !res.addon) {
        onSetError(res.error || "Failed to create child offering.");
        return;
      }

      const created = res.addon;
      const createdId = created._id || created.id;
      onCreatedOffering(created);
      onChangeDraft((prev) => ({
        ...prev,
        offeringIds: prev.offeringIds.includes(createdId)
          ? prev.offeringIds
          : [...prev.offeringIds, createdId],
      }));
      setQuickName("");
      setQuickPrice("151");
      setQuickDetails("");
      setQuickDescription("");
      setQuickBadge("");
      setQuickImage("");
      setShowQuickAdd(false);
    } finally {
      setQuickSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl border border-saffron-100 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-saffron-100">
          <div>
            <h3 className="font-display text-base font-bold text-ink">
              {draft.id ? "Edit Parent Sradha Arpan Card" : "Create New Sradha Arpan Card"}
            </h3>
            <p className="text-xs text-ink-soft">
              Parent card appears on /sradha-arpan; selected Chadhava offerings appear inside when opened.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-ink-soft hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={onSave} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Sradha Arpan Title (English) *">
              <TextInput
                value={draft.title}
                onChange={(e) => onChangeDraft((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. 5 Deities Nazar Dosh Shanti Havan Ahuti"
              />
            </Field>
            <Field label="URL Slug (Optional auto-generated)">
              <TextInput
                value={draft.slug}
                onChange={(e) => onChangeDraft((p) => ({ ...p, slug: e.target.value }))}
                placeholder="e.g. 5-deities-nazar-dosh-havan"
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Highlight / Details (Date & Temple)">
              <TextInput
                value={draft.details}
                onChange={(e) => onChangeDraft((p) => ({ ...p, details: e.target.value }))}
                placeholder="e.g. 27–31 Dec • 5 Havan Offerings"
              />
            </Field>
            <Field label="Badge Tag (Optional)">
              <TextInput
                value={draft.badge}
                onChange={(e) => onChangeDraft((p) => ({ ...p, badge: e.target.value }))}
                placeholder="e.g. Special Combo Chadhava"
              />
            </Field>
            <Field label="Card Button Text">
              <TextInput
                value={draft.ctaLabel}
                onChange={(e) => onChangeDraft((p) => ({ ...p, ctaLabel: e.target.value }))}
                placeholder="e.g. Book Chadhava"
              />
            </Field>
          </div>

          <Field label="Short Description (Shown on Main Sradha Arpan Card) *">
            <TextAreaInput
              rows={2}
              value={draft.description}
              onChange={(e) => onChangeDraft((p) => ({ ...p, description: e.target.value }))}
              placeholder="Concise summary displayed directly on the 3-column Sradha Arpan card..."
            />
          </Field>

          <Field label="Full Description / Significance (Shown Inside Sradha Arpan Detail Page)">
            <TextAreaInput
              rows={3}
              value={draft.fullDescription}
              onChange={(e) => onChangeDraft((p) => ({ ...p, fullDescription: e.target.value }))}
              placeholder="Full spiritual story, sankalp details, and what video proof devotees receive..."
            />
          </Field>

          {/* Primary Image + Carousel Gallery */}
          <div className="rounded-2xl border border-saffron-200 bg-cream/30 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-ink">
                Parent Card Banner Image & Detail Gallery Slides
              </label>
              {draft.image && (
                <button
                  type="button"
                  onClick={() => onChangeDraft((p) => ({ ...p, image: "" }))}
                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  Remove Main Image
                </button>
              )}
            </div>

            {draft.image && (
              <div className="relative aspect-[16/9] w-full max-w-sm overflow-hidden rounded-xl border border-saffron-200 bg-stone-900">
                <Image
                  src={draft.image}
                  alt={draft.title || "Sradha Arpan preview"}
                  fill
                  sizes="384px"
                  className="object-cover"
                  unoptimized={!isConfiguredImageSource(draft.image)}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-saffron-300 bg-white px-3 py-1.5 text-xs font-bold text-saffron-900 hover:bg-saffron-50 cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-saffron-700" />
                <span>Upload Card Image</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePrimaryUpload}
                  className="hidden"
                />
              </label>
              <div className="flex-1 min-w-[200px]">
                <TextInput
                  value={draft.image}
                  onChange={(e) => onChangeDraft((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://... or /images/..."
                />
              </div>
            </div>

            <div className="pt-2 border-t border-saffron-100 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-ink-soft">
                  Detail Carousel Slides ({draft.images.length})
                </span>
                <label className="inline-flex items-center gap-1 rounded-lg border border-saffron-200 bg-white px-2.5 py-1 text-[11px] font-bold text-saffron-800 hover:bg-saffron-50 cursor-pointer">
                  <Plus className="h-3 w-3" />
                  <span>Upload Slide</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="flex gap-2">
                <TextInput
                  value={extraSlideUrl}
                  onChange={(e) => setExtraSlideUrl(e.target.value)}
                  placeholder="Paste extra gallery image URL..."
                />
                <button
                  type="button"
                  onClick={() => {
                    const url = extraSlideUrl.trim();
                    if (!url) return;
                    onChangeDraft((p) => ({
                      ...p,
                      images: p.images.includes(url) ? p.images : [...p.images, url],
                    }));
                    setExtraSlideUrl("");
                  }}
                  className="rounded-xl border border-saffron-300 bg-white px-3 text-xs font-bold text-saffron-800 hover:bg-saffron-50 shrink-0 cursor-pointer"
                >
                  Add URL
                </button>
              </div>
              {draft.images.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {draft.images.map((src, idx) => (
                    <div
                      key={`${src.slice(0, 20)}-${idx}`}
                      className="relative h-14 w-20 overflow-hidden rounded-lg border border-saffron-200 bg-stone-900"
                    >
                      <Image
                        src={src}
                        alt={`Slide ${idx + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover"
                        unoptimized={!isConfiguredImageSource(src)}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onChangeDraft((p) => ({
                            ...p,
                            images: p.images.filter((_, i) => i !== idx),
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

          {/* AI Translation Section */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-indigo-950">
                  AI Translations (Hindi / Telugu / Tamil)
                </p>
                <p className="text-[11px] text-indigo-800/80">
                  Translates title, badge, highlight details, descriptions & CTA button automatically.
                </p>
              </div>
              <button
                type="button"
                disabled={isTranslating}
                onClick={handleAutoTranslate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isTranslating ? "Translating..." : "AI Auto-Translate (HI / TE / TA)"}</span>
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
                  onClick={() => setLangTab(t.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    langTab === t.id
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-indigo-900 border border-indigo-200/70"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {langTab === "hi" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Field label="Hindi Title">
                  <TextInput
                    value={draft.hindiTitle}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, hindiTitle: e.target.value }))}
                  />
                </Field>
                <Field label="Hindi Highlight / Details">
                  <TextInput
                    value={draft.hindiDetails}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, hindiDetails: e.target.value }))}
                  />
                </Field>
                <Field label="Hindi Badge">
                  <TextInput
                    value={draft.hindiBadge}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, hindiBadge: e.target.value }))}
                  />
                </Field>
                <Field label="Hindi CTA Button">
                  <TextInput
                    value={draft.hindiCtaLabel}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, hindiCtaLabel: e.target.value }))}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Hindi Short Description">
                    <TextAreaInput
                      rows={2}
                      value={draft.hindiDescription}
                      onChange={(e) => onChangeDraft((p) => ({ ...p, hindiDescription: e.target.value }))}
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Hindi Full Story">
                    <TextAreaInput
                      rows={2}
                      value={draft.hindiFullDescription}
                      onChange={(e) => onChangeDraft((p) => ({ ...p, hindiFullDescription: e.target.value }))}
                    />
                  </Field>
                </div>
              </div>
            )}

            {langTab === "te" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Field label="Telugu Title">
                  <TextInput
                    value={draft.teluguTitle}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, teluguTitle: e.target.value }))}
                  />
                </Field>
                <Field label="Telugu Highlight / Details">
                  <TextInput
                    value={draft.teluguDetails}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, teluguDetails: e.target.value }))}
                  />
                </Field>
                <Field label="Telugu Badge">
                  <TextInput
                    value={draft.teluguBadge}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, teluguBadge: e.target.value }))}
                  />
                </Field>
                <Field label="Telugu CTA Button">
                  <TextInput
                    value={draft.teluguCtaLabel}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, teluguCtaLabel: e.target.value }))}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Telugu Short Description">
                    <TextAreaInput
                      rows={2}
                      value={draft.teluguDescription}
                      onChange={(e) => onChangeDraft((p) => ({ ...p, teluguDescription: e.target.value }))}
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Telugu Full Story">
                    <TextAreaInput
                      rows={2}
                      value={draft.teluguFullDescription}
                      onChange={(e) => onChangeDraft((p) => ({ ...p, teluguFullDescription: e.target.value }))}
                    />
                  </Field>
                </div>
              </div>
            )}

            {langTab === "ta" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Field label="Tamil Title">
                  <TextInput
                    value={draft.tamilTitle}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, tamilTitle: e.target.value }))}
                  />
                </Field>
                <Field label="Tamil Highlight / Details">
                  <TextInput
                    value={draft.tamilDetails}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, tamilDetails: e.target.value }))}
                  />
                </Field>
                <Field label="Tamil Badge">
                  <TextInput
                    value={draft.tamilBadge}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, tamilBadge: e.target.value }))}
                  />
                </Field>
                <Field label="Tamil CTA Button">
                  <TextInput
                    value={draft.tamilCtaLabel}
                    onChange={(e) => onChangeDraft((p) => ({ ...p, tamilCtaLabel: e.target.value }))}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Tamil Short Description">
                    <TextAreaInput
                      rows={2}
                      value={draft.tamilDescription}
                      onChange={(e) => onChangeDraft((p) => ({ ...p, tamilDescription: e.target.value }))}
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Tamil Full Story">
                    <TextAreaInput
                      rows={2}
                      value={draft.tamilFullDescription}
                      onChange={(e) => onChangeDraft((p) => ({ ...p, tamilFullDescription: e.target.value }))}
                    />
                  </Field>
                </div>
              </div>
            )}
          </div>

          {/* Child Chadhava Offerings inside this Parent Arpan */}
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/30 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-emerald-950">
                  Separate Offerings for This Sradha Arpan ({draft.offeringIds.length})
                </h4>
                <p className="text-[11px] text-emerald-800/80">
                  Each Sradha Arpan can have its own dedicated offerings shown under &ldquo;Choose an offering&rdquo;.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickAdd((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showQuickAdd ? "Close Form" : "Add New Offering"}</span>
              </button>
            </div>

            {draft.offeringIds.length > 0 && (
              <div className="space-y-1.5">
                {chadhavaOfferings
                  .filter((o) => draft.offeringIds.includes(o._id || o.id))
                  .map((item) => {
                    const itemId = item._id || item.id;
                    return (
                      <div
                        key={itemId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">{item.emoji || "🪷"}</span>
                          <span className="truncate font-bold text-ink">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-extrabold text-emerald-700">
                            {formatINR(item.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDraft((prev) => ({
                                ...prev,
                                offeringIds: prev.offeringIds.filter((id) => id !== itemId),
                              }))
                            }
                            className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {showQuickAdd && (
              <div className="rounded-xl border border-emerald-300 bg-white p-3.5 space-y-3">
                <p className="text-xs font-bold text-ink">
                  Create & Auto-Translate New Offering Inside This Arpan
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <Field label="Offering Name *">
                      <TextInput
                        value={quickName}
                        onChange={(e) => setQuickName(e.target.value)}
                        placeholder="e.g. Til & Red Chilli Nazar Shanti Havan Ahuti"
                      />
                    </Field>
                  </div>
                  <Field label="Price (₹) *">
                    <NumberInput
                      value={quickPrice}
                      onChange={(e) => setQuickPrice(e.target.value)}
                      placeholder="151"
                    />
                  </Field>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Field label="Temple / Date Details">
                    <TextInput
                      value={quickDetails}
                      onChange={(e) => setQuickDetails(e.target.value)}
                      placeholder="e.g. Maa Pratyangira, Haridwar • 27 Dec"
                    />
                  </Field>
                  <Field label="Badge Tag">
                    <TextInput
                      value={quickBadge}
                      onChange={(e) => setQuickBadge(e.target.value)}
                      placeholder="e.g. Special Combo Chadhava"
                    />
                  </Field>
                </div>
                <Field label="Offering Description">
                  <TextAreaInput
                    rows={2}
                    value={quickDescription}
                    onChange={(e) => setQuickDescription(e.target.value)}
                    placeholder="Items included in this chadhava offering..."
                  />
                </Field>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1 rounded-xl border border-saffron-200 bg-cream/40 px-2.5 py-1.5 text-xs font-bold text-ink cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Thumbnail</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (!f) return;
                        try {
                          const img = await onCompressImage(f);
                          setQuickImage(img);
                        } catch (err: unknown) {
                          onSetError(err instanceof Error ? err.message : "Failed image upload");
                        }
                      }}
                    />
                  </label>
                  <TextInput
                    value={quickImage}
                    onChange={(e) => setQuickImage(e.target.value)}
                    placeholder="Or paste offering thumbnail URL..."
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={quickSaving}
                    onClick={handleQuickCreateOffering}
                    className="rounded-xl bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                  >
                    {quickSaving ? "Creating & Translating..." : "Save & Add to Arpan"}
                  </button>
                </div>
              </div>
            )}

            <details className="rounded-xl border border-emerald-200/70 bg-white/80 p-2.5">
              <summary className="cursor-pointer text-[11px] font-bold text-emerald-900 select-none">
                Optional: Link existing offering from library ({chadhavaOfferings.length} total)
              </summary>
              <div className="mt-2.5 space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft/60" />
                  <input
                    type="text"
                    value={offeringSearch}
                    onChange={(e) => setOfferingSearch(e.target.value)}
                    placeholder="Search existing Chadhava offerings to reuse..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-emerald-200 bg-white text-ink focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="max-h-44 overflow-y-auto rounded-xl border border-emerald-200 bg-white p-2 space-y-1.5">
                  {filteredOfferings.length === 0 ? (
                    <p className="py-4 text-center text-xs text-ink-soft">
                      No offerings match your search.
                    </p>
                  ) : (
                    filteredOfferings.map((item) => {
                      const itemId = item._id || item.id;
                      const checked = draft.offeringIds.includes(itemId);
                      return (
                        <label
                          key={itemId}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-2 text-xs cursor-pointer transition-colors ${
                            checked
                              ? "border-emerald-400 bg-emerald-50 font-semibold text-emerald-950"
                              : "border-slate-200 bg-white hover:border-emerald-300"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                onChangeDraft((prev) => ({
                                  ...prev,
                                  offeringIds: checked
                                    ? prev.offeringIds.filter((id) => id !== itemId)
                                    : [...prev.offeringIds, itemId],
                                }))
                              }
                              className="h-4 w-4 rounded text-emerald-600 cursor-pointer shrink-0"
                            />
                            <span className="text-base shrink-0">{item.emoji || "🌸"}</span>
                            <div className="min-w-0">
                              <p className="truncate font-bold">{item.name}</p>
                              {item.details && (
                                <p className="truncate text-[10px] text-ink-soft">{item.details}</p>
                              )}
                            </div>
                          </div>
                          <span className="shrink-0 font-bold text-emerald-800">
                            {formatINR(item.price)}
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            </details>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-saffron-100">
            <Toggle
              label="Active Status (visible on Sradha Arpan page)"
              checked={draft.active}
              onChange={(checked) => onChangeDraft((p) => ({ ...p, active: checked }))}
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-saffron-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-saffron-200 px-4 py-2 text-xs font-bold text-ink-soft hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            {onSaveAndManageOfferings && (
              <button
                type="button"
                disabled={saving}
                onClick={onSaveAndManageOfferings}
                className="rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Saving..." : "Save & Manage Offerings →"}
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-800 px-5 py-2 text-xs font-bold text-white shadow-md hover:from-emerald-800 hover:to-emerald-900 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Saving..." : draft.id ? "Update Sradha Arpan Card" : "Create Sradha Arpan Card"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

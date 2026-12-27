"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Sparkles, Trash2, Upload, X } from "lucide-react";
import {
  getSradhaArpanCampaignSlug,
  type Addon,
  type SradhaArpanCampaign,
} from "@/lib/data";
import {
  deleteAdminAddon,
  saveAdminAddon,
  type EnrichedAddon,
} from "@/lib/api";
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

interface DedicatedOfferingDraft {
  _id?: string;
  name: string;
  hindiName: string;
  teluguName: string;
  tamilName: string;
  price: string;
  details: string;
  hindiDetails: string;
  teluguDetails: string;
  tamilDetails: string;
  badge: string;
  hindiBadge: string;
  teluguBadge: string;
  tamilBadge: string;
  description: string;
  hindiDescription: string;
  teluguDescription: string;
  tamilDescription: string;
  emoji: string;
  image: string;
  active: boolean;
}

const emptyOfferingDraft: DedicatedOfferingDraft = {
  name: "",
  hindiName: "",
  teluguName: "",
  tamilName: "",
  price: "151",
  details: "",
  hindiDetails: "",
  teluguDetails: "",
  tamilDetails: "",
  badge: "",
  hindiBadge: "",
  teluguBadge: "",
  tamilBadge: "",
  description: "",
  hindiDescription: "",
  teluguDescription: "",
  tamilDescription: "",
  emoji: "🪷",
  image: "",
  active: true,
};

function addonToDedicatedDraft(a: Addon): DedicatedOfferingDraft {
  return {
    _id: a._id || a.id,
    name: a.name || "",
    hindiName: a.hindiName || "",
    teluguName: a.teluguName || "",
    tamilName: a.tamilName || "",
    price: String(a.price ?? 151),
    details: a.details || "",
    hindiDetails: a.hindiDetails || "",
    teluguDetails: a.teluguDetails || "",
    tamilDetails: a.tamilDetails || "",
    badge: a.badge || "",
    hindiBadge: a.hindiBadge || "",
    teluguBadge: a.teluguBadge || "",
    tamilBadge: a.tamilBadge || "",
    description: a.description || "",
    hindiDescription: a.hindiDescription || "",
    teluguDescription: a.teluguDescription || "",
    tamilDescription: a.tamilDescription || "",
    emoji: a.emoji || "🪷",
    image: a.image || "",
    active: a.active !== false,
  };
}

interface ArpanOfferingsModalProps {
  token: string;
  campaign: SradhaArpanCampaign;
  allAddons: EnrichedAddon[];
  onClose: () => void;
  onCompressImage: (file: File) => Promise<string>;
  onOfferingSaved: (addon: Addon, campaign: SradhaArpanCampaign) => Promise<void> | void;
  onOfferingDeleted: (addonId: string, campaign: SradhaArpanCampaign) => Promise<void> | void;
}

export default function ArpanOfferingsModal({
  token,
  campaign,
  allAddons,
  onClose,
  onCompressImage,
  onOfferingSaved,
  onOfferingDeleted,
}: ArpanOfferingsModalProps) {
  const cSlug = getSradhaArpanCampaignSlug(campaign);

  const arpanOfferings = useMemo(() => {
    const idSet = new Set((campaign.offeringIds || []).map((id) => String(id).trim()));
    return allAddons
      .filter((a) => {
        const aid = String(a._id || a.id || "").trim();
        if (aid && idSet.has(aid)) return true;
        if (Array.isArray(a.parentArpanSlugs)) {
          return a.parentArpanSlugs.some(
            (s) => s.trim().toLowerCase() === cSlug.toLowerCase() || s.trim().toLowerCase() === campaign.id.toLowerCase()
          );
        }
        return false;
      })
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  }, [allAddons, campaign.id, campaign.offeringIds, cSlug]);

  const [formOpen, setFormOpen] = useState(arpanOfferings.length === 0);
  const [draft, setDraft] = useState<DedicatedOfferingDraft>(emptyOfferingDraft);
  const [langTab, setLangTab] = useState<"hi" | "te" | "ta">("hi");
  const [isTranslating, setIsTranslating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleOpenCreateForm = () => {
    setDraft(emptyOfferingDraft);
    setLangTab("hi");
    setError(null);
    setFormOpen(true);
  };

  const handleOpenEditForm = (a: EnrichedAddon) => {
    setDraft(addonToDedicatedDraft(a));
    setLangTab("hi");
    setError(null);
    setFormOpen(true);
  };

  const handleAutoTranslate = async () => {
    if (!draft.name.trim()) {
      setError("Please enter the English offering name first.");
      return;
    }
    setIsTranslating(true);
    setError(null);
    try {
      const tr = await translateFieldsToAllLanguages({
        name: draft.name.trim(),
        details: draft.details.trim(),
        badge: draft.badge.trim(),
        description: draft.description.trim(),
      });
      setDraft((prev) => ({
        ...prev,
        hindiName: tr.hi?.name || prev.hindiName,
        teluguName: tr.te?.name || prev.teluguName,
        tamilName: tr.ta?.name || prev.tamilName,
        hindiDetails: tr.hi?.details || prev.hindiDetails,
        teluguDetails: tr.te?.details || prev.teluguDetails,
        tamilDetails: tr.ta?.details || prev.tamilDetails,
        hindiBadge: tr.hi?.badge || prev.hindiBadge,
        teluguBadge: tr.te?.badge || prev.teluguBadge,
        tamilBadge: tr.ta?.badge || prev.tamilBadge,
        hindiDescription: tr.hi?.description || prev.hindiDescription,
        teluguDescription: tr.te?.description || prev.teluguDescription,
        tamilDescription: tr.ta?.description || prev.tamilDescription,
      }));
    } catch {
      setError("AI translation failed. You can still type translations manually.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSaveOffering = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError("Offering name is required.");
      return;
    }
    const price = Number(draft.price);
    if (isNaN(price) || price < 0) {
      setError("Please enter a valid non-negative price.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const existing = draft._id
        ? allAddons.find((a) => (a._id || a.id) === draft._id)
        : undefined;
      const mergedParents = Array.from(
        new Set([...(existing?.parentArpanSlugs || []), cSlug])
      );

      const res = await saveAdminAddon(
        {
          ...(existing || {}),
          _id: draft._id,
          id: draft._id,
          name: draft.name.trim(),
          hindiName: draft.hindiName.trim() || undefined,
          teluguName: draft.teluguName.trim() || undefined,
          tamilName: draft.tamilName.trim() || undefined,
          details: draft.details.trim() || undefined,
          hindiDetails: draft.hindiDetails.trim() || undefined,
          teluguDetails: draft.teluguDetails.trim() || undefined,
          tamilDetails: draft.tamilDetails.trim() || undefined,
          badge: draft.badge.trim() || undefined,
          hindiBadge: draft.hindiBadge.trim() || undefined,
          teluguBadge: draft.teluguBadge.trim() || undefined,
          tamilBadge: draft.tamilBadge.trim() || undefined,
          description: draft.description.trim(),
          hindiDescription: draft.hindiDescription.trim() || undefined,
          teluguDescription: draft.teluguDescription.trim() || undefined,
          tamilDescription: draft.tamilDescription.trim() || undefined,
          price: Math.round(price),
          currency: "INR",
          category: existing?.category || "Chadhava Seva",
          emoji: draft.emoji.trim() || "🪷",
          image: draft.image.trim() || undefined,
          type: "chadhava",
          active: draft.active,
          parentArpanSlugs: mergedParents,
        },
        token
      );

      if (!res.ok || !res.addon) {
        setError(res.error || "Failed to save offering.");
        return;
      }

      await onOfferingSaved(res.addon, campaign);
      setDraft(emptyOfferingDraft);
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOffering = async (offeringId: string) => {
    setDeletingId(offeringId);
    setError(null);
    try {
      const res = await deleteAdminAddon(offeringId, token);
      if (!res.ok) {
        setError(res.error || "Failed to delete offering.");
        return;
      }
      await onOfferingDeleted(offeringId, campaign);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-fadeIn">
      <div className="relative w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl border border-emerald-200 max-h-[92vh] overflow-y-auto space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-saffron-100">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
              Dedicated Offerings Inside Sradha Arpan
            </span>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-ink mt-1 truncate">
              {campaign.title}
            </h3>
            <p className="text-xs text-ink-soft">
              Create and manage separate offerings exclusively for this Sradha Arpan (/sradha-arpan/{cSlug}).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-ink-soft hover:text-ink cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* Top CTA bar */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold text-ink">
            Offerings in this Arpan ({arpanOfferings.length})
          </p>
          <button
            type="button"
            onClick={formOpen ? () => setFormOpen(false) : handleOpenCreateForm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>
              {formOpen ? "Close Form" : "Create New Offering for This Arpan"}
            </span>
          </button>
        </div>

        {/* Dedicated Create / Edit Form for THIS Sradha Arpan */}
        {formOpen && (
          <form
            onSubmit={handleSaveOffering}
            className="rounded-2xl border border-emerald-200 bg-emerald-50/25 p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-emerald-950">
                {draft._id
                  ? `Edit Offering inside "${campaign.title}"`
                  : `New Offering exclusively for "${campaign.title}"`}
              </h4>
              <button
                type="button"
                disabled={isTranslating}
                onClick={handleAutoTranslate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                <span>{isTranslating ? "Translating..." : "AI Auto-Translate (HI / TE / TA)"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Field label="Offering Name (English) *">
                  <TextInput
                    value={draft.name}
                    onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Til & Red Chilli Nazar Shanti Havan Ahuti"
                  />
                </Field>
              </div>
              <Field label="Price (₹) *">
                <NumberInput
                  value={draft.price}
                  onChange={(e) => setDraft((p) => ({ ...p, price: e.target.value }))}
                  placeholder="151"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Temple / Date Details">
                <TextInput
                  value={draft.details}
                  onChange={(e) => setDraft((p) => ({ ...p, details: e.target.value }))}
                  placeholder="e.g. Maa Pratyangira, Haridwar • 27 Dec"
                />
              </Field>
              <Field label="Badge Tag (Optional)">
                <TextInput
                  value={draft.badge}
                  onChange={(e) => setDraft((p) => ({ ...p, badge: e.target.value }))}
                  placeholder="e.g. Special Combo Chadhava"
                />
              </Field>
            </div>

            <Field label="Offering Description">
              <TextAreaInput
                rows={2}
                value={draft.description}
                onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe what is offered in this specific sewa..."
              />
            </Field>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-saffron-300 bg-white px-3 py-1.5 text-xs font-bold text-saffron-900 hover:bg-saffron-50 cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-saffron-700" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    try {
                      setError(null);
                      const img = await onCompressImage(file);
                      setDraft((p) => ({ ...p, image: img }));
                    } catch (err: unknown) {
                      setError(err instanceof Error ? err.message : "Failed to upload image.");
                    }
                  }}
                />
              </label>
              <div className="flex-1 min-w-[180px]">
                <TextInput
                  value={draft.image}
                  onChange={(e) => setDraft((p) => ({ ...p, image: e.target.value }))}
                  placeholder="Or paste offering image URL..."
                />
              </div>
            </div>

            {/* Translation tabs */}
            <div className="rounded-xl border border-indigo-200/70 bg-white p-3 space-y-2.5">
              <div className="flex items-center gap-1.5">
                {([
                  { id: "hi", label: "Hindi (हिंदी)" },
                  { id: "te", label: "Telugu (తెలుగు)" },
                  { id: "ta", label: "Tamil (தமிழ்)" },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLangTab(t.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      langTab === t.id
                        ? "bg-indigo-600 text-white"
                        : "bg-indigo-50 text-indigo-900 border border-indigo-200/70"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {langTab === "hi" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <TextInput
                    value={draft.hindiName}
                    onChange={(e) => setDraft((p) => ({ ...p, hindiName: e.target.value }))}
                    placeholder="Hindi Offering Name"
                  />
                  <TextInput
                    value={draft.hindiDetails}
                    onChange={(e) => setDraft((p) => ({ ...p, hindiDetails: e.target.value }))}
                    placeholder="Hindi Details"
                  />
                  <TextInput
                    value={draft.hindiBadge}
                    onChange={(e) => setDraft((p) => ({ ...p, hindiBadge: e.target.value }))}
                    placeholder="Hindi Badge"
                  />
                  <TextInput
                    value={draft.hindiDescription}
                    onChange={(e) => setDraft((p) => ({ ...p, hindiDescription: e.target.value }))}
                    placeholder="Hindi Description"
                  />
                </div>
              )}

              {langTab === "te" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <TextInput
                    value={draft.teluguName}
                    onChange={(e) => setDraft((p) => ({ ...p, teluguName: e.target.value }))}
                    placeholder="Telugu Offering Name"
                  />
                  <TextInput
                    value={draft.teluguDetails}
                    onChange={(e) => setDraft((p) => ({ ...p, teluguDetails: e.target.value }))}
                    placeholder="Telugu Details"
                  />
                  <TextInput
                    value={draft.teluguBadge}
                    onChange={(e) => setDraft((p) => ({ ...p, teluguBadge: e.target.value }))}
                    placeholder="Telugu Badge"
                  />
                  <TextInput
                    value={draft.teluguDescription}
                    onChange={(e) => setDraft((p) => ({ ...p, teluguDescription: e.target.value }))}
                    placeholder="Telugu Description"
                  />
                </div>
              )}

              {langTab === "ta" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <TextInput
                    value={draft.tamilName}
                    onChange={(e) => setDraft((p) => ({ ...p, tamilName: e.target.value }))}
                    placeholder="Tamil Offering Name"
                  />
                  <TextInput
                    value={draft.tamilDetails}
                    onChange={(e) => setDraft((p) => ({ ...p, tamilDetails: e.target.value }))}
                    placeholder="Tamil Details"
                  />
                  <TextInput
                    value={draft.tamilBadge}
                    onChange={(e) => setDraft((p) => ({ ...p, tamilBadge: e.target.value }))}
                    placeholder="Tamil Badge"
                  />
                  <TextInput
                    value={draft.tamilDescription}
                    onChange={(e) => setDraft((p) => ({ ...p, tamilDescription: e.target.value }))}
                    placeholder="Tamil Description"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Toggle
                label="Active (visible inside this Arpan)"
                checked={draft.active}
                onChange={(checked) => setDraft((p) => ({ ...p, active: checked }))}
              />
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
              >
                {saving
                  ? "Saving..."
                  : draft._id
                  ? "Update Offering"
                  : "Save Offering to This Arpan"}
              </button>
            </div>
          </form>
        )}

        {/* Offerings List for THIS specific Sradha Arpan */}
        {arpanOfferings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-saffron-200 bg-cream/30 p-8 text-center">
            <span className="text-2xl block">🪷</span>
            <p className="mt-1.5 text-xs font-bold text-ink">
              No offerings created for this Sradha Arpan yet
            </p>
            <p className="mt-1 text-[11px] text-ink-soft">
              Use the form above to add offerings specifically for &ldquo;{campaign.title}&rdquo;.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {arpanOfferings.map((item) => {
              const itemId = String(item._id || item.id);
              return (
                <div
                  key={itemId}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-saffron-200/80 bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-saffron-100 bg-stone-900">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                          unoptimized={!isConfiguredImageSource(item.image)}
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-2xl bg-cream">
                          {item.emoji || "🪷"}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h5 className="text-xs sm:text-sm font-bold text-ink truncate">
                          {item.name}
                        </h5>
                        {item.active === false && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            Inactive
                          </span>
                        )}
                      </div>
                      {item.details && (
                        <p className="text-[11px] font-semibold text-saffron-800 truncate">
                          {item.details}
                        </p>
                      )}
                      {item.description && (
                        <p className="text-[11px] text-ink-soft line-clamp-1">
                          {item.description}
                        </p>
                      )}
                      <span className="inline-block mt-0.5 font-display text-xs font-extrabold text-emerald-700">
                        {formatINR(item.price)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEditForm(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-saffron-200 px-2.5 py-1.5 text-[11px] font-bold text-ink hover:bg-saffron-50 cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === itemId}
                      onClick={() => handleDeleteOffering(itemId)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-[11px] font-bold text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>{deletingId === itemId ? "..." : "Delete"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  Package,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { fetchAdminPackages } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { isMasterPackageEligibleForPooja } from "@/lib/package-snapshots";
import type { StandalonePackage } from "@/lib/persistence";

interface PoojaMasterPackageModalProps {
  isOpen: boolean;
  token: string;
  poojaSlug: string;
  poojaTitle: string;
  existingSourcePackageIds: Set<string>;
  onClose: () => void;
  onSelectPackages: (selected: StandalonePackage[]) => void;
  onAuthError?: () => void;
}

export default function PoojaMasterPackageModal({
  isOpen,
  token,
  poojaSlug,
  poojaTitle,
  existingSourcePackageIds,
  onClose,
  onSelectPackages,
  onAuthError,
}: PoojaMasterPackageModalProps) {
  const [packages, setPackages] = useState<StandalonePackage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null);

  const loadEligiblePackages = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    setDuplicateNotice(null);
    try {
      const res = await fetchAdminPackages(token, {
        poojaSlug: poojaSlug.trim(),
        activeOnly: true,
      });
      if (!res.ok) {
        if (res.status === 401 && onAuthError) onAuthError();
        setError(res.error || "Failed to load master packages.");
        return;
      }
      const eligible = (res.packages as StandalonePackage[]).filter((pkg) =>
        isMasterPackageEligibleForPooja(pkg, poojaSlug)
      );
      setPackages(eligible);
    } catch {
      setError("Network error while fetching master packages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setSearch("");
    setSelectedIds(new Set());
    setDuplicateNotice(null);
    void loadEligiblePackages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, poojaSlug, token]);

  const filteredPackages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return packages;
    return packages.filter((pkg) => {
      const fields = [
        pkg.name,
        pkg.hindiName,
        pkg.teluguName,
        pkg.tamilName,
        pkg.description,
        pkg.hindiDescription,
        pkg.teluguDescription,
        pkg.tamilDescription,
        pkg.badge,
        ...(Array.isArray(pkg.features) ? pkg.features : []),
      ];
      return fields.some((f) => typeof f === "string" && f.toLowerCase().includes(q));
    });
  }, [packages, search]);

  if (!isOpen) return null;

  const getMasterId = (pkg: StandalonePackage) => String(pkg.id || pkg._id || "");

  const toggleSelect = (pkg: StandalonePackage) => {
    const id = getMasterId(pkg);
    if (!id) return;
    if (existingSourcePackageIds.has(id)) {
      setDuplicateNotice(
        `"${pkg.name}" is already added to this Pooja. Customize its snapshot in Step 7 directly.`
      );
      return;
    }
    setDuplicateNotice(null);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddSingle = (pkg: StandalonePackage) => {
    const id = getMasterId(pkg);
    if (existingSourcePackageIds.has(id)) {
      setDuplicateNotice(
        `"${pkg.name}" is already added to this Pooja. Customize its snapshot in Step 7 directly.`
      );
      return;
    }
    onSelectPackages([pkg]);
    onClose();
  };

  const handleAddSelected = () => {
    const chosen = packages.filter((p) => selectedIds.has(getMasterId(p)));
    if (chosen.length === 0) return;
    onSelectPackages(chosen);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-xs animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="master-package-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl border border-saffron-200 bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-saffron-100 bg-gradient-to-r from-amber-50 to-saffron-50/60 px-5 sm:px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-saffron-500 text-white shadow-xs">
              <Package className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 id="master-package-modal-title" className="text-sm sm:text-base font-bold text-ink">
                Select from Master Packages
              </h3>
              <p className="text-[11px] text-ink-soft">
                Active master packages eligible for{" "}
                <span className="font-semibold text-ink">{poojaTitle || poojaSlug || "this Pooja"}</span>.
                Copied as independent editable snapshots.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-ink-soft hover:bg-saffron-100 hover:text-ink transition-colors cursor-pointer"
            aria-label="Close selector"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search & Refresh Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 border-b border-saffron-100/80 bg-cream/30 px-5 sm:px-6 py-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-soft" />
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by English, Hindi, Telugu, Tamil name or description..."
              className="w-full rounded-xl border border-saffron-200 bg-white pl-9 pr-3.5 py-2 text-xs text-ink outline-none focus:border-saffron-500"
            />
          </div>
          <button
            type="button"
            onClick={() => void loadEligiblePackages()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-saffron-200 bg-white px-3 py-2 text-xs font-bold text-ink hover:bg-saffron-50 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Notices */}
        {(error || duplicateNotice) && (
          <div className="px-5 sm:px-6 pt-3">
            <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-950">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <span>{error || duplicateNotice}</span>
            </div>
          </div>
        )}

        {/* List Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
          {loading ? (
            <div className="py-12 text-center space-y-2.5">
              <Loader2 className="h-7 w-7 animate-spin text-saffron-600 mx-auto" />
              <p className="text-xs font-semibold text-ink-soft">Loading active master packages...</p>
            </div>
          ) : filteredPackages.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-saffron-200 bg-saffron-50/30 p-8 text-center space-y-2">
              <Sparkles className="h-7 w-7 text-saffron-500 mx-auto" />
              <p className="text-sm font-bold text-ink">
                {search.trim()
                  ? "No matching master packages"
                  : "No eligible active master packages found"}
              </p>
              <p className="text-xs text-ink-soft max-w-md mx-auto">
                {search.trim()
                  ? "Try another keyword across English, Hindi, Telugu, or Tamil names."
                  : "Create active packages in Package Management and assign them to All Pujas or this Pooja's slug (draft packages remain hidden)."}
              </p>
            </div>
          ) : (
            filteredPackages.map((pkg) => {
              const id = getMasterId(pkg);
              const isAlreadyAdded = existingSourcePackageIds.has(id);
              const isChecked = selectedIds.has(id);
              const isAllPoojas =
                Array.isArray(pkg.attachedPoojaSlugs) &&
                pkg.attachedPoojaSlugs.map((s) => s.toLowerCase()).includes("all");

              return (
                <div
                  key={id}
                  onClick={() => toggleSelect(pkg)}
                  className={`rounded-2xl border p-4 transition-all ${
                    isAlreadyAdded
                      ? "border-slate-200 bg-slate-50/80 opacity-75 cursor-not-allowed"
                      : isChecked
                      ? "border-saffron-500 bg-saffron-50/50 ring-2 ring-saffron-300 cursor-pointer"
                      : "border-saffron-100 bg-white hover:border-saffron-300 hover:shadow-xs cursor-pointer"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <button
                        type="button"
                        disabled={isAlreadyAdded}
                        aria-label={`Select ${pkg.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelect(pkg);
                        }}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          isAlreadyAdded
                            ? "border-emerald-300 bg-emerald-100 text-emerald-700"
                            : isChecked
                            ? "border-saffron-600 bg-saffron-600 text-white"
                            : "border-slate-300 bg-white text-transparent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>

                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-ink">{pkg.name}</h4>
                          {pkg.hindiName && (
                            <span className="text-xs font-semibold text-saffron-700">
                              • {pkg.hindiName}
                            </span>
                          )}
                          {pkg.badge && (
                            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                              {pkg.badge}
                            </span>
                          )}
                          <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                            {isAllPoojas ? "All Pujas" : "Slug Assigned"}
                          </span>
                          {isAlreadyAdded && (
                            <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              Already Added
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="font-extrabold text-saffron-800">
                            {formatINR(pkg.price)}
                          </span>
                          {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                            <span className="text-ink-soft line-through">
                              {formatINR(pkg.originalPrice)}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-soft">
                            <Users className="h-3 w-3 text-saffron-600" />
                            Max {pkg.devoteeLimit || 1}{" "}
                            {(pkg.devoteeLimit || 1) === 1 ? "Devotee" : "Devotees"}
                          </span>
                        </div>

                        {pkg.description && (
                          <p className="text-xs text-ink-soft leading-relaxed">
                            {pkg.description}
                          </p>
                        )}

                        {Array.isArray(pkg.features) && pkg.features.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {pkg.features.map((feat, fIdx) => (
                              <span
                                key={fIdx}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50/80 border border-emerald-200/80 px-2 py-0.5 text-[11px] text-emerald-900"
                              >
                                <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                                <span>{feat}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-end justify-end gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isAlreadyAdded}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddSingle(pkg);
                        }}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                          isAlreadyAdded
                            ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                            : "bg-saffron-500 text-white hover:bg-saffron-600 shadow-xs cursor-pointer"
                        }`}
                      >
                        {isAlreadyAdded ? "Added" : "+ Use Package"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-saffron-100 bg-slate-50 px-5 sm:px-6 py-3.5">
          <span className="text-xs text-ink-soft">
            {selectedIds.size > 0
              ? `${selectedIds.size} master ${selectedIds.size === 1 ? "package" : "packages"} selected`
              : "Click '+ Use Package' or check multiple packages to copy"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedIds.size === 0}
              onClick={handleAddSelected}
              className="rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-4 py-2 text-xs font-bold text-white shadow-soft hover:from-saffron-600 hover:to-saffron-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Add Selected ({selectedIds.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Check, Sparkles, Shield, Flame } from "lucide-react";
import { useBookingModal, useI18n } from "@/components/providers";
import { fetchPujaPackages } from "@/lib/api";
import type { Pooja } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { trackBookingStart } from "@/lib/meta-pixel";
import { trackBookingCtaClick } from "@/lib/gtag";
import type { PackageTier } from "@/features/bookings/types/booking.types";
import {
  getPackageTierId,
  resolvePujaPackages,
  type PoojaPackageItem,
} from "../services/puja-packages";

interface PujaPackagesProps {
  pooja: Pooja;
  pujaTitle: string;
}

export default function PujaPackages({ pooja, pujaTitle }: PujaPackagesProps) {
  const { locale } = useI18n();
  const { openBooking } = useBookingModal();
  const [dynamicPackages, setDynamicPackages] = useState<PoojaPackageItem[]>([]);
  const [preselectedPkgKey, setPreselectedPkgKey] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const param = new URLSearchParams(window.location.search).get("package");
      if (param) setPreselectedPkgKey(param.trim().toLowerCase());
    }
  }, []);

  useEffect(() => {
    let live = true;
    fetchPujaPackages(pooja.slug)
      .then((res) => {
        if (!live) return;
        if (res.ok && Array.isArray(res.packages) && res.packages.length > 0) {
          setDynamicPackages(res.packages as PoojaPackageItem[]);
        }
      })
      .catch(() => {
        // Fallback to embedded or default packages
      });
    return () => {
      live = false;
    };
  }, [pooja.slug]);

  const packagesToDisplay = resolvePujaPackages(pooja, dynamicPackages);
  const hasCustomPackages =
    dynamicPackages.length > 0 || Boolean(pooja.packages && pooja.packages.length > 0);

  const handleSelectPackage = (pkg: PoojaPackageItem) => {
    const pkgId = getPackageTierId(pkg);
    trackBookingStart({
      content_name: pooja.title,
      content_ids: [pooja.slug],
      value: pkg.price,
      currency: "INR",
    });
    trackBookingCtaClick({
      slug: pooja.slug,
      title: pooja.title,
      location: pkg.name || "Standard Package",
    });
    openBooking(pooja.slug, {
      packageTier: (pkgId || "individual-sankalp") as PackageTier,
      step: 2,
    });
  };

  return (
    <section id="packages" className="scroll-mt-24 space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-100 border border-saffron-300 px-3.5 py-1 text-xs font-bold text-saffron-950 uppercase tracking-wider">
          <Sparkles className="h-3.5 w-3.5 text-saffron-600" />
          Transparent Pricing & Seva Tiers
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {packagesToDisplay.map((pkg, idx) => {
          const pkgTierKey = getPackageTierId(pkg);
          const isPreselected = Boolean(preselectedPkgKey && pkgTierKey === preselectedPkgKey);
          const isFeatured =
            isPreselected ||
            pkg.isPopular ||
            pkg.badge === "Popular" ||
            (!hasCustomPackages && idx === 1);
          const pkgName =
            locale === "hi" && pkg.hindiName
              ? pkg.hindiName
              : locale === "te" && pkg.teluguName
              ? pkg.teluguName
              : locale === "ta" && pkg.tamilName
              ? pkg.tamilName
              : pkg.name;
          const pkgDesc =
            locale === "hi" && pkg.hindiDescription
              ? pkg.hindiDescription
              : locale === "te" && pkg.teluguDescription
              ? pkg.teluguDescription
              : locale === "ta" && pkg.tamilDescription
              ? pkg.tamilDescription
              : pkg.description;
          const rawBenefits = pkg.benefits || pkg.features;
          const pkgBenefits = rawBenefits && rawBenefits.length > 0 ? rawBenefits : [
            "Devotee Name & Gotra in Vedic Sankalp",
            "Mukhya Puja by Certified Purohit",
            "HD Video Proof / Live Broadcast",
            "Sanctified Prasad dispatched to your address",
          ];

          return (
            <div
              key={pkg.id || idx}
              className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition-all duration-300 ${
                isFeatured
                  ? "border-2 border-saffron-500 bg-gradient-to-b from-white via-saffron-50/30 to-amber-50/20 shadow-glow md:scale-[1.02] z-10"
                  : "border border-saffron-200/90 bg-white shadow-card hover:border-saffron-400"
              }`}
            >
              {isFeatured && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-saffron-500 to-amber-600 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-sm flex items-center gap-1">
                  <Flame className="h-3 w-3" />
                  Most Devotees Choose
                </div>
              )}

              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                  {pkgName}
                </h3>
                <p className="mt-1 text-xs text-ink-soft min-h-[32px]">
                  {pkgDesc}
                </p>

                <div className="mt-4 flex items-baseline gap-2 border-b border-saffron-100 pb-4">
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-950">
                    {formatINR(pkg.price)}
                  </span>
                  {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                    <span className="text-sm text-ink-soft line-through">
                      {formatINR(pkg.originalPrice)}
                    </span>
                  )}
                  <span className="text-xs text-ink-soft font-medium">/ all-inclusive</span>
                </div>

                <ul className="mt-5 space-y-2.5 text-xs text-ink">
                  {pkgBenefits.map((item, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mt-0.5">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-4 border-t border-saffron-100">
                <button
                  type="button"
                  onClick={() => handleSelectPackage(pkg)}
                  className={`w-full py-2.5 sm:py-3 px-4 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all shadow-sm ${
                    isFeatured
                      ? "btn-primary shadow-md hover:shadow-lg"
                      : "bg-saffron-50 text-saffron-900 border border-saffron-300 hover:bg-saffron-500 hover:text-white"
                  }`}
                >
                  Book This Seva
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-saffron-200 bg-saffron-50/50 p-4 text-center text-xs text-ink-soft flex items-center justify-center gap-2">
        <Shield className="h-4 w-4 text-saffron-600" />
        <span>
          Transparent Dakshina Guarantee • Zero hidden platform charges or pandit extortion.
        </span>
      </div>
    </section>
  );
}

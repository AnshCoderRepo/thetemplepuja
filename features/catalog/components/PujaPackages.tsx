"use client";

import { Check, Sparkles, Shield, Flame } from "lucide-react";
import { useBookingModal } from "@/components/providers";
import type { Pooja } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { trackBookingStart } from "@/lib/meta-pixel";
import { trackBookingCtaClick } from "@/lib/gtag";

interface PujaPackagesProps {
  pooja: Pooja;
  pujaTitle: string;
}

export default function PujaPackages({ pooja, pujaTitle }: PujaPackagesProps) {
  const { openBooking } = useBookingModal();

  const handleSelectPackage = (packageId?: string) => {
    trackBookingStart({
      content_name: pooja.title,
      content_ids: [pooja.slug],
      value: pooja.price,
      currency: "INR",
    });
    trackBookingCtaClick({
      slug: pooja.slug,
      title: pooja.title,
      location: packageId || "Standard Package",
    });
    openBooking(pooja.slug);
  };

  // Generate sensible multi-tier packages if custom packages are not set
  const rawPackages = pooja.packages && pooja.packages.length > 0 ? pooja.packages : null;

  const defaultTiers = [
    {
      id: "individual-sankalp",
      name: "Individual Gotra Sankalp",
      price: pooja.price,
      description: "Dedicated sankalp for 1 devotee with name & gotra by the Shastri ji.",
      benefits: [
        "Single Devotee Gotra & Name Sankalp",
        "Full Mantra Japa & Mukhya Puja",
        "HD Video Recording of the ceremony",
        "Blessed Consecrated Prasad sent to home",
      ],
      isPopular: false,
    },
    {
      id: "family-havan-seva",
      name: "Family Havan Seva",
      price: Math.round(pooja.price * 1.8),
      description: "Complete family gotra sankalp with sacred havan and special prasad.",
      benefits: [
        "Up to 6 Family Members Gotra & Names in Sankalp",
        "Vedic Havan with Pure Cow Ghee & Sacred Samagri",
        "Live Streaming / HD Ceremony Video",
        "Grand Blessed Prasad Box (Maha Prasad + Raksha Sutra)",
        "Priority Pandit Coordination Support",
      ],
      isPopular: true,
    },
    {
      id: "sampoorna-maha-seva",
      name: "Sampoorna Maha Seva",
      price: Math.round(pooja.price * 3.2),
      description: "Grand ritual including special chadhava, brahmin bhojan & complete archana.",
      benefits: [
        "Comprehensive Family Sankalp & Archana",
        "Extended Mantra Japa with Multiple Brahmins",
        "Brahmin Bhojan & Dakshina on your behalf",
        "Grand Sanctified Prasad + Blessed Deity Idol / Coin",
        "Dedicated VIP Live Broadcast & Coordination",
      ],
      isPopular: false,
    },
  ];

  const packagesToDisplay = rawPackages || defaultTiers;

  return (
    <section id="packages" className="scroll-mt-24 space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-100 border border-saffron-300 px-3.5 py-1 text-xs font-bold text-saffron-950 uppercase tracking-wider">
          <Sparkles className="h-3.5 w-3.5 text-saffron-600" />
          Transparent Pricing & Seva Tiers
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Choose Your {pujaTitle} Seva Package
        </h2>
        <p className="text-xs sm:text-sm text-ink-soft">
          All packages include verified Vedic Brahmins, pure A2 ghee samagri, and sanctified prasad delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {packagesToDisplay.map((pkg, idx) => {
          const isFeatured = pkg.isPopular || idx === 1;
          const pkgBenefits = pkg.benefits && pkg.benefits.length > 0 ? pkg.benefits : [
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
                  ? "border-2 border-saffron-500 bg-gradient-to-b from-white via-saffron-50/30 to-amber-50/20 shadow-glow scale-[1.02] z-10"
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
                  {pkg.name}
                </h3>
                <p className="mt-1 text-xs text-ink-soft min-h-[32px]">
                  {pkg.description}
                </p>

                <div className="mt-4 flex items-baseline gap-1 border-b border-saffron-100 pb-4">
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-950">
                    {formatINR(pkg.price)}
                  </span>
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
                  onClick={() => handleSelectPackage(pkg.id)}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-sm transition-all shadow-sm ${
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

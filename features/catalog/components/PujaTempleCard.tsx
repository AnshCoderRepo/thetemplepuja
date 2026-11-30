import Link from "next/link";
import Image from "next/image";
import { MapPin, Landmark, ArrowRight, ShieldCheck, Home } from "lucide-react";
import type { Pooja, Temple } from "@/lib/data";

interface PujaTempleCardProps {
  pooja: Pooja;
  temple?: Temple | null;
}

export default function PujaTempleCard({ pooja, temple }: PujaTempleCardProps) {
  const isHome = pooja.type === "home";

  if (isHome) {
    return (
      <div className="rounded-3xl border border-saffron-200/90 bg-gradient-to-br from-emerald-50/50 via-white to-saffron-50/30 p-6 sm:p-8 shadow-card space-y-4">
        <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wider">
          <Home className="h-4 w-4 text-emerald-600" />
          <span>Doorstep Vedic Ceremony</span>
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          In-Person Devotee Doorstep Seva
        </h2>
        <p className="text-sm text-ink-soft leading-relaxed max-w-3xl">
          This sacred ritual is performed directly at your residence, office, or designated venue. A certified, verified Vedic Purohit arrives at your doorstep equipped with all necessary authentic herbs, sacred samagri, and yantra setups.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="rounded-xl border border-emerald-200/80 bg-white p-3 text-xs text-ink font-medium shadow-2xs">
            ✨ Verified Shastri Ji at your location
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-white p-3 text-xs text-ink font-medium shadow-2xs">
            🌿 100% Pure Vedic Samagri arranged
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-white p-3 text-xs text-ink font-medium shadow-2xs">
            🕉️ Complete Family Havan & Veda Path
          </div>
        </div>
      </div>
    );
  }

  if (!temple) return null;

  return (
    <div className="rounded-3xl border border-saffron-200/90 bg-white p-6 sm:p-8 shadow-card space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-saffron-800 font-bold text-xs uppercase tracking-wider">
          <Landmark className="h-4 w-4 text-saffron-600" />
          <span>Sacred Temple Sanctum</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-2.5 py-0.5 text-xs font-semibold text-saffron-900">
          <MapPin className="h-3 w-3 text-saffron-600" />
          {temple.city}, {temple.state}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Temple Image */}
        <div className="md:col-span-4 relative aspect-[16/10] md:aspect-[4/3] w-full overflow-hidden rounded-2xl border border-saffron-100 shadow-2xs bg-slate-900">
          <Image
            src={temple.image || "/logo.jpeg"}
            alt={temple.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 300px"
          />
        </div>

        {/* Temple Info */}
        <div className="md:col-span-8 space-y-3">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {temple.name}
          </h2>
          <p className="text-xs sm:text-sm text-ink-soft leading-relaxed line-clamp-3">
            {temple.description}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-ink">
            <span><strong>Principal Deity:</strong> {temple.deity}</span>
            {temple.timings && <span><strong>Timings:</strong> {temple.timings}</span>}
          </div>
          <div className="pt-2">
            <Link
              href={`/temples/${temple.slug}`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-saffron-700 hover:text-saffron-800 transition-colors"
            >
              <span>Explore Temple History & All Pujas</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

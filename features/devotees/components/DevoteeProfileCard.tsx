"use client";

import { useEffect, useState } from "react";
import {
  Camera,
  ChevronRight,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { UserProfile } from "@/lib/storage";
import { formatINR } from "@/lib/format";
import { useI18n } from "@/components/providers";
import { getProfileCopy } from "../i18n/profileCopy";

interface DevoteeProfileCardProps {
  profile: UserProfile;
  onEditProfile?: () => void;
  onOpenWallet?: () => void;
  onSignOut?: () => void;
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "D"
  );
}

export default function DevoteeProfileCard({
  profile,
  onEditProfile,
  onOpenWallet,
}: DevoteeProfileCardProps) {
  const { locale } = useI18n();
  const copy = getProfileCopy(locale);
  const [imgError, setImgError] = useState(false);
  const walletBalance = profile.walletBalance ?? 0;

  useEffect(() => {
    setImgError(false);
  }, [profile.photoUrl]);

  return (
    <section
      aria-label="Devotee Account Identity"
      className="rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-6 shadow-xs"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Avatar + Name + Contact & Sankalp Summary */}
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="relative shrink-0">
            <span className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center overflow-hidden rounded-full border border-stone-200 bg-saffron-600 text-lg font-bold text-white">
              {profile.photoUrl && !imgError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.photoUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials(profile.name)
              )}
            </span>
            {onEditProfile && (
              <button
                type="button"
                onClick={onEditProfile}
                title={copy.card.changePhotoLabel}
                aria-label={copy.card.changePhotoLabel}
                className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 shadow-xs hover:bg-stone-50 hover:text-saffron-700 transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-stone-900 truncate">
                {profile.name}
              </h1>
              {onEditProfile && (
                <button
                  type="button"
                  onClick={onEditProfile}
                  aria-label={copy.card.editProfile}
                  className="inline-flex items-center gap-1 text-xs font-medium text-saffron-700 hover:text-saffron-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Pencil className="h-3 w-3 shrink-0" />
                  <span>{copy.card.editProfile}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600">
              {profile.phone ? (
                <span className="inline-flex items-center gap-1 font-medium text-stone-800 whitespace-nowrap">
                  <Phone className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                  +91 {profile.phone}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onEditProfile}
                  className="inline-flex items-center gap-1 font-semibold text-saffron-700 hover:underline whitespace-nowrap cursor-pointer"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  {copy.card.addWhatsApp}
                </button>
              )}

              {profile.email && (
                <span className="inline-flex items-center gap-1 max-w-[220px] sm:max-w-xs text-stone-500 min-w-0">
                  <Mail className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                  <span className="truncate">{profile.email}</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-stone-500">
              <button
                type="button"
                onClick={onEditProfile}
                className="inline-flex items-center gap-1 hover:text-stone-800 whitespace-nowrap transition-colors cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-saffron-600 shrink-0" />
                <span>
                  {copy.card.gotraLabel}{" "}
                  <strong className="font-medium text-stone-700">
                    {profile.gotra || copy.card.notSet}
                  </strong>
                </span>
              </button>
              <span className="text-stone-300" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={onEditProfile}
                className="inline-flex items-center gap-1 hover:text-stone-800 whitespace-nowrap transition-colors cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                <span>{profile.city || copy.card.addCity}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Clean Sacred Wallet Summary Block */}
        <button
          type="button"
          onClick={onOpenWallet}
          className="flex items-center justify-between gap-4 rounded-xl border border-stone-200 bg-stone-50/80 px-4 py-3 text-left transition-colors hover:border-saffron-300 hover:bg-amber-50/40 shrink-0 cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-saffron-700 shrink-0">
              <Wallet className="h-4 w-4" />
            </span>
            <div>
              <span className="block text-[11px] font-medium text-stone-500 whitespace-nowrap">
                {copy.card.walletLabel}
              </span>
              <span className="block text-base sm:text-lg font-bold tabular-nums text-stone-900 leading-tight whitespace-nowrap">
                {formatINR(walletBalance)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 whitespace-nowrap">
            <span>{copy.card.cashbackBadge}</span>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
          </div>
        </button>
      </div>
    </section>
  );
}

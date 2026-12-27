"use client";

import Link from "next/link";
import { LogIn, Search, UserRound } from "lucide-react";
import { useI18n } from "@/components/providers";
import { getProfileCopy } from "../i18n/profileCopy";

interface DevoteeLookupGateProps {
  inputPhone: string;
  onPhoneChange: (phone: string) => void;
  notFound: boolean;
  onLookup: (phone: string) => void;
  inputCls: string;
}

export default function DevoteeLookupGate({
  inputPhone,
  onPhoneChange,
  notFound,
  onLookup,
  inputCls,
}: DevoteeLookupGateProps) {
  const { locale } = useI18n();
  const copy = getProfileCopy(locale);

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 text-center shadow-xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-700">
        <UserRound className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
        {copy.gate.title}
      </h1>
      <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-stone-500">
        {copy.gate.subtitle}
      </p>

      <div className="mt-5">
        <Link href="/login" className="btn-primary !w-full justify-center !py-3">
          <LogIn className="h-4 w-4" />
          <span>{copy.gate.googleCta}</span>
        </Link>
      </div>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-stone-200" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
          {copy.gate.orPhoneLookup}
        </span>
        <div className="h-px flex-1 bg-stone-200" />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onLookup(inputPhone);
        }}
        className="space-y-3"
      >
        <input
          value={inputPhone}
          onChange={(e) =>
            onPhoneChange(e.target.value.replace(/\D/g, "").slice(0, 10))
          }
          placeholder={copy.gate.phonePlaceholder}
          inputMode="numeric"
          className={`${inputCls} text-center font-mono tracking-widest`}
        />
        {notFound && (
          <p className="text-xs font-medium text-red-600">
            {copy.gate.notFound}
          </p>
        )}
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer"
        >
          <Search className="h-4 w-4" />
          {copy.gate.lookupBtn}
        </button>
      </form>

      <Link
        href="/puja"
        className="mt-5 inline-block text-xs font-medium text-saffron-700 transition-colors hover:underline"
      >
        {copy.gate.exploreLink}
      </Link>
    </div>
  );
}

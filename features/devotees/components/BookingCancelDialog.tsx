"use client";

import { useI18n } from "@/components/providers";
import { getProfileCopy } from "../i18n/profileCopy";

interface BookingCancelDialogProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export default function BookingCancelDialog({
  onConfirm,
  onCancel,
}: BookingCancelDialogProps) {
  const { locale } = useI18n();
  const copy = getProfileCopy(locale).bookings.cancelDialog;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3">
      <p className="text-xs font-medium text-red-800">
        {copy.message}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 cursor-pointer"
        >
          {copy.confirmBtn}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 cursor-pointer"
        >
          {copy.keepBtn}
        </button>
      </div>
    </div>
  );
}

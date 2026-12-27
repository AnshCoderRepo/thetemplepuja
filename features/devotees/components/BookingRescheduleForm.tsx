"use client";

import { CalendarClock } from "lucide-react";
import type { BookingRecord } from "@/lib/storage";
import { useI18n } from "@/components/providers";
import { getProfileCopy } from "../i18n/profileCopy";

interface BookingRescheduleFormProps {
  booking: BookingRecord;
  reschedDate: string;
  onDateChange: (val: string) => void;
  reschedTime: string;
  onTimeChange: (val: string) => void;
  reschedMsg: { ok: boolean; text: string } | null;
  onSave: () => void;
  onCancel: () => void;
  inputCls: string;
}

export default function BookingRescheduleForm({
  booking: b,
  reschedDate,
  onDateChange,
  reschedTime,
  onTimeChange,
  reschedMsg,
  onSave,
  onCancel,
  inputCls,
}: BookingRescheduleFormProps) {
  const { locale } = useI18n();
  const copy = getProfileCopy(locale).bookings.rescheduleForm;

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/70 px-4 py-4">
      <p className="text-xs font-semibold text-stone-900">
        {copy.title}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-stone-500">
        {b.eventDateISO ? copy.eventHint : copy.regularHint}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-stone-600">
            {copy.newDate}
          </label>
          <input
            type="date"
            min={new Date().toLocaleDateString("en-CA")}
            value={reschedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-medium text-stone-600">
            {copy.newTime}
          </label>
          <input
            value={reschedTime}
            onChange={(e) => onTimeChange(e.target.value)}
            placeholder={copy.timePlaceholder}
            className={inputCls}
          />
        </div>
      </div>
      {reschedMsg && (
        <p
          className={`mt-2.5 text-xs font-medium ${
            reschedMsg.ok ? "text-emerald-700" : "text-red-600"
          }`}
        >
          {reschedMsg.text}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 rounded-lg bg-saffron-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-saffron-700 cursor-pointer"
        >
          <CalendarClock className="h-3.5 w-3.5" />
          {copy.saveBtn}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 cursor-pointer"
        >
          {copy.keepBtn}
        </button>
      </div>
    </div>
  );
}

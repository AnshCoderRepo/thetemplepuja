"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CalendarDays,
  ExternalLink,
  FileText,
  Landmark,
  Play,
  UserRound,
  Video,
  X,
  XCircle,
} from "lucide-react";
import type { BookingRecord, CustomerMediaRecord, UserProfile } from "@/lib/storage";
import { formatINR } from "@/lib/format";
import { useI18n } from "@/components/providers";
import { getProfileCopy } from "../i18n/profileCopy";
import BookingCancelDialog from "./BookingCancelDialog";
import BookingRescheduleForm from "./BookingRescheduleForm";

import { buildYouTubeEmbedUrl, buildYouTubeWatchUrl } from "@/lib/gallery-types";

function getYouTubeEmbedUrl(url: string): string | null {
  return buildYouTubeEmbedUrl(url, { autoplay: true });
}

interface DevoteeBookingsListProps {
  profile: UserProfile;
  reschedId: string | null;
  reschedDate: string;
  onDateChange: (val: string) => void;
  reschedTime: string;
  onTimeChange: (val: string) => void;
  reschedMsg: { ok: boolean; text: string } | null;
  onOpenReschedule: (b: BookingRecord) => void;
  onSaveReschedule: (b: BookingRecord) => void;
  onCloseReschedule: () => void;
  confirmCancelId: string | null;
  onPromptCancel: (id: string) => void;
  onConfirmCancel: (id: string) => void;
  onDismissCancel: () => void;
  inputCls: string;
  onRefresh?: () => void;
}

const statusStyles: Record<string, string> = {
  confirmed: "border border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border border-red-200 bg-red-50 text-red-600",
  rescheduled: "border border-amber-200 bg-amber-50 text-amber-800",
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function DevoteeBookingsList({
  profile,
  reschedId,
  reschedDate,
  onDateChange,
  reschedTime,
  onTimeChange,
  reschedMsg,
  onOpenReschedule,
  onSaveReschedule,
  onCloseReschedule,
  confirmCancelId,
  onPromptCancel,
  onConfirmCancel,
  onDismissCancel,
  inputCls,
  onRefresh,
}: DevoteeBookingsListProps) {
  const { locale } = useI18n();
  const copy = getProfileCopy(locale).bookings;
  const [activeVideoPlayer, setActiveVideoPlayer] = useState<CustomerMediaRecord | null>(null);
  const [addVideoBooking, setAddVideoBooking] = useState<BookingRecord | null>(null);
  const [formUrl, setFormUrl] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [isSavingVideo, setIsSavingVideo] = useState(false);
  const [saveVideoErr, setSaveVideoErr] = useState("");
  const [saveVideoSuccess, setSaveVideoSuccess] = useState("");

  const handleOpenAddVideo = (b: BookingRecord) => {
    setAddVideoBooking(b);
    setFormTitle(`${b.poojaTitle} ${copy.addVideoModal.titleSuffix}`);
    setFormUrl("");
    setFormDesc("");
    setSaveVideoErr("");
    setSaveVideoSuccess("");
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addVideoBooking) return;
    setSaveVideoErr("");
    setSaveVideoSuccess("");

    if (!formUrl.trim() || !formTitle.trim()) {
      setSaveVideoErr(copy.addVideoModal.missingErr);
      return;
    }

    setIsSavingVideo(true);
    try {
      const res = await fetch("/api/devotee/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: profile.phone,
          userId: profile.id,
          bookingId: addVideoBooking.bookingId,
          media: {
            title: formTitle.trim(),
            url: formUrl.trim(),
            description: formDesc.trim() || undefined,
            poojaTitle: addVideoBooking.poojaTitle,
            bookingId: addVideoBooking.bookingId,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      setIsSavingVideo(false);

      if (res.ok && data.ok) {
        setSaveVideoSuccess(copy.addVideoModal.successMsg);
        onRefresh?.();
        setTimeout(() => {
          setAddVideoBooking(null);
          setSaveVideoSuccess("");
        }, 1400);
      } else {
        setSaveVideoErr(data.error || copy.addVideoModal.failErr);
      }
    } catch {
      setIsSavingVideo(false);
      setSaveVideoErr(copy.addVideoModal.networkErr);
    }
  };

  const handleDeleteVideo = async (mediaId: string) => {
    if (!confirm(copy.confirmDeleteVideo)) return;
    try {
      const res = await fetch("/api/devotee/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          phone: profile.phone,
          userId: profile.id,
          mediaId,
        }),
      });
      if (res.ok) {
        onRefresh?.();
      }
    } catch {
      // ignore
    }
  };

  const sortedBookings = [...(profile.bookings || [])].sort((a, b) =>
    (b.createdAt || "").localeCompare(a.createdAt || "")
  );

  if (sortedBookings.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200/90 bg-white p-8 sm:p-10 text-center shadow-xs">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-500">
          <CalendarDays className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-stone-900">
          {copy.emptyTitle}
        </h3>
        <p className="mt-1 text-xs text-stone-500">
          {copy.emptySubtitle}
        </p>
        <Link href="/puja" className="btn-primary mt-5">
          {copy.browsePujas}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sortedBookings.map((b, idx) => {
        // Find videos attached to this booking or profile videos tagged with this bookingId
        const bookingVideos = [
          ...(b.videos || []),
          ...(profile.videos || []).filter((v) => v.bookingId === b.bookingId),
        ].filter((v, vIdx, arr) => arr.findIndex((x) => x.id === v.id) === vIdx);

        return (
          <article
            key={`${b.bookingId || "booking"}-${idx}`}
            className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs transition-colors hover:border-stone-300"
          >
            <div className="flex flex-col gap-3 border-b border-stone-100 p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[11px] font-semibold text-stone-500">
                    #{b.bookingId}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold capitalize ${
                      statusStyles[b.status] ?? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {copy.status[b.status as keyof typeof copy.status] || b.status}
                  </span>
                </div>
                <h4
                  title={b.poojaTitle}
                  className="text-sm sm:text-base font-bold text-stone-900 truncate"
                >
                  {b.poojaTitle}
                </h4>
                <p className="text-xs text-stone-500 truncate">
                  {b.date} · {b.time}
                </p>
              </div>
              <div className="flex items-baseline justify-between sm:flex-col sm:items-end gap-1 shrink-0">
                <span
                  className={`text-lg sm:text-xl font-bold tabular-nums ${
                    b.status === "cancelled"
                      ? "text-stone-400 line-through"
                      : "text-stone-900"
                  }`}
                >
                  {formatINR(b.amount)}
                </span>
                <span className="text-[11px] text-stone-400">
                  {copy.bookedOn} {formatDate(b.createdAt)}
                </span>
              </div>
            </div>

            {/* Clean Metadata Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-4 sm:px-5 py-2.5 text-xs text-stone-600 bg-stone-50/70">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                {b.panditName}
              </span>
              {b.templeName && (
                <span className="inline-flex items-center gap-1.5">
                  <Landmark className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                  {b.templeName}
                </span>
              )}
              {b.status === "rescheduled" &&
                b.previousDate &&
                !b.previousDate.startsWith("To be") && (
                  <span className="font-medium text-amber-700">
                    {copy.movedFrom} {b.previousDate}
                    {b.previousTime && b.previousTime !== "—" ? ` · ${b.previousTime}` : ""}
                  </span>
                )}
              {b.addonCount > 0 && (
                <span>
                  {b.addonCount} {b.addonCount > 1 ? copy.addonPlural : copy.addonSingular}
                </span>
              )}
              {b.couponCode && (
                <span className="font-mono font-medium text-emerald-700">
                  {b.couponCode}
                </span>
              )}
              {b.discount > 0 && (
                <span className="font-medium text-emerald-700">
                  {copy.saved} {formatINR(b.discount)}
                </span>
              )}
              {(b.walletUsed ?? 0) > 0 && (
                <span className="rounded border border-stone-200 bg-white px-2 py-0.5 text-[10.5px] font-medium text-stone-700">
                  {copy.walletUsed} −{formatINR(b.walletUsed!)}
                </span>
              )}
              {(b.cashbackEarned ?? 0) > 0 && (
                <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700">
                  +{formatINR(b.cashbackEarned!)} {copy.cashback}
                </span>
              )}
            </div>

            {/* Attached Ceremony Videos */}
            {bookingVideos.length > 0 && (
              <div className="border-t border-stone-100 bg-stone-50/40 px-4 sm:px-5 py-3.5 space-y-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                  <Video className="h-3.5 w-3.5 text-saffron-600" />
                  {copy.recordingsHeading} ({bookingVideos.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {bookingVideos.map((vid) => (
                    <div
                      key={vid.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-900 truncate">
                          {vid.title}
                        </p>
                        <span className="text-[11px] text-stone-400">
                          {vid.uploadedAt ? formatDate(vid.uploadedAt) : "Sacred Seva"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveVideoPlayer(vid)}
                          className="inline-flex items-center gap-1 rounded-lg bg-saffron-600 hover:bg-saffron-700 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors cursor-pointer"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          {copy.watch}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideo(vid.id)}
                          title="Remove video link"
                          className="text-stone-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Unified Card Actions Footer */}
            <div className="border-t border-stone-100 px-4 sm:px-5 py-3">
              {reschedId === b.bookingId ? (
                <BookingRescheduleForm
                  booking={b}
                  reschedDate={reschedDate}
                  onDateChange={onDateChange}
                  reschedTime={reschedTime}
                  onTimeChange={onTimeChange}
                  reschedMsg={reschedMsg}
                  onSave={() => onSaveReschedule(b)}
                  onCancel={onCloseReschedule}
                  inputCls={inputCls}
                />
              ) : confirmCancelId === b.bookingId ? (
                <BookingCancelDialog
                  onConfirm={() => onConfirmCancel(b.bookingId)}
                  onCancel={onDismissCancel}
                />
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {(() => {
                    const receiptPhone = b.contactPhone || profile.phone;
                    return (
                      <Link
                        href={`/booking/${b.bookingId}${
                          receiptPhone
                            ? `?phone=${encodeURIComponent(receiptPhone)}`
                            : ""
                        }`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 whitespace-nowrap transition-colors hover:bg-stone-50"
                      >
                        <FileText className="h-3.5 w-3.5 text-stone-500 shrink-0" />
                        {copy.receipt}
                      </Link>
                    );
                  })()}

                  {(b.status === "confirmed" || b.status === "rescheduled") && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenAddVideo(b)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 whitespace-nowrap transition-colors hover:bg-stone-50 cursor-pointer"
                      >
                        <Video className="h-3.5 w-3.5 text-stone-500 shrink-0" />
                        {copy.addVideo}
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenReschedule(b)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 whitespace-nowrap transition-colors hover:bg-stone-50 cursor-pointer"
                      >
                        <CalendarClock className="h-3.5 w-3.5 text-stone-500 shrink-0" />
                        {copy.reschedule}
                      </button>

                      <button
                        type="button"
                        onClick={() => onPromptCancel(b.bookingId)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 whitespace-nowrap transition-colors hover:bg-red-50 cursor-pointer sm:ml-auto"
                      >
                        <XCircle className="h-3.5 w-3.5 shrink-0" />
                        {copy.cancel}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </article>
        );
      })}

      {/* Active Video Player Modal */}
      {activeVideoPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div
            className="fixed inset-0"
            onClick={() => setActiveVideoPlayer(null)}
          />
          <div className="relative w-full max-w-3xl rounded-2xl bg-white overflow-hidden shadow-2xl z-10 border border-stone-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 sm:px-6 py-4 text-stone-900">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-700">
                  <Video className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base truncate">
                    {activeVideoPlayer.title}
                  </h3>
                  {activeVideoPlayer.poojaTitle && (
                    <p className="text-xs text-stone-500 truncate">
                      {activeVideoPlayer.poojaTitle}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoPlayer(null)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors cursor-pointer"
                aria-label="Close video player"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Video Player Display */}
            <div className="p-3 sm:p-6 bg-slate-950">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-inner flex items-center justify-center">
                {getYouTubeEmbedUrl(activeVideoPlayer.url) ? (
                  <div className="relative w-full h-full aspect-video flex flex-col justify-between">
                    <div className="relative flex-1 w-full h-full min-h-[220px]">
                      <iframe
                        src={getYouTubeEmbedUrl(activeVideoPlayer.url)!}
                        title={activeVideoPlayer.title}
                        className="absolute inset-0 h-full w-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>
                    <div className="bg-slate-900/90 border-t border-white/10 px-3 py-1.5 flex items-center justify-between text-[11px] text-slate-300 shrink-0">
                      <span>{copy.videoModal.notPlaying}</span>
                      <a
                        href={buildYouTubeWatchUrl(activeVideoPlayer.url) || activeVideoPlayer.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 font-semibold"
                      >
                        <span>{copy.videoModal.openYoutube}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ) : activeVideoPlayer.url.match(/\.(mp4|webm|ogg)$/i) ? (
                  <video
                    src={activeVideoPlayer.url}
                    controls
                    autoPlay
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="text-center p-6 text-white space-y-3">
                    <p className="text-sm text-slate-300">
                      {copy.videoModal.opensExternal}
                    </p>
                    <a
                      href={activeVideoPlayer.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 px-5 py-2.5 text-sm font-bold text-white shadow-soft hover:from-saffron-600 hover:to-saffron-700 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                      {copy.videoModal.watchFullscreen}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Description & Action Bar */}
            <div className="p-5 sm:p-6 bg-white space-y-3 border-t border-saffron-100">
              {activeVideoPlayer.description && (
                <div className="rounded-xl bg-saffron-50/70 p-3.5 border border-saffron-100 text-xs text-ink-soft leading-relaxed">
                  <span className="font-bold text-ink block mb-0.5">{copy.videoModal.notesHeading}</span>
                  {activeVideoPlayer.description}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-soft pt-1">
                <a
                  href={activeVideoPlayer.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-saffron-600 hover:text-saffron-700 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> {copy.videoModal.openDirect}
                </a>
                <button
                  type="button"
                  onClick={() => setActiveVideoPlayer(null)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-2 font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  {copy.videoModal.closePlayer}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Video Link Modal Form */}
      {addVideoBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div
            className="fixed inset-0"
            onClick={() => setAddVideoBooking(null)}
          />
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl z-10 border border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-700">
                  <Video className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-bold text-stone-900 text-base">
                    {copy.addVideoModal.heading}
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    {addVideoBooking.poojaTitle} · Ref {addVideoBooking.bookingId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddVideoBooking(null)}
                className="text-stone-400 hover:text-stone-700 transition-colors p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVideo} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  {copy.addVideoModal.urlLabel} <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder={copy.addVideoModal.urlPlaceholder}
                  value={formUrl}
                  onChange={(e) => setFormUrl(e.target.value)}
                  className="w-full rounded-xl border border-saffron-200 px-3.5 py-2.5 text-xs text-ink outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                />
                <p className="mt-1 text-[10px] text-ink-soft">
                  {copy.addVideoModal.urlHint}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  {copy.addVideoModal.titleLabel} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full rounded-xl border border-saffron-200 px-3.5 py-2.5 text-xs text-ink outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  {copy.addVideoModal.notesLabel}
                </label>
                <textarea
                  rows={2}
                  placeholder={copy.addVideoModal.notesPlaceholder}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full rounded-xl border border-saffron-200 px-3.5 py-2 text-xs text-ink outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200 resize-none"
                />
              </div>

              {saveVideoErr && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-700">
                  {saveVideoErr}
                </div>
              )}

              {saveVideoSuccess && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs font-medium text-emerald-700">
                  {saveVideoSuccess}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setAddVideoBooking(null)}
                  className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer"
                >
                  {copy.addVideoModal.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={isSavingVideo}
                  className="rounded-lg bg-saffron-600 px-5 py-2 text-xs font-semibold text-white hover:bg-saffron-700 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isSavingVideo ? copy.addVideoModal.saving : copy.addVideoModal.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

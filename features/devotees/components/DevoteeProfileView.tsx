"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  Camera,
  CheckCircle,
  ChevronRight,
  LogOut,
  Play,
  Sparkles,
  Star,
  Trash2,
  UserRound,
  Video,
  Wallet,
} from "lucide-react";
import { cancelBookingRemote, rescheduleBookingRemote } from "@/features/bookings";
import {
  fetchCurrentDevotee,
  fetchUserByPhone,
  logoutCurrentDevotee,
  updateCurrentDevoteeProfile,
} from "../api/devoteeApi";
import {
  getDevoteePhone,
  type BookingRecord,
  type UserProfile,
} from "@/lib/storage";
import { formatINR } from "@/lib/format";
import { ContinueBookingSection } from "@/components/common";
import { useI18n } from "@/components/providers";
import { getProfileCopy } from "../i18n/profileCopy";
import DevoteeBookingsList from "./DevoteeBookingsList";
import DevoteeLookupGate from "./DevoteeLookupGate";
import DevoteeProfileCard from "./DevoteeProfileCard";

const inputCls =
  "w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-saffron-600 focus:ring-1 focus:ring-saffron-600";

type ProfileTab = "bookings" | "wallet" | "videos" | "settings";

const PROFILE_ICON_PRESETS = [
  { key: "om" as const, src: "/avatars/om.svg" },
  { key: "diya" as const, src: "/avatars/diya.svg" },
  { key: "lotus" as const, src: "/avatars/lotus.svg" },
  { key: "kalash" as const, src: "/avatars/kalash.svg" },
  { key: "temple" as const, src: "/avatars/temple.svg" },
  { key: "yantra" as const, src: "/avatars/yantra.svg" },
] as const;

async function resizeAvatarFile(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read image"));
      el.src = objectUrl;
    });
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");

    const minSide = Math.min(img.naturalWidth || size, img.naturalHeight || size);
    const sx = ((img.naturalWidth || size) - minSide) / 2;
    const sy = ((img.naturalHeight || size) - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function displayDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function DevoteeProfileView() {
  const router = useRouter();
  const { locale } = useI18n();
  const copy = getProfileCopy(locale);
  const [mounted, setMounted] = useState(false);
  const [inputPhone, setInputPhone] = useState("");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>("bookings");

  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancelMsg, setCancelMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [reschedId, setReschedId] = useState<string | null>(null);
  const [reschedDate, setReschedDate] = useState("");
  const [reschedTime, setReschedTime] = useState("");
  const [reschedMsg, setReschedMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editGotra, setEditGotra] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editPhotoUrl, setEditPhotoUrl] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [sessionVideos, setSessionVideos] = useState<
    Array<{
      id: string;
      title: string;
      date: string;
      poojaSlug: string;
      poojaTitle?: string;
      description?: string;
      videoUrl: string;
      matchedBookingId?: string;
    }>
  >([]);
  const [feedbackForms, setFeedbackForms] = useState<
    Record<
      string,
      {
        rating: number;
        message: string;
        loading?: boolean;
        submitted?: boolean;
        error?: string;
      }
    >
  >({});

  const loadSessionVideos = async () => {
    try {
      const res = await fetch("/api/devotee/videos");
      if (res.ok) {
        const data = (await res.json()) as {
          success?: boolean;
          videos?: typeof sessionVideos;
        };
        if (data.success && Array.isArray(data.videos)) {
          setSessionVideos(data.videos);
        }
      }
    } catch {
      // ignore
    }
  };

  const syncFormFields = (resolved: UserProfile | null) => {
    if (!resolved) return;
    setEditName(resolved.name || "");
    setEditPhone(resolved.phone || "");
    setEditGotra(resolved.gotra || "");
    setEditCity(resolved.city || "");
    setEditPhotoUrl(resolved.photoUrl || "");
    setPreviewError(false);
  };

  const handleFeedbackSubmit = async (
    videoId: string,
    poojaSlug: string,
    poojaTitle: string,
    bookingId?: string
  ) => {
    const current = feedbackForms[videoId] || { rating: 5, message: "" };
    const rating = current.rating || 5;
    const message =
      current.message?.trim() || `Blessed ritual experience for ${poojaTitle}.`;

    setFeedbackForms((prev) => ({
      ...prev,
      [videoId]: { ...current, rating, loading: true, error: undefined },
    }));

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile?.name || "Devotee",
          phone: profile?.phone || "",
          poojaSlug,
          poojaTitle,
          rating,
          message,
          bookingId,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
      };
      if (res.ok && data.success) {
        setFeedbackForms((prev) => ({
          ...prev,
          [videoId]: { ...current, rating, loading: false, submitted: true },
        }));
      } else {
        setFeedbackForms((prev) => ({
          ...prev,
          [videoId]: {
            ...current,
            rating,
            loading: false,
            error: data.error || copy.videos.reviewErrorFallback,
          },
        }));
      }
    } catch {
      setFeedbackForms((prev) => ({
        ...prev,
        [videoId]: {
          ...current,
          rating,
          loading: false,
          error: copy.videos.reviewNetworkError,
        },
      }));
    }
  };

  const refresh = async (phone?: string) => {
    setCancelMsg(null);
    setReschedMsg(null);
    const cleanPhone = (phone || "").trim();

    // Always prioritize the signed-in devotee session so logged-in users see their
    // own bookings, wallet, and receipts immediately without manually linking a number.
    const me = await fetchCurrentDevotee();
    if (me) {
      setProfile(me);
      setNotFound(false);
      syncFormFields(me);
      void loadSessionVideos();
      return;
    }

    if (cleanPhone) {
      const found = await fetchUserByPhone(cleanPhone);
      setProfile(found ?? null);
      setNotFound(!found);
      syncFormFields(found ?? null);
      void loadSessionVideos();
      return;
    }

    const cachedPhone = getDevoteePhone() || "";
    if (cachedPhone) {
      const cachedUser = await fetchUserByPhone(cachedPhone);
      setProfile(cachedUser ?? null);
      setNotFound(!cachedUser);
      syncFormFields(cachedUser ?? null);
      void loadSessionVideos();
      return;
    }

    setProfile(null);
    setNotFound(false);
    void loadSessionVideos();
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("phone") ?? "";
    const tabParam = params.get("tab");
    if (
      tabParam === "bookings" ||
      tabParam === "wallet" ||
      tabParam === "videos" ||
      tabParam === "settings"
    ) {
      setActiveTab(tabParam);
    }
    void (async () => {
      await refresh(p);
      setMounted(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onAuthOrSessionChanged = () => {
      const params = new URLSearchParams(window.location.search);
      void refresh(params.get("phone") ?? "");
    };
    window.addEventListener("devotee-auth-changed", onAuthOrSessionChanged);
    window.addEventListener("devotee-session-changed", onAuthOrSessionChanged);
    return () => {
      window.removeEventListener("devotee-auth-changed", onAuthOrSessionChanged);
      window.removeEventListener("devotee-session-changed", onAuthOrSessionChanged);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!profile) return;
    const targetId = profile.phone || profile.id;
    const onDevoteeUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ target?: string }>).detail;
      const target = detail?.target;
      if (!target || target === profile.phone || target === profile.id) {
        void refresh(targetId === profile.phone ? profile.phone : "");
      }
    };
    window.addEventListener("devotee-updated", onDevoteeUpdated);
    return () => window.removeEventListener("devotee-updated", onDevoteeUpdated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.phone, profile?.id]);

  const handleCancel = async (bookingId: string) => {
    if (!profile) return;
    const res = await cancelBookingRemote(profile.phone || profile.id, bookingId);
    if (res.ok) {
      await refresh(profile.phone);
      setConfirmCancelId(null);
      setCancelMsg({
        ok: true,
        text: copy.bookings.feedback.cancelledOk,
      });
    } else {
      setConfirmCancelId(null);
      setCancelMsg({
        ok: false,
        text: copy.bookings.feedback.cancelFail,
      });
    }
  };

  const openResched = (b: BookingRecord) => {
    setConfirmCancelId(null);
    setReschedMsg(null);
    setReschedDate("");
    setReschedTime(b.time === "—" ? "" : b.time);
    setReschedId(b.bookingId);
  };

  const handleReschedule = async (b: BookingRecord) => {
    if (!profile) return;
    if (!reschedDate) {
      setReschedMsg({ ok: false, text: copy.bookings.feedback.pickDate });
      return;
    }
    if (!reschedTime.trim()) {
      setReschedMsg({
        ok: false,
        text: copy.bookings.feedback.enterTime,
      });
      return;
    }
    const res = await rescheduleBookingRemote(profile.phone || profile.id, b.bookingId, {
      date: displayDate(reschedDate),
      time: reschedTime.trim(),
      dateISO: b.eventDateISO ? reschedDate : undefined,
    });
    if (res.ok) {
      await refresh(profile.phone);
      setReschedId(null);
      setReschedDate("");
      setReschedTime("");
      setCancelMsg({
        ok: true,
        text: copy.bookings.feedback.reschedOk,
      });
    } else {
      setReschedMsg({
        ok: false,
        text: copy.bookings.feedback.reschedFail,
      });
    }
  };

  const lookup = async (phone: string) => {
    const p = phone.trim();
    if (!/^[6-9]\d{9}$/.test(p)) {
      setNotFound(true);
      setProfile(null);
      return;
    }
    const found = await fetchUserByPhone(p);
    setProfile(found ?? null);
    setNotFound(!found);
    syncFormFields(found ?? null);
  };

  const applyPhotoChange = async (nextPhotoUrl: string, successText: string) => {
    setSaveFeedback(null);
    setPreviewError(false);
    setEditPhotoUrl(nextPhotoUrl);
    setPhotoBusy(true);
    const res = await updateCurrentDevoteeProfile({ photoUrl: nextPhotoUrl });
    setPhotoBusy(false);
    if (!res.ok || !res.user) {
      setSaveFeedback({
        ok: false,
        text: res.error || copy.settings.photoUpdateError,
      });
      return;
    }
    setProfile(res.user);
    syncFormFields(res.user);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("devotee-auth-changed"));
    }
    setSaveFeedback({ ok: true, text: successText });
  };

  const handlePhotoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setSaveFeedback({
        ok: false,
        text: copy.settings.invalidPhotoType,
      });
      return;
    }
    try {
      setPhotoBusy(true);
      const dataUrl = await resizeAvatarFile(file);
      await applyPhotoChange(dataUrl, copy.settings.photoUpdated);
    } catch {
      setPhotoBusy(false);
      setSaveFeedback({
        ok: false,
        text: copy.settings.photoProcessError,
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveFeedback(null);

    const nextName = editName.trim();
    const nextPhone = editPhone.trim();
    const nextGotra = editGotra.trim();
    const nextCity = editCity.trim();
    const nextPhoto = editPhotoUrl.trim();

    const payload: {
      name?: string;
      phone?: string;
      gotra?: string;
      city?: string;
      photoUrl?: string;
    } = {};

    if (nextName && nextName !== (profile?.name || "").trim()) {
      payload.name = nextName;
    }
    if (nextPhone !== (profile?.phone || "").trim() && nextPhone) {
      payload.phone = nextPhone;
    }
    if (nextGotra !== (profile?.gotra || "").trim()) {
      payload.gotra = nextGotra;
    }
    if (nextCity !== (profile?.city || "").trim()) {
      payload.city = nextCity;
    }
    if (nextPhoto !== (profile?.photoUrl || "").trim()) {
      payload.photoUrl = nextPhoto;
    }

    // Even if nothing differs cleanly, still confirm or run partial update without blocking
    setSaveBusy(true);
    const res = await updateCurrentDevoteeProfile(payload);
    setSaveBusy(false);
    if (!res.ok || !res.user) {
      setSaveFeedback({
        ok: false,
        text: res.error || copy.settings.profileUpdateError,
      });
      return;
    }
    setProfile(res.user);
    syncFormFields(res.user);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("devotee-auth-changed"));
    }
    setSaveFeedback({
      ok: true,
      text: copy.settings.profileUpdated,
    });
  };

  const handleSignOut = async () => {
    await logoutCurrentDevotee();
    setProfile(null);
    setNotFound(false);
    router.replace("/login");
    router.refresh();
  };

  if (!mounted) {
    return (
      <div className="container-px mx-auto max-w-5xl space-y-5">
        <div className="h-28 animate-pulse rounded-2xl bg-stone-200/60" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="hidden lg:block h-64 animate-pulse rounded-2xl bg-white/80 lg:col-span-3" />
          <div className="h-64 animate-pulse rounded-2xl bg-white/80 lg:col-span-9" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container-px mx-auto max-w-3xl space-y-6">
        <ContinueBookingSection
          contained={false}
          defaultExpanded={true}
          showAll={true}
        />
        <DevoteeLookupGate
          inputPhone={inputPhone}
          onPhoneChange={setInputPhone}
          notFound={notFound}
          onLookup={lookup}
          inputCls={inputCls}
        />
      </div>
    );
  }

  const videoCount = sessionVideos.length + (profile.videos?.length || 0);
  const walletTransactions = profile.walletTransactions || [];
  const walletBalance = profile.walletBalance ?? 0;

  const menuItems: Array<{
    id: ProfileTab;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    badge: string;
  }> = [
    {
      id: "bookings",
      title: copy.tabs.bookingsTitle,
      subtitle: copy.tabs.bookingsSubtitle,
      icon: CalendarDays,
      badge: `${profile.bookings.length}`,
    },
    {
      id: "wallet",
      title: locale === "en" ? "Sacred Wallet" : copy.tabs.walletTitle,
      subtitle: copy.tabs.walletSubtitle,
      icon: Wallet,
      badge: formatINR(walletBalance),
    },
    {
      id: "videos",
      title: copy.tabs.videosTitle,
      subtitle: copy.tabs.videosSubtitle,
      icon: Video,
      badge: `${videoCount}`,
    },
    {
      id: "settings",
      title: copy.tabs.settingsTitle,
      subtitle: copy.tabs.settingsSubtitle,
      icon: UserRound,
      badge: profile.gotra || copy.tabs.editBadge,
    },
  ];

  return (
    <div className="container-px mx-auto max-w-5xl space-y-5">
      {/* 1. Editorial Account Header */}
      <DevoteeProfileCard
        profile={profile}
        onEditProfile={() => {
          setSaveFeedback(null);
          setActiveTab("settings");
        }}
        onOpenWallet={() => setActiveTab("wallet")}
        onSignOut={handleSignOut}
      />

      {/* Slim Prompt if Google User Has Not Added WhatsApp Number Yet */}
      {!profile.phone && activeTab !== "settings" && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 min-w-0 text-amber-950">
            <AlertCircle className="h-4 w-4 text-amber-700 shrink-0" />
            <span className="font-medium truncate">
              {copy.banner.addPhonePrompt}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className="rounded-lg bg-saffron-600 hover:bg-saffron-700 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap transition-colors shrink-0 cursor-pointer"
          >
            {copy.banner.completeProfile}
          </button>
        </div>
      )}

      {/* 2. Clean Horizontal Underline Tab Bar on Mobile (< lg) */}
      <div
        role="tablist"
        aria-label="Account Sections Mobile"
        className="flex items-center gap-5 overflow-x-auto border-b border-stone-200 px-1 scrollbar-none lg:hidden"
      >
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex shrink-0 items-center gap-1.5 border-b-2 pb-2.5 pt-1 text-xs whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? "border-saffron-600 font-semibold text-stone-900"
                  : "border-transparent font-medium text-stone-500 hover:text-stone-800"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  isActive ? "text-saffron-600" : "text-stone-400"
                }`}
              />
              <span>{item.title}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  isActive
                    ? "bg-saffron-50 text-saffron-800"
                    : "bg-stone-100 text-stone-600"
                }`}
              >
                {item.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Main Split Workspace (Minimalist Left Rail + Content Area) */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Desktop Left Navigation Rail */}
        <aside className="hidden lg:block lg:col-span-3 space-y-4">
          <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs">
            <div
              role="tablist"
              aria-label="Profile Sections"
              className="p-2 space-y-0.5"
            >
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      isActive
                        ? "bg-stone-100 font-semibold text-stone-900"
                        : "font-medium text-stone-600 hover:bg-stone-50 hover:text-stone-900"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? "text-saffron-600" : "text-stone-400"
                        }`}
                      />
                      <span className="truncate">{item.title}</span>
                    </span>
                    <span className="text-[11px] font-medium text-stone-500 whitespace-nowrap shrink-0">
                      {item.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-stone-200/80 p-2 space-y-0.5 text-xs">
              <Link
                href="/puja"
                className="flex items-center justify-between rounded-xl px-3 py-2.5 font-medium text-stone-600 hover:bg-stone-50 hover:text-stone-900 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-stone-400" />
                  {copy.links.explorePujas}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-stone-400" />
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <LogOut className="h-4 w-4" />
                  {copy.links.signOut}
                </span>
              </button>
            </div>
          </div>
        </aside>

        {/* Right Content Workspace */}
        <div className="lg:col-span-9 space-y-5 min-w-0">
          {/* Tab 1: Bookings (My Activity) */}
          {activeTab === "bookings" && (
            <div className="space-y-4">
              {/* Understated Cashback Strip */}
              <div className="rounded-xl border border-stone-200 bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0 text-xs">
                  <Wallet className="h-4 w-4 text-saffron-600 shrink-0" />
                  <span className="font-semibold text-stone-900 whitespace-nowrap">
                    {copy.tabs.walletTitle}: {formatINR(walletBalance)}
                  </span>
                  <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 whitespace-nowrap">
                    {locale === "en" ? "5% Puja Cashback" : copy.wallet.cashbackBadge}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab("wallet")}
                    className="font-medium text-stone-600 hover:text-stone-900 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    {locale === "en" ? "Cashback History" : copy.wallet.cashbackHistory}
                  </button>
                  <span className="text-stone-300" aria-hidden="true">
                    ·
                  </span>
                  <Link
                    href="/puja"
                    className="font-semibold text-saffron-700 hover:text-saffron-800 hover:underline whitespace-nowrap"
                  >
                    {copy.wallet.useOnPuja}
                  </Link>
                </div>
              </div>

              <ContinueBookingSection
                phone={profile.phone}
                contained={false}
                defaultExpanded={true}
                showAll={true}
              />

              {cancelMsg && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium ${
                    cancelMsg.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {cancelMsg.text}
                </div>
              )}

              <DevoteeBookingsList
                profile={profile}
                reschedId={reschedId}
                reschedDate={reschedDate}
                onDateChange={setReschedDate}
                reschedTime={reschedTime}
                onTimeChange={setReschedTime}
                reschedMsg={reschedMsg}
                onOpenReschedule={openResched}
                onSaveReschedule={handleReschedule}
                onCloseReschedule={() => {
                  setReschedId(null);
                  setReschedMsg(null);
                }}
                confirmCancelId={confirmCancelId}
                onPromptCancel={setConfirmCancelId}
                onConfirmCancel={handleCancel}
                onDismissCancel={() => setConfirmCancelId(null)}
                inputCls={inputCls}
                onRefresh={() => refresh(profile.phone)}
              />
            </div>
          )}

          {/* Tab 2: Sacred Wallet */}
          {activeTab === "wallet" && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-medium text-stone-500">
                      {copy.wallet.balanceHeading}
                    </span>
                    <p className="mt-1 text-3xl sm:text-4xl font-bold tabular-nums tracking-tight text-stone-900">
                      {formatINR(walletBalance)}
                    </p>
                    <p className="mt-1.5 text-xs text-stone-500">
                      {copy.wallet.balanceDesc}
                    </p>
                  </div>
                  <Link
                    href="/puja"
                    className="btn-primary !px-4 !py-2.5 text-xs whitespace-nowrap"
                  >
                    {copy.wallet.bookUseWallet}
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 shadow-xs">
                <h2 className="text-sm font-bold text-stone-900 pb-3 border-b border-stone-100">
                  {copy.wallet.ledgerHeading}
                </h2>
                {walletTransactions.length === 0 ? (
                  <div className="py-10 text-center text-xs text-stone-500 space-y-2">
                    <Wallet className="mx-auto h-7 w-7 text-stone-300" />
                    <p>{copy.wallet.emptyLedger}</p>
                  </div>
                ) : (
                  <div className="divide-y divide-stone-100 text-xs">
                    {walletTransactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-stone-900 truncate">
                            {tx.note || copy.wallet.defaultTxNote}
                          </p>
                          <p className="text-[11px] text-stone-400">
                            {new Date(tx.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`font-semibold tabular-nums whitespace-nowrap ${
                              tx.type === "debit"
                                ? "text-rose-600"
                                : "text-emerald-700"
                            }`}
                          >
                            {tx.type === "debit" ? "-" : "+"}
                            {formatINR(tx.amount)}
                          </span>
                          <span className="block text-[10.5px] text-stone-400 tabular-nums whitespace-nowrap">
                            {copy.wallet.balPrefix} {formatINR(tx.balanceAfter)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Ceremony Videos */}
          {activeTab === "videos" && (
            <div className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-stone-100 pb-3">
                <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <Video className="h-4 w-4 text-saffron-600" />
                  {copy.videos.heading}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {copy.videos.subtitle}
                </p>
              </div>

              {videoCount === 0 ? (
                <div className="py-10 text-center text-xs text-stone-500 space-y-2">
                  <Video className="mx-auto h-7 w-7 text-stone-300" />
                  <p>{copy.videos.empty}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {sessionVideos.map((vid) => {
                    const form = feedbackForms[vid.id] || {
                      rating: 5,
                      message: "",
                    };
                    return (
                      <div
                        key={vid.id}
                        className="flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-50/50 p-4 space-y-3"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-stone-900 text-sm">
                              {vid.title}
                            </h3>
                            <span className="rounded border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-medium text-stone-600 whitespace-nowrap shrink-0">
                              {vid.date}
                            </span>
                          </div>
                          {vid.poojaTitle && (
                            <p className="text-saffron-700 text-xs font-medium mt-1">
                              {vid.poojaTitle}
                            </p>
                          )}
                          {vid.description && (
                            <p className="text-xs text-stone-600 mt-1.5 leading-relaxed bg-white p-2.5 rounded-lg border border-stone-200/80">
                              {vid.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between border-t border-stone-200/70 pt-2.5 text-[11px]">
                          <span className="text-stone-500 font-medium">
                            {vid.matchedBookingId
                              ? `Ref: ${vid.matchedBookingId}`
                              : copy.videos.ceremonySession}
                          </span>
                          <a
                            href={vid.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-saffron-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-saffron-700 transition-colors"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            {copy.videos.watch}
                          </a>
                        </div>

                        <div className="border-t border-stone-200/70 pt-3">
                          {form.submitted ? (
                            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-center text-xs font-medium text-emerald-800 flex items-center justify-center gap-1.5">
                              <CheckCircle className="h-4 w-4 text-emerald-600" />
                              <span>{copy.videos.thankYouReview} ({form.rating} ★)</span>
                            </div>
                          ) : (
                            <div className="space-y-2 rounded-lg bg-white p-3 border border-stone-200">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-medium text-stone-700">
                                  {copy.videos.rateCeremony}
                                </span>
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() =>
                                        setFeedbackForms((prev) => ({
                                          ...prev,
                                          [vid.id]: { ...form, rating: star },
                                        }))
                                      }
                                      className="p-0.5 focus:outline-none cursor-pointer"
                                    >
                                      <Star
                                        className={`h-4 w-4 ${
                                          star <= (form.rating || 5)
                                            ? "text-amber-400 fill-amber-400"
                                            : "text-stone-200"
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <input
                                type="text"
                                placeholder={copy.videos.sharePlaceholder}
                                value={form.message || ""}
                                onChange={(e) =>
                                  setFeedbackForms((prev) => ({
                                    ...prev,
                                    [vid.id]: {
                                      ...form,
                                      message: e.target.value,
                                    },
                                  }))
                                }
                                className="w-full rounded-md border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-saffron-500 outline-none"
                              />

                              {form.error && (
                                <p className="text-[10px] text-red-600 font-medium">
                                  {form.error}
                                </p>
                              )}

                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  disabled={form.loading}
                                  onClick={() =>
                                    handleFeedbackSubmit(
                                      vid.id,
                                      vid.poojaSlug,
                                      vid.poojaTitle || vid.title,
                                      vid.matchedBookingId
                                    )
                                  }
                                  className="rounded-md bg-saffron-600 hover:bg-saffron-700 text-white font-semibold text-[11px] px-3 py-1 whitespace-nowrap transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                  {form.loading ? copy.videos.submitting : copy.videos.submitReview}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {profile.videos?.map((vid) => (
                    <div
                      key={vid.id}
                      className="flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-50/50 p-4 space-y-3"
                    >
                      <div>
                        <h3 className="font-semibold text-stone-900 text-sm">{vid.title}</h3>
                        {vid.poojaTitle && (
                          <p className="text-saffron-700 text-xs font-medium mt-0.5">
                            {vid.poojaTitle}
                          </p>
                        )}
                        {vid.description && (
                          <p className="text-xs text-stone-600 mt-1.5 leading-relaxed bg-white p-2.5 rounded-lg border border-stone-200/80">
                            {vid.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between border-t border-stone-200/70 pt-2.5 text-[11px]">
                        <span className="text-stone-500">
                          {vid.bookingId
                            ? `Ref: ${vid.bookingId}`
                            : copy.videos.sacredRecording}
                        </span>
                        <a
                          href={vid.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-saffron-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-saffron-700 transition-colors"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          {copy.videos.watch}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Editable Sankalp & Account Details */}
          {activeTab === "settings" && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-5"
            >
              <div className="border-b border-stone-100 pb-3">
                <h2 className="text-base font-bold text-stone-900">
                  {copy.settings.heading}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {copy.settings.subtitle}
                </p>
              </div>

              {/* Profile Photo & Icon Picker */}
              <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-stone-200 bg-saffron-600 text-base font-bold text-white">
                      {editPhotoUrl && !previewError ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={editPhotoUrl}
                          alt={editName || profile.name}
                          referrerPolicy="no-referrer"
                          onError={() => setPreviewError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        (editName || profile.name || "D").trim()[0]?.toUpperCase() || "D"
                      )}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-stone-900">
                        {copy.settings.photoHeading}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {copy.settings.photoSub}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handlePhotoFileChange}
                      className="hidden"
                      aria-label={copy.settings.uploadPhoto}
                    />
                    <button
                      type="button"
                      disabled={photoBusy}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5 text-stone-500" />
                      {photoBusy ? copy.settings.updatingPhoto : copy.settings.uploadPhoto}
                    </button>

                    {editPhotoUrl && (
                      <button
                        type="button"
                        disabled={photoBusy}
                        onClick={() =>
                          void applyPhotoChange("", copy.settings.photoReverted)
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:text-red-600 hover:border-red-200 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {copy.settings.removePhoto}
                      </button>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-200/70">
                  <p className="text-[11px] font-medium text-stone-500 mb-2">
                    {copy.settings.pickIcon}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {PROFILE_ICON_PRESETS.map((preset) => {
                      const selected = editPhotoUrl === preset.src;
                      const presetLabel = copy.settings.icons[preset.key];
                      return (
                        <button
                          key={preset.src}
                          type="button"
                          disabled={photoBusy}
                          onClick={() =>
                            void applyPhotoChange(
                              preset.src,
                              `${copy.settings.photoIconSetPrefix} ${presetLabel}.`
                            )
                          }
                          title={presetLabel}
                          aria-label={presetLabel}
                          className={`group flex flex-col items-center gap-1 rounded-lg p-1 transition-all cursor-pointer disabled:opacity-50 ${
                            selected
                              ? "bg-white ring-2 ring-saffron-600"
                              : "hover:bg-white/80"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={preset.src}
                            alt={presetLabel}
                            className="h-10 w-10 rounded-full object-cover border border-stone-200"
                          />
                          <span className="text-[10px] font-medium text-stone-600">
                            {presetLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                    {copy.settings.fullName}
                  </label>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder={copy.settings.fullNamePlaceholder}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                    {copy.settings.whatsappMobile}
                  </label>
                  <input
                    value={editPhone}
                    onChange={(e) =>
                      setEditPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    inputMode="numeric"
                    placeholder={copy.settings.whatsappPlaceholder}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                    {copy.settings.gotra}
                  </label>
                  <input
                    value={editGotra}
                    onChange={(e) => setEditGotra(e.target.value)}
                    placeholder={copy.settings.gotraPlaceholder}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                    {copy.settings.city}
                  </label>
                  <input
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    placeholder={copy.settings.cityPlaceholder}
                    className={inputCls}
                  />
                </div>
              </div>

              {saveFeedback && (
                <p
                  className={`rounded-lg px-4 py-2.5 text-xs font-medium ${
                    saveFeedback.ok
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-red-50 text-red-600 border border-red-200"
                  }`}
                >
                  {saveFeedback.text}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-medium text-red-600 whitespace-nowrap hover:bg-red-50 transition-colors cursor-pointer"
                >
                  {copy.links.signOut}
                </button>
                <button
                  type="submit"
                  disabled={saveBusy}
                  className="btn-primary !px-5 !py-2 text-xs whitespace-nowrap disabled:opacity-60"
                >
                  {saveBusy ? copy.settings.saving : copy.settings.saveChanges}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sign Out List */}
      <div className="lg:hidden overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs text-xs">
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-between px-4 py-3.5 font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <LogOut className="h-4 w-4" />
            {copy.links.signOut}
          </span>
          <ChevronRight className="h-4 w-4 text-red-400" />
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { initFirebaseAnalytics, signInWithGooglePopup } from "@/lib/firebase";
import { mergeUserFromServer, type UserProfile } from "@/lib/storage";
import { useI18n } from "@/components/providers";
import { devoteeGoogleAuth } from "../api/authApi";

interface GoogleAuthButtonProps {
  mode?: "login" | "signup";
  extraProfile?: {
    name?: string;
    gotra?: string;
    city?: string;
    phone?: string;
  };
  onSuccess?: (user: UserProfile, isNewUser: boolean) => void;
  className?: string;
}

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.08.73-2.46 1.17-4.23 1.17-3.25 0-6.01-2.2-6.99-5.15H1.01v3.14C3.03 21.17 7.19 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.01 14.01c-.25-.74-.39-1.53-.39-2.34s.14-1.6.39-2.34V6.19H1.01A11.98 11.98 0 0 0 0 11.67c0 1.93.46 3.76 1.01 5.48l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.19 0 3.03 2.83 1.01 6.86l4 3.14c.98-2.95 3.74-5.25 6.99-5.25Z"
      />
    </svg>
  );
}

export default function GoogleAuthButton({
  mode = "login",
  extraProfile,
  onSuccess,
  className = "",
}: GoogleAuthButtonProps) {
  const { locale } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const label =
    mode === "signup"
      ? locale === "hi"
        ? "Google से साइन अप करें"
        : locale === "te"
        ? "Google తో సైన్ అప్ చేయండి"
        : locale === "ta"
        ? "Google மூலம் பதிவு செய்யுங்கள்"
        : "Sign up with Google"
      : locale === "hi"
      ? "Google से जारी रखें"
      : locale === "te"
      ? "Google తో కొనసాగండి"
      : locale === "ta"
      ? "Google மூலம் தொடரவும்"
      : "Continue with Google";

  const connectingLabel =
    locale === "hi"
      ? "Google से जुड़ रहे हैं..."
      : locale === "te"
      ? "Google కు కనెక్ట్ అవుతోంది..."
      : locale === "ta"
      ? "Google உடன் இணைகிறது..."
      : "Connecting to Google...";

  const handleGoogleClick = async () => {
    setError("");
    setBusy(true);
    try {
      void initFirebaseAnalytics();
      const popup = await signInWithGooglePopup();
      if (!popup.ok || !popup.idToken) {
        setError(popup.error || "Google sign-in could not be completed.");
        return;
      }

      const authRes = await devoteeGoogleAuth({
        firebaseIdToken: popup.idToken,
        name: extraProfile?.name?.trim() || popup.user?.displayName || undefined,
        gotra: extraProfile?.gotra?.trim() || undefined,
        city: extraProfile?.city?.trim() || undefined,
        phone: extraProfile?.phone?.trim() || undefined,
      });

      if (!authRes.ok || !authRes.user) {
        setError(authRes.error || "Failed to sign in with Google.");
        return;
      }

      const signedInUser = authRes.user as UserProfile;
      if (signedInUser.phone) {
        mergeUserFromServer(signedInUser);
      }

      if (onSuccess) {
        onSuccess(signedInUser, Boolean(authRes.isNewUser));
        return;
      }

      const target = signedInUser.phone
        ? `/profile?phone=${encodeURIComponent(signedInUser.phone)}`
        : "/profile";
      router.push(target);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-saffron-200 bg-white px-4 py-3 text-sm font-bold text-ink shadow-xs transition-all hover:border-saffron-400 hover:bg-cream focus:outline-none focus:ring-2 focus:ring-saffron-300 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
      >
        <GoogleMark />
        <span>{busy ? connectingLabel : label}</span>
      </button>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

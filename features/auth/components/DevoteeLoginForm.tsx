"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  LogIn,
  Phone,
} from "lucide-react";
import { isValidIndianPhone } from "@/lib/validation";
import { fetchUserByPhone } from "@/lib/api";
import { SITE_CONFIG } from "@/lib/config";
import type { UserProfile } from "@/lib/storage";
import { devoteeLogin } from "../api/authApi";
import GoogleAuthButton from "./GoogleAuthButton";

const inputCls =
  "w-full rounded-xl border border-saffron-100 bg-cream px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink-soft/40 focus:border-saffron-400 focus:bg-white focus:ring-2 focus:ring-saffron-200";

export interface DevoteeLoginFormProps {
  initialPhone?: string;
  title?: string;
  subtitle?: string;
  isModal?: boolean;
  onSuccess?: (user: UserProfile) => void;
  onClose?: () => void;
}

export default function DevoteeLoginForm({
  initialPhone = "",
  title = "Welcome Back, Devotee",
  subtitle,
  isModal = false,
  onSuccess,
  onClose,
}: DevoteeLoginFormProps) {
  const showPhoneOtpLogin = SITE_CONFIG.auth.enablePhoneOtpLogin;
  const effectiveSubtitle =
    subtitle ||
    (showPhoneOtpLogin
      ? "Enter your mobile number and password to manage bookings"
      : "Sign in securely with Google to manage your bookings & receipts");
  const router = useRouter();

  const [phone, setPhone] = useState(initialPhone);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [unactivatedPhone, setUnactivatedPhone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (initialPhone) {
      setPhone(initialPhone);
    }
  }, [initialPhone]);

  const notifyAuthChanged = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("devotee-auth-changed"));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setUnactivatedPhone(null);

    const cleanDigits = phone.trim().replace(/\D/g, "");
    const cleanPhone = cleanDigits.length === 10 ? cleanDigits : cleanDigits.slice(-10);
    if (!isValidIndianPhone(cleanPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setBusy(true);
    const res = await devoteeLogin(cleanPhone, password);
    setBusy(false);

    if (!res.ok) {
      if (res.requireActivation) {
        setUnactivatedPhone(cleanPhone);
      }
      setError(res.error || "Invalid mobile number or password.");
      return;
    }

    const syncedUser = (await fetchUserByPhone(cleanPhone)) || (res.user as UserProfile | undefined);
    notifyAuthChanged();

    if (onSuccess && syncedUser) {
      onSuccess(syncedUser);
      return;
    }

    if (isModal) {
      onClose?.();
      router.refresh();
      return;
    }

    router.push(`/profile?phone=${cleanPhone}`);
  };

  const cleanDigitsForExtra = phone.trim().replace(/\D/g, "").slice(-10);

  return (
    <div
      className={
        isModal
          ? "w-full p-5 sm:p-7"
          : "w-full max-w-md rounded-3xl border border-saffron-100 bg-white p-6 shadow-card sm:p-8"
      }
    >
      <div className="mb-6 text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron-100 text-2xl">
          🙏
        </div>
        <h2 className="font-display text-xl font-bold text-ink">
          {title}
        </h2>
        <p className="mt-1 text-xs text-ink-soft">
          {effectiveSubtitle}
        </p>
      </div>

      {showPhoneOtpLogin && unactivatedPhone && (
        <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-950 shadow-xs">
          <div className="flex items-center gap-2 font-bold text-amber-800">
            <span className="text-base">🔐</span>
            <span>Account Activation Required</span>
          </div>
          <p className="mt-1 text-ink-soft">
            Your account was created via booking/payment but has not been verified yet. Complete quick mobile OTP verification to set your password and access your seva orders.
          </p>
          <div className="mt-3">
            <Link
              href={`/activate?phone=${encodeURIComponent(unactivatedPhone)}`}
              onClick={() => onClose?.()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-600 px-3.5 py-2 font-bold text-white shadow-xs transition-colors hover:bg-saffron-700"
            >
              <span>Activate Account with OTP</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {showPhoneOtpLogin && error && !unactivatedPhone && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {showPhoneOtpLogin && (
        <>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-ink mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-soft/40" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-ink">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  onClick={() => onClose?.()}
                  className="text-[11px] font-semibold text-saffron-600 hover:underline"
                >
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputCls}
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="btn-primary w-full justify-center disabled:opacity-50"
            >
              {busy ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-saffron-100" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
              or
            </span>
            <div className="h-px flex-1 bg-saffron-100" />
          </div>
        </>
      )}

      <GoogleAuthButton
        mode="login"
        extraProfile={cleanDigitsForExtra.length === 10 ? { phone: cleanDigitsForExtra } : undefined}
        onSuccess={(user) => {
          notifyAuthChanged();
          if (onSuccess) {
            onSuccess(user);
            return;
          }
          if (isModal) {
            onClose?.();
            router.refresh();
            return;
          }
          const target = user.phone
            ? `/profile?phone=${encodeURIComponent(user.phone)}`
            : "/profile";
          router.push(target);
          router.refresh();
        }}
      />

      {showPhoneOtpLogin ? (
        <div className="mt-6 border-t border-saffron-100 pt-4 text-center space-y-1.5">
          <p className="text-xs text-ink-soft">
            Paid for a booking?{" "}
            <Link
              href="/activate"
              onClick={() => onClose?.()}
              className="font-bold text-saffron-600 hover:underline"
            >
              Activate Account with OTP
            </Link>
          </p>
          <p className="text-xs text-ink-soft">
            New to templepujasewa?{" "}
            <Link
              href="/signup"
              onClick={() => onClose?.()}
              className="font-bold text-saffron-600 hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>
      ) : (
        <p className="mt-5 text-center text-[11px] leading-relaxed text-ink-soft">
          Quick, secure sign in using your Google account. Your bookings, Sacred Wallet &amp; receipts remain synced across devices.
        </p>
      )}
    </div>
  );
}

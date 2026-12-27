/**
 * Firebase Client & Token Verification Integration
 * Supports Firebase Phone Auth (SMS OTP), Google OAuth Sign-In/Sign-Up,
 * and optional Firebase Analytics.
 */

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  type Auth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  type ConfirmationResult,
} from "firebase/auth";
import type { Analytics } from "firebase/analytics";

export interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  measurementId?: string;
}

export function getFirebaseConfig(): FirebaseClientConfig {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "",
  };
}

export function isFirebaseConfigured(): boolean {
  const cfg = getFirebaseConfig();
  return Boolean(cfg.apiKey && cfg.projectId);
}

let clientApp: FirebaseApp | null = null;
let clientAuth: Auth | null = null;
let clientAnalytics: Analytics | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (typeof window === "undefined") return null;
  const cfg = getFirebaseConfig();
  if (!cfg.apiKey || !cfg.projectId) return null;

  if (!clientApp) {
    const existing = getApps();
    clientApp = existing.length > 0 ? existing[0] : initializeApp(cfg);
  }
  return clientApp;
}

export function getFirebaseAuth(): Auth | null {
  if (typeof window === "undefined") return null;
  const app = getFirebaseApp();
  if (!app) return null;
  if (!clientAuth) {
    clientAuth = getAuth(app);
  }
  return clientAuth;
}

/**
 * Lazily initializes Firebase Analytics only in supported browser environments.
 */
export async function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === "undefined") return null;
  if (clientAnalytics) return clientAnalytics;
  const app = getFirebaseApp();
  const cfg = getFirebaseConfig();
  if (!app || !cfg.measurementId) return null;

  try {
    const { getAnalytics, isSupported } = await import("firebase/analytics");
    const supported = await isSupported();
    if (!supported) return null;
    clientAnalytics = getAnalytics(app);
    return clientAnalytics;
  } catch {
    return null;
  }
}

export interface GooglePopupAuthResult {
  ok: boolean;
  idToken?: string;
  user?: {
    uid: string;
    email: string;
    displayName: string;
    photoURL: string;
    emailVerified: boolean;
  };
  error?: string;
}

function mapGooglePopupError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code || "")
      : "";
  const message =
    typeof err === "object" && err !== null && "message" in err
      ? String((err as { message?: unknown }).message || "")
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before completing.";
    case "auth/cancelled-popup-request":
      return "Another Google sign-in window is already open.";
    case "auth/popup-blocked":
      return "Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.";
    case "auth/operation-not-allowed":
      return "Google Sign-In provider is not enabled in Firebase Console yet.";
    case "auth/internal-error":
      return "Unable to reach Google Sign-In. Please ensure Google Sign-In is enabled in Firebase Console and try again.";
    default:
      return message || "Failed to sign in with Google. Please try again.";
  }
}

/**
 * Client helper to sign in / sign up with Google via Firebase Auth popup.
 */
export async function signInWithGooglePopup(): Promise<GooglePopupAuthResult> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return {
      ok: false,
      error: "Google Sign-In is not configured on this environment yet.",
    };
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.addScope("email");
    provider.addScope("profile");
    provider.setCustomParameters({ prompt: "select_account" });

    const credential = await signInWithPopup(auth, provider);
    const idToken = await credential.user.getIdToken();
    const email = (credential.user.email || "").trim().toLowerCase();

    if (!email) {
      return {
        ok: false,
        error: "Your Google account did not return an email address.",
      };
    }

    return {
      ok: true,
      idToken,
      user: {
        uid: credential.user.uid,
        email,
        displayName: (credential.user.displayName || "").trim(),
        photoURL: (credential.user.photoURL || "").trim(),
        emailVerified: Boolean(credential.user.emailVerified),
      },
    };
  } catch (err: unknown) {
    console.warn("[firebase-google-auth] popup failed:", err);
    return {
      ok: false,
      error: mapGooglePopupError(err),
    };
  }
}

/**
 * Initializes a visible or invisible RecaptchaVerifier on a DOM element.
 */
export function setupRecaptcha(
  elementId: string,
  onSolved?: () => void
): RecaptchaVerifier | null {
  const auth = getFirebaseAuth();
  if (!auth || typeof window === "undefined") return null;

  try {
    const verifier = new RecaptchaVerifier(auth, elementId, {
      size: "invisible",
      callback: () => {
        if (onSolved) onSolved();
      },
      "expired-callback": () => {
        console.warn("[firebase-recaptcha] expired");
      },
    });
    return verifier;
  } catch (err) {
    console.error("[firebase-recaptcha] setup error:", err);
    return null;
  }
}

/**
 * Client helper to request a phone OTP via Firebase Phone Auth.
 */
export async function sendFirebasePhoneOtp(
  phoneE164: string,
  verifier: RecaptchaVerifier
): Promise<{ ok: boolean; confirmationResult?: ConfirmationResult; error?: string }> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return { ok: false, error: "Firebase Phone Auth is not configured on this application." };
  }
  try {
    const confirmationResult = await signInWithPhoneNumber(auth, phoneE164, verifier);
    return { ok: true, confirmationResult };
  } catch (err: any) {
    console.error("[firebase-phone-auth] send error:", err);
    return {
      ok: false,
      error: err?.message || "Failed to send SMS OTP via Firebase. Please check your mobile number.",
    };
  }
}

/**
 * Server-side verification of a Firebase ID Token.
 * Uses Google Identity Toolkit API to verify token legitimacy and extract verified phone number.
 */
export async function verifyFirebaseIdToken(
  idToken: string
): Promise<{ ok: true; phone: string; uid: string } | { ok: false; error: string }> {
  if (!idToken || typeof idToken !== "string") {
    return { ok: false, error: "Missing Firebase verification token." };
  }

  const apiKey =
    process.env.FIREBASE_API_KEY ||
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "";

  // If API key is available, use Google Identity Toolkit REST API
  if (apiKey) {
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as any;
        return { ok: false, error: body?.error?.message || "Invalid or expired Firebase verification token." };
      }
      const data = (await res.json()) as { users?: Array<{ localId: string; phoneNumber?: string }> };
      const user = data.users?.[0];
      if (!user || !user.phoneNumber) {
        return { ok: false, error: "No verified phone number found in Firebase account." };
      }
      return { ok: true, phone: user.phoneNumber, uid: user.localId };
    } catch (err: any) {
      console.error("[firebase-verify] lookup error:", err);
      return { ok: false, error: "Failed to verify Firebase token with authentication service." };
    }
  }

  // Fallback: decode JWT payload safely
  try {
    const parts = idToken.split(".");
    if (parts.length !== 3) {
      return { ok: false, error: "Malformed ID token." };
    }
    const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf-8"));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return { ok: false, error: "Firebase token has expired." };
    }
    const phone = payload.phone_number || payload.phoneNumber;
    if (!phone) {
      return { ok: false, error: "No phone number attached to this token." };
    }
    return { ok: true, phone, uid: payload.sub || payload.user_id };
  } catch (err: any) {
    return { ok: false, error: "Failed to decode verification token." };
  }
}

export type VerifyGoogleTokenResult =
  | {
      ok: true;
      uid: string;
      email: string;
      emailVerified: boolean;
      displayName: string;
      photoUrl: string;
    }
  | { ok: false; error: string };

/**
 * Server-side verification of a Firebase Google Sign-In ID token.
 * Uses Google Identity Toolkit REST API and extracts verified email + profile.
 */
export async function verifyFirebaseGoogleIdToken(
  idToken: string
): Promise<VerifyGoogleTokenResult> {
  if (!idToken || typeof idToken !== "string") {
    return { ok: false, error: "Missing Google authentication token." };
  }

  const apiKey =
    process.env.FIREBASE_API_KEY ||
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "";

  if (apiKey) {
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
          signal: AbortSignal.timeout(8000),
        }
      );

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: { message?: string };
        };
        return {
          ok: false,
          error:
            body?.error?.message ||
            "Invalid or expired Google authentication token.",
        };
      }

      const data = (await res.json()) as {
        users?: Array<{
          localId?: string;
          email?: string;
          emailVerified?: boolean;
          displayName?: string;
          photoUrl?: string;
        }>;
      };
      const user = data.users?.[0];
      const email = (user?.email || "").trim().toLowerCase();

      if (!user?.localId || !email) {
        return {
          ok: false,
          error: "No verified email address found on this Google account.",
        };
      }

      return {
        ok: true,
        uid: user.localId,
        email,
        emailVerified: Boolean(user.emailVerified),
        displayName: (user.displayName || "").trim(),
        photoUrl: (user.photoUrl || "").trim(),
      };
    } catch (err: unknown) {
      console.error("[firebase-google-verify] lookup error:", err);
      return {
        ok: false,
        error: "Failed to verify Google authentication token.",
      };
    }
  }

  // Test-only fallback when API key is not configured
  const isTestEnv = process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);
  if (!isTestEnv) {
    return {
      ok: false,
      error: "Firebase verification API key is not configured on the server.",
    };
  }

  try {
    const parts = idToken.split(".");
    if (parts.length !== 3) {
      return { ok: false, error: "Malformed ID token." };
    }
    const payload = JSON.parse(
      Buffer.from(parts[1], "base64").toString("utf-8")
    ) as {
      exp?: number;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
      sub?: string;
      user_id?: string;
    };
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return { ok: false, error: "Firebase token has expired." };
    }
    const email = (payload.email || "").trim().toLowerCase();
    const uid = payload.sub || payload.user_id || "";
    if (!uid || !email) {
      return { ok: false, error: "No email attached to this token." };
    }
    return {
      ok: true,
      uid,
      email,
      emailVerified: payload.email_verified !== false,
      displayName: (payload.name || "").trim(),
      photoUrl: (payload.picture || "").trim(),
    };
  } catch {
    return { ok: false, error: "Failed to decode Google verification token." };
  }
}

import { NextRequest, NextResponse } from "next/server";
import { verifyFirebaseGoogleIdToken } from "@/lib/firebase";
import {
  createDevoteeSessionToken,
  findOrCreateGoogleDevotee,
} from "@/lib/server-store";
import type { UserProfile } from "@/lib/storage";

function serializePublicUser(user: UserProfile) {
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    gotra: user.gotra,
    city: user.city,
    email: user.email,
    photoUrl: user.photoUrl,
    authProvider: user.authProvider,
    isActivated: user.isActivated ?? true,
    status: user.status ?? "active",
    role: user.role ?? "devotee",
    createdAt: user.createdAt,
    bookings: user.bookings || [],
    entitlements: user.entitlements || [],
    walletBalance: typeof user.walletBalance === "number" ? user.walletBalance : 0,
    walletTransactions: user.walletTransactions || [],
  };
}

/**
 * POST /api/users/google-auth
 * Body: { firebaseIdToken: string, phone?: string, gotra?: string, city?: string, name?: string }
 *
 * Verifies a Firebase Google Sign-In ID token, finds or creates the devotee profile,
 * and issues a signed HttpOnly devotee session cookie.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      firebaseIdToken?: unknown;
      phone?: unknown;
      gotra?: unknown;
      city?: unknown;
      name?: unknown;
    };

    const firebaseIdToken =
      typeof body.firebaseIdToken === "string" ? body.firebaseIdToken.trim() : "";

    if (!firebaseIdToken) {
      return NextResponse.json(
        { error: "Missing Google authentication token." },
        { status: 400 }
      );
    }

    const verified = await verifyFirebaseGoogleIdToken(firebaseIdToken);
    if (!verified.ok) {
      return NextResponse.json({ error: verified.error }, { status: 401 });
    }

    const result = await findOrCreateGoogleDevotee({
      uid: verified.uid,
      email: verified.email,
      name:
        typeof body.name === "string" && body.name.trim()
          ? body.name.trim()
          : verified.displayName,
      photoUrl: verified.photoUrl,
      phone: typeof body.phone === "string" ? body.phone.trim() : undefined,
      gotra: typeof body.gotra === "string" ? body.gotra.trim() : undefined,
      city: typeof body.city === "string" ? body.city.trim() : undefined,
    });

    if (!result.ok || !result.user) {
      return NextResponse.json(
        { error: result.error || "Failed to sign in with Google." },
        { status: 400 }
      );
    }

    const sessionSubject = result.user.phone || result.user.id;
    const token = createDevoteeSessionToken(sessionSubject);

    const response = NextResponse.json({
      ok: true,
      isNewUser: Boolean(result.isNewUser),
      user: serializePublicUser(result.user),
      token,
    });

    response.cookies.set("devotee_session", token, {
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    if (result.user.phone) {
      response.cookies.set("devotee_phone", result.user.phone, {
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
    } else {
      response.cookies.set("devotee_phone", "", {
        path: "/",
        maxAge: 0,
        sameSite: "lax",
        expires: new Date(0),
      });
    }

    return response;
  } catch (err) {
    console.error("[google-auth] error:", err);
    return NextResponse.json(
      { error: "Failed to authenticate with Google. Please try again." },
      { status: 500 }
    );
  }
}

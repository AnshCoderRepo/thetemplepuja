import { NextRequest, NextResponse } from "next/server";
import {
  createDevoteeSessionToken,
  findUserByIdOrPhone,
  updateOwnDevoteeProfile,
  verifyDevoteeSessionToken,
} from "@/lib/server-store";
import type { UserProfile } from "@/lib/storage";

export const dynamic = "force-dynamic";

function extractDevoteeSubject(req: NextRequest): {
  hasToken: boolean;
  subject: string | null;
} {
  const cookieToken = req.cookies.get("devotee_session")?.value?.trim() || "";
  const authHeader = req.headers.get("authorization") || "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const altHeaderToken = req.headers.get("x-devotee-token")?.trim() || "";

  const candidates = [cookieToken, bearerToken, altHeaderToken].filter(Boolean);
  if (candidates.length === 0) return { hasToken: false, subject: null };

  for (const tok of candidates) {
    const verified = verifyDevoteeSessionToken(tok);
    if (verified) return { hasToken: true, subject: verified };
  }

  return { hasToken: true, subject: null };
}

function serializeMeUser(user: UserProfile) {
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
 * GET /api/users/me
 * Retrieves current authenticated devotee profile using secure session cookie or Bearer header.
 */
export async function GET(req: NextRequest) {
  const { hasToken, subject } = extractDevoteeSubject(req);

  if (!hasToken) {
    return NextResponse.json(
      { authenticated: false, error: "Not logged in." },
      { status: 401 }
    );
  }

  if (!subject) {
    return NextResponse.json(
      {
        authenticated: false,
        error: "Invalid or expired session. Please log in again.",
      },
      { status: 401 }
    );
  }

  const user = await findUserByIdOrPhone(subject);
  if (!user) {
    return NextResponse.json(
      { authenticated: false, error: "Devotee account not found." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: serializeMeUser(user),
    },
    { headers: { "Cache-Control": "private, no-store, must-revalidate" } }
  );
}

/**
 * PATCH /api/users/me
 * Allows an authenticated devotee (including Google Sign-In users) to update
 * their name, gotra, city, or attach a 10-digit Indian mobile number.
 */
export async function PATCH(req: NextRequest) {
  const { hasToken, subject } = extractDevoteeSubject(req);
  if (!hasToken || !subject) {
    return NextResponse.json(
      { ok: false, error: "Please log in to update your profile." },
      { status: 401 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    name?: unknown;
    phone?: unknown;
    gotra?: unknown;
    city?: unknown;
    photoUrl?: unknown;
  };

  const result = await updateOwnDevoteeProfile(subject, {
    name: typeof body.name === "string" ? body.name : undefined,
    phone: typeof body.phone === "string" ? body.phone : undefined,
    gotra: typeof body.gotra === "string" ? body.gotra : undefined,
    city: typeof body.city === "string" ? body.city : undefined,
    photoUrl: typeof body.photoUrl === "string" ? body.photoUrl : undefined,
  });

  if (!result.ok || !result.user) {
    return NextResponse.json(
      { ok: false, error: result.error || "Failed to update profile." },
      { status: result.status || 400 }
    );
  }

  const nextToken = createDevoteeSessionToken(result.user.phone || result.user.id);
  const response = NextResponse.json({
    ok: true,
    user: serializeMeUser(result.user),
    token: nextToken,
  });

  response.cookies.set("devotee_session", nextToken, {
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
  }

  return response;
}

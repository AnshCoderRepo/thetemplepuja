import { NextRequest, NextResponse } from "next/server";
import {
  getAllUsers,
  isValidSessionToken,
  findUserByPhone,
} from "@/lib/server-store";

export const dynamic = "force-dynamic";

function bearerToken(req: NextRequest): string | null {
  const header = req.headers.get("authorization");
  if (header) {
    const token = header.replace(/^Bearer\s+/i, "").trim();
    if (token) return token;
  }
  return req.headers.get("x-admin-token")?.trim() || null;
}

export async function GET(req: NextRequest) {
  const phone = req.nextUrl.searchParams.get("phone")?.trim();

  // Public single-profile lookup (the devotee's phone number is their ID).
  if (phone) {
    const user = await findUserByPhone(phone);
    if (!user) {
      return NextResponse.json({ user: null }, { status: 404 });
    }
    return NextResponse.json({ user });
  }

  // Admin-only: the full list for the dashboard.
  const token = bearerToken(req);
  if (!(await isValidSessionToken(token))) {
    return NextResponse.json(
      { error: "Unauthorized — please sign in again." },
      { status: 401, headers: { "Cache-Control": "private, no-store, must-revalidate" } }
    );
  }
  return NextResponse.json(
    { users: await getAllUsers() },
    { headers: { "Cache-Control": "private, no-store, must-revalidate" } }
  );
}

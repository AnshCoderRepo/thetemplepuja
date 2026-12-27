import { NextRequest, NextResponse } from "next/server";
import { rescheduleUserBooking, verifyDevoteeSessionToken } from "@/lib/server-store";
import { broadcastRealtime } from "@/lib/realtime";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    phone?: unknown;
    bookingId?: unknown;
    date?: unknown;
    time?: unknown;
    dateISO?: unknown;
  };
  const cookieToken = req.cookies.get("devotee_session")?.value;
  const authHeader = req.headers.get("authorization") || "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const sessionSubject = verifyDevoteeSessionToken(cookieToken || bearerToken || "");
  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  const identifier = rawPhone || sessionSubject || "";

  if (
    !identifier ||
    typeof body.bookingId !== "string" ||
    typeof body.date !== "string" ||
    typeof body.time !== "string"
  ) {
    return NextResponse.json(
      { error: "Missing phone, booking id, date or time." },
      { status: 400 }
    );
  }
  const res = await rescheduleUserBooking(identifier, body.bookingId, {
    date: body.date,
    time: body.time,
    dateISO: typeof body.dateISO === "string" ? body.dateISO : undefined,
  });
  if (!res.ok) {
    return NextResponse.json(
      { error: "This booking can no longer be rescheduled." },
      { status: 400 }
    );
  }

  broadcastRealtime({ type: "devotee_updated", target: String(res.user?.phone || res.user?.id || identifier) });
  broadcastRealtime({ type: "catalog_updated", section: "events" });

  return NextResponse.json({ ok: true, user: res.user });
}

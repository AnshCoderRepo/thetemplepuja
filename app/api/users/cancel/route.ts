import { NextRequest, NextResponse } from "next/server";
import { cancelUserBooking, verifyDevoteeSessionToken } from "@/lib/server-store";
import { notifyBookingCancelled, receiptUrlFor } from "@/lib/whatsapp";
import { broadcastRealtime } from "@/lib/realtime";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    phone?: unknown;
    bookingId?: unknown;
  };
  const cookieToken = req.cookies.get("devotee_session")?.value;
  const authHeader = req.headers.get("authorization") || "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const sessionSubject = verifyDevoteeSessionToken(cookieToken || bearerToken || "");
  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  const identifier = rawPhone || sessionSubject || "";

  if (!identifier || typeof body.bookingId !== "string") {
    return NextResponse.json(
      { error: "Missing phone or booking id." },
      { status: 400 }
    );
  }
  const res = await cancelUserBooking(identifier, body.bookingId);
  if (!res.ok) {
    return NextResponse.json(
      { error: "This booking can no longer be cancelled." },
      { status: 400 }
    );
  }
  if (res.user) {
    const b = res.user.bookings.find((x) => x.bookingId === body.bookingId);
    if (b) {
      const contactNum = res.user.phone || b.contactPhone || "";
      // Alert the admin and notify the devotee on WhatsApp (fire-and-forget;
      // no-op without config and never blocks the response).
      notifyBookingCancelled({
        bookingId: b.bookingId,
        poojaTitle: b.poojaTitle,
        name: res.user.name,
        phone: contactNum,
        date: b.date,
        time: b.time,
        amount: b.amount,
        discount: b.discount ?? 0,
        couponCode: b.couponCode ?? null,
        reason: b.reason,
        receiptUrl: receiptUrlFor(
          req.headers.get("host"),
          b.bookingId,
          contactNum
        ),
      });
    }
  }

  broadcastRealtime({ type: "devotee_updated", target: String(res.user?.phone || res.user?.id || identifier) });
  broadcastRealtime({ type: "catalog_updated", section: "events" });

  return NextResponse.json({ ok: true, user: res.user });
}

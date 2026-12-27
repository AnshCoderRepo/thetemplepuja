import { NextRequest, NextResponse } from "next/server";
import { creditUserWallet, isValidSessionToken } from "@/lib/server-store";
import { notifyWalletCredited } from "@/lib/whatsapp";
import { sendWalletCreditEmail } from "@/lib/email";
import { broadcastRealtime } from "@/lib/realtime";

function bearerToken(req: NextRequest): string | null {
  const header = req.headers.get("authorization");
  if (!header) return null;
  return header.replace(/^Bearer\s+/i, "").trim() || null;
}

export async function POST(req: NextRequest) {
  const token = bearerToken(req);
  if (!(await isValidSessionToken(token))) {
    return NextResponse.json(
      { error: "Unauthorized — please sign in again." },
      { status: 401 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    userId?: unknown;
    phone?: unknown;
    amount?: unknown;
    note?: unknown;
  };

  const targetId =
    (typeof body.userId === "string" ? body.userId.trim() : "") ||
    (typeof body.phone === "string" ? body.phone.trim() : "");

  if (!targetId) {
    return NextResponse.json(
      { error: "Missing devotee userId or phone number." },
      { status: 400 }
    );
  }

  const numericAmount =
    typeof body.amount === "number"
      ? body.amount
      : typeof body.amount === "string"
      ? Number(body.amount.trim())
      : NaN;

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return NextResponse.json(
      { error: "Please enter a valid positive amount in ₹." },
      { status: 400 }
    );
  }

  const note =
    typeof body.note === "string" ? body.note.trim().slice(0, 240) : undefined;

  const res = await creditUserWallet(targetId, numericAmount, note);
  if (!res.ok || !res.user || !res.transaction) {
    return NextResponse.json(
      { error: res.error || "Failed to add wallet balance." },
      { status: 400 }
    );
  }

  // Deliver user notifications (WhatsApp + Email) — never rollback wallet credit if a channel fails
  let whatsappSent = false;
  let messageText = "";
  let emailSent = false;

  try {
    const wa = await notifyWalletCredited({
      name: res.user.name,
      phone: res.user.phone,
      amount: res.transaction.amount,
      balanceAfter: res.transaction.balanceAfter,
      note: res.transaction.note,
    });
    whatsappSent = wa.sent;
    messageText = wa.text;
  } catch {
    // Non-blocking notification failure
  }

  try {
    const em = await sendWalletCreditEmail({
      name: res.user.name,
      email: res.user.email,
      phone: res.user.phone,
      amount: res.transaction.amount,
      balanceAfter: res.transaction.balanceAfter,
      note: res.transaction.note,
    });
    emailSent = Boolean(em?.ok && em.provider !== "dev-logger");
  } catch {
    // Non-blocking notification failure
  }

  broadcastRealtime({ type: "devotee_updated", target: res.user.phone });

  return NextResponse.json({
    ok: true,
    user: res.user,
    transaction: res.transaction,
    notification: {
      whatsappSent,
      emailSent,
      messageText,
    },
  });
}

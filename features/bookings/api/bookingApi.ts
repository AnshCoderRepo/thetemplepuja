import {
  cancelBooking,
  getDevoteeToken,
  mergeUserFromServer,
  removeBooking,
  rescheduleBooking,
  upsertBooking,
  type BookingInput,
  type RescheduleInput,
  type UserProfile,
} from "@/lib/storage";

export async function submitBooking(
  input: BookingInput & {
    walletUsed?: number;
    payment?: {
      method?: "upi_qr" | "razorpay" | "wallet" | "simulated";
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      upiTransactionId?: string;
      upiId?: string;
    };
  }
): Promise<{
  ok: boolean;
  status?: number;
  error?: string;
  user?: UserProfile;
  booking?: BookingInput["booking"];
  cashbackEarned?: number;
  credentials?: { username: string; password?: string };
}> {
  try {
    const token = getDevoteeToken();
    const res = await fetch("/api/users/booking", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(input),
    });
    const body = (await res.json().catch(() => ({}))) as {
      error?: string;
      user?: UserProfile;
      booking?: BookingInput["booking"];
      cashbackEarned?: number;
      credentials?: { username: string; password?: string };
    };
    if (res.ok && body.user) {
      mergeUserFromServer(body.user);
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("devotee-updated", {
            detail: { target: body.user.phone || body.user.id },
          })
        );
        window.dispatchEvent(new Event("devotee-session-changed"));
      }
      return {
        ok: true,
        user: body.user,
        booking: body.booking,
        cashbackEarned: body.cashbackEarned,
        credentials: body.credentials,
      };
    }
    if (input.booking.status === "confirmed") {
      removeBooking(input.phone, input.booking.bookingId);
    }
    return { ok: false, status: res.status, error: body.error };
  } catch {
    const localUser = upsertBooking(input);
    return { ok: true, user: localUser };
  }
}

export async function cancelBookingRemote(
  phone: string,
  bookingId: string
): Promise<{ ok: boolean; user?: UserProfile }> {
  const local = cancelBooking(phone, bookingId);
  try {
    const token = getDevoteeToken();
    const res = await fetch("/api/users/cancel", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ phone, bookingId }),
    });
    const body = (await res.json().catch(() => ({}))) as { user?: UserProfile };
    if (res.ok && body.user) {
      mergeUserFromServer(body.user);
      return { ok: true, user: body.user };
    }
    return { ok: local.ok, user: local.user };
  } catch {
    return local;
  }
}

export async function rescheduleBookingRemote(
  phone: string,
  bookingId: string,
  next: RescheduleInput
): Promise<{ ok: boolean; user?: UserProfile }> {
  const local = rescheduleBooking(phone, bookingId, next);
  try {
    const token = getDevoteeToken();
    const res = await fetch("/api/users/reschedule", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ phone, bookingId, ...next }),
    });
    const body = (await res.json().catch(() => ({}))) as { user?: UserProfile };
    if (res.ok && body.user) {
      mergeUserFromServer(body.user);
      return { ok: true, user: body.user };
    }
    return { ok: local.ok, user: local.user };
  } catch {
    return local;
  }
}

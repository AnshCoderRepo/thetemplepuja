import type { Pooja } from "@/lib/data";

export type PoojaCardSlotStatus = "limited" | "full" | null;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function localeTag(locale?: string): string {
  if (locale === "hi") return "hi-IN";
  if (locale === "te") return "te-IN";
  if (locale === "ta") return "ta-IN";
  return "en-IN";
}

/** Formats a puja date like the catalog card: "Sunday, 27 Dec". */
export function formatPoojaCardDate(
  dateISO: string | undefined,
  fallback: string,
  locale?: string
): string {
  if (!dateISO || !ISO_DATE.test(dateISO)) return fallback;
  const parsed = new Date(`${dateISO}T12:00:00+05:30`);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return new Intl.DateTimeFormat(localeTag(locale), {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  }).format(parsed);
}

/** Remaining-seat urgency for the image overlay. Null when seat data is absent. */
export function getPoojaCardSlotStatus(
  pooja: Pick<Pooja, "capacity" | "bookedSeats" | "seats">
): PoojaCardSlotStatus {
  const seats = (pooja.seats || "").trim().toLowerCase();
  const seatsSayFull = seats.includes("fully booked") || seats.includes("sold out");
  const seatsSayLimited =
    seats.includes("limited") ||
    seats.includes("only") ||
    seats.includes("left") ||
    seats.includes("slots available");

  if (typeof pooja.capacity === "number" && Number.isFinite(pooja.capacity)) {
    const left = pooja.capacity - (pooja.bookedSeats ?? 0);
    if (left <= 0 || seatsSayFull) return "full";
    const threshold = Math.max(12, Math.ceil(pooja.capacity * 0.4));
    if (left <= threshold || seatsSayLimited) return "limited";
    return null;
  }

  if (!seats) return null;
  if (seatsSayFull) return "full";
  if (seatsSayLimited) return "limited";
  return null;
}

/** Real booked-seat count when the catalog record has one. */
export function getPoojaCardBookedCount(
  pooja: Pick<Pooja, "bookedSeats">
): number | null {
  if (typeof pooja.bookedSeats === "number" && pooja.bookedSeats > 0) {
    return pooja.bookedSeats;
  }
  return null;
}

export function formatPoojaCardBookedCount(count: number): string {
  return `${count.toLocaleString("en-IN")}+`;
}

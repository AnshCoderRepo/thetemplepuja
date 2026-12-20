import { describe, expect, it } from "vitest";
import {
  formatPoojaCardBookedCount,
  formatPoojaCardDate,
  getPoojaCardBookedCount,
  getPoojaCardSlotStatus,
} from "@/features/catalog/services/pooja-card";

describe("Pooja catalog card layout helpers", () => {
  it("formats ISO dates like the mockup card: weekday, day, short month", () => {
    expect(formatPoojaCardDate("2026-12-27", "fallback", "en")).toMatch(/Sunday/i);
    expect(formatPoojaCardDate("2026-12-27", "fallback", "en")).toMatch(/27/);
    expect(formatPoojaCardDate("2026-12-27", "fallback", "en")).toMatch(/Dec/i);
  });

  it("falls back when the date is not an ISO calendar day", () => {
    expect(formatPoojaCardDate("Sun, Dec 27", "Sun, Dec 27", "en")).toBe("Sun, Dec 27");
    expect(formatPoojaCardDate(undefined, "Today", "en")).toBe("Today");
  });

  it("marks limited slots from remaining capacity and curated seat text", () => {
    expect(getPoojaCardSlotStatus({ capacity: 20, bookedSeats: 12 })).toBe("limited");
    expect(getPoojaCardSlotStatus({ capacity: 40, bookedSeats: 2 })).toBeNull();
    expect(getPoojaCardSlotStatus({ capacity: 10, bookedSeats: 10 })).toBe("full");
    expect(getPoojaCardSlotStatus({ seats: "Only 9 seats left" })).toBe("limited");
    expect(
      getPoojaCardSlotStatus({
        capacity: 20,
        bookedSeats: 0,
        seats: "Only 12 seats left",
      })
    ).toBe("limited");
    expect(getPoojaCardSlotStatus({ seats: "Open" })).toBeNull();
  });

  it("shows devotee counts only when a real bookedSeats value exists", () => {
    expect(getPoojaCardBookedCount({ bookedSeats: 3450 })).toBe(3450);
    expect(getPoojaCardBookedCount({ bookedSeats: 0 })).toBeNull();
    expect(getPoojaCardBookedCount({})).toBeNull();
    expect(formatPoojaCardBookedCount(3450)).toBe("3,450+");
  });
});

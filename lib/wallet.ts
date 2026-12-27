export const DEFAULT_WALLET_CASHBACK_PERCENT = 5;
export const MAX_BOOKING_CASHBACK = 2500;
export const MIN_ELIGIBLE_CASHBACK_AMOUNT = 20;

/**
 * Computes automatic Sacred Wallet cashback earned after a confirmed puja payment.
 * Cashback is calculated only on the net cash/UPI/card amount actually paid.
 */
export function calculateBookingCashback(
  paidAmount: number,
  percent: number = DEFAULT_WALLET_CASHBACK_PERCENT
): number {
  if (
    typeof paidAmount !== "number" ||
    !Number.isFinite(paidAmount) ||
    paidAmount < MIN_ELIGIBLE_CASHBACK_AMOUNT ||
    percent <= 0
  ) {
    return 0;
  }
  const raw = Math.round((paidAmount * percent) / 100);
  if (raw <= 0) return 0;
  return Math.min(raw, MAX_BOOKING_CASHBACK);
}

/**
 * Computes the safe wallet amount to apply against an order total.
 * Avoids partial remainders between ₹0.01 and ₹0.99 (which payment gateways reject).
 */
export function calculateWalletRedemption(
  orderNetAmount: number,
  walletBalance: number,
  useWallet: boolean,
  requestedAmount?: number
): number {
  if (
    !useWallet ||
    typeof orderNetAmount !== "number" ||
    !Number.isFinite(orderNetAmount) ||
    orderNetAmount <= 0 ||
    typeof walletBalance !== "number" ||
    !Number.isFinite(walletBalance) ||
    walletBalance <= 0
  ) {
    return 0;
  }

  const maxCap = Math.min(
    Math.max(0, orderNetAmount),
    Math.max(0, walletBalance)
  );
  const desired =
    typeof requestedAmount === "number" &&
    Number.isFinite(requestedAmount) &&
    requestedAmount > 0
      ? Math.min(requestedAmount, maxCap)
      : maxCap;

  let applied = Math.floor(desired);
  // If wallet can cover the full amount (including fractional rupees), allow full coverage.
  if (desired >= orderNetAmount && walletBalance >= orderNetAmount) {
    return Math.round(orderNetAmount * 100) / 100;
  }

  const remainder = Math.round((orderNetAmount - applied) * 100) / 100;
  if (remainder > 0 && remainder < 1 && applied >= 1) {
    applied -= 1;
  }

  return Math.max(0, Math.round(applied * 100) / 100);
}

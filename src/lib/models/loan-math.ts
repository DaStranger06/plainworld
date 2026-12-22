// Loan maths for the drag-the-payoff model. Monthly rate = APR / 12, payment at month end.

export const MAX_MONTHS = 600; // 50 years: past this the model says "never" or "over 50 years"

/** Monthly payment that clears `p` in `n` months at yearly rate `apr` (percent). */
export function paymentFor(p: number, apr: number, n: number): number {
  const r = apr / 1200;
  if (n <= 0) return p;
  if (r === 0) return p / n;
  return (p * r) / (1 - Math.pow(1 + r, -n));
}

export interface Schedule {
  /** balance still owed after each month, starting with month 0 = p */
  owed: number[];
  /** total interest paid by the end of each month, starting at 0 */
  interest: number[];
  /** months until the loan is gone, or Infinity if the payment never clears it within MAX_MONTHS */
  months: number;
  totalInterest: number;
}

/** Month-by-month schedule for a fixed monthly payment `m`. */
export function schedule(p: number, apr: number, m: number): Schedule {
  const r = apr / 1200;
  const owed = [p];
  const interest = [0];
  let b = p, paid = 0;
  for (let i = 1; i <= MAX_MONTHS && b > 0.005; i++) {
    const charge = b * r;
    const pay = Math.min(m, b + charge);
    b = b + charge - pay;
    paid += charge;
    owed.push(Math.max(0, b));
    interest.push(paid);
  }
  const months = b > 0.005 ? Infinity : owed.length - 1;
  return { owed, interest, months, totalInterest: paid };
}

/** The split of payment number `k` (1-based): how much is interest and how much cuts the debt. */
export function splitAt(s: Schedule, apr: number, m: number, k: number) {
  const before = s.owed[Math.max(0, Math.min(k - 1, s.owed.length - 1))];
  const interest = before * (apr / 1200);
  const pay = Math.min(m, before + interest);
  return { interest, principal: pay - interest };
}

/** "4 years 2 months", "11 months", "25 years". */
export function spanText(n: number): string {
  if (!Number.isFinite(n)) return 'never';
  const y = Math.floor(n / 12), mo = n % 12;
  const ys = y ? `${y} year${y > 1 ? 's' : ''}` : '';
  const ms = mo ? `${mo} month${mo > 1 ? 's' : ''}` : '';
  return [ys, ms].filter(Boolean).join(' ') || '0 months';
}

/** Round money for reading, the same way at every size so sums add up: 46 / 1,169 / 150,830. */
export function money(x: number): string {
  const step = Math.abs(x) >= 10000 ? 10 : 1;
  return (Math.round(x / step) * step).toLocaleString('en-GB');
}

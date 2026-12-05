// Pure math: used by the server (source of truth) AND the client (live preview only).
export const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const inr = (n: number) =>
  "₹" + (n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export type Line = { unit_price: number; quantity: number; tax_rate: number };

// line_total = unit_price * qty (pre-tax). Discount is spread proportionally so tax applies to the discounted amount.
export function calc(lines: Line[], discount: number) {
  const lineTotals = lines.map((l) => r2(l.unit_price * l.quantity));
  const subtotal = r2(lineTotals.reduce((a, b) => a + b, 0));
  const disc = r2(Math.min(Math.max(discount || 0, 0), subtotal));
  const k = subtotal ? 1 - disc / subtotal : 1;
  const tax_total = r2(lines.reduce((a, l, i) => a + (lineTotals[i] * k * l.tax_rate) / 100, 0));
  return { lineTotals, subtotal, discount: disc, tax_total, grand_total: r2(subtotal - disc + tax_total) };
}

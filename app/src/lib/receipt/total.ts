import type { TotalResult } from "./types";

const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase();

// Labels are matched on text without accents.
const STRONG =
  /\b(tong cong|tong tien|tong thanh toan|thanh toan|khach phai tra|phai tra|total|grand total|amount due|cong)\b/;
// Cash given / change: must never be taken as the total.
const SKIP =
  /\b(tien mat|khach dua|cash|tien thua|tien thoi|change|thoi lai|paid|card|the)\b/;
const WEAK = /\b(tam tinh|subtotal|sub total|thanh tien)\b/;
const NOISE =
  /\b(mst|dt|hotline|so hd|ma kh|order|kwh|vat|thue|gtgt|giam gia|chiet khau|don gia)\b/;

const MAX_ASK = 3;

function amountsIn(row: string): number[] {
  const out: number[] = [];
  for (const m of row.matchAll(
    /(-?)(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(k|d|vnd)?\b/gi,
  )) {
    if (m[1]) continue; // negative: a discount
    const hasSep = /[.,]\d{3}/.test(m[2]);
    const isK = (m[3] ?? "").toLowerCase() === "k";
    if (!hasSep && !isK) continue; // bare numbers are quantities, dates, phones
    const v = Number(m[2].replace(/[.,]/g, "")) * (isK ? 1000 : 1);
    if (v >= 1000 && v <= 999_999_999) out.push(v);
  }
  return out;
}

// A strong label ("TỔNG CỘNG") -> ok. Otherwise never fill by itself: ask with up to 3 amounts, largest first.
export function findTotal(rows: string[]): TotalResult {
  const strong: number[] = [];
  const weak: number[] = [];
  const free: number[] = [];
  for (const raw of rows) {
    const r = fold(raw);
    const a = amountsIn(r);
    if (!a.length || SKIP.test(r)) continue;
    const last = a[a.length - 1];
    if (STRONG.test(r)) strong.push(last);
    else if (WEAK.test(r)) weak.push(last);
    else if (!NOISE.test(r)) free.push(last);
  }
  if (strong.length) return { kind: "ok", amount: strong[strong.length - 1] };
  const pool = weak.length ? weak : free;
  const amounts = [...new Set(pool)].sort((a, b) => b - a).slice(0, MAX_ASK);
  return amounts.length ? { kind: "ask", amounts } : { kind: "none" };
}

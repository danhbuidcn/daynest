const MAX_AGE_DAYS = 30;
const DAY_MS = 86_400_000;

const DATE_RE = /(?<!\d)(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4}|\d{2})(?!\d)/;
// Tax code, phone, address and receipt-header words: never a store name.
const SKIP_RE =
  /(mst|m[aã]\s*s[oố]\s*thu[eế]|tax|đt|dt|đ\/c|dc|đia chi|địa chỉ|tel|hotline|phone|sdt|sđt|hoá đơn|hóa đơn|phiếu|receipt|invoice|www|http)/i;

function letterCount(s: string): number {
  return (s.match(/\p{L}/gu) ?? []).length;
}

/** Store name = first row with >= 3 letters that is not tax code, phone or date. */
export function findStore(rows: string[]): string | null {
  for (const raw of rows.slice(0, 6)) {
    const row = raw.trim();
    if (letterCount(row) < 3) continue;
    if (DATE_RE.test(row)) continue;
    if (SKIP_RE.test(row)) continue;
    if (/\d{8,}/.test(row.replace(/[\s.\-]/g, ""))) continue;
    return row;
  }
  return null;
}

/** First valid date within the last 30 days (not in the future), as `YYYY-MM-DD`. */
export function findDate(rows: string[], today: Date): string | null {
  const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  for (const row of rows) {
    const m = DATE_RE.exec(row);
    if (!m) continue;
    const day = Number(m[1]);
    const month = Number(m[2]);
    const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    const d = Date.UTC(year, month - 1, day);
    const back = new Date(d);
    if (back.getUTCMonth() !== month - 1 || back.getUTCDate() !== day) continue;
    const age = (t - d) / DAY_MS;
    if (age < 0 || age > MAX_AGE_DAYS) continue;
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  return null;
}

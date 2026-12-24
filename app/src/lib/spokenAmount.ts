import { MAX_AMOUNT } from '@/lib/expenses';

export type SpokenExpense = { amount: number | null; note: string; categoryId: string | null };

const NOTE_MAX = 200;

const UNITS: Record<string, number> = {
  nghìn: 1e3, ngàn: 1e3, k: 1e3, thousand: 1e3,
  triệu: 1e6, củ: 1e6, tr: 1e6, million: 1e6,
  tỷ: 1e9, tỉ: 1e9, billion: 1e9,
  trăm: 100, hundred: 100,
  lít: 1e5, // slang: 1 lít = 100 nghìn
};
const HALF = new Set(['rưỡi', 'half']);
const CONNECTORS = new Set(['linh', 'lẻ', 'and']);
const CURRENCY = new Set(['đồng', 'đ', 'vnd', 'dong', 'dollar', 'dollars']);

const VI_DIGITS: Record<string, number> = {
  một: 1, mốt: 1, hai: 2, ba: 3, bốn: 4, tư: 4, năm: 5, lăm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9,
};
const EN_ONES: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
};
const EN_TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

const UNIT_WORDS = 'k|tr|triệu|nghìn|ngàn|củ|lít|thousand|million|đ|đồng|vnd|dong';

type Item = {
  kind: 'num' | 'unit' | 'half' | 'conn';
  value: number;
  digits: number;
  word: boolean;
  from: number;
  to: number;
};

type Acc = {
  total: number;
  pending: number | null;
  pendingLen: number;
  afterHundred: boolean;
  lastUnit: number | null;
  bigUnit: boolean;
  hasUnit: boolean;
  hasDigit: boolean;
  from: number;
  to: number;
};

function prepare(text: string): string[] {
  let s = text.normalize('NFC');
  // "1.250.000" / "20,000" -> thousands separators; "1,2" -> decimal point.
  s = s.replace(/\d{1,3}(?:[.,]\d{3})+(?!\d)/g, (m) => m.replace(/[.,]/g, ''));
  s = s.replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2');
  // "50k", "1tr2", "45000đ" -> split glued units.
  s = s.replace(new RegExp(`(\\d)(?=(?:${UNIT_WORDS})(?![\\p{L}]))`, 'giu'), '$1 ');
  s = s.replace(new RegExp(`(?<![\\p{L}])(k|tr|triệu|nghìn|ngàn|củ|lít)(?=\\d)`, 'giu'), '$1 ');
  return s.split(/\s+/).filter(Boolean);
}

const clean = (tok: string) => tok.toLowerCase().replace(/^[.,;:!?()"']+|[.,;:!?()"']+$/g, '');

function wordNumber(words: string[], i: number): { value: number; len: number } | null {
  const w = words[i];
  const n = words[i + 1];
  if (w === 'mười') {
    const d = VI_DIGITS[n];
    return d ? { value: 10 + d, len: 2 } : { value: 10, len: 1 };
  }
  if (w in VI_DIGITS) {
    if (n === 'mươi') {
      const d = VI_DIGITS[words[i + 2]];
      return d ? { value: VI_DIGITS[w] * 10 + d, len: 3 } : { value: VI_DIGITS[w] * 10, len: 2 };
    }
    return { value: VI_DIGITS[w], len: 1 };
  }
  if (w in EN_TENS) {
    const d = EN_ONES[n];
    return d && d < 10 ? { value: EN_TENS[w] + d, len: 2 } : { value: EN_TENS[w], len: 1 };
  }
  if (w in EN_ONES) return { value: EN_ONES[w], len: 1 };
  return null;
}

function toItems(words: string[]): Item[] {
  const items: Item[] = [];
  for (let i = 0; i < words.length; ) {
    const w = words[i];
    if (/^\d+(\.\d+)?$/.test(w)) {
      items.push({ kind: 'num', value: parseFloat(w), digits: w.replace(/\D/g, '').length, word: false, from: i, to: i + 1 });
      i += 1;
      continue;
    }
    const wn = wordNumber(words, i);
    if (wn) {
      items.push({ kind: 'num', value: wn.value, digits: String(wn.value).length, word: true, from: i, to: i + wn.len });
      i += wn.len;
      continue;
    }
    const kind = w in UNITS ? 'unit' : HALF.has(w) ? 'half' : CONNECTORS.has(w) ? 'conn' : null;
    if (kind) items.push({ kind, value: UNITS[w] ?? 0, digits: 0, word: false, from: i, to: i + 1 });
    i += 1;
  }
  return items;
}

const newAcc = (item: Item): Acc => ({
  total: 0, pending: null, pendingLen: 0, afterHundred: false, lastUnit: null,
  bigUnit: false, hasUnit: false, hasDigit: false, from: item.from, to: item.from,
});

// Adds an item to the cluster; false means it cannot join (caller closes the cluster).
function step(a: Acc, item: Item): boolean {
  if (item.from !== a.to) return false;
  if (item.kind === 'conn') {
    a.to = item.to;
    return true;
  }
  if (item.kind === 'num') {
    if (a.pending !== null) {
      if (!a.afterHundred) return false;
      a.pending += item.value;
      a.afterHundred = false;
    } else {
      a.pending = item.value;
    }
    a.pendingLen = a.pending === item.value ? item.digits : String(a.pending).length;
    if (!item.word) a.hasDigit = true;
  } else if (item.kind === 'unit') {
    if (a.pending === null) return false;
    a.hasUnit = true;
    if (item.value === 100) {
      a.pending *= 100;
      a.pendingLen = String(a.pending).length;
      a.afterHundred = true;
    } else {
      a.total += a.pending * item.value;
      a.pending = null;
      a.afterHundred = false;
      a.lastUnit = item.value;
      a.bigUnit = true;
    }
  } else {
    if (a.pending !== null && a.afterHundred) {
      a.pending *= 1.5;
      a.afterHundred = false;
    } else if (a.pending === null && a.lastUnit !== null) {
      a.total += a.lastUnit / 2;
    } else {
      return false;
    }
  }
  a.to = item.to;
  return true;
}

function amountOf(a: Acc): number {
  let total = a.total;
  if (a.pending !== null) {
    // "1 triệu 2" -> 2 is a tenth of the last unit; "3 triệu 500" -> 500 thousandths.
    total += a.lastUnit !== null ? (a.pending / 10 ** a.pendingLen) * a.lastUnit : a.pending;
  }
  if (!a.bigUnit && total < 1000) total *= 1000; // "cà phê 35" means 35 nghìn
  return Math.round(total);
}

function findCluster(items: Item[]): Acc | null {
  const clusters: Acc[] = [];
  let cur: Acc | null = null;
  for (const item of items) {
    if (cur && step(cur, item)) continue;
    if (cur) clusters.push(cur);
    cur = null;
    if (item.kind === 'num') {
      cur = newAcc(item);
      step(cur, item);
    }
  }
  if (cur) clusters.push(cur);
  // Bare word numbers ("ba", "năm") without a unit are too ambiguous to be money.
  const ok = clusters.filter((c) => c.hasDigit || c.hasUnit);
  const withUnit = ok.filter((c) => c.hasUnit);
  return withUnit.length ? withUnit[withUnit.length - 1] : (ok[0] ?? null);
}

export const fold = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').toLowerCase().trim();

export function guessCategory(note: string, categories: { id: string; name: string }[]): string | null {
  const n = fold(note);
  if (!n) return null;
  const hits = categories.filter((c) => {
    const name = fold(c.name);
    return name.length >= 2 && (n.includes(name) || name.includes(n));
  });
  return hits.length === 1 ? hits[0].id : null;
}

export function parseSpokenExpense(text: string, categories: { id: string; name: string }[]): SpokenExpense {
  const tokens = prepare(text);
  const words = tokens.map(clean);
  const cluster = findCluster(toItems(words));
  const amount = cluster ? amountOf(cluster) : null;
  const valid = amount !== null && amount >= 1 && amount <= MAX_AMOUNT;
  const rest = tokens.filter((_, i) => {
    if (valid && cluster && i >= cluster.from && i < cluster.to) return false;
    return !CURRENCY.has(words[i]);
  });
  const note = rest.join(' ').replace(/^[\s.,;:!?-]+|[\s.,;:!?-]+$/g, '').slice(0, NOTE_MAX);
  return { amount: valid ? amount : null, note, categoryId: guessCategory(note, categories) };
}

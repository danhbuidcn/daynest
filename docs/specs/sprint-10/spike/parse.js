// Prototype of the receipt rules (not app code): rebuild rows from word boxes, find the total, guess the category.
const fs = require('fs');
const ocr = JSON.parse(fs.readFileSync('ocr.json'));
const meta = JSON.parse(fs.readFileSync('img/meta.json'));
const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase();
function rows(words) {
  // Tilted photo: estimate the slope from neighbour words inside one label, then straighten y before grouping.
  const byX = [...words].sort((a, b) => a.x - b.x); const slopes = [];
  for (const a of byX) for (const b of byX) { const dx = b.x - a.x; if (dx > 0 && dx < 6 * a.h && Math.abs(b.y - a.y) < 0.8 * a.h) slopes.push((b.y - a.y) / dx); }
  slopes.sort((a, b) => a - b); const k = slopes.length ? slopes[slopes.length >> 1] : 0;
  const ws = words.map((w) => ({ ...w, y: w.y - k * w.x })).sort((a, b) => a.y - b.y); const out = [];
  for (const w of ws) { const r = out.find((r) => Math.abs(r.y - w.y) < 0.6 * Math.max(r.h, w.h)); if (r) r.ws.push(w); else out.push({ y: w.y, h: w.h, ws: [w] }); }
  return out.map((r) => r.ws.sort((a, b) => a.x - b.x).map((w) => w.t).join(' '));
}
const STRONG = /\b(tong cong|tong tien|tong thanh toan|thanh toan|khach phai tra|phai tra|total|grand total|amount due|cong)\b/;
const SKIP = /\b(tien mat|khach dua|cash|tien thua|tien thoi|change|thoi lai|paid|card|the)\b/;
const WEAK = /\b(tam tinh|subtotal|sub total|thanh tien)\b/;
const NOISE = /\b(mst|dt|hotline|so hd|ma kh|order|kwh|vat|thue|gtgt|giam gia|chiet khau|don gia)\b/;
function amountsIn(row) {
  const out = [];
  for (const m of row.matchAll(/(-?)(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(k|d|vnd)?\b/gi)) {
    if (m[1]) continue;
    const sep = /[.,]\d{3}/.test(m[2]); const k = (m[3] || '').toLowerCase() === 'k';
    if (!sep && !k) continue;
    const v = Number(m[2].replace(/[.,]/g, '')) * (k ? 1000 : 1);
    if (v >= 1000 && v <= 999999999) out.push(v);
  }
  return out;
}
function findTotal(rs) {
  const strong = [], weak = [], free = [];
  for (const raw of rs) {
    const r = fold(raw); const a = amountsIn(r); if (!a.length) continue;
    if (SKIP.test(r)) continue;
    if (STRONG.test(r)) strong.push({ v: a[a.length - 1], label: raw });
    else if (WEAK.test(r)) weak.push({ v: a[a.length - 1], label: raw });
    else if (!NOISE.test(r)) free.push({ v: a[a.length - 1], label: raw });
  }
  if (strong.length) return { kind: 'ok', v: strong[strong.length - 1].v };
  const pool = weak.length ? weak : free;
  const vals = [...new Set(pool.map((c) => c.v))].sort((a, b) => b - a);
  // No strong label: never fill by itself, the user picks (a misread label must not fill the cash amount).
  if (vals.length) return { kind: 'ask', vs: vals.slice(0, 3) };
  return { kind: 'none' };
}
const USER = { groceries: 'Đi chợ', boba: 'Trà sữa', coffee: 'Cà phê', electricity: 'Điện', medicine: 'Thuốc', fuel: 'Xăng xe', food: 'Ăn uống' };
const STORES = { groceries: ['co.opmart', 'coopmart', 'bach hoa xanh', 'winmart', 'lotte mart', 'big c', 'aeon', 'sieu thi'], coffee: ['highlands', 'the coffee house', 'cafe', 'coffee'], boba: ['tra sua', 'gong cha', 'tocotoco'], electricity: ['evn', 'dien luc', 'tien dien'], medicine: ['nha thuoc', 'long chau', 'pharmacity'], fuel: ['petrolimex', 'xang', 'chxd'] };
const word = (t, k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.]/g, '\\.')}($|[^a-z0-9])`).test(t);
function guess(text) {
  const t = fold(text).replace(/\s+/g, ' ');
  const hits = Object.entries(USER).filter(([, n]) => word(t, fold(n)));
  if (hits.length === 1) return hits[0][0];
  for (const [key, ks] of Object.entries(STORES)) if (USER[key] && ks.some((k) => word(t, k))) return key;
  return null;
}
let okT = 0, okC = 0, n = 0;
for (const m of meta) {
  const o = ocr[m.file]; const rs = rows(o.words); const t = findTotal(rs); const c = guess(o.text);
  const expect = m.file === 'r11-nolabel' ? 'ask' : m.total;
  const gotT = t.kind === 'ok' ? t.v : t.kind; const passT = expect === null ? t.kind === 'none' : gotT === expect;
  const passC = c === m.category; n++; okT += passT; okC += passC;
  console.log(`${m.file.padEnd(20)} total ${passT ? 'OK ' : 'BAD'} exp=${expect} got=${t.kind === 'ask' ? 'ask:' + t.vs : gotT} | cat ${passC ? 'OK ' : 'BAD'} exp=${m.category} got=${c} | ${o.ms}ms`);
}
console.log(`total ${okT}/${n}  category ${okC}/${n}`);

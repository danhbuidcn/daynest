import type { OcrWord } from "./types";

type Item = { text: string; x: number; y: number; h: number };

// Rebuilds text rows from word boxes: label on the left and amount on the right end up in one row.
// A tilted photo is straightened first, using the median slope between neighbour words.
export function toRows(words: OcrWord[]): string[] {
  const items: Item[] = words
    .filter((w) => w.text.trim() !== "")
    .map((w) => ({
      text: w.text.trim(),
      x: w.left,
      y: w.top + w.height / 2,
      h: w.height,
    }));

  const slopes: number[] = [];
  for (const a of items) {
    for (const b of items) {
      const dx = b.x - a.x;
      if (dx > 0 && dx < 6 * a.h && Math.abs(b.y - a.y) < 0.8 * a.h)
        slopes.push((b.y - a.y) / dx);
    }
  }
  slopes.sort((a, b) => a - b);
  const k = slopes.length ? slopes[slopes.length >> 1] : 0;

  const sorted = items
    .map((w) => ({ ...w, y: w.y - k * w.x }))
    .sort((a, b) => a.y - b.y);
  const rows: { y: number; h: number; items: Item[] }[] = [];
  for (const w of sorted) {
    const row = rows.find(
      (r) => Math.abs(r.y - w.y) < 0.6 * Math.max(r.h, w.h),
    );
    if (row) row.items.push(w);
    else rows.push({ y: w.y, h: w.h, items: [w] });
  }
  return rows.map((r) =>
    r.items
      .sort((a, b) => a.x - b.x)
      .map((w) => w.text)
      .join(" "),
  );
}

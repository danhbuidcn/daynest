import { historyCategory } from '@/features/receipt/api';
import { recognize } from '@/features/receipt/recognize';
import { guessReceiptCategory } from '@/lib/receipt/category';
import { findDate, findStore } from '@/lib/receipt/meta';
import { toRows } from '@/lib/receipt/rows';
import { findTotal } from '@/lib/receipt/total';

type Cat = { id: string; name: string };

export type ReceiptReading = {
  // Set when a strong "TOTAL" label was found; `ask` lists candidates otherwise (largest first).
  amount: number | null;
  ask: number[];
  date: string | null;
  store: string | null;
  categoryId: string | null;
};

// Photo -> fields. Never saves anything. A failed read throws ReceiptError (see recognize.ts).
// Category order: history of this store, then category name / store keyword on the bill.
// The history step needs the network; it fails silently so an offline read still works (spec C4).
export async function readReceipt(uri: string, categories: Cat[], today: Date = new Date()): Promise<ReceiptReading | null> {
  const words = await recognize(uri);
  if (words.length === 0) return null;
  const rows = toRows(words);
  const total = findTotal(rows);
  const store = findStore(rows);
  const categoryId = (await historyCategory(store, categories)) ?? guessReceiptCategory(rows.join('\n'), categories);
  return {
    amount: total.kind === 'ok' ? total.amount : null,
    ask: total.kind === 'ask' ? total.amounts : [],
    date: findDate(rows, today),
    store,
    categoryId,
  };
}

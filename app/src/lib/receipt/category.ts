import en from '@/locales/en.json';
import vi from '@/locales/vi.json';
import { fold } from '@/lib/spokenAmount';
import { STORE_KEYWORDS } from './storeKeywords';

type Cat = { id: string; name: string };

const EXTRA_NAMES: Record<string, string[]> = { coffee: ['Cà phê', 'Coffee'] };

function namesOf(key: string): string[] {
  const s = (l: { expenses: { suggested: Record<string, string> } }) => l.expenses.suggested[key];
  return [s(vi), s(en), ...(EXTRA_NAMES[key] ?? [])].filter(Boolean).map(fold);
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Whole-word match: "thuoc" must not match inside "thuocla".
function hasWord(text: string, word: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${escapeRe(word)}($|[^a-z0-9])`).test(text);
}

function only(hits: Cat[]): string | null {
  return hits.length === 1 ? hits[0].id : null;
}

// Step 2 (category name on the bill) then step 3 (store keyword). `categories` = the user's expense categories.
export function guessReceiptCategory(text: string, categories: Cat[]): string | null {
  const t = fold(text);
  if (!t) return null;
  const named = only(categories.filter((c) => fold(c.name).length >= 2 && hasWord(t, fold(c.name))));
  if (named) return named;
  for (const [key, words] of Object.entries(STORE_KEYWORDS)) {
    if (!words.some((w) => t.includes(w.trim()) && (w.endsWith(' ') ? hasWord(t, w.trim()) : true))) continue;
    const names = namesOf(key);
    const hit = only(categories.filter((c) => names.includes(fold(c.name))));
    if (hit) return hit;
  }
  return null;
}

import { addDays } from '@/lib/calendar/week';
import { isoDate } from '@/lib/calendar/monthGrid';
import { supabase } from '@/lib/supabase';

const HISTORY_DAYS = 180;

// `%`, `_` and `\` are wildcards in `ilike`; escape them so a store name matches literally.
export const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

// Step 1: the category the user most often gave to this store in the last 180 days (tie -> newest).
// Any failure returns null so the caller falls back to steps 2-3.
export async function historyCategory(
  store: string | null,
  categories: { id: string }[],
  today: Date = new Date(),
): Promise<string | null> {
  if (!store?.trim()) return null;
  try {
    const from = addDays({ year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() }, -HISTORY_DAYS);
    const { data, error } = await supabase
      .from('expenses')
      .select('category_id, spent_on')
      .gte('spent_on', isoDate(from))
      .ilike('note', `${escapeLike(store.trim())}%`)
      .order('spent_on', { ascending: false })
      .limit(50);
    if (error || !data) return null;
    const valid = new Set(categories.map((c) => c.id));
    const counts = new Map<string, number>();
    for (const r of data as { category_id: string | null }[]) {
      if (r.category_id && valid.has(r.category_id)) counts.set(r.category_id, (counts.get(r.category_id) ?? 0) + 1);
    }
    let best: string | null = null;
    for (const [id, n] of counts) if (best === null || n > (counts.get(best) ?? 0)) best = id; // Map keeps insertion = newest first
    return best;
  } catch {
    return null;
  }
}

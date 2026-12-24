import { groupThousands, NOTE_MAX } from '@/lib/expenses';
import type { SpokenExpense } from '@/lib/spokenAmount';

export const SILENCE_STOP_MS = 2000;
export const NO_SPEECH_MS = 15000;

export type VoiceFailure = 'permission' | 'unavailable' | 'network' | 'silence';

// App language → recognizer locale (spec S9 §4.2).
export const speechLang = (language: string | undefined): 'vi-VN' | 'en-US' => (language?.startsWith('vi') ? 'vi-VN' : 'en-US');

// Maps a recognizer error code; `null` = the user stopped it, nothing to show.
export function failureOf(code: string): VoiceFailure | null {
  switch (code) {
    case 'aborted':
      return null;
    case 'not-allowed':
      return 'permission';
    case 'service-not-allowed':
    case 'language-not-supported':
      return 'unavailable';
    case 'network':
      return 'network';
    default:
      return 'silence';
  }
}

export type VoiceField = 'amount' | 'category' | 'note' | 'date';
// `dateEdited`: the user picked the date by hand (a new expense starts on today, so "empty" is not enough).
export type VoiceForm = { amount: string; categoryId: string | null; note: string; dateEdited?: boolean };
// `date` is `YYYY-MM-DD`; only the receipt flow sets it.
export type SpokenFields = SpokenExpense & { date?: string | null };

// A second take overwrites the fields the voice filled and empty ones; fields the user typed stay.
export function applySpoken(
  form: VoiceForm,
  voiced: ReadonlySet<VoiceField>,
  spoken: SpokenFields,
): { patch: Partial<Omit<VoiceForm, 'dateEdited'>> & { date?: string }; filled: VoiceField[] } {
  const patch: Partial<Omit<VoiceForm, 'dateEdited'>> & { date?: string } = {};
  const filled: VoiceField[] = [];
  const free = (field: VoiceField, empty: boolean) => voiced.has(field) || empty;
  if (spoken.amount !== null && free('amount', form.amount === '')) {
    patch.amount = groupThousands(spoken.amount);
    filled.push('amount');
  }
  if (spoken.categoryId !== null && free('category', form.categoryId === null)) {
    patch.categoryId = spoken.categoryId;
    filled.push('category');
  }
  if (spoken.note !== '' && free('note', form.note.trim() === '')) {
    patch.note = spoken.note.slice(0, NOTE_MAX);
    filled.push('note');
  }
  if (spoken.date && free('date', !form.dateEdited)) {
    patch.date = spoken.date;
    filled.push('date');
  }
  return { patch, filled };
}

// Inserts text at the caret of a note (selection replaced), adding a space where words would touch.
export function insertAt(text: string, insert: string, start: number, end: number = start): { text: string; caret: number } {
  const s = Math.max(0, Math.min(start, text.length));
  const e = Math.max(s, Math.min(end, text.length));
  const before = text.slice(0, s);
  const after = text.slice(e);
  const lead = before !== '' && !/\s$/.test(before) ? ' ' : '';
  const tail = after !== '' && !/^\s/.test(after) ? ' ' : '';
  const piece = `${lead}${insert.trim()}${tail}`;
  return { text: before + piece + after, caret: before.length + piece.length };
}

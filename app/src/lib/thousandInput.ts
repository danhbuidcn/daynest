import { formatAmountInput, groupThousands, MAX_AMOUNT, parseAmount } from '@/lib/expenses';

// Amount field with a fixed ".000" tail: the user types "35" and the field means 35.000.
// `amount` is always the full number as text ("35.000", or "" when empty).
// `exact` = the user switched the tail off to type a number that is not a multiple of 1000.
export type AmountField = { amount: string; exact: boolean };

export const THOUSAND_TAIL = '.000';

export const emptyAmountField: AmountField = { amount: '', exact: false };

// A value that is already known (old expense, voice, bill): a multiple of 1000 shows the tail, any other number shows in full.
export function amountFieldOf(amount: number): AmountField {
  return { amount: groupThousands(amount), exact: false };
}

// The tail shows while the number is empty or a multiple of 1000, unless the user switched it off.
export function hasTail({ amount, exact }: AmountField): boolean {
  if (exact) return false;
  const n = parseAmount(amount);
  return amount === '' || (n !== null && n % 1000 === 0);
}

// What the text box holds: the typed part only when the tail shows, else the full number.
export function typedPart(field: AmountField): string {
  return hasTail(field) ? field.amount.slice(0, -THOUSAND_TAIL.length) : field.amount;
}

// The user typed in the box. With the tail, "35" → 35.000; a result above MAX_AMOUNT is ignored.
export function typeAmount(field: AmountField, text: string): AmountField {
  if (!hasTail(field)) return { ...field, amount: formatAmountInput(text) };
  const digits = text.replace(/\D/g, '').replace(/^0+/, '');
  if (!digits) return { ...field, amount: '' };
  const n = Number(digits) * 1000;
  return n > MAX_AMOUNT ? field : { ...field, amount: groupThousands(n) };
}

// Backspace while the box is empty (only the tail is left) switches the tail off.
export function backspaceAmount(field: AmountField): AmountField {
  return hasTail(field) && typedPart(field) === '' ? { ...field, exact: true } : field;
}

// Whole VND of the field, or null when empty, 0 or above MAX_AMOUNT.
export function amountOf(field: AmountField): number | null {
  return parseAmount(field.amount);
}

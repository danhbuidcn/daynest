import { describe, expect, it } from '@jest/globals';

import { MAX_AMOUNT } from '@/lib/expenses';
import { amountFieldOf, amountOf, backspaceAmount, emptyAmountField, hasTail, typeAmount, typedPart } from '@/lib/thousandInput';

describe('thousandInput', () => {
  it('typing 35 means 35.000', () => {
    const f = typeAmount(emptyAmountField, '35');
    expect(f.amount).toBe('35.000');
    expect(amountOf(f)).toBe(35000);
    expect(typedPart(f)).toBe('35');
  });

  it('typing 1250 means 1.250.000', () => {
    const f = typeAmount(emptyAmountField, '1250');
    expect(f.amount).toBe('1.250.000');
    expect(amountOf(f)).toBe(1250000);
    expect(typedPart(f)).toBe('1.250');
  });

  it('keeps typing in the box (dots are re-added)', () => {
    const f = typeAmount(typeAmount(emptyAmountField, '1'), '1.2');
    expect(amountOf(f)).toBe(12000);
  });

  it('a known multiple of 1000 shows the tail', () => {
    const f = amountFieldOf(35000);
    expect(hasTail(f)).toBe(true);
    expect(typedPart(f)).toBe('35');
  });

  it('a known value that is not a multiple of 1000 shows in full, no tail', () => {
    const f = amountFieldOf(12500);
    expect(hasTail(f)).toBe(false);
    expect(typedPart(f)).toBe('12.500');
    expect(amountOf(f)).toBe(12500);
    expect(amountOf(typeAmount(f, '12.5000'))).toBe(125000);
  });

  it('empty field shows the tail and no amount', () => {
    expect(hasTail(emptyAmountField)).toBe(true);
    expect(typedPart(emptyAmountField)).toBe('');
    expect(amountOf(emptyAmountField)).toBeNull();
  });

  it('clearing the typed part empties the amount', () => {
    expect(typeAmount(typeAmount(emptyAmountField, '35'), '').amount).toBe('');
  });

  it('backspace on an empty box switches the tail off, then the full number is typed', () => {
    const off = backspaceAmount(emptyAmountField);
    expect(hasTail(off)).toBe(false);
    const f = typeAmount(off, '12500');
    expect(f.amount).toBe('12.500');
    expect(amountOf(f)).toBe(12500);
    expect(hasTail(f)).toBe(false);
  });

  it('backspace while the box has digits changes nothing', () => {
    const f = typeAmount(emptyAmountField, '35');
    expect(backspaceAmount(f)).toBe(f);
  });

  it('above MAX_AMOUNT: the key is ignored with the tail, null without it', () => {
    const f = typeAmount(emptyAmountField, '100000000');
    expect(amountOf(f)).toBe(MAX_AMOUNT);
    expect(typeAmount(f, '1000000000')).toBe(f);
    const exact = typeAmount(backspaceAmount(emptyAmountField), '999999999999');
    expect(amountOf(exact)).toBeNull();
  });
});

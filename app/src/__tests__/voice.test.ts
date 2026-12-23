import { describe, expect, it } from '@jest/globals';

import { applySpoken, failureOf, insertAt, speechLang, type VoiceField } from '@/lib/voice';

const empty = { amount: '', categoryId: null, note: '' };
const spoken = { amount: 35000, note: 'cà phê', categoryId: 'coffee' };

describe('speechLang / failureOf', () => {
  it('maps the app language', () => {
    expect(speechLang('vi')).toBe('vi-VN');
    expect(speechLang('en')).toBe('en-US');
    expect(speechLang(undefined)).toBe('en-US');
  });
  it('maps recognizer errors', () => {
    expect(failureOf('aborted')).toBeNull();
    expect(failureOf('not-allowed')).toBe('permission');
    expect(failureOf('service-not-allowed')).toBe('unavailable');
    expect(failureOf('language-not-supported')).toBe('unavailable');
    expect(failureOf('network')).toBe('network');
    expect(failureOf('no-speech')).toBe('silence');
    expect(failureOf('client')).toBe('silence');
  });
});

describe('applySpoken', () => {
  it('fills empty fields', () => {
    const r = applySpoken(empty, new Set<VoiceField>(), spoken);
    expect(r.patch).toEqual({ amount: '35.000', categoryId: 'coffee', note: 'cà phê' });
    expect(r.filled).toEqual(['amount', 'category', 'note']);
  });
  it('keeps what the user typed', () => {
    const r = applySpoken({ amount: '10.000', categoryId: 'food', note: 'x' }, new Set<VoiceField>(), spoken);
    expect(r.patch).toEqual({});
  });
  it('overwrites voice-filled fields only', () => {
    const r = applySpoken({ amount: '10.000', categoryId: 'food', note: 'x' }, new Set<VoiceField>(['amount', 'note']), spoken);
    expect(r.patch).toEqual({ amount: '35.000', note: 'cà phê' });
  });
  it('leaves the amount empty when none was heard', () => {
    const r = applySpoken(empty, new Set<VoiceField>(), { amount: null, note: 'mua sách', categoryId: null });
    expect(r.patch).toEqual({ note: 'mua sách' });
  });
});

describe('insertAt', () => {
  it('inserts at the caret with spaces', () => {
    expect(insertAt('Bột mì.Nướng', 'thêm bơ', 7)).toEqual({ text: 'Bột mì. thêm bơ Nướng', caret: 16 });
  });
  it('appends to empty text without a space', () => {
    expect(insertAt('', ' hello ', 0)).toEqual({ text: 'hello', caret: 5 });
  });
  it('replaces a selection', () => {
    expect(insertAt('abc def ghi', 'xyz', 4, 7).text).toBe('abc xyz ghi');
  });
});

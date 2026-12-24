import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { readReceipt } from '@/features/receipt/readReceipt';
import { recognize } from '@/features/receipt/recognize';
import { applySpoken, type VoiceField } from '@/lib/voice';
import type { OcrWord } from '@/lib/receipt/types';

jest.mock('@/features/receipt/recognize', () => ({ recognize: jest.fn() }));
jest.mock('@/lib/supabase', () => ({ supabase: { from: jest.fn(() => { throw new Error('offline'); }) } }));

const mocked = recognize as unknown as jest.Mock<(uri: string) => Promise<OcrWord[]>>;
const cats = [{ id: 'food', name: 'Ăn uống' }, { id: 'coffee', name: 'Cà phê' }];

// One word per line, 40 px apart; a label and its amount share a line when given the same top.
const w = (text: string, left: number, top: number): OcrWord => ({ text, left, top, width: 80, height: 20 });
const bill: OcrWord[] = [
  w('HIGHLANDS', 10, 10), w('COFFEE', 100, 10),
  w('Ngày', 10, 50), w('20/12/2026', 100, 50),
  w('TỔNG', 10, 90), w('CỘNG', 100, 90), w('127.500', 300, 90),
];

describe('readReceipt', () => {
  beforeEach(() => {
    mocked.mockReset();
  });

  it('reads total, date, store and category even when the history call fails (offline)', async () => {
    mocked.mockResolvedValue(bill);
    const r = await readReceipt('file:///a.jpg', cats, new Date(2026, 11, 24));
    expect(r).toMatchObject({ amount: 127500, ask: [], date: '2026-12-20', categoryId: 'coffee' });
    expect(r?.store).toContain('HIGHLANDS');
  });

  it('returns null when the photo has no text', async () => {
    mocked.mockResolvedValue([]);
    expect(await readReceipt('file:///a.jpg', cats)).toBeNull();
  });

  it('passes a read failure to the caller', async () => {
    mocked.mockRejectedValue(new Error('unreadable'));
    await expect(readReceipt('file:///a.jpg', cats)).rejects.toThrow();
  });
});

describe('applySpoken date (receipt)', () => {
  const form = { amount: '', categoryId: null, note: '' };
  const fields = { amount: 127500, note: 'Highlands', categoryId: 'coffee', date: '2026-12-20' };

  it('fills the date while the user has not picked one', () => {
    const r = applySpoken({ ...form, dateEdited: false }, new Set<VoiceField>(), fields);
    expect(r.patch.date).toBe('2026-12-20');
    expect(r.filled).toContain('date');
  });
  it('keeps a date the user picked, and every typed field (AC-R8)', () => {
    const r = applySpoken({ amount: '5.000', categoryId: 'food', note: 'x', dateEdited: true }, new Set<VoiceField>(), fields);
    expect(r.patch).toEqual({});
  });
  it('overwrites a date an earlier read filled', () => {
    const r = applySpoken({ ...form, dateEdited: true }, new Set<VoiceField>(['date']), fields);
    expect(r.patch.date).toBe('2026-12-20');
  });
});

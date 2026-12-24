import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { recognizeText } from 'expo-mlkit-ocr';

import { recognize, ReceiptError, RECOGNIZE_TIMEOUT_MS } from '@/features/receipt/recognize';

jest.mock('expo-mlkit-ocr', () => ({ recognizeText: jest.fn() }));
const mocked = recognizeText as unknown as jest.Mock<(uri: string) => Promise<unknown>>;

const box = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });

describe('recognize', () => {
  afterEach(() => {
    jest.useRealTimers();
    mocked.mockReset();
  });

  it('flattens words into boxes', async () => {
    mocked.mockResolvedValue({
      text: '',
      blocks: [{ text: '', boundingBox: box(0, 0, 0, 0), lines: [{ text: '', boundingBox: box(0, 0, 0, 0), elements: [{ text: 'TOTAL', boundingBox: box(10, 100, 50, 20) }] }] }],
    });
    expect(await recognize('file:///a.jpg')).toEqual([{ text: 'TOTAL', left: 10, top: 100, width: 50, height: 20 }]);
  });

  it('returns [] when the photo has no text', async () => {
    mocked.mockResolvedValue({ text: '', blocks: [] });
    expect(await recognize('file:///a.jpg')).toEqual([]);
  });

  it('throws unreadable when the library fails', async () => {
    mocked.mockRejectedValue(new Error('boom'));
    await expect(recognize('file:///a.jpg')).rejects.toMatchObject({ kind: 'unreadable' });
  });

  it('throws timeout after 10 s', async () => {
    jest.useFakeTimers();
    mocked.mockReturnValue(new Promise(() => {}));
    const p = recognize('file:///a.jpg');
    const check = expect(p).rejects.toBeInstanceOf(ReceiptError);
    jest.advanceTimersByTime(RECOGNIZE_TIMEOUT_MS);
    await check;
    await expect(p).rejects.toMatchObject({ kind: 'timeout' });
  });
});

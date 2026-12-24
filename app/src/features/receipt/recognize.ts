import { recognizeText } from 'expo-mlkit-ocr';

import type { OcrWord } from '@/lib/receipt/types';

export const RECOGNIZE_TIMEOUT_MS = 10_000;

export class ReceiptError extends Error {
  constructor(public readonly kind: 'unreadable' | 'timeout') {
    super(kind);
    this.name = 'ReceiptError';
  }
}

// Reads the words in a photo on the device. A photo with no text gives []; a failure or a slow read throws ReceiptError.
export async function recognize(uri: string): Promise<OcrWord[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new ReceiptError('timeout')), RECOGNIZE_TIMEOUT_MS);
  });
  try {
    const result = await Promise.race([recognizeText(uri), timeout]);
    return result.blocks.flatMap((block) =>
      block.lines.flatMap((line) =>
        line.elements.map((e) => ({
          text: e.text,
          left: e.boundingBox.x,
          top: e.boundingBox.y,
          width: e.boundingBox.width,
          height: e.boundingBox.height,
        })),
      ),
    );
  } catch (e) {
    throw e instanceof ReceiptError ? e : new ReceiptError('unreadable');
  } finally {
    clearTimeout(timer);
  }
}

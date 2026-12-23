export const FULL_SIDE = 1280;
export const THUMB_SIDE = 256;
export const FULL_QUALITY = 0.7;
export const THUMB_QUALITY = 0.6;
export const SIGNED_URL_SECONDS = 3600;

export type AttachmentTarget = { kind: 'expense' | 'note'; id: string };

// Max photos per entity; mirrors app_config defaults (the DB trigger is the real limit).
export const DEFAULT_LIMITS = { expense: 3, note: 5 } as const;

// Resize target keeping the aspect ratio; null when the image already fits.
export function fitSide(width: number, height: number, max: number): { width: number; height: number } | null {
  const long = Math.max(width, height);
  if (long <= max) return null;
  return width >= height
    ? { width: max, height: Math.round((height * max) / width) }
    : { width: Math.round((width * max) / height), height: max };
}

export const filePath = (userId: string, attachmentId: string) => `${userId}/${attachmentId}.jpg`;
export const thumbPath = (path: string) => path.replace(/\.jpg$/, '_t.jpg');

// How many more photos fit (never negative).
export const remainingSlots = (limit: number, existing: number, pending = 0) => Math.max(0, limit - existing - pending);

export type AttachmentErrorKind = 'limit' | 'permission' | 'other';

export class AttachmentLimitError extends Error {}
export class CameraPermissionError extends Error {}

export function classifyAttachmentError(e: unknown): AttachmentErrorKind {
  if (e instanceof AttachmentLimitError || (e instanceof Error && e.message.includes('attachment_limit'))) return 'limit';
  if (e instanceof CameraPermissionError) return 'permission';
  const msg = (e as { message?: unknown } | null)?.message;
  return typeof msg === 'string' && msg.includes('attachment_limit') ? 'limit' : 'other';
}

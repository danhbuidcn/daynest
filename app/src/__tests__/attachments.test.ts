import { describe, expect, it } from '@jest/globals';

import {
  AttachmentLimitError,
  CameraPermissionError,
  classifyAttachmentError,
  filePath,
  fitSide,
  remainingSlots,
  thumbPath,
} from '@/lib/attachments';

describe('fitSide', () => {
  it('keeps small images', () => expect(fitSide(1280, 720, 1280)).toBeNull());
  it('scales landscape by width', () => expect(fitSide(4000, 3000, 1280)).toEqual({ width: 1280, height: 960 }));
  it('scales portrait by height', () => expect(fitSide(3000, 4000, 256)).toEqual({ width: 192, height: 256 }));
});

describe('paths', () => {
  it('puts files in the user folder', () => expect(filePath('u1', 'a1')).toBe('u1/a1.jpg'));
  it('derives the thumbnail path', () => expect(thumbPath('u1/a1.jpg')).toBe('u1/a1_t.jpg'));
});

describe('remainingSlots', () => {
  it('counts saved and pending photos', () => expect(remainingSlots(3, 1, 1)).toBe(1));
  it('never goes below 0', () => expect(remainingSlots(3, 3, 2)).toBe(0));
});

describe('classifyAttachmentError', () => {
  it('detects the DB limit message', () => expect(classifyAttachmentError(new Error('attachment_limit'))).toBe('limit'));
  it('detects a plain object from Supabase', () => expect(classifyAttachmentError({ message: 'x attachment_limit' })).toBe('limit'));
  it('detects our limit error', () => expect(classifyAttachmentError(new AttachmentLimitError())).toBe('limit'));
  it('detects a refused camera', () => expect(classifyAttachmentError(new CameraPermissionError())).toBe('permission'));
  it('falls back to other', () => expect(classifyAttachmentError(new Error('boom'))).toBe('other'));
});

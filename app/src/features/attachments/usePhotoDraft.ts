import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { useCallback, useState } from 'react';

import { remainingSlots, type AttachmentTarget } from '@/lib/attachments';
import { listAttachments, removeAttachments, signedUrls, uploadPhoto, type Attachment } from './api';
import type { CompressedPhoto } from './pick';

export type PendingPhoto = { id: string; photo: CompressedPhoto; status: 'pending' | 'uploading' | 'error' };

export const ATTACHMENTS_KEY = 'attachments';

// Saved photos of one expense / note, each with a signed thumbnail link.
export type SavedPhoto = Attachment & { thumbUrl?: string };

async function loadSaved(target: AttachmentTarget): Promise<SavedPhoto[]> {
  const rows = await listAttachments(target);
  const urls = await signedUrls(rows.map((r) => r.path), true).catch(() => ({}) as Record<string, string>);
  return rows.map((r) => ({ ...r, thumbUrl: urls[r.path] }));
}

// Form-side state of a photo list: saved photos (edit), new ones waiting for "Lưu", saved ones marked for removal.
// Nothing leaves the device until `commit()`; the target row must exist by then.
export function usePhotoDraft(target: AttachmentTarget, limit: number, enabled: boolean) {
  const queryClient = useQueryClient();
  const saved = useQuery({ queryKey: [ATTACHMENTS_KEY, target.kind, target.id], queryFn: () => loadSaved(target), enabled });
  const [pending, setPending] = useState<PendingPhoto[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);

  const kept = (saved.data ?? []).filter((a) => !removed.includes(a.id));
  const slots = remainingSlots(limit, kept.length, pending.length);

  const add = useCallback((photos: CompressedPhoto[]) => {
    setPending((p) => [...p, ...photos.map((photo) => ({ id: Crypto.randomUUID(), photo, status: 'pending' as const }))]);
  }, []);

  const drop = useCallback((id: string) => {
    setPending((p) => p.filter((x) => x.id !== id));
    setRemoved((r) => (saved.data?.some((a) => a.id === id) ? [...r, id] : r));
  }, [saved.data]);

  // Removes marked photos, then uploads the waiting ones one by one. Returns how many failed
  // (those stay in the list with status 'error'; call again to retry them).
  const commit = useCallback(async (): Promise<number> => {
    const gone = (saved.data ?? []).filter((a) => removed.includes(a.id));
    if (gone.length) {
      await removeAttachments(gone);
      setRemoved([]);
    }
    let failed = 0;
    for (const item of pending) {
      setPending((p) => p.map((x) => (x.id === item.id ? { ...x, status: 'uploading' } : x)));
      try {
        await uploadPhoto(target, item.photo, item.id);
        setPending((p) => p.filter((x) => x.id !== item.id));
      } catch {
        failed += 1;
        setPending((p) => p.map((x) => (x.id === item.id ? { ...x, status: 'error' } : x)));
      }
    }
    await queryClient.invalidateQueries({ queryKey: [ATTACHMENTS_KEY, target.kind, target.id] });
    return failed;
  }, [saved.data, removed, pending, target, queryClient]);

  return { kept, pending, slots, count: kept.length + pending.length, hasChanges: pending.length > 0 || removed.length > 0, add, drop, commit };
}

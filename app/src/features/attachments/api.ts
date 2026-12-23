import * as Crypto from 'expo-crypto';

import { filePath, thumbPath, SIGNED_URL_SECONDS, AttachmentLimitError, type AttachmentTarget } from '@/lib/attachments';
import { cleanQueuedFiles } from '@/lib/attachments/cleanup';
import { assertCanWrite, isDeviceOnline } from '@/lib/connection';
import { supabase } from '@/lib/supabase';
import type { CompressedPhoto } from './pick';

const BUCKET = 'attachments';

export type Attachment = {
  id: string;
  expense_id: string | null;
  note_id: string | null;
  path: string;
  width: number;
  height: number;
  bytes: number;
  created_at: string;
};

const COLUMNS = 'id, expense_id, note_id, path, width, height, bytes, created_at';

async function currentUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('signed_out');
  return id;
}

async function upload(path: string, uri: string): Promise<number> {
  const bytes = await (await fetch(uri)).arrayBuffer();
  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: 'image/jpeg', upsert: true });
  if (error) throw error;
  return bytes.byteLength;
}

// Files first, then the row: a failed upload leaves no row, a failed row leaves files for the cleanup queue.
// The id is made here, so a retry of the same photo reuses the same path.
export async function uploadPhoto(target: AttachmentTarget, photo: CompressedPhoto, id = Crypto.randomUUID()): Promise<Attachment> {
  assertCanWrite();
  const userId = await currentUserId();
  const path = filePath(userId, id);
  const bytes = await upload(path, photo.uri);
  await upload(thumbPath(path), photo.thumbUri);
  const { data, error } = await supabase
    .from('attachments')
    .insert({
      id,
      [target.kind === 'expense' ? 'expense_id' : 'note_id']: target.id,
      path,
      width: photo.width,
      height: photo.height,
      bytes,
    })
    .select(COLUMNS)
    .single();
  if (error) {
    await removeFiles([path]);
    if (error.message.includes('attachment_limit')) throw new AttachmentLimitError();
    throw error;
  }
  return data as Attachment;
}

export async function listAttachments(target: AttachmentTarget): Promise<Attachment[]> {
  const { data, error } = await supabase
    .from('attachments')
    .select(COLUMNS)
    .eq(target.kind === 'expense' ? 'expense_id' : 'note_id', target.id)
    .order('created_at');
  if (error) throw error;
  return (data ?? []) as Attachment[];
}

// Signed links for full photos (or thumbnails), keyed by path. Bucket stays private.
export async function signedUrls(paths: string[], thumb = false): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const files = thumb ? paths.map(thumbPath) : paths;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(files, SIGNED_URL_SECONDS);
  if (error) throw error;
  const out: Record<string, string> = {};
  (data ?? []).forEach((d, i) => {
    if (d.signedUrl) out[paths[i]] = d.signedUrl;
  });
  return out;
}

// Removes the files (full + thumbnail). Used before deleting a row, an expense or a note.
// Failures are swallowed: the DB trigger queues the same paths in attachment_deletes.
export async function removeFiles(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  await supabase.storage
    .from(BUCKET)
    .remove(paths.flatMap((p) => [p, thumbPath(p)]))
    .catch(() => {});
}

export async function removeAttachments(items: Pick<Attachment, 'id' | 'path'>[]): Promise<void> {
  if (items.length === 0) return;
  assertCanWrite();
  await removeFiles(items.map((a) => a.path));
  const { error } = await supabase.from('attachments').delete().in('id', items.map((a) => a.id));
  if (error) throw error;
}

// Paths of every photo under the given expenses / notes, so the caller can clean files before a delete.
export async function pathsFor(kind: AttachmentTarget['kind'], ids: string[]): Promise<string[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from('attachments')
    .select('path')
    .in(kind === 'expense' ? 'expense_id' : 'note_id', ids);
  if (error) throw error;
  return (data ?? []).map((r: { path: string }) => r.path);
}

// Opening the app: delete files the DB queued (attachment_deletes) that a closed app never removed.
export function cleanOrphanFiles(): Promise<number> {
  return cleanQueuedFiles(
    {
      listQueued: async () => {
        const { data, error } = await supabase.rpc('my_attachment_deletes');
        if (error) throw error;
        return (data ?? []) as string[];
      },
      removeFromBucket: async (paths) => {
        const { error } = await supabase.storage.from(BUCKET).remove(paths);
        if (error) throw error;
      },
      clearQueued: async (paths) => {
        const { error } = await supabase.rpc('clear_attachment_deletes', { paths });
        if (error) throw error;
      },
    },
    isDeviceOnline(),
  );
}

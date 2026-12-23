import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { cleanQueuedFiles, resetCleanupSession, type CleanupDeps } from '@/lib/attachments/cleanup';

const make = (paths: string[]) =>
  ({
    listQueued: jest.fn(async () => paths),
    removeFromBucket: jest.fn(async () => {}),
    clearQueued: jest.fn(async () => {}),
  }) satisfies CleanupDeps;

beforeEach(resetCleanupSession);

describe('cleanQueuedFiles', () => {
  it('removes files, then clears the queue rows', async () => {
    const d = make(['u/a.jpg', 'u/a_t.jpg']);
    expect(await cleanQueuedFiles(d, true)).toBe(2);
    expect(d.removeFromBucket).toHaveBeenCalledWith(['u/a.jpg', 'u/a_t.jpg']);
    expect(d.clearQueued).toHaveBeenCalledWith(['u/a.jpg', 'u/a_t.jpg']);
  });
  it('does nothing offline, and tries again once online', async () => {
    const d = make(['u/a.jpg']);
    expect(await cleanQueuedFiles(d, false)).toBe(0);
    expect(d.listQueued).not.toHaveBeenCalled();
    expect(await cleanQueuedFiles(d, true)).toBe(1);
  });
  it('runs once per session', async () => {
    const d = make(['u/a.jpg']);
    await cleanQueuedFiles(d, true);
    expect(await cleanQueuedFiles(d, true)).toBe(0);
    expect(d.listQueued).toHaveBeenCalledTimes(1);
  });
  it('keeps the queue rows when the bucket delete fails', async () => {
    const d = make(['u/a.jpg']);
    d.removeFromBucket.mockRejectedValue(new Error('network'));
    expect(await cleanQueuedFiles(d, true)).toBe(0);
    expect(d.clearQueued).not.toHaveBeenCalled();
  });
  it('skips the bucket call on an empty queue', async () => {
    const d = make([]);
    expect(await cleanQueuedFiles(d, true)).toBe(0);
    expect(d.removeFromBucket).not.toHaveBeenCalled();
  });
});

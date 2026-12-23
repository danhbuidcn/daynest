// Drains the server-side queue of files whose rows are gone (app was closed before the delete finished).
export type CleanupDeps = {
  listQueued: () => Promise<string[]>;
  removeFromBucket: (paths: string[]) => Promise<void>;
  clearQueued: (paths: string[]) => Promise<void>;
};

let doneThisSession = false;

export const resetCleanupSession = () => {
  doneThisSession = false;
};

// Runs once per app session. Any failure leaves the queue as it is, so the next launch retries.
// Returns how many files were cleared.
export async function cleanQueuedFiles(deps: CleanupDeps, online: boolean): Promise<number> {
  if (doneThisSession || !online) return 0;
  doneThisSession = true;
  try {
    const paths = await deps.listQueued();
    if (paths.length === 0) return 0;
    await deps.removeFromBucket(paths);
    await deps.clearQueued(paths);
    return paths.length;
  } catch {
    return 0;
  }
}

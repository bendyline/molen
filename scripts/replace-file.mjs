// Windows refuses to rename over a file another process has open, and something often does for a
// moment: an antivirus scanning the temporary file that was just written, an indexer, or an
// editor's file watcher. Those locks clear within a second or two, so the asset build retries them
// rather than failing a long build part way through.
import { randomUUID } from 'node:crypto';
import { rename, rm, writeFile } from 'node:fs/promises';

const WINDOWS_LOCKS = new Set(['EBUSY', 'EPERM', 'EACCES', 'EUNKNOWN', 'UNKNOWN']);

/** Run `operation`, retrying it for about five seconds while Windows reports a file lock. */
export async function retryWindowsLock(operation) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (process.platform !== 'win32' || attempt >= 20 || !WINDOWS_LOCKS.has(error.code))
        throw error;
      await new Promise((done) => setTimeout(done, Math.min(25 * 2 ** attempt, 250)));
    }
  }
}

/**
 * Replace `path` with `bytes` all at once: write a temporary file beside it, then rename that over
 * it. The temporary file never outlives the call, even when the rename fails.
 */
export async function replaceFile(path, bytes) {
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, bytes);
    await retryWindowsLock(() => rename(temporary, path));
  } finally {
    await rm(temporary, { force: true });
  }
}

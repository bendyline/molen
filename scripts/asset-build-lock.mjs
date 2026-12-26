// One asset build at a time in a checkout: two would move each other's GLBs aside. The lock names
// the build's process and is touched while it runs, so one that was killed holds nothing.
import { mkdir, readFile, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const HEARTBEAT_MS = 2000;
// A lock touched more recently than this belongs to a build that may still be running.
const LIVE_MS = 10_000;

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
}

/** Take the lock in `directory`, or throw while another build holds it. Returns its release. */
export async function holdBuildLock(directory) {
  const path = join(directory, 'running.json');
  await mkdir(directory, { recursive: true });
  try {
    const { pid } = JSON.parse(await readFile(path, 'utf8'));
    if (pid !== process.pid && Date.now() - (await stat(path)).mtimeMs < LIVE_MS && alive(pid))
      throw new Error(
        `Another asset build (process ${pid}) is running in this checkout. Let it finish or stop it first.`,
      );
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
  }
  await writeFile(path, JSON.stringify({ pid: process.pid }));
  const heartbeat = setInterval(() => {
    const now = new Date();
    utimes(path, now, now).catch(() => {});
  }, HEARTBEAT_MS);
  heartbeat.unref();
  return async () => {
    clearInterval(heartbeat);
    await rm(path, { force: true });
  };
}

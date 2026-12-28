// Builds one regional model archive, and runs many of them at once. Deflating the models in
// JavaScript is nearly all of the content pack build, and each archive depends only on its own
// files, so worker threads take one archive each. The bytes do not depend on the worker count.
import { once } from 'node:events';
import { copyFile, readFile, stat, writeFile } from 'node:fs/promises';
import { availableParallelism, totalmem } from 'node:os';
import { join, resolve } from 'node:path';
import { Worker } from 'node:worker_threads';
import { createPack, describePack, sha256 } from '@bendyline/molen-pack';
import { openFilePack } from '@bendyline/molen-pack/node';

const MiB = 1024 * 1024;
/** Below this many bytes of models, starting threads costs more than it saves. */
const INLINE_BYTES = 64 * MiB;
/** Memory to allow for each worker: an archive's models, their deflated copies and its zip. */
const WORKER_BYTES = 2048 * MiB;
const MAX_WORKERS = 8;

/** Write a built pack under the name its bytes give it; returns its index entry. */
export async function writeArchive(outDir, built, maxBytes) {
  if (built.bytes.length > maxBytes)
    throw new Error(`Built archive exceeds limit: ${built.manifest.id}`);
  const digest = await sha256(built.bytes);
  const file = `${built.manifest.id}-${digest.slice(7, 19)}.zip`;
  await writeFile(join(outDir, file), built.bytes);
  return {
    version: built.manifest.version,
    file,
    size: built.bytes.length,
    contentHash: built.manifest.contentHash,
  };
}

/** The earlier build of the same archive, copied into `outDir` if it is elsewhere, or undefined. */
async function reuseArchive({ outDir, maxBytes, cached }, described) {
  for (const { directory, entry } of cached) {
    if (
      entry?.contentHash !== described.contentHash ||
      entry.version !== described.version ||
      !(entry.size <= maxBytes) ||
      !/^[a-zA-Z0-9_.-]+\.zip$/.test(entry.file) ||
      !entry.file.startsWith(`${described.id}-`)
    )
      continue;
    const archive = join(directory, entry.file);
    let pack;
    let matches = false;
    try {
      if ((await stat(archive)).size !== entry.size) continue;
      pack = await openFilePack(archive, { expect: { contentHash: described.contentHash } });
      matches = ['id', 'version', 'title', 'license', 'notice'].every(
        (field) => pack.manifest[field] === described[field],
      );
    } catch {
      /* A missing or invalid cached archive is rebuilt. */
    } finally {
      pack?.close();
    }
    if (!matches) continue;
    // Outside the `try`: a copy that fails (a full disk) is an error, not an invalid cache. Taken
    // for one, the archive was built again, minutes of work, to fail on writing that instead.
    if (resolve(directory) !== resolve(outDir)) await copyFile(archive, join(outDir, entry.file));
    return entry;
  }
}

/**
 * Build, or reuse, the archive a task describes: `{ sourceDir, outDir, paths, options, maxBytes,
 * cached, size }`. With `describeOnly` nothing is written, and the entry has only what the files
 * themselves give: `version` and `contentHash`. Tasks and results are plain data, so they cross to
 * a worker unchanged.
 */
export async function buildArchive(task) {
  const files = [];
  for (const path of task.paths)
    files.push({ path, bytes: new Uint8Array(await readFile(join(task.sourceDir, path))) });
  const described = await describePack(files, task.options);
  const entry = task.describeOnly
    ? { version: described.version, contentHash: described.contentHash }
    : ((await reuseArchive(task, described)) ??
      (await writeArchive(task.outDir, await createPack(files, task.options), task.maxBytes)));
  const hashes = Object.entries(described.entries).map(([path, { sha256: hash }]) => [path, hash]);
  return { entry, hashes };
}

function workersFor(tasks) {
  if (tasks.reduce((total, task) => total + task.size, 0) < INLINE_BYTES) return 1;
  const memory = Math.max(1, Math.floor(totalmem() / WORKER_BYTES));
  return Math.min(tasks.length, availableParallelism(), memory, MAX_WORKERS);
}

async function buildInWorker(worker, task) {
  worker.postMessage(task);
  // Rejects if the worker itself fails, as when it runs out of memory.
  const [{ result, error }] = await once(worker, 'message');
  if (error) throw error;
  return result;
}

/**
 * Build every task's archive. `onBuilt(index, result)` is called in task order whichever finishes
 * first. After a failure no other archive is started; those under way finish, then it is thrown.
 */
export async function buildArchives(tasks, { workers = workersFor(tasks), onBuilt }) {
  const results = [];
  let next = 0;
  let reported = 0;
  let failure;
  const drain = async (build) => {
    while (failure === undefined && next < tasks.length) {
      const index = next++;
      try {
        results[index] = await build(tasks[index]);
        while (failure === undefined && results[reported] !== undefined) {
          onBuilt(reported, results[reported]);
          reported++;
        }
      } catch (error) {
        failure ??= { error };
      }
    }
  };
  if (workers <= 1) await drain(buildArchive);
  else {
    const pool = Array.from(
      { length: workers },
      () => new Worker(new URL('./regional-archive-worker.mjs', import.meta.url)),
    );
    try {
      await Promise.all(pool.map((worker) => drain((task) => buildInWorker(worker, task))));
    } finally {
      await Promise.all(pool.map((worker) => worker.terminate()));
    }
  }
  if (failure !== undefined) throw failure.error;
}

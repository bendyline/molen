/**
 * Runs the contact and daylight scans of several aircraft side by side on worker threads. One
 * aircraft takes about a second to scan for contact and several for daylight; the fleet is 54.
 */
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker } from 'node:worker_threads';

/**
 * `kind` is 'contact' or 'daylight'; `options` go to that scan (`source`). Resolves to one
 * `[slug, result]` pair per slug, in the order given.
 */
export async function scanFleet(kind, slugs, options = {}) {
  const queue = [...slugs],
    results = new Map(),
    size = Math.max(1, Math.min(slugs.length, 6, availableParallelism() - 1));
  await Promise.all(
    Array.from(
      { length: size },
      () =>
        new Promise((done, fail) => {
          const worker = new Worker(new URL(import.meta.url)),
            next = () => {
              const slug = queue.shift();
              if (slug === undefined) worker.terminate().then(done, fail);
              else worker.postMessage({ kind, slug, options });
            };
          worker.on('message', ({ slug, result, error }) => {
            if (error === undefined) {
              results.set(slug, result);
              next();
            } else worker.terminate().then(() => fail(new Error(`${slug}: ${error}`)), fail);
          });
          worker.on('error', fail);
          next();
        }),
    ),
  );
  return slugs.map((slug) => [slug, results.get(slug)]);
}

if (!isMainThread && parentPort) {
  // The scan modules import this one, so they are loaded on the first job, not while this
  // module is still being evaluated.
  parentPort.on('message', async ({ kind, slug, options }) => {
    try {
      const scan =
        kind === 'contact'
          ? (await import('./check-aircraft-contact.mjs')).scanAircraft
          : (await import('./check-aircraft-daylight.mjs')).scanAircraftDaylight;
      parentPort.postMessage({ slug, result: await scan(slug, options) });
    } catch (error) {
      parentPort.postMessage({ slug, error: String(error?.stack ?? error) });
    }
  });
}

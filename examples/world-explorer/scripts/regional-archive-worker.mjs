// One thread of buildArchives (regional-archive.mjs): builds the archive of each task it is sent.
import { parentPort } from 'node:worker_threads';
import { buildArchive } from './regional-archive.mjs';

parentPort.on('message', async (task) => {
  try {
    parentPort.postMessage({ result: await buildArchive(task) });
  } catch (error) {
    parentPort.postMessage({ error });
  }
});

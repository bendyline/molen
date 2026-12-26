// The asset.json beside each runtime GLB: its hash, bounds, collision hulls and detail levels. A
// build writes it with the GLB, so like the GLB it is not in Git. A bundle's release already holds
// every one of them: the job records (asset-records.tar.gz, scripts/asset-job-cache.mjs) keep the
// bytes of the sidecars each job wrote. This reads them back out.
import { mkdir, readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import * as tar from 'tar';
import { isBuiltSidecar } from './asset-outputs.mjs';
import { replaceFile } from './replace-file.mjs';

const RECORD = /^(?:asset-build\/jobs\/)?([a-z0-9][\w.-]*)\.json$/i;
const READERS = 32;

/** The sidecars that `texts` (a job record's text by job id) recorded, as each was left last. */
function replayed(texts) {
  const imports = [];
  const later = [];
  for (const [id, text] of texts) {
    // Cheap enough to skip the thousands of records that hold none.
    if (!text.includes('/asset.json')) continue;
    let record;
    try {
      record = JSON.parse(text);
    } catch (error) {
      if (error instanceof SyntaxError) continue;
      throw error;
    }
    (id.startsWith('import-') ? imports : later).push(...(record.replay ?? []));
  }
  // The jobs after the imports (the landmark LODs) rewrite what an import wrote.
  const sidecars = new Map();
  for (const { path, bytes } of [...imports, ...later])
    if (isBuiltSidecar(path)) sidecars.set(path, Buffer.from(bytes, 'base64'));
  return sidecars;
}

/** The sidecars in a bundle's asset-records.tar.gz, by repository path. */
export async function archivedSidecars(file) {
  const texts = new Map();
  await tar.t({
    file,
    strict: true,
    onReadEntry(entry) {
      const id = entry.path.startsWith('asset-build/jobs/') && RECORD.exec(entry.path)?.[1];
      if (!id) return;
      const chunks = [];
      entry.on('data', (bytes) => chunks.push(bytes));
      entry.on('end', () => texts.set(id, Buffer.concat(chunks).toString('utf8')));
    },
  });
  return replayed(texts);
}

/** The sidecars in this checkout's own job records (.artifacts/asset-build/jobs). */
export async function recordedSidecars(directory) {
  const names = await readdir(directory).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const texts = new Map();
  const queue = names.filter((name) => RECORD.test(name));
  await Promise.all(
    Array.from({ length: READERS }, async () => {
      while (queue.length) {
        const name = queue.pop();
        texts.set(RECORD.exec(name)[1], await readFile(join(directory, name), 'utf8'));
      }
    }),
  );
  return replayed(texts);
}

/**
 * What a sidecar gets wrong about the GLBs of a bundle (`bundled`: their size and hash by path).
 * `stale`: the files it records other bytes of, which every pack build rejects. `lods`: runtime
 * LODs it records but does not name in files.variants, where packs look them up.
 */
export function sidecarProblems(path, sidecar, bundled) {
  const problems = { stale: [], lods: [] };
  if (sidecar?.format !== 'molen/asset@1') return problems;
  const directory = dirname(path);
  const compare = (file, hash) => {
    const glb = bundled.get(`${directory}/${file}`);
    if (hash && glb && hash !== `sha256:${glb.sha256}`) problems.stale.push(file);
  };
  compare(sidecar.files?.main, sidecar.hash);
  const lods = sidecar.runtimeLods;
  if (lods && lods.masterHash !== sidecar.hash)
    problems.lods.push(`${path}: runtimeLods were derived from another master`);
  for (const level of lods?.levels ?? []) {
    compare(level.file, level.hash);
    if (sidecar.files?.variants?.[level.name] !== level.file)
      problems.lods.push(`${path}: files.variants.${level.name} must name ${level.file}`);
  }
  return problems;
}

export const readSidecar = (root, path) =>
  readFile(join(root, path), 'utf8').then(JSON.parse, (error) => {
    if (error.code !== 'ENOENT') throw error;
  });

/** The built sidecars on disk beside these GLBs, with the size and hash of each. */
export async function installedSidecars(root, files, { fileInfo, fileCache }) {
  const found = [];
  const queue = [...new Set(files.map((file) => `${dirname(file.path)}/asset.json`))].filter(
    isBuiltSidecar,
  );
  await Promise.all(
    Array.from({ length: READERS }, async () => {
      while (queue.length) {
        const path = queue.pop();
        try {
          found.push({ path, ...(await fileInfo(join(root, path), { fileCache })) });
        } catch (error) {
          if (error.code !== 'ENOENT') throw error;
        }
      }
    }),
  );
  return found.sort((a, b) => (a.path < b.path ? -1 : 1));
}

/**
 * Write the `sidecars` that describe `files`, the installed GLBs. One that already says the same
 * is left as it is, whatever its layout. Returns the paths of those now on disk, and how many of
 * them were written.
 */
export async function placeSidecars(root, sidecars, files) {
  const bundled = new Map(files.map((file) => [file.path, file]));
  const placed = [];
  let written = 0;
  for (const [path, bytes] of sidecars) {
    const sidecar = JSON.parse(bytes.toString('utf8'));
    // A record outlives a model that was renamed or removed.
    if (
      !bundled.has(`${dirname(path)}/${sidecar.files?.main}`) ||
      sidecarProblems(path, sidecar, bundled).stale.length
    )
      continue;
    const current = await readSidecar(root, path).catch((error) => {
      if (!(error instanceof SyntaxError)) throw error;
    });
    if (!isDeepStrictEqual(current, sidecar)) {
      await mkdir(dirname(join(root, path)), { recursive: true });
      await replaceFile(join(root, path), bytes);
      written++;
    }
    placed.push(path);
  }
  return { placed, written };
}

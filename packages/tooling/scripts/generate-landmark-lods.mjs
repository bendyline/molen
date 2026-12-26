import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAssetFileCache } from '../../../scripts/asset-file-cache.mjs';
import { traceVerifiedAssetOutputs } from '../../../scripts/verified-asset-outputs.mjs';
import { mapStructures } from '../../worldgen/scripts/map-structure-models.mjs';
import { writeIndex } from '../../worldgen/scripts/structure-model-files.mjs';
import { currentLandmarkLods } from './current-landmark-lods.mjs';
import { buildOperatingLods, operatingLodRecipeHash } from './operating-runtime-lods.mjs';
import {
  buildModelLandmarkLods as buildLandmarkLods,
  landmarkLodRecipeHash,
} from './source-runtime-lods.mjs';

const operatingModels = new Map(
  mapStructures.map((model) => [`molen.worldgen.structure.${model.id}`, model]),
);

function recipeHash(id) {
  const operating = operatingModels.get(id);
  return operating ? operatingLodRecipeHash(operating) : landmarkLodRecipeHash(id);
}

/**
 * Name each level in `files.variants`, in level order, ahead of any other variant. The builders
 * add levels to whatever variants the sidecar already had, so their key order followed its history
 * (a replayed import has none), and CI compares committed sidecars byte for byte. Kept here rather
 * than in the builders: their source text is part of every landmark's LOD recipe hash.
 */
function writeVariants(sidecar, levels) {
  const variants = Object.fromEntries(levels.map((level) => [level.name, level.file]));
  for (const [name, file] of Object.entries(sidecar.files.variants ?? {})) variants[name] ??= file;
  sidecar.files.variants = variants;
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Tell the build which masters this run relied on. It records what a job opens, and a master whose
 * hash was already known was not opened.
 */
async function traceMasters(masters) {
  const directory = process.env.MOLEN_ASSET_TRACE_DIRECTORY;
  if (!directory || !masters.size) return;
  const dependencies = [...masters].map(([path, value]) => ({
    kind: 'file',
    path: relative(root, path).split(sep).join('/'),
    value,
  }));
  await writeFile(
    join(directory, `verified-masters-${randomUUID()}.json`),
    JSON.stringify({ dependencies, writes: [] }),
  );
}

const one = process.argv.find((arg) => arg.startsWith('--one='))?.slice(6);
if (one) {
  const sidecarPath = resolve(root, one);
  const before = JSON.parse(await readFile(sidecarPath, 'utf8'));
  const operating = operatingModels.get(before.id);
  const record = operating
    ? await buildOperatingLods(sidecarPath, before, operating)
    : await buildLandmarkLods(sidecarPath, { force: process.argv.includes('--force') });
  const sidecar = operating ? before : JSON.parse(await readFile(sidecarPath, 'utf8'));
  sidecar.runtimeLods = record;
  writeVariants(sidecar, record.levels);
  await writeIndex(sidecarPath, `${JSON.stringify(sidecar, null, 2)}\n`);
  console.log(JSON.stringify(record));
} else {
  const pack = JSON.parse(await readFile(resolve(root, 'content/worldgen/stylepack.json'), 'utf8'));
  const ids = process.argv
    .find((arg) => arg.startsWith('--ids='))
    ?.slice(6)
    .toLowerCase()
    .split(',');
  const concurrency = Number(
    process.argv.find((arg) => arg.startsWith('--concurrency='))?.slice(14) ?? 3,
  );
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 8)
    throw new Error('concurrency must be 1–8');
  const entries = Object.entries(pack.assets)
    .filter(
      ([id]) =>
        id.startsWith('molen.worldgen.structure.') &&
        (!ids || ids.some((part) => id.includes(part))),
    )
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const directory = resolve(root, '.artifacts/landmark-lods');
  await mkdir(directory, { recursive: true });
  // Import-cache replay can restore the master sidecar before LOD metadata was added.
  // Reports are optional local caches: recipe, master and all four files must still verify.
  const previous = new Map();
  for (const name of ['build.json', 'selected-build.json']) {
    try {
      const report = JSON.parse(await readFile(resolve(directory, name), 'utf8'));
      for (const { id, ...record } of report.outputs ?? []) previous.set(id, record);
    } catch (error) {
      if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;
    }
  }
  const retainedPaths = [];
  // The build has hashed these files already. One whose size, times and identity are unchanged
  // since is not read again: that took most of a build in which few models change.
  const known = await createAssetFileCache(root);
  const hashFile = async (path) => {
    const { sha256 } = await known.get(path, 'sha256', async () => {
      const bytes = await readFile(path);
      return { size: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
    });
    return `sha256:${sha256}`;
  };
  const masters = new Map();
  let cursor = 0,
    finished = 0,
    reused = 0;
  const failures = [];
  const outputs = [];
  const started = Date.now();
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      while (cursor < entries.length) {
        const [id, path] = entries[cursor++];
        const sidecarPath = resolve(root, 'content/worldgen', path);
        let current;
        try {
          current =
            !process.argv.includes('--force') &&
            (await currentLandmarkLods(
              sidecarPath,
              await recipeHash(id),
              previous.get(id),
              hashFile,
            ));
          if (current) {
            const sidecar = JSON.parse(await readFile(sidecarPath, 'utf8'));
            masters.set(
              resolve(dirname(sidecarPath), sidecar.files.main),
              sidecar.hash.slice('sha256:'.length),
            );
            sidecar.runtimeLods = current;
            // A replayed import sidecar has no variants; packs find each level only through them.
            writeVariants(sidecar, current.levels);
            await writeIndex(sidecarPath, `${JSON.stringify(sidecar, null, 2)}\n`);
          }
        } catch (error) {
          // One model's error (such as a sidecar another process keeps locked) is recorded like a
          // failed build, not thrown: the other workers finish, and a rerun verifies their output.
          failures.push({ id, error: error?.stack ?? String(error) });
          console.error(`${id}: FAILED ${error?.message ?? error}`);
          continue;
        }
        if (current) {
          retainedPaths.push(
            ...current.levels.map((level) => resolve(dirname(sidecarPath), level.file)),
          );
          reused++;
          outputs.push({ id, ...current });
          console.log(`${++finished}/${entries.length} ${id}: verified existing levels`);
          continue;
        }
        const args = [fileURLToPath(import.meta.url), `--one=content/worldgen/${path}`];
        if (process.argv.includes('--force')) args.push('--force');
        const result = await new Promise((accept) => {
          const child = spawn(process.execPath, args, {
            cwd: root,
            windowsHide: true,
            stdio: ['ignore', 'pipe', 'pipe'],
          });
          let stdout = '',
            stderr = '';
          child.stdout.on('data', (chunk) => {
            stdout += chunk;
          });
          child.stderr.on('data', (chunk) => {
            stderr += chunk;
          });
          child.on('error', (error) => accept({ code: 1, stderr: String(error), stdout }));
          child.on('close', (code) => accept({ code, stdout, stderr }));
        });
        if (result.code !== 0) {
          failures.push({ id, error: result.stderr || result.stdout });
          console.error(`${id}: FAILED ${result.stderr.slice(-500)}`);
        } else {
          const record = JSON.parse(result.stdout);
          outputs.push({ id, ...record });
          console.log(
            `${++finished}/${entries.length} ${id}: ${record.levels.map((level) => `${level.name} ${(level.bytes / 1000).toFixed(0)} KB`).join(', ')}`,
          );
        }
      }
    }),
  );
  await traceVerifiedAssetOutputs(retainedPaths);
  await traceMasters(masters);
  await writeFile(
    resolve(directory, ids ? 'selected-build.json' : 'build.json'),
    `${JSON.stringify({ models: entries.length, completed: finished, reused, seconds: (Date.now() - started) / 1000, failures, outputs }, null, 2)}\n`,
  );
  if (failures.length)
    throw new Error(
      `${failures.length} landmark LOD builds failed (${failures
        .slice(0, 10)
        .map(({ id }) => id)
        .join(', ')}${failures.length > 10 ? ', …' : ''}); see ${directory}`,
    );
}

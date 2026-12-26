#!/usr/bin/env node
// Turn one source model into the runtime GLB and asset.json that packs read. scripts/build-assets.mjs
// runs this for every model of a source bundle whose record is out of date, one process per import:
// that bounds the importer's memory on the largest stadiums. Every import record depends on this
// file's bytes, so an edit here imports every model again, and an edit to the build itself does not.
//
//   node scripts/import-asset.mjs <base64url JSON of an importPlan entry and its root>
import { createHash } from 'node:crypto';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

async function importModel(root, entry) {
  const tooling = await import(pathToFileURL(join(root, 'packages/tooling/dist/index.mjs')).href);
  const copy = entry.pipeline === 'copy';
  const result = await tooling.importAsset({
    path: resolve(root, entry.source),
    id: entry.id,
    assetDir: resolve(root, dirname(entry.sidecar)),
    projectPath: resolve(root, entry.project),
    force: true,
    ...(entry.optimize && !copy ? {} : { optimize: false }),
  });
  if (!result.ok) throw new Error(`${entry.id}: ${result.error}`);
  if (copy) await keepSourceBytes(root, entry);
}

/** A copied model is its source, byte for byte; the import only measured it. */
async function keepSourceBytes(root, entry) {
  const source = resolve(root, entry.source);
  const path = resolve(root, entry.sidecar);
  const bytes = await readFile(source);
  const sidecar = JSON.parse(await readFile(path, 'utf8'));
  sidecar.hash = `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
  sidecar.stats.sizeBytes = bytes.length;
  await copyFile(source, resolve(root, entry.output));
  await writeFile(path, `${JSON.stringify(sidecar, null, 2)}\n`);
}

const { root, ...entry } = JSON.parse(Buffer.from(process.argv[2] ?? '', 'base64url').toString());
try {
  await importModel(root, entry);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

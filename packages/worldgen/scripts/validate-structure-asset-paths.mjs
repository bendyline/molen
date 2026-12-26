/** Verify source/runtime address agreement without opening model geometry or changing files. */
import { readFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  structureAssetPackRoot,
  structureAssetPathFromSource,
  validateStructureAssetId,
} from './structure-asset-paths.mjs';
import {
  knownSourceEntries,
  sourcePathWithin,
  sourceRepositoryRoot,
} from './structure-source-paths.mjs';

const prefix = 'molen.worldgen.structure.';
const plainPath = (path) => path.replaceAll('\\', '/');

/** Registry checks are pure so migration mistakes can be exercised without moving real assets. */
export function inspectStructureAssetPaths(entries, projectAssets, packAssets, bundles) {
  const issues = [];
  const authored = new Map(
    entries.filter((entry) => entry.hasModel).map((entry) => [entry.assetId, entry]),
  );
  const byId = new Map();
  for (const bundle of bundles) {
    if (!bundle.id.startsWith(prefix)) continue;
    validateStructureAssetId(bundle.id);
    const copies = byId.get(bundle.id) ?? [];
    copies.push(bundle);
    byId.set(bundle.id, copies);
    const entry = authored.get(bundle.id);
    if (!entry) issues.push(`${bundle.id}: runtime bundle has no authored source: ${bundle.path}`);
    else if (bundle.path !== structureAssetPathFromSource(entry.sourcePath))
      issues.push(`${bundle.id}: runtime bundle is outside its canonical folder: ${bundle.path}`);
  }
  for (const [assetId, entry] of authored) {
    validateStructureAssetId(assetId);
    const expected = structureAssetPathFromSource(entry.sourcePath);
    if (projectAssets[assetId] !== expected)
      issues.push(`${assetId}: project path must be ${expected}`);
    if (packAssets[assetId] !== expected)
      issues.push(`${assetId}: stylepack path must be ${expected}`);
    const copies = byId.get(assetId) ?? [];
    if (copies.length !== 1)
      issues.push(`${assetId}: expected one runtime bundle, found ${copies.length}`);
  }
  for (const [name, assets] of [
    ['project', projectAssets],
    ['stylepack', packAssets],
  ])
    for (const assetId of Object.keys(assets))
      if (assetId.startsWith(prefix) && !authored.has(assetId))
        issues.push(`${assetId}: ${name} registration has no authored source`);
  return issues;
}

/** Missing generated GLBs need restoration, not a change to their registered paths. */
export async function validateStructureModelFiles(directory, document) {
  validateStructureAssetId(document.id);
  const missing = [];
  for (const file of [document.files.main, ...Object.values(document.files.variants ?? {})]) {
    const target = sourcePathWithin(directory, file);
    const info = await stat(target).catch((error) => {
      if (error.code === 'ENOENT') return undefined;
      throw error;
    });
    if (!info) missing.push(file);
    else if (!info.isFile()) throw new Error(`Not a runtime model file: ${target}`);
  }
  if (missing.length) {
    const repair = missing.includes(document.files.main)
      ? ''
      : `\nTo regenerate this structure's detail levels from its existing master, run from the repository root:\nnode packages/tooling/scripts/generate-landmark-lods.mjs --ids=${document.id}`;
    throw new Error(
      `${document.id}: missing generated runtime model files in ${directory}: ${missing.join(', ')}.\nRestore build outputs with pnpm assets:fetch (or pnpm assets:build) from the repository root.${repair}`,
    );
  }
}

/**
 * The bundles at these registered paths, and the paths that have none. Folders the pack does not
 * name are not looked at: Git ignores what a build writes, so a checkout can keep the built files
 * of places that only another branch has.
 */
export async function registeredBundles(packRoot, paths) {
  const bundles = [];
  const missing = [];
  for (const path of new Set(paths)) {
    const absolute = resolve(packRoot, path);
    const text = await readFile(absolute, 'utf8').catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (text === undefined) {
      missing.push(path);
      continue;
    }
    const document = JSON.parse(text);
    bundles.push({ id: document.id, path: plainPath(path) });
    if (document.id.startsWith(prefix))
      await validateStructureModelFiles(dirname(absolute), document);
  }
  return { bundles, missing };
}

export async function validateStructureAssetPaths() {
  const packRoot = structureAssetPackRoot;
  const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));
  const entries = knownSourceEntries();
  const [project, pack] = await Promise.all([
    readJson(resolve(packRoot, 'project.json')),
    readJson(resolve(packRoot, 'stylepack.json')),
  ]);
  const { bundles, missing } = await registeredBundles(packRoot, [
    ...Object.values(project.assets),
    ...Object.values(pack.assets),
  ]);
  if (missing.length)
    throw new Error(
      `${missing.length} registered models have no asset.json: ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? ', …' : ''}.\nRestore build outputs with pnpm assets:fetch (or pnpm assets:build) from the repository root.`,
    );
  const issues = inspectStructureAssetPaths(entries, project.assets, pack.assets, bundles);
  for (const entry of entries.filter((entry) => entry.hasModel)) {
    const source = await readJson(resolve(sourceRepositoryRoot, entry.sourcePath, 'source.json'));
    const expected = structureAssetPathFromSource(entry.sourcePath);
    const models = source.files.models.filter((model) => model.assetId === entry.assetId);
    if (models.length !== 1 || models[0].output !== expected)
      issues.push(`${entry.assetId}: source model output must be ${expected}`);
  }
  if (issues.length)
    throw new Error(`Structure asset address validation failed:\n${issues.join('\n')}`);
  return entries.filter((entry) => entry.hasModel).length;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const count = await validateStructureAssetPaths();
  console.log(`Validated canonical runtime paths for ${count} structure assets.`);
}

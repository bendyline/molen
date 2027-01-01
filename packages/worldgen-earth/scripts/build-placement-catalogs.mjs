/** Compile independent authoring records to compact, independently loadable geographic regions. */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { readdir, readFile, unlink } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSchema } from '../../schema/dist/index.mjs';
import {
  createStructureIndex,
  landmarkNightOf,
  parseStructureDirectory,
  structurePlacementBounds,
  structureRegionBounds,
} from '../dist/kernel.mjs';
import { buildGroundCatalogs } from './build-ground-catalogs.mjs';
import { groundSourceIds } from './ground-sources.mjs';
import {
  earthRoot,
  placementCell,
  readPlacementSources,
  readSymbolicLandmarks,
  writePlacementFile,
  writePlacementPreview,
} from './placement-sources.mjs';

/** Retain source identity evidence verbatim on disk; only defined matching fields reach runtime. */
export function runtimePlacement(entry) {
  const result = JSON.parse(
    JSON.stringify(entry, (key, value) => (key === 'basis' || key === 'note' ? undefined : value)),
  );
  if (entry.mapIdentity) {
    const { wikidata, names, maxDistance } = entry.mapIdentity;
    if (wikidata || names?.length)
      result.mapIdentity = {
        ...(wikidata ? { wikidata } : {}),
        ...(names?.length ? { names } : {}),
        ...(maxDistance !== undefined ? { maxDistance } : {}),
      };
    else {
      if (entry.orientation === 'mapped')
        throw new Error(`${entry.id}: mapped orientation has no runtime identity`);
      delete result.mapIdentity;
    }
  }
  return result;
}

// Protomaps packs way numbers into a different range from nodes and relations. A raw OSM
// number alone cannot match the tile, leaving a second bridge beneath the authored model.
function roadIdIssues(roads) {
  const issues = [];
  const decks = [roads, ...(roads.additionalDecks ?? [])];
  for (const [index, deck] of decks.entries()) {
    const path = index === 0 ? 'replaceRoads' : `replaceRoads.additionalDecks.${index - 1}`;
    for (const field of ['bridgeFeatureIds', 'approachFeatureIds']) {
      const ids = deck[field] ?? [];
      for (const id of ids) {
        if (typeof id !== 'number' || id >= 2 ** 44) continue;
        const packed = id + 2 ** 45;
        if (!ids.includes(packed))
          issues.push(`${path}.${field}: add packed way ID ${packed} beside ${id}`);
      }
    }
  }
  return issues;
}

/** Check the published schema first, then the map tile conventions of this Earth pack. */
export function placementSourceIssues(entry) {
  const result = getSchema('structure-placements').zod.safeParse({
    format: 'molen/structure-placements@1',
    title: String(entry.id),
    entries: [entry],
  });
  if (!result.success)
    return result.error.issues.map((issue) => {
      const field = issue.path.slice(2).join('.');
      return field ? `${field}: ${issue.message}` : issue.message;
    });
  return entry.replaceRoads ? roadIdIssues(entry.replaceRoads) : [];
}

/** Rejects records an authoring tool wrote, or an author edited, that the compiler would refuse. */
export function checkPlacementSources(entries, describe = (entry) => entry.id) {
  const failures = entries.flatMap((entry) =>
    placementSourceIssues(entry).map((issue) => `${describe(entry)}: ${issue}`),
  );
  if (failures.length)
    throw new Error(`Invalid placement sources (${failures.length}):\n${failures.join('\n')}`);
}

/** Archived cross sections and exhibits are for standalone viewing only. Even a draft
 * placement can change the terrain or appear when the viewer enables draft models. */
export function checkSymbolicLandmarks(records, entries, gradeIds, assets) {
  const ids = new Set(entries.map((entry) => entry.id));
  const placed = new Set(entries.map((entry) => entry.asset));
  const graded = new Set(gradeIds);
  for (const [file, record] of records) {
    const p = record.formerPlacement;
    if (
      record.format !== 'molen/symbolic-landmark@1' ||
      record.representation !== 'symbolic' ||
      !record.label ||
      !record.reason ||
      !p?.id ||
      file !== p.id + '.json' ||
      !assets[p.asset]
    )
      throw new Error('Invalid symbolic landmark: ' + file);
    if (ids.has(p.id) || placed.has(p.asset) || graded.has(p.id))
      throw new Error('Symbolic landmark conflicts with a placement or site grade: ' + file);
    placed.add(p.asset);
  }
}

/** Night sheets live beside placements: `source/night/<gh2>/<gh3>/<placement id>.json`. */
export const nightSourceRoot = resolve(earthRoot, 'source/night');

export function nightSourcePath(entry, root = nightSourceRoot) {
  const cell = placementCell(entry.anchor);
  return resolve(root, cell.slice(0, 2), cell, `${entry.id}.json`);
}

function* jsonFiles(dir) {
  let items;
  try {
    items = readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const item of items.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
    const path = resolve(dir, item.name);
    if (item.isDirectory()) yield* jsonFiles(path);
    else if (item.isFile() && item.name.endsWith('.json')) yield path;
  }
}

/**
 * Every night sheet, checked against `molen/landmark-night@1` and its placement (which must
 * exist and sit in the same cell), by placement id.
 */
export function readNightSheets(catalog, root = nightSourceRoot) {
  const byId = new Map(catalog.entries.map((entry) => [entry.id, entry]));
  const sheets = new Map();
  const schema = getSchema('landmark-night').zod;
  const failures = [];
  const named = (path) => relative(resolve(root, '..'), path).replaceAll('\\', '/');
  for (const path of jsonFiles(root)) {
    const name = named(path);
    const result = schema.safeParse(JSON.parse(readFileSync(path, 'utf8')));
    if (!result.success) {
      for (const issue of result.error.issues)
        failures.push(`${name}: ${issue.path.join('.') || '(sheet)'}: ${issue.message}`);
      continue;
    }
    const sheet = result.data;
    const entry = byId.get(sheet.id);
    if (!entry) failures.push(`${name}: no placement ${sheet.id}`);
    else if (nightSourcePath(entry, root) !== path)
      failures.push(`${name}: belongs at ${named(nightSourcePath(entry, root))}`);
    else sheets.set(sheet.id, sheet);
  }
  if (failures.length)
    throw new Error(`Invalid night sheets (${failures.length}):\n${failures.join('\n')}`);
  return sheets;
}

/** A runtime placement with its night sheet's look joined in (sources stay in the sheet). */
export function withNight(entry, sheet) {
  return sheet === undefined ? entry : { ...entry, night: landmarkNightOf(sheet) };
}

export function compilePlacementCatalog(
  catalog,
  { maxShardBytes = 192 * 1024, nights = new Map() } = {},
) {
  // Retain authoring evidence requirements; the compact schema checks every emitted numeric field.
  createStructureIndex(catalog);
  const document = {
    ...catalog,
    format: 'molen/structure-placement-data@1',
    entries: catalog.entries
      .map((entry) => withNight(runtimePlacement(entry), nights.get(entry.id)))
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  };
  getSchema('structure-placement-data').zod.parse(document);
  createStructureIndex(document);
  const files = new Map(),
    owners = new Map();
  const shards = {};
  function emit(entries, length = 2) {
    const groups = new Map();
    for (const entry of entries) {
      const key = placementCell(entry.anchor, length);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(entry);
    }
    for (const [id, group] of [...groups].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const text = `${JSON.stringify({ format: document.format, title: id, entries: group })}\n`;
      const bytes = Buffer.byteLength(text);
      if (bytes > maxShardBytes && group.length > 1 && length < 12) {
        emit(group, length + 1);
        continue;
      }
      const path = `structures/placements/cells/${id}.json`;
      shards[id] = {
        path,
        bytes,
        count: group.length,
        minLevel: Math.min(...group.map((entry) => entry.minLevel ?? 11)),
      };
      files.set(path, text);
      for (const entry of group) owners.set(entry.id, id);
    }
  }
  emit(document.entries);
  const cells = new Map();
  const alphabet = '0123456789bcdefghjkmnpqrstuvwxyz';
  const regions = [...alphabet].flatMap((a) =>
    [...alphabet].map((b) => ({ key: a + b, bounds: structureRegionBounds(a + b) })),
  );
  for (const entry of document.entries)
    for (const box of structurePlacementBounds(entry)) {
      for (const { key, bounds } of regions) {
        if (bounds[0] > box[2] || bounds[2] < box[0] || bounds[1] > box[3] || bounds[3] < box[1])
          continue;
        if (!cells.has(key)) cells.set(key, new Set());
        cells.get(key).add(owners.get(entry.id));
      }
    }
  const directory = {
    format: 'molen/structure-placement-index@1',
    shards,
    cells: Object.fromEntries(
      [...cells].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, ids]) => [key, [...ids].sort()]),
    ),
  };
  parseStructureDirectory(directory);
  files.set('structures/placements/index.json', `${JSON.stringify(directory)}\n`);
  return { directory, files, document };
}

export async function buildPlacementCatalogs({ check = false } = {}) {
  const { catalog, paths } = await readPlacementSources();
  const repoRoot = resolve(earthRoot, '../..');
  // Every bad record at once, by file; the catalog parse below reports only sorted indices.
  checkPlacementSources(catalog.entries, (entry) =>
    relative(repoRoot, paths.get(entry.id)).replaceAll('\\', '/'),
  );
  const project = JSON.parse(
    await readFile(resolve(earthRoot, '../worldgen/project.json'), 'utf8'),
  );
  const proposals = new Set(
    catalog.entries.filter((entry) => entry.status === 'proposal').map((entry) => entry.id),
  );
  for (const entry of catalog.entries) {
    if (!project.assets[entry.asset]) throw new Error(`${entry.id}: unknown asset ${entry.asset}`);
    if (entry.hiddenByProposal && !proposals.has(entry.hiddenByProposal))
      throw new Error(`${entry.id}: unknown proposal ${entry.hiddenByProposal}`);
  }
  checkSymbolicLandmarks(
    readSymbolicLandmarks(),
    catalog.entries,
    groundSourceIds('site-grades'),
    project.assets,
  );
  const nights = readNightSheets(catalog);
  const { files, directory } = compilePlacementCatalog(catalog, { nights });
  const cellsRoot = resolve(earthRoot, 'structures/placements/cells');
  const oldFiles = await readdir(cellsRoot).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const name of oldFiles)
    if (name.endsWith('.json') && !files.has(`structures/placements/cells/${name}`)) {
      if (check) throw new Error(`Obsolete placement shard ${name}`);
      await unlink(resolve(cellsRoot, name));
    }
  for (const [path, text] of files) {
    if (check) {
      if ((await readFile(resolve(earthRoot, path), 'utf8')) !== text)
        throw new Error(`Stale placement output ${path}`);
    } else await writePlacementFile(resolve(earthRoot, path), text);
  }
  if (!check) await writePlacementPreview();
  console.log(
    `placements: ${catalog.entries.length} sources, ${nights.size} night sheets, ${Object.keys(directory.shards).length} runtime regions`,
  );
  return directory;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Authors often write the terrain and placement together. Check the shared files once per
  // batch, without dumping thousands of elevation samples or rewriting another author's work.
  const root = resolve(earthRoot, '../..');
  const biome = resolve(root, 'node_modules/@biomejs/biome/bin/biome');
  const terrain = spawnSync(
    process.execPath,
    [biome, 'check', '--reporter=summary', 'content/earth/terrain'],
    { cwd: root, stdio: 'inherit' },
  );
  if (terrain.error) throw terrain.error;
  if (terrain.status !== 0) {
    console.error(
      'For formatting errors, run pnpm exec biome format --write <file> on the listed files.',
    );
    process.exitCode = 1;
  } else {
    const check = process.argv.includes('--check');
    await buildGroundCatalogs({ check });
    await buildPlacementCatalogs({ check });
  }
}

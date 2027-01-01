/**
 * Authored corrections to the ground: surveyed site heights, land cover and water. One file holds
 * one record, so two branches that correct different places never edit the same file.
 * `build-ground-catalogs.mjs` compiles them for the Earth pack.
 */
import { readdirSync } from 'node:fs';
import { readFile, unlink } from 'node:fs/promises';
import { basename, relative, resolve } from 'node:path';
import { earthRoot, placementCell, writePlacementFile } from './placement-sources.mjs';

const center = (points) => {
  const middle = (axis) => {
    const values = points.map((point) => point[axis]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  };
  return [middle(0), middle(1)];
};

/**
 * Each kind's folder under `content/earth/source`. `place` is the point whose geohash files a
 * record in `<gh2>/<gh3>`. A water feature is filed by the map's own feature ID alone: that ID is
 * what an author looks it up by, and a river has no one place.
 */
export const GROUND_SOURCES = {
  'site-grades': { place: (record) => record.anchor },
  'landcover-patches': { place: (record) => center(record.outline) },
  'landcover-palettes': {
    place: ({ bounds: [west, south, east, north] }) =>
      center([
        [west, south],
        [east, north],
      ]),
  },
  'water-features': { id: /^-?[0-9]+$/ },
};

/** Cover names shared by patches, with the color each is drawn in. */
export const coverColorsPath = resolve(earthRoot, 'source/landcover-colors.json');

function sourceKind(kind) {
  const source = GROUND_SOURCES[kind];
  if (!source) throw new Error(`Unknown ground source kind ${kind}`);
  return { ...source, root: resolve(earthRoot, 'source', kind) };
}

/** Where a record belongs. Its geohash is for filing; it does not approve the location. */
export function groundSourcePath(kind, record) {
  const { id = /^[a-z0-9][a-z0-9._-]*$/, place, root } = sourceKind(kind);
  const name = String(record.id);
  if (!id.test(name)) throw new Error(`Invalid ${kind} id ${name}`);
  if (!place) return resolve(root, `${name}.json`);
  const cell = placementCell(place(record));
  return resolve(root, cell.slice(0, 2), cell, `${name}.json`);
}

function sourcePaths(kind) {
  const { root } = sourceKind(kind);
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile() && item.name.endsWith('.json'))
    .map((item) => resolve(item.parentPath, item.name));
}

/** IDs alone, which are the file names: reads no record. */
export function groundSourceIds(kind) {
  return sourcePaths(kind).map((path) => basename(path, '.json'));
}

const named = (path) => relative(resolve(earthRoot, '../..'), path).replaceAll('\\', '/');

/**
 * Every record of a kind in the order the compiler emits: highest `priority` first, then by cell
 * and ID. Names every misfiled, duplicate or unreadable record at once.
 */
export async function readGroundSources(kind) {
  const failures = [];
  const byId = new Map();
  const records = [];
  const paths = sourcePaths(kind);
  // Many files at a time, never all: a whole catalog at once runs out of file handles.
  for (let start = 0; start < paths.length; start += 256)
    records.push(
      ...(await Promise.all(
        paths.slice(start, start + 256).map(async (path) => {
          try {
            const record = JSON.parse(await readFile(path, 'utf8'));
            const expected = groundSourcePath(kind, record);
            if (expected !== path) failures.push(`${named(path)}: belongs at ${named(expected)}`);
            return { path, record };
          } catch (error) {
            failures.push(`${named(path)}: ${error.message}`);
            return undefined;
          }
        }),
      )),
    );
  for (const entry of records) {
    if (!entry) continue;
    const other = byId.get(entry.record.id);
    if (other) failures.push(`${named(entry.path)}: same id as ${named(other)}`);
    byId.set(entry.record.id, entry.path);
  }
  if (failures.length)
    throw new Error(`Invalid ${kind} sources (${failures.length}):\n${failures.sort().join('\n')}`);
  return records
    .map((entry) => ({ ...entry, key: named(entry.path) }))
    .sort(
      (a, b) =>
        (b.record.priority ?? 0) - (a.record.priority ?? 0) ||
        (a.key < b.key ? -1 : a.key > b.key ? 1 : 0),
    );
}

/** Two-space JSON with each list of plain values on one line: a grid reads row by row. */
export function groundSourceText(value, indent = '') {
  const inner = `${indent}  `;
  const plain = (item) => item === null || typeof item !== 'object';
  const text = (item) => {
    if (plain(item)) return JSON.stringify(item);
    if (Array.isArray(item))
      return item.every(plain)
        ? `[${item.map((entry) => JSON.stringify(entry)).join(', ')}]`
        : groundSourceText(item, inner);
    return groundSourceText(item, inner);
  };
  const parts = Array.isArray(value)
    ? value.map(text)
    : Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => `${JSON.stringify(key)}: ${text(item)}`);
  const [open, close] = Array.isArray(value) ? '[]' : '{}';
  if (!parts.length) return open + close;
  return `${open}\n${parts.map((part) => inner + part).join(',\n')}\n${indent}${close}`;
}

/** Write one record, moving its file when it has changed cells. */
export async function writeGroundSource(kind, record) {
  const path = groundSourcePath(kind, record);
  const name = `${record.id}.json`;
  const before = sourcePaths(kind).filter((old) => basename(old) === name && old !== path);
  await writePlacementFile(path, `${groundSourceText(record)}\n`);
  for (const old of before) await unlink(old);
  return path;
}

export async function removeGroundSource(kind, id) {
  const paths = sourcePaths(kind).filter((path) => basename(path) === `${id}.json`);
  if (!paths.length) throw new Error(`No ${kind} source ${id}`);
  for (const path of paths) await unlink(path);
}

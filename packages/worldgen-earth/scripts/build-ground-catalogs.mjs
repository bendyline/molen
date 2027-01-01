/** Compile the authored ground corrections (ground-sources.mjs) to what a view downloads. */
import { readdir, readFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wgs84ToWorld, worldToWgs84 } from '../../terrain/dist/kernel.mjs';
import { packSiteGradeRegion, readSiteGrade } from '../dist/kernel.mjs';
import { coverColorsPath, readGroundSources } from './ground-sources.mjs';
import { earthRoot, placementCell, writePlacementFile } from './placement-sources.mjs';

const OUTPUT = 'terrain/compiled';
const REGIONS = `${OUTPUT}/site-grades/regions`;
/** Evidence stays in the source: a view needs none of it to draw the ground. */
const EVIDENCE = new Set(['basis', 'reference', 'priority']);

const withoutEvidence = (record, more = []) =>
  Object.fromEntries(
    Object.entries(record).filter(([key]) => !EVIDENCE.has(key) && !more.includes(key)),
  );

/** How far a grade reaches, in Web Mercator metres: its box and blend at any heading. */
function siteReach({ anchor, bounds: [west, north, east, south], blend }) {
  const scale = 1 / Math.cos((anchor[1] * Math.PI) / 180);
  const [x, z] = wgs84ToWorld(1, ...anchor);
  const radius =
    (Math.hypot(
      Math.max(Math.abs(west), Math.abs(east)),
      Math.max(Math.abs(north), Math.abs(south)),
    ) +
      blend) *
    scale;
  // The sampler leaves a grade out of grids coarser than half its blend.
  return { box: [x - radius, z - radius, x + radius, z + radius], spacing: (blend * scale) / 2 };
}

/**
 * Site grades by region: one file for each geohash2 cell, or for each geohash3 cell of a cell too
 * big for that. A grade is in one file alone. One that reaches over its cell's border is found
 * from both sides, since the directory gives the ground a file's grades really reach.
 */
export function compileSiteGrades(entries, { maxRegionBytes = 192 * 1024 } = {}) {
  const files = new Map();
  const regions = {};
  const emit = (group, length) => {
    const cells = Map.groupBy(group, ({ site }) => placementCell(site.anchor, length));
    for (const [cell, members] of [...cells].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const text = `${JSON.stringify(packSiteGradeRegion(members.map(({ site }) => site)))}\n`;
      const bytes = Buffer.byteLength(text);
      if (bytes > maxRegionBytes && length < 3) {
        emit(members, length + 1);
        continue;
      }
      const reaches = members.map(({ site }) => siteReach(site));
      const edge = (side, pick) => pick(...reaches.map(({ box }) => box[side]));
      const [west, north] = worldToWgs84(1, edge(0, Math.min), edge(1, Math.min));
      const [east, south] = worldToWgs84(1, edge(2, Math.max), edge(3, Math.max));
      const out = (value, round) => round(value * 1e5) / 1e5;
      const path = `${REGIONS}/${cell}.json`;
      files.set(path, text);
      regions[cell] = {
        path,
        bytes,
        bounds: [
          out(west, Math.floor),
          out(south, Math.floor),
          out(east, Math.ceil),
          out(north, Math.ceil),
        ],
        spacing: Math.ceil(Math.max(...reaches.map(({ spacing }) => spacing)) * 10) / 10,
      };
    }
  };
  const failures = [];
  const sites = entries.flatMap(({ key, record }) => {
    try {
      return [{ key, site: readSiteGrade(record) }];
    } catch (error) {
      failures.push(`${key}: ${error.message}`);
      return [];
    }
  });
  if (failures.length)
    throw new Error(`Invalid site grades (${failures.length}):\n${failures.join('\n')}`);
  emit(sites, 2);
  files.set(
    `${OUTPUT}/site-grades/index.json`,
    `${JSON.stringify({ format: 'molen/earth-site-grade-index@1', regions })}\n`,
  );
  return files;
}

/** Patches later in the list are laid over earlier ones, so the highest priority goes last. */
export function compileLandcover(colors, patches, palettes) {
  const names = Object.keys(colors);
  const unsorted = names.find((name, i) => i > 0 && name < names[i - 1]);
  if (unsorted) throw new Error(`source/landcover-colors.json: keep names in order (${unsorted})`);
  const unknown = patches.filter(({ record }) => !Object.hasOwn(colors, record.cover));
  if (unknown.length)
    throw new Error(
      unknown
        .map(({ key, record }) => `${key}: no color for ${record.cover} in landcover-colors.json`)
        .join('\n'),
    );
  const ascending = [...patches].sort(
    (a, b) => (a.record.priority ?? 0) - (b.record.priority ?? 0),
  );
  return {
    format: 'molen/earth-landcover-patches@1',
    colors,
    nativePalettes: palettes.map(({ record }) => withoutEvidence(record)),
    patches: ascending.map(({ record }) => withoutEvidence(record)),
  };
}

export function compileWaterFeatures(features) {
  return {
    format: 'molen/earth-water-features@1',
    features: features
      .map(({ record }) => withoutEvidence(record, ['name']))
      .sort((a, b) => a.id - b.id),
  };
}

export async function compileGroundCatalogs() {
  const [grades, patches, palettes, water, colors] = await Promise.all([
    readGroundSources('site-grades'),
    readGroundSources('landcover-patches'),
    readGroundSources('landcover-palettes'),
    readGroundSources('water-features'),
    readFile(coverColorsPath, 'utf8').then(JSON.parse),
  ]);
  const files = compileSiteGrades(grades);
  const add = (name, document) =>
    files.set(`${OUTPUT}/${name}.json`, `${JSON.stringify(document)}\n`);
  add('landcover-patches', compileLandcover(colors, patches, palettes));
  add('water-features', compileWaterFeatures(water));
  return { files, counts: { grades, patches, palettes, water } };
}

export async function buildGroundCatalogs({ check = false } = {}) {
  const { files, counts } = await compileGroundCatalogs();
  const old = await readdir(resolve(earthRoot, REGIONS)).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const name of old)
    if (name.endsWith('.json') && !files.has(`${REGIONS}/${name}`)) {
      if (check) throw new Error(`Obsolete site grade region ${name}`);
      await unlink(resolve(earthRoot, REGIONS, name));
    }
  for (const [path, text] of files) {
    const target = resolve(earthRoot, path);
    if (!check) await writePlacementFile(target, text);
    else if ((await readFile(target, 'utf8').catch(() => undefined)) !== text)
      throw new Error(`Stale ground output ${path}`);
  }
  const count = (name) => counts[name].length;
  console.log(
    `ground: ${count('grades')} site grades in ${files.size - 3} regions, ` +
      `${count('patches')} land-cover patches, ${count('palettes')} palettes, ` +
      `${count('water')} water features`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await buildGroundCatalogs({ check: process.argv.includes('--check') });

/**
 * Report, record or check where daylight shows through each aircraft (model-daylight.mjs).
 *
 *   node packages/entities/scripts/check-aircraft-daylight.mjs               # check the fleet
 *   node packages/entities/scripts/check-aircraft-daylight.mjs --ids=av-8b --report
 *   node packages/entities/scripts/check-aircraft-daylight.mjs --update     # rewrite the list
 *
 * Each bundle's source.glb is scanned; `--runtime` scans the imported model instead, and
 * `--glb=<file> --ids=<slug>` a candidate file. Each aircraft is posed as it flies: gear up,
 * everything else at rest.
 *
 * content/entities/source/aircraft-daylight.json is the reviewed list of see-through slits. The
 * check fails when an aircraft shows one that is not on its list, and when a listed one has
 * closed (take it off, so the list only shrinks). `--update` keeps the kind and note of every
 * entry it can still match and files new ones as "open".
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isMainThread } from 'node:worker_threads';
import { createAircraftVisual } from '../../client/dist/aircraft.mjs';
import { readModelSignals } from '../../client/dist/instruments.mjs';
import { scanFleet } from './aircraft-scan-pool.mjs';
import {
  aircraftModelPath,
  aircraftSlugs,
  listText,
  loadModel,
} from './check-aircraft-contact.mjs';
import { daylightScan } from './model-daylight.mjs';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
  root = resolve(packageRoot, '../../content/entities'),
  listPath = resolve(root, 'source/aircraft-daylight.json');
export const DAYLIGHT_FORMAT = 'molen/aircraft-daylight@1';
/**
 * A slit is up to `width` wide between surfaces within `step` of each other in depth, at least
 * `length` long and somewhere at least `hairline` wide, all in metres, seen from any of the 42
 * directions.
 */
export const DAYLIGHT_LIMITS = { width: 0.25, step: 0.3, length: 0.4, hairline: 0.03 };

const json = async (path) => JSON.parse(await readFile(path, 'utf8'));

/** Pose a loaded model as the client draws it in flight: gear up, the rest as parked. */
async function poseInFlight(scene, slug) {
  const types = await json(resolve(root, 'source/aircraft', slug, 'entity.types.json')),
    components = Object.values(types.types)[0].components,
    spec = components.aircraft.spec,
    state = { ...components.aircraftState, gearPosition: 0 },
    input = { ...components.aircraftInput, gear: false },
    live = { ...components, aircraftState: state, aircraftInput: input },
    signals = {
      ...readModelSignals(spec.visual.animation?.sources, (k) => live[k]),
      ...readModelSignals(spec.visual.interior?.sources, (k) => live[k]),
    },
    own = new Set();
  scene.traverse((object) => {
    if (object.isMesh) own.add(object);
  });
  createAircraftVisual(scene, spec).update(state, input, 1000, signals);
  // The visual adds meshes of its own (propeller and fan blur discs, exhaust flames). They are
  // not the model: only the model's own meshes are scanned.
  scene.traverse((object) => {
    if (object.isMesh && !own.has(object)) object.visible = false;
  });
  scene.updateMatrixWorld(true);
}

/** An aircraft's source.glb, imported model or a given file, loaded and posed in flight. */
export async function loadAircraftInFlight(slug, { source = true, glb } = {}) {
  const scene = await loadModel(glb ?? (await aircraftModelPath(slug, source)));
  await poseInFlight(scene, slug);
  return scene;
}

/** The see-through sites of one aircraft. */
export async function scanAircraftDaylight(slug, options) {
  return daylightScan(await loadAircraftInFlight(slug, options), DAYLIGHT_LIMITS).sites;
}

/** A found site is a listed one when it is in the same place and about as long. */
const same = (found, listed) =>
  Math.hypot(...found.at.map((n, k) => n - listed.at[k])) <= 0.15 &&
  Math.abs(found.length - listed.length) <= Math.max(0.1, listed.length * 0.25);

export function compareDaylight(found, listed = []) {
  const left = [...listed],
    added = [],
    kept = [];
  for (const f of found) {
    const i = left.findIndex((entry) => same(f, entry));
    if (i < 0) added.push(f);
    else kept.push({ found: f, listed: left.splice(i, 1)[0] });
  }
  return { added, removed: left, kept };
}

export async function readDaylightList() {
  return json(listPath);
}

/** One row per aircraft: its see-through sites, and how they differ from the reviewed list. */
export async function auditAircraftDaylight({ ids, source = true } = {}) {
  const list = await readDaylightList(),
    rows = [];
  for (const [slug, sites] of await scanFleet('daylight', ids ?? (await aircraftSlugs()), {
    source,
  }))
    rows.push({ slug, sites, ...compareDaylight(sites, list.models[slug]) });
  return rows;
}

const describe = (s) =>
  `${String(s.length).padEnd(5)} m long, ${s.gap[0]}-${s.gap[1]} m wide, at ${JSON.stringify(s.at)}` +
  (s.seen ? `, seen from ${s.seen} directions` : '') +
  (s.from?.length ? ` (${s.from.join(', ')})` : '');

async function main() {
  const flag = (name) =>
      process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3),
    has = (name) => process.argv.includes(`--${name}`),
    ids = flag('ids')?.split(',').filter(Boolean),
    source = !has('runtime'),
    glb = flag('glb');
  if (glb && ids?.length !== 1) throw new Error('--glb needs --ids=<one slug>');
  if (has('report') || glb) {
    const scans = glb
      ? [[ids[0], await scanAircraftDaylight(ids[0], { glb })]]
      : await scanFleet('daylight', ids ?? (await aircraftSlugs()), { source });
    for (const [slug, sites] of scans) {
      console.log(`\n${slug}: ${sites.length} see-through site(s)`);
      for (const s of sites) console.log(`  ${describe(s)}`);
    }
    return;
  }
  if (has('update')) {
    const old = await readDaylightList().catch(() => ({ models: {} })),
      models = { ...old.models };
    for (const [slug, sites] of await scanFleet('daylight', ids ?? (await aircraftSlugs()), {
      source,
    })) {
      const { kept } = compareDaylight(sites, old.models[slug]),
        carried = new Map(kept.map(({ found, listed }) => [found, listed]));
      models[slug] = sites.map((s) => ({
        at: s.at,
        length: s.length,
        gap: s.gap,
        seen: s.seen,
        kind: carried.get(s)?.kind ?? 'open',
        ...(carried.get(s)?.note ? { note: carried.get(s).note } : {}),
      }));
    }
    await writeFile(listPath, listText({ format: DAYLIGHT_FORMAT, ...DAYLIGHT_LIMITS }, models));
    const entries = Object.values(models).flat();
    console.log(
      `Wrote ${entries.length} see-through sites for ${Object.keys(models).length} aircraft ` +
        `(${entries.filter((e) => e.kind === 'open').length} open).`,
    );
    return;
  }
  let failures = 0;
  for (const row of await auditAircraftDaylight({ ids, source })) {
    for (const s of row.added) console.log(`${row.slug}: new see-through slit  ${describe(s)}`);
    for (const s of row.removed)
      console.log(`${row.slug}: closed, take it off the list  ${describe(s)}`);
    failures += row.added.length + row.removed.length;
  }
  if (failures) {
    console.log(
      `\n${failures} difference(s) from content/entities/source/aircraft-daylight.json. Close a ` +
        'new slit where the parts should meet, or run this script with --update and review the entry.',
    );
    process.exitCode = 1;
  } else console.log('Every see-through slit is on the reviewed list.');
}

// A scan worker loads this module too, with the command line of the script that started it.
if (isMainThread && process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main();

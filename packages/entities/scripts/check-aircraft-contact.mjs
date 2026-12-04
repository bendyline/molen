/**
 * Report, record or check the parts of each aircraft that touch nothing (model-contact.mjs).
 *
 *   node packages/entities/scripts/check-aircraft-contact.mjs                # check the fleet
 *   node packages/entities/scripts/check-aircraft-contact.mjs --ids=av-8b --report
 *   node packages/entities/scripts/check-aircraft-contact.mjs --update      # rewrite the list
 *
 * Each bundle's source.glb is scanned: what its builder wrote, before the import quantizes it
 * (rounding that moves surfaces by a millimetre, enough to tip a 2 cm gap either way).
 * `--runtime` scans the imported model instead, and `--glb=<file> --ids=<slug>` a candidate file,
 * so a builder can be checked before its bundle is written.
 *
 * content/entities/source/aircraft-contact.json is the reviewed list of floating parts. The
 * check fails when an aircraft has a floating part that is not on its list, and when a listed
 * part no longer floats (take it off, so the list only shrinks). `--update` keeps the kind and
 * note of every entry it can still match and files new ones as "open".
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isMainThread } from 'node:worker_threads';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { scanFleet } from './aircraft-scan-pool.mjs';
import { contactScan } from './model-contact.mjs';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
  root = resolve(packageRoot, '../../content/entities'),
  listPath = resolve(root, 'source/aircraft-contact.json');
export const CONTACT_FORMAT = 'molen/aircraft-contact@1';
/** Surfaces closer than this touch; clusters smaller than `minSize` across are not reported. */
export const CONTACT_LIMITS = { touch: 0.02, minSize: 0.06 };

const json = async (path) => JSON.parse(await readFile(path, 'utf8'));

export async function aircraftSlugs() {
  const entries = await readdir(resolve(root, 'source/aircraft'), { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

/** An aircraft bundle's source.glb, or the model imported from it. */
export async function aircraftModelPath(slug, source = true) {
  const directory = resolve(root, 'source/aircraft', slug),
    model = (await json(resolve(directory, 'source.json'))).files.models[0];
  if (source) return resolve(directory, model.path);
  const sidecarPath = resolve(root, model.output);
  return resolve(dirname(sidecarPath), (await json(sidecarPath)).files.main);
}

export async function loadModel(path) {
  const bytes = await readFile(path),
    loader = new GLTFLoader();
  // Geometry only: no image decoding.
  loader.register(() => ({ name: 'skipTextures', loadTexture: () => Promise.resolve(null) }));
  const gltf = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  return gltf.scene;
}

/** The floating clusters of one aircraft: its source.glb, the imported model or a given file. */
export async function scanAircraft(slug, { source = true, glb } = {}) {
  return contactScan(
    await loadModel(glb ?? (await aircraftModelPath(slug, source))),
    CONTACT_LIMITS,
  ).floating;
}

/** A found cluster is a listed one when it is the same part in the same place. */
const same = (found, listed) =>
  found.part === listed.part &&
  found.at.every((n, k) => Math.abs(n - listed.at[k]) <= 0.03) &&
  Math.abs(found.size - listed.size) <= Math.max(0.03, listed.size * 0.1);

export function compareContact(found, listed = []) {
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

export async function readContactList() {
  return json(listPath);
}

/** One row per aircraft: what floats, and how that differs from the reviewed list. */
export async function auditAircraftContact({ ids, source = true } = {}) {
  const list = await readContactList(),
    rows = [];
  for (const [slug, floating] of await scanFleet('contact', ids ?? (await aircraftSlugs()), {
    source,
  }))
    rows.push({ slug, floating, ...compareContact(floating, list.models[slug]) });
  return rows;
}

const describe = (f) =>
  `${String(f.size).padEnd(5)} m  gap ${String(f.gap ?? '>1').padEnd(6)} body ${String(f.body ?? '>1').padEnd(6)} at ${JSON.stringify(f.at).padEnd(22)} ${f.part}  -> ${f.near ?? 'nothing within 1 m'}`;

/**
 * A reviewed list as text: one entry to a line, so a review reads and diffs line by line.
 * (Biome does not format JSON under content/<pack>/source.)
 */
export function listText(head, models) {
  const value = (v) => (Array.isArray(v) ? `[${v.map(value).join(', ')}]` : JSON.stringify(v)),
    entry = (e) =>
      `      { ${Object.entries(e)
        .map(([k, v]) => `${JSON.stringify(k)}: ${value(v)}`)
        .join(', ')} }`,
    lines = Object.entries(head).map(([k, v]) => `  ${JSON.stringify(k)}: ${value(v)},`),
    blocks = Object.entries(models)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([slug, entries]) =>
        entries.length
          ? `    ${JSON.stringify(slug)}: [\n${entries.map(entry).join(',\n')}\n    ]`
          : `    ${JSON.stringify(slug)}: []`,
      );
  const text = `{\n${lines.join('\n')}\n  "models": {\n${blocks.join(',\n')}\n  }\n}\n`;
  JSON.parse(text);
  return text;
}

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
      ? [[ids[0], await scanAircraft(ids[0], { glb })]]
      : await scanFleet('contact', ids ?? (await aircraftSlugs()), { source });
    for (const [slug, floating] of scans) {
      console.log(`\n${slug}: ${floating.length} floating`);
      for (const f of floating) console.log(`  ${describe(f)}`);
    }
    return;
  }
  if (has('update')) {
    const old = await readContactList().catch(() => ({ models: {} })),
      models = { ...old.models };
    for (const [slug, floating] of await scanFleet('contact', ids ?? (await aircraftSlugs()), {
      source,
    })) {
      const { kept } = compareContact(floating, old.models[slug]),
        carried = new Map(kept.map(({ found, listed }) => [found, listed]));
      models[slug] = floating.map((f) => ({
        part: f.part,
        at: f.at,
        size: f.size,
        gap: f.gap,
        body: f.body,
        near: f.near,
        kind: carried.get(f)?.kind ?? 'open',
        ...(carried.get(f)?.note ? { note: carried.get(f).note } : {}),
      }));
    }
    await writeFile(listPath, listText({ format: CONTACT_FORMAT, ...CONTACT_LIMITS }, models));
    const entries = Object.values(models).flat();
    console.log(
      `Wrote ${entries.length} floating parts for ${Object.keys(models).length} aircraft ` +
        `(${entries.filter((e) => e.kind === 'open').length} open).`,
    );
    return;
  }
  let failures = 0;
  for (const row of await auditAircraftContact({ ids, source })) {
    for (const f of row.added) console.log(`${row.slug}: new floating part  ${describe(f)}`);
    for (const f of row.removed)
      console.log(`${row.slug}: no longer floating, take it off the list  ${describe(f)}`);
    failures += row.added.length + row.removed.length;
  }
  if (failures) {
    console.log(
      `\n${failures} difference(s) from content/entities/source/aircraft-contact.json. Seat a new ` +
        'part on the skin it belongs to, or run this script with --update and review the entry.',
    );
    process.exitCode = 1;
  } else console.log('Every floating aircraft part is on the reviewed list.');
}

// A scan worker loads this module too, with the command line of the script that started it.
if (isMainThread && process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main();

// Fetch OpenStreetMap aprons around the catalog's large and medium airports from Overpass, then
// the buildings and taxiways beside those aprons, into an ignored cache that
// build-airport-aprons.mjs reads offline. Resumable: a query already cached is not asked again.
//
//   node packages/earth/scripts/fetch-airport-aprons.mjs [--ids SBBE,KSEA] [--limit N] [--batch N]
//
// Two light queries per batch (bounding boxes only; area and `around` queries time out on the
// public servers): aprons in a box round each airport's runways, then buildings and taxiways in
// a box round each apron. OVERPASS_URLS (comma-separated) runs one request at a time per
// endpoint. Airports with a hand-built layout (index.json `layouts`) are skipped. A batch that
// keeps timing out goes through in smaller ones: `--ids <its airports> --batch 2`.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const ENDPOINTS = (
  process.env.OVERPASS_URLS ??
  [
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass-api.de/api/interpreter',
  ].join(',')
).split(',');
const CACHE = resolve('.artifacts/airports/osm');
// Round the runways: terminal aprons sit inside this even at the largest airports. The build
// keeps each apron for the nearest catalog airport.
const MARGIN_M = 1500;
// Round each apron: what can stand in the way of an aircraft parked on it.
const CLEARANCE_M = 60;

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args[i + 1];
};
const only = flag('--ids')?.split(',');
const limit = Number(flag('--limit') ?? Infinity);
const BATCH = Number(flag('--batch') ?? 10);

const index = JSON.parse(await readFile(resolve('content/earth/airports/index.json'), 'utf8'));
const handBuilt = new Set();
for (const path of index.layouts)
  handBuilt.add(JSON.parse(await readFile(resolve('content/earth', path), 'utf8')).id);
const airports = new Map();
for (const file of Object.values(index.cells).sort())
  for (const a of JSON.parse(await readFile(resolve('content/earth', file), 'utf8'))) {
    if (a.type !== 'large_airport' && a.type !== 'medium_airport') continue;
    if (handBuilt.has(a.id) || (only && !only.includes(a.id))) continue;
    airports.set(`${a.id}:${a.runways.map((r) => r.ends.flat().join(',')).join(';')}`, a);
  }

const r6 = (n) => Math.round(n * 1e6) / 1e6;
/** [south, west, north, east] round points, the Overpass bbox order. */
function around(points, meters) {
  const lat = points.reduce((s, p) => s + p[1], 0) / points.length;
  const dLat = meters / 111_195;
  const dLon = meters / (111_195 * Math.max(0.05, Math.cos((lat * Math.PI) / 180)));
  return [
    r6(Math.min(...points.map((p) => p[1])) - dLat),
    r6(Math.min(...points.map((p) => p[0])) - dLon),
    r6(Math.max(...points.map((p) => p[1])) + dLat),
    r6(Math.max(...points.map((p) => p[0])) + dLon),
  ];
}
/** Overlapping boxes merged, so a row of aprons asks for its neighbours once. */
function merge(boxes) {
  const out = boxes.map((b) => [...b]);
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < out.length; i++)
      for (let j = out.length - 1; j > i; j--) {
        const a = out[i],
          b = out[j];
        if (a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3]) {
          out[i] = [
            Math.min(a[0], b[0]),
            Math.min(a[1], b[1]),
            Math.max(a[2], b[2]),
            Math.max(a[3], b[3]),
          ];
          out.splice(j, 1);
          changed = true;
        }
      }
  }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
const bbox = (b) => `(${b.join(',')})`;
// `out tags` drops a relation's members, so multipolygon aprons are output in full.
const apronQuery = (boxes) =>
  [
    '[out:json][timeout:300];',
    `(${boxes.map((b) => `way["aeroway"="apron"]${bbox(b)};`).join('')});`,
    'out tags geom qt;',
    `(${boxes.map((b) => `relation["aeroway"="apron"]${bbox(b)};`).join('')});`,
    'out body geom qt;',
  ].join('\n');
const nearQuery = (boxes) =>
  [
    '[out:json][timeout:300];',
    `(${boxes.map((b) => `way["aeroway"~"^(taxiway|taxilane)$"]${bbox(b)};`).join('')});`,
    'out tags geom qt;',
    `(${boxes.map((b) => `way["building"]${bbox(b)};way["aeroway"~"^(hangar|terminal)$"]${bbox(b)};`).join('')});`,
    'out skel geom qt;',
  ].join('\n');

// Spatially coherent batches: by longitude band, then latitude.
const ordered = [...airports.values()].sort((a, b) => {
  const pa = a.runways[0].ends[0],
    pb = b.runways[0].ends[0];
  return Math.floor(pa[0] / 10) - Math.floor(pb[0] / 10) || pa[1] - pb[1] || (a.id < b.id ? -1 : 1);
});
const batches = [];
for (let i = 0; i < ordered.length; i += BATCH) batches.push(ordered.slice(i, i + BATCH));

await mkdir(CACHE, { recursive: true });
const cached = new Set(await readdir(CACHE));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const nameOf = (kind, query) =>
  `${kind}-${createHash('sha256').update(query).digest('hex').slice(0, 16)}.json`;

async function ask(endpoint, query) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      'user-agent': 'molen-airport-layouts/1',
    },
    body: new URLSearchParams({ data: query }),
    signal: AbortSignal.timeout(400_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const parsed = JSON.parse(await response.text());
  if (parsed.remark && /error|timed out|out of memory/i.test(parsed.remark))
    throw new Error(parsed.remark);
  return parsed;
}

/** One cached query: the file if present, else asked of this endpoint and written. */
async function cachedQuery(endpoint, kind, query, airportIds) {
  const name = nameOf(kind, query);
  if (cached.has(name)) return JSON.parse(await readFile(`${CACHE}/${name}`, 'utf8')).response;
  const response = await ask(endpoint, query);
  await writeFile(
    `${CACHE}/${name}`,
    `${JSON.stringify({ kind, airports: airportIds, query, response })}\n`,
  );
  cached.add(name);
  return response;
}

const todo = batches.map((batch, n) => ({ n, batch })).slice(0, limit);
const failures = new Map();
let done = 0;
async function worker(endpoint) {
  const host = new URL(endpoint).host;
  for (let job = todo.shift(); job; job = todo.shift()) {
    const ids = job.batch.map((a) => a.id);
    const started = Date.now();
    try {
      const first = apronQuery(
        job.batch.map((a) =>
          around(
            a.runways.flatMap((r) => r.ends),
            MARGIN_M,
          ),
        ),
      );
      const parts = [nameOf('aprons', first)];
      const aprons = await cachedQuery(endpoint, 'aprons', first, ids);
      const boxes = merge(
        aprons.elements.flatMap((e) => {
          const points = (e.geometry ?? e.members?.flatMap((m) => m.geometry ?? []) ?? [])
            .filter((p) => p && Number.isFinite(p.lon) && Number.isFinite(p.lat))
            .map((p) => [p.lon, p.lat]);
          return points.length ? [around(points, CLEARANCE_M)] : [];
        }),
      );
      let near = 0;
      // A busy airport's apron neighbourhood in parts, so no single query is too heavy.
      for (let i = 0; i < boxes.length; i += 40) {
        const query = nearQuery(boxes.slice(i, i + 40));
        parts.push(nameOf('near', query));
        near += (await cachedQuery(endpoint, 'near', query, ids)).elements.length;
      }
      // The build reads only complete batches: aprons without their neighbours would park
      // aircraft through buildings.
      await writeFile(
        `${CACHE}/${nameOf('batch', first)}`,
        `${JSON.stringify({ kind: 'batch', airports: ids, parts })}\n`,
      );
      done++;
      console.log(
        `batch ${job.n + 1}/${batches.length} (${done} done) ${host}: ${aprons.elements.length} aprons, ${near} beside, ${((Date.now() - started) / 1000).toFixed(0)} s`,
      );
      await wait(1000);
    } catch (error) {
      const failed = (failures.get(job.n) ?? 0) + 1;
      failures.set(job.n, failed);
      console.log(`batch ${job.n + 1} ${host}: ${String(error)} (failure ${failed})`);
      // Another server may be healthier: hand the batch back, up to six rounds.
      if (failed < 6) todo.push(job);
      else
        console.log(
          `batch ${job.n + 1}: giving up; rerun, or retry smaller: --ids ${ids.join(',')} --batch 2`,
        );
      await wait(30_000 * Math.min(4, failed));
    }
  }
}
await Promise.all(ENDPOINTS.map(worker));
console.log({ airports: airports.size, batches: batches.length, done });

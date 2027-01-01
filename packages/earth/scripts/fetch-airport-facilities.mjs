// Fetch what OpenStreetMap maps at the catalog's airports besides their pavement — terminals,
// jet bridges, gates, aircraft stands, hangars, control towers, parking garages, windsocks — from
// Overpass into an ignored cache that build-airport-facilities.mjs reads offline. Resumable: a
// query already cached is not asked again.
//
//   node packages/earth/scripts/fetch-airport-facilities.mjs [--ids CYVR,KSEA] [--limit N] [--batch N]
//
// One light query per batch, by bounding boxes only (area and `around` queries time out on the
// public servers). OVERPASS_URLS (comma-separated) runs one request at a time per endpoint. Small
// airports go many to a batch: they are one or two hangars each.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const ENDPOINTS = (
  process.env.OVERPASS_URLS ??
  [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  ].join(',')
).split(',');
const CACHE = resolve('.artifacts/airports/osm-facilities');
// Round the runways: the landside garages of the largest airports lie within this too.
const MARGIN_M = { large_airport: 1500, medium_airport: 1200, small_airport: 500 };

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args[i + 1];
};
const only = flag('--ids')?.split(',');
const limit = Number(flag('--limit') ?? Infinity);
const batchOf = (type) => Number(flag('--batch') ?? (type === 'small_airport' ? 30 : 10));

const index = JSON.parse(await readFile(resolve('content/earth/airports/index.json'), 'utf8'));
const airports = new Map();
for (const file of Object.values(index.cells).sort())
  for (const a of JSON.parse(await readFile(resolve('content/earth', file), 'utf8'))) {
    if (only && !only.includes(a.id)) continue;
    airports.set(`${a.id}:${a.runways.map((r) => r.ends.flat().join(',')).join(';')}`, a);
  }

const r5 = (n) => Math.round(n * 1e5) / 1e5;
/** [south, west, north, east] round an airport's runways, the Overpass bbox order. */
function boxOf(airport) {
  const points = airport.runways.flatMap((r) => r.ends);
  const meters = MARGIN_M[airport.type] ?? 500;
  const lat = points.reduce((s, p) => s + p[1], 0) / points.length;
  const dLat = meters / 111_195;
  const dLon = meters / (111_195 * Math.max(0.05, Math.cos((lat * Math.PI) / 180)));
  return [
    r5(Math.min(...points.map((p) => p[1])) - dLat),
    r5(Math.min(...points.map((p) => p[0])) - dLon),
    r5(Math.max(...points.map((p) => p[1])) + dLat),
    r5(Math.max(...points.map((p) => p[0])) + dLon),
  ];
}
const CLAUSES = [
  '["aeroway"~"^(terminal|gate|jet_bridge|parking_position|hangar|control_tower|tower|windsock|fuel)$"]',
  '["building"~"^(terminal|hangar|control_tower)$"]',
  '["tower:type"="airport_control"]',
  '["man_made"="tower"]["service"="aircraft_control"]',
];
const GARAGES = ['["building"="parking"]', '["amenity"="parking"]["parking"="multi-storey"]'];
const query = (batch) => {
  const each = (type) =>
    batch
      .flatMap((a) => {
        const box = `(${boxOf(a).join(',')})`;
        const garages = type === 'way' && a.type !== 'small_airport' ? GARAGES : [];
        return [...CLAUSES, ...garages].map((clause) => `${type}${clause}${box};`);
      })
      .join('');
  // `out tags` drops a relation's members, so multipolygons are output in full.
  return [
    '[out:json][timeout:300];',
    `(${each('node')}${each('way')});`,
    'out tags geom qt;',
    `(${each('relation')});`,
    'out body geom qt;',
  ].join('\n');
};

// Spatially coherent batches of one size of airport: by longitude band, then latitude.
const batches = [];
for (const type of ['large_airport', 'medium_airport', 'small_airport']) {
  const ordered = [...airports.values()]
    .filter((a) => (a.type ?? 'small_airport') === type)
    .sort((a, b) => {
      const pa = a.runways[0].ends[0],
        pb = b.runways[0].ends[0];
      return (
        Math.floor(pa[0] / 10) - Math.floor(pb[0] / 10) || pa[1] - pb[1] || (a.id < b.id ? -1 : 1)
      );
    });
  for (let i = 0; i < ordered.length; i += batchOf(type))
    batches.push(ordered.slice(i, i + batchOf(type)));
}

await mkdir(CACHE, { recursive: true });
const cached = new Set(await readdir(CACHE));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// A busy server admits a query by the time and memory it declares, so what is sent declares what
// these need. The cache is named by the text without it.
const SMALL = '[out:json][timeout:90][maxsize:100000000];';

async function ask(endpoint, data) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      'user-agent': 'airport-layouts/1',
    },
    body: new URLSearchParams({ data: data.replace('[out:json][timeout:300];', SMALL) }),
    signal: AbortSignal.timeout(150_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const parsed = JSON.parse(await response.text());
  if (parsed.remark && /error|timed out|out of memory/i.test(parsed.remark))
    throw new Error(parsed.remark);
  return parsed;
}

const jobs = batches
  .map((batch, n) => {
    const data = query(batch);
    return {
      n,
      batch,
      data,
      name: `facilities-${createHash('sha256').update(data).digest('hex').slice(0, 16)}.json`,
    };
  })
  .slice(0, limit);
const todo = jobs.filter((job) => !cached.has(job.name));
console.log(`${airports.size} airports, ${jobs.length} batches, ${todo.length} to ask`);
const failures = new Map();
let done = 0;
async function worker(endpoint) {
  const host = new URL(endpoint).host;
  for (let job = todo.shift(); job; job = todo.shift()) {
    const ids = job.batch.map((a) => a.id);
    const started = Date.now();
    try {
      const response = await ask(endpoint, job.data);
      await writeFile(
        `${CACHE}/${job.name}`,
        `${JSON.stringify({ kind: 'facilities', airports: ids, query: job.data, response })}\n`,
      );
      done++;
      console.log(
        `batch ${job.n + 1}/${batches.length} (${done} done) ${host}: ${response.elements.length} features, ${((Date.now() - started) / 1000).toFixed(0)} s`,
      );
      await wait(1000);
    } catch (error) {
      const failed = (failures.get(job.n) ?? 0) + 1;
      failures.set(job.n, failed);
      console.log(`batch ${job.n + 1} ${host}: ${String(error)} (failure ${failed})`);
      // Another server may be healthier: hand the batch back, soon enough that the large airports
      // still come first.
      if (failed < 25) todo.splice(4, 0, job);
      else
        console.log(
          `batch ${job.n + 1}: giving up; rerun, or retry smaller: --ids ${ids.join(',')} --batch 3`,
        );
      // A busy server says to come back in ten seconds; one that refuses is left alone longer.
      await wait(/HTTP 504/.test(String(error)) ? 12_000 : 60_000 * Math.min(5, failed));
    }
  }
}
await Promise.all(ENDPOINTS.map(worker));
console.log({ airports: airports.size, batches: jobs.length, done });

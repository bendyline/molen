// Build apron layouts for the catalog's large and medium airports from the Overpass cache that
// fetch-airport-aprons.mjs fills, entirely offline:
//
//   node packages/earth/scripts/build-airport-aprons.mjs
//
// Each layout draws the airport's mapped aprons (the basemap has none) and carries the buildings
// and taxiways beside them as clearance for parked aircraft, never drawn (the basemap draws its
// own). Layouts are sharded by Web Mercator tile so a host reads only the ones nearby.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const CACHE = resolve('.artifacts/airports/osm');
const OUT = resolve('content/earth/airports');
const SHARDS = 'airports/layouts/cells';
const LEVEL = Number(process.env.AIRPORT_LAYOUT_LEVEL ?? 6);
// An apron farther than this from every catalog runway belongs to no airport.
const ASSIGN_M = 3000;
const CLEARANCE_M = 60;
const UNPAVED = /^(grass|dirt|earth|ground|unpaved|gravel|fine_gravel|compacted|sand|mud|soil)$/;

const index = JSON.parse(await readFile(`${OUT}/index.json`, 'utf8'));
const handBuilt = new Set();
for (const path of index.layouts)
  handBuilt.add(JSON.parse(await readFile(resolve('content/earth', path), 'utf8')).id);
const catalog = new Map();
for (const file of Object.values(index.cells).sort())
  for (const a of JSON.parse(await readFile(resolve('content/earth', file), 'utf8')))
    catalog.set(`${a.id}:${a.runways.map((r) => r.ends.flat().join(',')).join(';')}`, a);
const airports = [...catalog.values()];

// --- geometry, in metres round a reference point ---
const M = 111_195;
const frame = ([lon0, lat0]) => {
  const k = M * Math.cos((lat0 * Math.PI) / 180);
  return {
    to: ([lon, lat]) => [(lon - lon0) * k, (lat - lat0) * M],
    from: ([x, z]) => [lon0 + x / k, lat0 + z / M],
  };
};
const q6 = (n) => Math.round(n * 1e6) / 1e6;
const segmentDistance = (p, a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)),
  );
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
};
/** Douglas–Peucker in metres; keeps both ends (a closed ring keeps its closing point). */
const simplify = (points, tolerance) => {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop();
    let far = -1,
      index = -1;
    for (let k = i + 1; k < j; k++) {
      const d = segmentDistance(points[k], points[i], points[j]);
      if (d > far) {
        far = d;
        index = k;
      }
    }
    if (far > tolerance) {
      keep[index] = 1;
      stack.push([i, index], [index, j]);
    }
  }
  return points.filter((_, k) => keep[k]);
};
const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
/** Whether segments a-b and c-d properly cross. */
const crosses = (a, b, c, d) =>
  side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const closed = (ring) => ring.length >= 4 && same(ring[0], ring.at(-1));
const area = (ring) => {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++)
    sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return Math.abs(sum) / 2;
};
const inside = ([x, z], ring) => {
  let yes = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i],
      b = ring[j];
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0])
      yes = !yes;
  }
  return yes;
};
/** Ways joined end to end into closed rings (a multipolygon's outer or inner members). */
const rings = (lines) => {
  const open = lines.map((l) => [...l]).filter((l) => l.length >= 2);
  const out = [];
  while (open.length) {
    const ring = open.shift();
    for (let grown = true; !closed(ring) && grown; ) {
      grown = false;
      for (let i = 0; i < open.length; i++) {
        const l = open[i];
        if (same(l[0], ring.at(-1))) ring.push(...l.slice(1));
        else if (same(l.at(-1), ring.at(-1))) ring.push(...l.slice(0, -1).reverse());
        else continue;
        open.splice(i, 1);
        grown = true;
        break;
      }
    }
    if (closed(ring)) out.push(ring);
  }
  return out;
};
const lonLat = (geometry) => (geometry ?? []).map((p) => [p.lon, p.lat]);
const boxOf = (points, pad = 0) => {
  const lat = points.reduce((s, p) => s + p[1], 0) / points.length;
  const dLat = pad / M,
    dLon = pad / (M * Math.max(0.05, Math.cos((lat * Math.PI) / 180)));
  return [
    Math.min(...points.map((p) => p[0])) - dLon,
    Math.min(...points.map((p) => p[1])) - dLat,
    Math.max(...points.map((p) => p[0])) + dLon,
    Math.max(...points.map((p) => p[1])) + dLat,
  ];
};
const overlaps = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];

// --- the cache ---
// Only complete batches (the fetch writes a batch marker once aprons and neighbours are in).
const listing = new Set(await readdir(CACHE));
const files = new Set();
let incomplete = 0;
for (const marker of [...listing].filter((f) => f.startsWith('batch-')).sort()) {
  const { parts } = JSON.parse(await readFile(`${CACHE}/${marker}`, 'utf8'));
  if (parts.every((p) => listing.has(p))) for (const p of parts) files.add(p);
  else incomplete++;
}
const digest = createHash('sha256');
const aprons = new Map(),
  taxiways = new Map(),
  buildings = new Map();
const bases = new Set();
for (const file of [...files].sort()) {
  const bytes = await readFile(`${CACHE}/${file}`);
  digest.update(file).update(bytes);
  const { kind, response } = JSON.parse(bytes);
  if (response.osm3s?.timestamp_osm_base) bases.add(response.osm3s.timestamp_osm_base);
  for (const e of response.elements) {
    const key = `${e.type[0]}${e.id}`;
    if (kind === 'aprons') aprons.set(key, e);
    else if (e.tags) taxiways.set(key, e);
    else buildings.set(key, e);
  }
}

// Catalog airports on a coarse grid, for the nearest-runway search.
const grid = new Map();
const cellOf = (lon, lat) => `${Math.floor(lon * 10)}:${Math.floor(lat * 10)}`;
for (const a of airports) {
  const [w, s, e, n] = boxOf(
    a.runways.flatMap((r) => r.ends),
    ASSIGN_M,
  );
  for (let x = Math.floor(w * 10); x <= Math.floor(e * 10); x++)
    for (let y = Math.floor(s * 10); y <= Math.floor(n * 10); y++) {
      const k = `${x}:${y}`;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(a);
    }
}

// --- aprons → airports ---
const byAirport = new Map();
let unpaved = 0,
  unassigned = 0,
  broken = 0;
for (const [key, e] of [...aprons].sort(([a], [b]) => (a < b ? -1 : 1))) {
  const t = e.tags ?? {};
  if (t.aeroway !== 'apron' || t.disused === 'yes' || t.abandoned === 'yes') continue;
  if (UNPAVED.test(t.surface ?? '')) {
    unpaved++;
    continue;
  }
  let polygons;
  if (e.type === 'way') {
    const ring = lonLat(e.geometry);
    polygons = closed(ring) ? [{ outer: ring }] : [];
  } else {
    const members = e.members ?? [];
    const outers = rings(members.filter((m) => m.role !== 'inner').map((m) => lonLat(m.geometry)));
    const inners = rings(members.filter((m) => m.role === 'inner').map((m) => lonLat(m.geometry)));
    polygons = outers.map((outer) => ({
      outer,
      holes: inners.filter((h) => inside(h[0], outer)),
    }));
  }
  if (!polygons.length) {
    broken++;
    continue;
  }
  const points = polygons.flatMap((p) => p.outer);
  const center = points.reduce(
    (s, p) => [s[0] + p[0] / points.length, s[1] + p[1] / points.length],
    [0, 0],
  );
  const local = frame(center);
  let best,
    bestDistance = ASSIGN_M;
  for (const a of grid.get(cellOf(...center)) ?? []) {
    for (const r of a.runways) {
      const d = segmentDistance([0, 0], local.to(r.ends[0]), local.to(r.ends[1]));
      if (d < bestDistance || (d === bestDistance && best && a.id < best.id)) {
        best = a;
        bestDistance = d;
      }
    }
  }
  if (!best) {
    unassigned++;
    continue;
  }
  if (!byAirport.has(best)) byAirport.set(best, []);
  byAirport.get(best).push({ key, polygons });
}

// --- layouts ---
const ringOut = (ring, local, tolerance) =>
  simplify(ring.map(local.to), tolerance).map((p) => local.from(p).map(q6));
const layouts = [];
const counts = { airports: 0, aprons: 0, buildings: 0, taxiways: 0 };
const taxiwayList = [...taxiways.values()].map((e) => ({ e, line: lonLat(e.geometry) }));
const buildingList = [...buildings.values()]
  .map((e) => ({ e, ring: lonLat(e.geometry) }))
  .filter((b) => closed(b.ring));
for (const b of [...taxiwayList, ...buildingList]) b.box = boxOf(b.line ?? b.ring);
for (const [airport, list] of [...byAirport].sort(([a], [b]) => (a.id < b.id ? -1 : 1))) {
  if (airport.type !== 'large_airport' && airport.type !== 'medium_airport') continue;
  if (handBuilt.has(airport.id)) continue;
  const runwayPoints = airport.runways.flatMap((r) => r.ends);
  const local = frame(runwayPoints[0]);
  const landcover = [];
  const clearBoxes = [];
  // Every apron part in metres: outer ring then holes.
  const parts = [];
  for (const { key, polygons } of list) {
    const shaped = polygons
      .map((p) => ({
        outer: ringOut(p.outer, local, 0.5),
        holes: p.holes?.map((h) => ringOut(h, local, 0.5)).filter((h) => h.length >= 4),
      }))
      .filter((p) => p.outer.length >= 4 && area(p.outer.map(local.to)) >= 50)
      .map((p) => (p.holes?.length ? p : { outer: p.outer }));
    if (!shaped.length) continue;
    landcover.push({ id: key, class: 'apron', density: 0, polygons: shaped });
    for (const p of shaped) {
      clearBoxes.push(boxOf(p.outer, CLEARANCE_M));
      parts.push([p.outer, ...(p.holes ?? [])].map((ring) => ring.map(local.to)));
    }
  }
  if (!landcover.length) continue;
  const near = (box) => clearBoxes.some((c) => overlaps(c, box));
  const onApron = (p) =>
    parts.some(([outer, ...holes]) => inside(p, outer) && !holes.some((h) => inside(p, h)));
  const edges = parts.flatMap((rings) =>
    rings.flatMap((ring) => ring.slice(1).map((b, i) => [ring[i], b])),
  );
  /** Metres from segment a-b to the nearest apron edge (0 where it crosses one). */
  const edgeDistance = (a, b) => {
    let best = Infinity;
    for (const [c, d] of edges) {
      if (crosses(a, b, c, d)) return 0;
      best = Math.min(
        best,
        segmentDistance(a, c, d),
        segmentDistance(b, c, d),
        segmentDistance(c, a, b),
        segmentDistance(d, a, b),
      );
    }
    return best;
  };
  // A stand is at least its radius inside its apron's edge, so only what reaches onto an apron
  // can stand in its way: a building overlapping one, a taxiway within its half width plus the
  // planner's 4 m of one. Clearance needs metres, not centimetres (a 24 m grid, radii 10-30 m).
  const clearBuildings = [];
  for (const b of buildingList) {
    if (!near(b.box)) continue;
    const ring = b.ring.map(local.to);
    const reaches =
      ring.some(onApron) ||
      parts.some(([outer]) => outer.some((p) => inside(p, ring))) ||
      ring.slice(1).some((p, i) => edgeDistance(ring[i], p) === 0);
    if (!reaches) continue;
    const outer = ringOut(b.ring, local, 1);
    if (outer.length >= 4) clearBuildings.push({ outer });
  }
  const clearTaxiways = [];
  for (const t of taxiwayList) {
    if (t.line.length < 2 || !near(t.box)) continue;
    const parsed = Number.parseFloat(t.e.tags.width);
    const width = parsed >= 3 && parsed <= 100 ? parsed : undefined;
    const reach = (width ?? 18) / 2 + 4;
    // Only the runs of a taxiway on or beside an apron; a long parallel taxiway is mostly
    // elsewhere.
    let run = [];
    const flush = () => {
      if (run.length >= 2)
        clearTaxiways.push({
          ...(width === undefined ? {} : { width }),
          line: ringOut(run, local, 1),
        });
      run = [];
    };
    for (let i = 1; i < t.line.length; i++) {
      const a = t.line[i - 1],
        b = t.line[i];
      const la = local.to(a),
        lb = local.to(b);
      if (onApron(la) || onApron(lb) || edgeDistance(la, lb) < reach) {
        if (!run.length) run.push(a);
        run.push(b);
      } else flush();
    }
    flush();
  }
  const points = [...runwayPoints, ...landcover.flatMap((f) => f.polygons.flatMap((p) => p.outer))];
  const bounds = boxOf(points).map(q6);
  layouts.push({
    id: airport.id,
    bounds,
    tile: {
      format: 'molen/terrain-semantics@1',
      landcover,
      water: [],
      transportation: [],
      buildings: [],
      pois: [],
    },
    clearance: { buildings: clearBuildings, taxiways: clearTaxiways },
  });
  counts.airports++;
  counts.aprons += landcover.length;
  counts.buildings += clearBuildings.length;
  counts.taxiways += clearTaxiways.length;
}

// --- shards ---
const tileOf = (lon, lat) => {
  const n = 2 ** LEVEL;
  const r = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  return [
    Math.max(0, Math.min(n - 1, Math.floor(((lon + 180) / 360) * n))),
    Math.max(0, Math.min(n - 1, Math.floor(((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2) * n))),
  ];
};
const shards = new Map();
for (const layout of layouts) {
  const [w, s, e, n] = layout.bounds;
  const a = tileOf(w, n),
    b = tileOf(e, s);
  for (let x = a[0]; x <= b[0]; x++)
    for (let y = a[1]; y <= b[1]; y++) {
      const k = `${x}-${y}`;
      if (!shards.has(k)) shards.set(k, []);
      shards.get(k).push(layout);
    }
}
await rm(resolve('content/earth', SHARDS), { recursive: true, force: true });
await mkdir(resolve('content/earth', SHARDS), { recursive: true });
const layoutCells = {};
const sizes = [];
for (const [k, list] of [...shards].sort(([a], [b]) => (a < b ? -1 : 1))) {
  layoutCells[k] = `${SHARDS}/${k}.json`;
  const text = `${JSON.stringify(list)}\n`;
  sizes.push(text.length);
  await writeFile(resolve('content/earth', layoutCells[k]), text);
}
await writeFile(
  `${OUT}/index.json`,
  `${JSON.stringify({ ...index, layoutLevel: LEVEL, layoutCells }, null, 2)}\n`,
);
const osmBase = [...bases].sort();
await writeFile(
  `${OUT}/apron-provenance.json`,
  `${JSON.stringify(
    {
      source:
        'OpenStreetMap via the Overpass API (packages/earth/scripts/fetch-airport-aprons.mjs)',
      license: 'ODbL-1.0',
      osmBase: osmBase.length ? [osmBase[0], osmBase.at(-1)] : [],
      inputSha256: digest.digest('hex'),
      queries: files.size,
      ...counts,
      skipped: { unpaved, unassigned, broken },
      note: 'Paved aprons within 3 km of a large or medium catalog airport, each kept for the nearest catalog runway; buildings and taxiways within 60 m of an apron as parking clearance. Aprons simplified at 0.5 m, clearance at 1 m, and rounded to 1e-6 degrees.',
    },
    null,
    2,
  )}\n`,
);
sizes.sort((a, b) => a - b);
console.log({
  ...counts,
  skipped: { unpaved, unassigned, broken },
  incompleteBatches: incomplete,
  shards: shards.size,
  totalMB: +(sizes.reduce((s, n) => s + n, 0) / 1e6).toFixed(2),
  largestKB: Math.round((sizes.at(-1) ?? 0) / 1000),
  medianKB: Math.round((sizes[sizes.length >> 1] ?? 0) / 1000),
});

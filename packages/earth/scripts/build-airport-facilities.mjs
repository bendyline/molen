// Build what stands at the catalog's airports — terminals, jet bridges, aircraft stands, hangars,
// control towers, garages, floodlight masts, windsocks — from the Overpass cache that
// fetch-airport-facilities.mjs fills, entirely offline:
//
//   node packages/earth/scripts/build-airport-facilities.mjs [--ids CYVR,KSEA --out <folder>]
//
// Run it after build-airport-aprons.mjs: the aprons say where aircraft can stand. A basemap knows
// an airport's buildings as bare footprints, so each record names them (by the basemap's own id, and
// by a point inside) with a kind and a height, and adds what no footprint says: where the noses of
// parked aircraft stop, how each jet bridge runs from the terminal's wall to an aircraft's door,
// and the raised halls on a large terminal's roof. What OpenStreetMap leaves out is inferred by
// the rules below (stands along a terminal's apron side, bridges at an airport that maps none);
// nothing is inferred away from a mapped terminal and apron. See airports/README.md.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args[i + 1];
};
const only = flag('--ids')?.split(',');
const CACHE = resolve('.artifacts/airports/osm-facilities');
const EARTH = resolve('content/earth');
const OUT = resolve(flag('--out') ?? 'content/earth');
if (only && OUT === EARTH) throw new Error('--ids builds a sample: give it a folder with --out');
const SHARDS = 'airports/facilities/cells';
/** Farther than this from every catalog runway, a feature belongs to no airport. */
const ASSIGN_M = 3000;

const index = JSON.parse(await readFile(join(EARTH, 'airports/index.json'), 'utf8'));
const LEVEL = index.layoutLevel;
const airports = new Map();
for (const file of Object.values(index.cells).sort())
  for (const a of JSON.parse(await readFile(join(EARTH, file), 'utf8')))
    airports.set(`${a.id}:${a.runways.map((r) => r.ends.flat().join(',')).join(';')}`, a);
/** Mapped aprons by airport id, WGS84. */
const aprons = new Map();
const addAprons = (layout) => {
  if (aprons.has(layout.id)) return;
  aprons.set(
    layout.id,
    layout.tile.landcover.filter((f) => f.class === 'apron').flatMap((f) => f.polygons),
  );
};
for (const path of index.layouts) addAprons(JSON.parse(await readFile(join(EARTH, path), 'utf8')));
for (const path of new Set(Object.values(index.layoutCells)))
  for (const layout of JSON.parse(await readFile(join(EARTH, path), 'utf8'))) addAprons(layout);

// --- geometry, in metres east and north of a reference point ---
const M = 111_195;
const frame = ([lon0, lat0]) => {
  const k = M * Math.cos((lat0 * Math.PI) / 180);
  return {
    to: ([lon, lat]) => [(lon - lon0) * k, (lat - lat0) * M],
    from: ([x, z]) => [q6(lon0 + x / k), q6(lat0 + z / M)],
  };
};
const q6 = (n) => Math.round(n * 1e6) / 1e6;
const q1 = (n) => Math.round(n * 10) / 10;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const len = (a) => Math.hypot(a[0], a[1]);
const unit = (a) => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};
/** The left hand of a direction (east, north). */
const left = (d) => [-d[1], d[0]];
const bearing = (d) => Math.atan2(d[0], d[1]);
const turn = (a, b) =>
  Math.abs(((((a - b) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
const segmentNearest = (p, a, b) => {
  const d = sub(b, a);
  const t = Math.max(0, Math.min(1, dot(sub(p, a), d) / (dot(d, d) || 1)));
  const at = add(a, d, t);
  return { at, d: len(sub(p, at)) };
};
const ringNearest = (p, ring) => {
  let best = { d: Infinity };
  for (let i = 1; i < ring.length; i++) {
    const n = segmentNearest(p, ring[i - 1], ring[i]);
    if (n.d < best.d) best = { ...n, edge: i };
  }
  return best;
};
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const crosses = (a, b, c, d) =>
  cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const closed = (ring) => ring.length >= 4 && same(ring[0], ring.at(-1));
const signedArea = (ring) => {
  let sum = 0;
  for (let i = 1; i < ring.length; i++)
    sum += ring[i - 1][0] * ring[i][1] - ring[i][0] * ring[i - 1][1];
  return sum / 2;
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
const within = (p, shape) => inside(p, shape.outer) && !shape.holes?.some((h) => inside(p, h));
const boxOf = (points, pad = 0) => [
  Math.min(...points.map((p) => p[0])) - pad,
  Math.min(...points.map((p) => p[1])) - pad,
  Math.max(...points.map((p) => p[0])) + pad,
  Math.max(...points.map((p) => p[1])) + pad,
];
const inBox = (p, b, pad = 0) =>
  p[0] >= b[0] - pad && p[0] <= b[2] + pad && p[1] >= b[1] - pad && p[1] <= b[3] + pad;
/** Douglas–Peucker; keeps both ends. */
const simplify = (points, tolerance) => {
  if (points.length < 3) return points;
  let far = 0,
    at = -1;
  for (let i = 1; i < points.length - 1; i++) {
    const { d } = segmentNearest(points[i], points[0], points.at(-1));
    if (d > far) [far, at] = [d, i];
  }
  if (far <= tolerance) return [points[0], points.at(-1)];
  return [
    ...simplify(points.slice(0, at + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(at), tolerance),
  ];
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
const lonLat = (geometry) => (geometry ?? []).filter(Boolean).map((p) => [p.lon, p.lat]);
/** An element's polygons, WGS84; none for a point or an open way. */
const polygonsOf = (e) => {
  if (e.type === 'way') {
    const ring = lonLat(e.geometry);
    return closed(ring) ? [{ outer: ring }] : [];
  }
  const members = e.members ?? [];
  const outers = rings(members.filter((m) => m.role !== 'inner').map((m) => lonLat(m.geometry)));
  const inners = rings(members.filter((m) => m.role === 'inner').map((m) => lonLat(m.geometry)));
  return outers.map((outer) => ({ outer, holes: inners.filter((h) => inside(h[0], outer)) }));
};
/** A point well inside a shape: its centroid when that is inside, else the deepest of a grid. */
const interior = (shape) => {
  const box = boxOf(shape.outer);
  const a = signedArea(shape.outer);
  const c = [0, 0];
  for (let i = 1; i < shape.outer.length; i++) {
    const [p, q] = [shape.outer[i - 1], shape.outer[i]];
    const w = p[0] * q[1] - q[0] * p[1];
    c[0] += ((p[0] + q[0]) * w) / (6 * a);
    c[1] += ((p[1] + q[1]) * w) / (6 * a);
  }
  if (within(c, shape) && ringNearest(c, shape.outer).d > 3) return c;
  let best = shape.outer[0],
    depth = -1;
  for (let i = 1; i < 16; i++)
    for (let j = 1; j < 16; j++) {
      const p = [box[0] + ((box[2] - box[0]) * i) / 16, box[1] + ((box[3] - box[1]) * j) / 16];
      if (!within(p, shape)) continue;
      const { d } = ringNearest(p, shape.outer);
      if (d > depth) [best, depth] = [p, d];
    }
  return best;
};
/** The basemap's id for an OSM element: its type in the bits above 2^44, then its own id. */
const mapId = (e) => String({ node: 1, way: 2, relation: 3 }[e.type] * 2 ** 44 + e.id);
const meters = (text) => {
  const n = Number.parseFloat(text ?? '');
  if (!Number.isFinite(n)) return undefined;
  return /ft|'/.test(text) ? n * 0.3048 : n;
};

// --- the cache ---
const digest = createHash('sha256');
const elements = new Map();
const bases = new Set();
const files = (await readdir(CACHE)).filter((f) => f.startsWith('facilities-')).sort();
for (const file of files) {
  const bytes = await readFile(join(CACHE, file));
  digest.update(file).update(bytes);
  const { response } = JSON.parse(bytes);
  if (response.osm3s?.timestamp_osm_base) bases.add(response.osm3s.timestamp_osm_base);
  for (const e of response.elements) elements.set(`${e.type[0]}${e.id}`, e);
}
const TOWER = /^(control_tower|tower)$/;
const kindOf = (t) => {
  if (t.disused === 'yes' || t.abandoned === 'yes' || t.building === 'no') return undefined;
  if (t.aeroway === 'parking_position') return 'stand';
  if (t.aeroway === 'jet_bridge') return 'bridge';
  if (t.aeroway === 'windsock') return 'windsock';
  if (
    TOWER.test(t.aeroway ?? '') ||
    t.building === 'control_tower' ||
    t['tower:type'] === 'airport_control' ||
    t.service === 'aircraft_control'
  )
    return 'tower';
  if (t.aeroway === 'terminal' || t.building === 'terminal') return 'terminal';
  if (t.aeroway === 'hangar' || t.building === 'hangar') return 'hangar';
  if (t.building === 'parking' || t.parking === 'multi-storey') return 'garage';
  return undefined;
};

// Catalog airports on a coarse grid, for the nearest-runway search.
const grid = new Map();
for (const a of airports.values()) {
  const points = a.runways.flatMap((r) => r.ends);
  const lat = points[0][1];
  const [dx, dz] = [ASSIGN_M / (M * Math.max(0.05, Math.cos((lat * Math.PI) / 180))), ASSIGN_M / M];
  const b = boxOf(points);
  for (let x = Math.floor((b[0] - dx) * 10); x <= Math.floor((b[2] + dx) * 10); x++)
    for (let y = Math.floor((b[1] - dz) * 10); y <= Math.floor((b[3] + dz) * 10); y++) {
      const k = `${x}:${y}`;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(a);
    }
}
const airportAt = (p) => {
  const local = frame(p);
  let best,
    distance = ASSIGN_M;
  for (const a of grid.get(`${Math.floor(p[0] * 10)}:${Math.floor(p[1] * 10)}`) ?? [])
    for (const r of a.runways) {
      const { d } = segmentNearest([0, 0], local.to(r.ends[0]), local.to(r.ends[1]));
      if (d < distance || (d === distance && best && a.id < best.id)) [best, distance] = [a, d];
    }
  return best;
};
const byAirport = new Map();
let unassigned = 0;
for (const [key, e] of [...elements].sort(([a], [b]) => (a < b ? -1 : 1))) {
  const kind = kindOf(e.tags ?? {});
  if (!kind) continue;
  const points =
    e.type === 'node'
      ? [[e.lon, e.lat]]
      : e.type === 'way'
        ? lonLat(e.geometry)
        : (e.members ?? []).flatMap((m) => lonLat(m.geometry));
  if (!points.length) continue;
  const airport = airportAt([
    points.reduce((s, p) => s + p[0], 0) / points.length,
    points.reduce((s, p) => s + p[1], 0) / points.length,
  ]);
  if (!airport) {
    unassigned++;
    continue;
  }
  if (only && !only.includes(airport.id)) continue;
  if (!byAirport.has(airport)) byAirport.set(airport, []);
  byAirport.get(airport).push({ key, kind, e, points });
}

// --- pavement ---
const CELL = 3;
/** Distance in cells to the nearest set cell of a grid (two-pass chamfer over a padded copy). */
const distances = (set, w, h) => {
  const W = w + 2;
  const d = new Float32Array(W * (h + 2)).fill(1e6);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) if (set[y * w + x]) d[(y + 1) * W + x + 1] = 0;
  const pass = (from, to, step) => {
    // The cells already visited: beside this one, and the three of the row before.
    const [beside, row] = [-step, -step * W];
    for (let y = from[1]; y !== to[1]; y += step)
      for (let x = from[0], i = y * W + x; x !== to[0]; x += step, i += step) {
        let v = d[i];
        if (v === 0) continue;
        if (d[i + beside] + 1 < v) v = d[i + beside] + 1;
        if (d[i + row] + 1 < v) v = d[i + row] + 1;
        if (d[i + row - 1] + 1.35 < v) v = d[i + row - 1] + 1.35;
        if (d[i + row + 1] + 1.35 < v) v = d[i + row + 1] + 1.35;
        d[i] = v;
      }
  };
  pass([1, 1], [w + 1, h + 1], 1);
  pass([w, h], [0, 0], -1);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) out.set(d.subarray((y + 1) * W + 1, (y + 1) * W + 1 + w), y * w);
  return out;
};
/**
 * The ground round an airport's stands as one smooth pavement: the stands' own rectangles, with the
 * notches and slivers between them, the mapped apron and the terminal's walls closed. Polygons as
 * `[outer, ...holes]`; what the map's aprons already cover is left to them but for an overlap.
 */
const paving = (quads, onApron, solids) => {
  if (!quads.length) return [];
  const REACH = 24 / CELL; // closes gaps up to twice this
  const NEAR = 36 / CELL;
  const [x0, z0, x1, z1] = boxOf(quads.flat(), 60);
  const w = Math.ceil((x1 - x0) / CELL),
    h = Math.ceil((z1 - z0) / CELL);
  // An airport whose stands lie kilometres apart is paved by its rectangles.
  if (w * h > 6e6) return quads.map((q) => [q]);
  const center = (x, y) => [x0 + (x + 0.5) * CELL, z0 + (y + 0.5) * CELL];
  const paint = (grid, ring, test, value = 1) => {
    const b = boxOf(ring);
    for (
      let y = Math.max(0, Math.floor((b[1] - z0) / CELL));
      y <= Math.min(h - 1, Math.ceil((b[3] - z0) / CELL));
      y++
    )
      for (
        let x = Math.max(0, Math.floor((b[0] - x0) / CELL));
        x <= Math.min(w - 1, Math.ceil((b[2] - x0) / CELL));
        x++
      )
        if (!grid[y * w + x] && test(center(x, y))) grid[y * w + x] = value;
  };
  const stand = new Uint8Array(w * h);
  for (const q of quads) {
    const ring = [...q, q[0]];
    paint(stand, ring, (p) => inside(p, ring));
  }
  const solid = new Uint8Array(w * h);
  for (const o of solids)
    if (o.box[2] > x0 && o.box[0] < x1 && o.box[3] > z0 && o.box[1] < z1)
      paint(solid, o.outer, (p) => within(p, o));
  const apron = new Uint8Array(w * h);
  // Only near a stand: the rest of a large apron has no bearing on it.
  const byStand = distances(stand, w, h);
  for (let i = 0; i < apron.length; i++)
    if (byStand[i] < NEAR * 2 && onApron(center(i % w, Math.floor(i / w)))) apron[i] = 1;
  const paved = new Uint8Array(w * h);
  const ground = new Uint8Array(w * h);
  for (let i = 0; i < paved.length; i++) {
    paved[i] = stand[i] || apron[i] || solid[i] ? 1 : 0;
    ground[i] = stand[i] || apron[i] ? 1 : 0;
  }
  const out = distances(paved, w, h);
  const open = new Uint8Array(w * h);
  for (let i = 0; i < open.length; i++) open[i] = out[i] > REACH ? 1 : 0;
  const back = distances(open, w, h);
  const byGround = distances(ground, w, h);
  const fill = new Uint8Array(w * h);
  for (let i = 0; i < fill.length; i++)
    if (stand[i] || (!apron[i] && back[i] > REACH && byStand[i] < NEAR && byGround[i] < REACH))
      fill[i] = 1;
  // Under the walls and over the edge of the mapped apron, so that no seam shows.
  const seam = distances(fill, w, h);
  for (let i = 0; i < fill.length; i++) if (seam[i] <= 2 && (apron[i] || solid[i])) fill[i] = 1;
  // Outlines on the cells' corners, kept to the left of each edge.
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && fill[y * w + x] === 1;
  const next = new Map();
  const edge = (ax, ay, bx, by) => {
    const k = ay * (w + 1) + ax;
    if (!next.has(k)) next.set(k, []);
    next.get(k).push([bx, by]);
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!at(x, y)) continue;
      if (!at(x, y - 1)) edge(x, y, x + 1, y);
      if (!at(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
      if (!at(x, y + 1)) edge(x + 1, y + 1, x, y + 1);
      if (!at(x - 1, y)) edge(x, y + 1, x, y);
    }
  const outers = [],
    holes = [];
  for (const [k, list] of next)
    while (list.length) {
      const ring = [[k % (w + 1), Math.floor(k / (w + 1))]];
      let to = list.pop();
      while (to[0] !== ring[0][0] || to[1] !== ring[0][1]) {
        ring.push(to);
        const choices = next.get(to[1] * (w + 1) + to[0]);
        // Where two corners meet, turn so that the ring stays simple.
        const d = sub(to, ring.at(-2));
        const pick =
          choices.length === 1
            ? 0
            : choices.findIndex((c) => {
                const e = sub(c, to);
                return d[0] * e[1] - d[1] * e[0] > 0;
              });
        to = choices.splice(Math.max(0, pick), 1)[0];
      }
      ring.push(ring[0]);
      // Midpoints of the steps, which turns a stair into a slope before it is simplified.
      const smooth = ring
        .slice(1)
        .map((p, i) => [
          x0 + ((p[0] + ring[i][0]) / 2) * CELL,
          z0 + ((p[1] + ring[i][1]) / 2) * CELL,
        ]);
      const area = signedArea([...smooth, smooth[0]]);
      if (Math.abs(area) < (area > 0 ? 60 : 150)) continue;
      // From its two farthest points, so that the simplification has ends to hold.
      let far = 0;
      smooth.forEach((p, i) => {
        if (len(sub(p, smooth[0])) > len(sub(smooth[far], smooth[0]))) far = i;
      });
      const line = [
        ...simplify(smooth.slice(0, far + 1), 2.6).slice(0, -1),
        ...simplify([...smooth.slice(far), smooth[0]], 2.6),
      ];
      if (line.length < 4) continue;
      (area > 0 ? outers : holes).push(line);
    }
  return outers.map((outer) => [
    outer.slice(0, -1),
    ...holes.filter((o) => inside(o[0], outer)).map((o) => o.slice(0, -1)),
  ]);
};

// --- terminals ---
const PIER = /concourse|pier\b|satellite|\bgates?\b|finger|jet[ée]e|satélite|flugsteig/i;
const CARGO =
  /cargo|freight|fracht|fret\b|carga|fedex|\bups\b|\bdhl\b|air mail|catering|warehouse|貨物/i;
const PRIVATE =
  /general aviation|aviación general|\bfbo\b|jet cent(er|re)|executive|business aviation|private|\bvip\b|helicopter|heliport|signature|atlantic aviation|million air/i;
/** The direction (mod 90°) most of a ring's length runs in. */
const grain = (ring) => {
  const bins = new Array(18).fill(0),
    sums = new Array(18).fill(0);
  for (let i = 1; i < ring.length; i++) {
    const d = sub(ring[i], ring[i - 1]);
    const l = len(d);
    const a =
      (((Math.atan2(d[1], d[0]) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2)) / (Math.PI / 36);
    const bin = Math.floor(a) % 18;
    bins[bin] += l;
    sums[bin] += l * a;
  }
  const best = bins.indexOf(Math.max(...bins));
  return ((sums[best] / (bins[best] || 1)) * Math.PI) / 36;
};
/**
 * The raised parts of a large terminal's roof: the largest rectangles that fit inside the
 * footprint on its own grain, kept `INSET` from its walls. A rectangle broad enough is a hall
 * whose roof stands over the rest; a narrow one is the clerestory along a pier.
 */
const INSET = 7;
const hallsOf = (shape) => {
  const angle = grain(shape.outer);
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const into = ([x, z]) => [x * c + z * s, z * c - x * s];
  const back = ([u, v]) => [u * c - v * s, u * s + v * c];
  const turned = { outer: shape.outer.map(into), holes: shape.holes?.map((h) => h.map(into)) };
  const box = boxOf(turned.outer);
  const cell = Math.max(2, Math.min(6, Math.max(box[2] - box[0], box[3] - box[1]) / 160));
  const [w, h] = [Math.ceil((box[2] - box[0]) / cell), Math.ceil((box[3] - box[1]) / cell)];
  const free = new Uint8Array(w * h);
  const edges = [turned.outer, ...(turned.holes ?? [])];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const p = [box[0] + (i + 0.5) * cell, box[1] + (j + 0.5) * cell];
      if (within(p, turned) && edges.every((ring) => ringNearest(p, ring).d >= INSET))
        free[j * w + i] = 1;
    }
  const halls = [];
  for (let n = 0; n < 7; n++) {
    let best;
    const up = new Int32Array(w);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) up[i] = free[j * w + i] ? up[i] + 1 : 0;
      const stack = [];
      for (let i = 0; i <= w; i++) {
        const height = i < w ? up[i] : 0;
        let from = i;
        while (stack.length && stack.at(-1)[1] >= height) {
          const [start, tall] = stack.pop();
          const area = tall * (i - start);
          if (!best || area > best.area)
            best = { area, i0: start, i1: i, j0: j - tall + 1, j1: j + 1 };
          from = start;
        }
        stack.push([from, height]);
      }
    }
    if (!best) break;
    const [du, dv] = [(best.i1 - best.i0) * cell, (best.j1 - best.j0) * cell];
    if (Math.min(du, dv) < 9 || du * dv < 500) break;
    for (let j = Math.max(0, best.j0 - 2); j < Math.min(h, best.j1 + 2); j++)
      for (let i = Math.max(0, best.i0 - 2); i < Math.min(w, best.i1 + 2); i++) free[j * w + i] = 0;
    const center = back([
      box[0] + ((best.i0 + best.i1) / 2) * cell,
      box[1] + ((best.j0 + best.j1) / 2) * cell,
    ]);
    // Length first; the axis is the bearing it runs on.
    const long = du >= dv;
    const axis = back(long ? [1, 0] : [0, 1]);
    halls.push({ center, length: Math.max(du, dv), width: Math.min(du, dv), axis: bearing(axis) });
  }
  return halls;
};

const counts = {};
const count = (key, n = 1) => {
  counts[key] = (counts[key] ?? 0) + n;
};
const records = [];
for (const [airport, features] of [...byAirport].sort(([a], [b]) => (a.id < b.id ? -1 : 1))) {
  const origin = airport.runways[0].ends[0];
  const local = frame(origin);
  const apronShapes = (aprons.get(airport.id) ?? []).map((p) => {
    const outer = p.outer.map(local.to);
    return { outer, holes: p.holes?.map((h) => h.map(local.to)), box: boxOf(outer) };
  });
  const onApron = (p) => apronShapes.some((s) => inBox(p, s.box) && within(p, s));
  const runways = airport.runways.map((r) => ({
    a: local.to(r.ends[0]),
    b: local.to(r.ends[1]),
    w: r.width,
  }));
  const clearOfRunways = (p, d) =>
    runways.every((r) => segmentNearest(p, r.a, r.b).d > d + r.w / 2);

  const shapes = (kind) =>
    features
      .filter((f) => f.kind === kind && f.e.type !== 'node')
      .flatMap((f) =>
        polygonsOf(f.e).map((p) => {
          const outer = p.outer.map(local.to);
          const holes = p.holes?.map((h) => h.map(local.to));
          return {
            id: mapId(f.e),
            tags: f.e.tags ?? {},
            outer,
            ...(holes?.length ? { holes } : {}),
            box: boxOf(outer),
            area:
              Math.abs(signedArea(outer)) -
              (holes ?? []).reduce((s, h) => s + Math.abs(signedArea(h)), 0),
          };
        }),
      )
      .filter((s) => s.area >= 40)
      .sort((a, b) => b.area - a.area || (a.id < b.id ? -1 : 1));

  // Terminals, and what kind each is.
  const terminals = shapes('terminal').map((s) => {
    const name = `${s.tags.name ?? ''} ${s.tags['name:en'] ?? ''} ${s.tags.operator ?? ''} ${s.tags['terminal:type'] ?? ''} ${s.tags.terminal ?? ''}`;
    const kind = CARGO.test(name)
      ? 'cargo'
      : PRIVATE.test(name)
        ? 'private'
        : PIER.test(name)
          ? 'pier'
          : 'terminal';
    return { ...s, kind };
  });
  const passenger = terminals.filter((t) => t.kind === 'terminal' || t.kind === 'pier');
  const hallArea = passenger.reduce((s, t) => s + t.area, 0);
  const mappedBridges = features.filter((f) => f.kind === 'bridge' && f.points.length >= 2);
  const size =
    airport.type !== 'small_airport' && (hallArea >= 40_000 || mappedBridges.length >= 15)
      ? 'large'
      : airport.type !== 'small_airport' && (hallArea >= 4000 || mappedBridges.length > 0)
        ? 'medium'
        : 'small';
  const nearestTerminal = (p, among = passenger) => {
    let best = { d: Infinity };
    for (const t of among) {
      if (!inBox(p, t.box, Math.min(best.d, 400))) continue;
      const n = ringNearest(p, t.outer);
      const d = within(p, t) ? 0 : n.d;
      if (d < best.d) best = { ...n, d, terminal: t };
    }
    return best;
  };
  const buildings = [];
  for (const t of terminals) {
    const levels = Number.parseFloat(t.tags['building:levels'] ?? '');
    const tagged = meters(t.tags.height);
    const mapped =
      tagged !== undefined && tagged >= 4 && tagged <= 60
        ? tagged
        : levels >= 1 && levels <= 8
          ? levels * 4.6 + 1.5
          : undefined;
    // Where the map gives no height: a storey of baggage under one of gates, higher in the halls.
    const guess =
      t.kind === 'cargo'
        ? Math.min(14, 7 + t.area / 4000)
        : t.kind === 'private'
          ? Math.min(8, 4.5 + t.area / 1500)
          : t.area >= 30_000
            ? 18
            : t.area >= 8000
              ? 14.5
              : t.area >= 2500
                ? 10.5
                : t.area >= 700
                  ? 7
                  : 5;
    const height = q1(mapped ?? (t.kind === 'pier' ? Math.min(12.5, guess) : guess));
    const style =
      t.kind === 'cargo'
        ? 'cargo'
        : t.kind === 'private' || t.area < 2500 || size === 'small'
          ? 'terminal-small'
          : t.area < 12_000 && size !== 'large'
            ? 'terminal-regional'
            : t.kind === 'pier'
              ? 'pier'
              : 'terminal';
    const record = {
      id: t.id,
      kind: style,
      at: local.from(interior(t)),
      height,
      ...(mapped === undefined ? {} : { mapped: true }),
    };
    if (/^(terminal|pier|terminal-regional)$/.test(style) && t.area >= 3000) {
      // The mapped height is the halls' ridge; the roof round them is lower.
      const rise = q1(Math.min(7, Math.max(2.4, height * 0.3)));
      const halls = hallsOf(t).map((h) => {
        const hall = h.width >= 30;
        return [
          ...local.from(h.center),
          q1(h.length),
          q1(hall ? h.width : Math.max(6, h.width * 0.55)),
          Math.round(((h.axis * 180) / Math.PI) * 10) / 10,
          hall ? rise : q1(Math.min(2.6, rise)),
        ];
      });
      if (halls.length) record.halls = halls;
    }
    buildings.push(record);
    count(style);
  }

  // Hangars: a building's height follows the span its doors take.
  const hangars = shapes('hangar').filter((h) => !terminals.some((t) => t.id === h.id));
  for (const h of hangars) {
    const angle = grain(h.outer);
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const b = boxOf(h.outer.map(([x, z]) => [x * c + z * s, z * c - x * s]));
    const span = Math.min(b[2] - b[0], b[3] - b[1]);
    const tagged = meters(h.tags.height);
    const known = tagged !== undefined && tagged >= 3.5 && tagged <= 45;
    buildings.push({
      id: h.id,
      kind: 'hangar',
      at: local.from(interior(h)),
      height: q1(known ? tagged : Math.min(26, Math.max(5, 3.4 + span * 0.24))),
      ...(known ? { mapped: true } : {}),
    });
    count('hangar');
  }
  // Garages keep the map's floors; without them, by the size of the airport.
  for (const g of shapes('garage')) {
    const levels = Number.parseInt(g.tags['building:levels'] ?? g.tags['parking:levels'] ?? '', 10);
    if (g.area < 600) continue;
    buildings.push({
      id: g.id,
      kind: 'garage',
      at: local.from(interior(g)),
      levels: levels >= 1 && levels <= 14 ? levels : size === 'large' ? 5 : 3,
    });
    count('garage');
  }

  // Control towers: the tallest one mapped, then any others (ramp towers) lower.
  const towers = features
    .filter((f) => f.kind === 'tower')
    .map((f) => {
      const t = f.e.tags ?? {};
      const shape = f.e.type === 'node' ? undefined : polygonsOf(f.e)[0];
      const outer = shape?.outer.map(local.to);
      const at = outer ? interior({ outer }) : local.to(f.points[0]);
      const height = meters(t.height);
      return {
        id: mapId(f.e),
        at,
        area: outer ? Math.abs(signedArea(outer)) : 0,
        height: height !== undefined && height >= 8 && height <= 180 ? height : undefined,
        main: /control|atc|air traffic|\btwr\b|contr[oô]le|kontroll|torre de control/i.test(
          `${t.name ?? ''} ${t.description ?? ''} ${t['tower:type'] ?? ''} ${t.service ?? ''} ${t.aeroway === 'control_tower' ? 'control' : ''}`,
        ),
      };
    })
    .sort(
      (a, b) =>
        (b.height ?? 0) - (a.height ?? 0) ||
        Number(b.main) - Number(a.main) ||
        b.area - a.area ||
        (a.id < b.id ? -1 : 1),
    );
  const placedTowers = [];
  for (const t of towers) {
    if (placedTowers.some((o) => len(sub(o.at, t.at)) < 40)) continue;
    const first = placedTowers.length === 0;
    placedTowers.push(t);
    const fallback = first
      ? airport.type === 'large_airport' && size === 'large'
        ? 58
        : airport.type === 'small_airport'
          ? 16
          : size === 'small'
            ? 20
            : 34
      : 24;
    buildings.push({
      id: t.id,
      kind: 'tower',
      at: local.from(t.at),
      height: q1(t.height ?? fallback),
      ...(t.height === undefined ? {} : { mapped: true }),
      ...(t.area ? { area: Math.round(t.area) } : {}),
    });
    count('tower');
  }

  // --- stands: the nose's stop, the heading, and the span its neighbours leave it ---
  const solids = [...terminals, ...hangars];
  const stands = [];
  const consider = (nose, axis, given = {}) => {
    const near = nearestTerminal(nose);
    if (near.d === 0) return;
    if (!clearOfRunways(nose, 60)) return;
    stands.push({
      nose,
      axis,
      heading: bearing(axis),
      gap: near.d,
      terminal: near.terminal,
      ...given,
    });
  };
  for (const f of features.filter((x) => x.kind === 'stand')) {
    const ref = f.e.tags?.ref ?? f.e.tags?.name;
    const line = f.points.map(local.to);
    if (f.e.type === 'node') {
      const near = nearestTerminal(line[0]);
      // A point says where, not which way: beside a terminal an aircraft points at it.
      if (near.d < 4 || near.d > 70) continue;
      consider(line[0], unit(sub(near.at, line[0])), { ref, key: f.key, long: 60 });
      continue;
    }
    if (closed(line)) continue;
    const total = line.slice(1).reduce((s, p, i) => s + len(sub(p, line[i])), 0);
    if (total < 5) continue;
    const [a, b] = [nearestTerminal(line[0]).d, nearestTerminal(line.at(-1)).d];
    // Most lead-in lines are drawn from the taxilane to the stop.
    const forward = Math.min(a, b) < 90 && Math.abs(a - b) > 6 ? b < a : true;
    const path = forward ? line : [...line].reverse();
    const nose = path.at(-1);
    let behind = path[0],
      run = 0;
    for (let i = path.length - 1; i > 0; i--) {
      run += len(sub(path[i], path[i - 1]));
      behind = path[i - 1];
      if (run >= 18) break;
    }
    consider(nose, unit(sub(nose, behind)), { ref, key: f.key, long: total });
  }
  // Bridges, from the terminal's wall outward.
  const bridges = mappedBridges
    .map((f) => {
      const line = simplify(f.points.map(local.to), 0.6);
      const total = line.slice(1).reduce((s, p, i) => s + len(sub(p, line[i])), 0);
      const [a, b] = [
        nearestTerminal(line[0], terminals).d,
        nearestTerminal(line.at(-1), terminals).d,
      ];
      return { key: f.key, path: a <= b ? line : [...line].reverse(), total, ref: f.e.tags?.ref };
    })
    .filter((b) => b.total >= 6 && b.total <= 160 && !same(b.path[0], b.path.at(-1)));
  /** Where a point lies from a stand: metres back from the nose, and to the aircraft's left. */
  const fromStand = (stand, p) => {
    const d = sub(p, stand.nose);
    return [-dot(d, stand.axis), dot(d, left(stand.axis))];
  };
  const DOOR = 5.2; // Behind the nose: an airliner's first door on the left.
  const REACH = 2.4; // From the centerline to the face of a cab at the fuselage.
  for (const bridge of bridges) {
    let best;
    for (const stand of stands) {
      const [back, side] = fromStand(stand, bridge.path.at(-1));
      if (back < -12 || back > 30 || side < -4 || side > 14) continue;
      const score = Math.abs(side - REACH) + Math.max(0, Math.abs(back - DOOR) - 4) * 0.5;
      if (!best || score < best.score) best = { stand, score, back };
    }
    if (best) {
      bridge.stand = best.stand;
      best.stand.bridges = [...(best.stand.bridges ?? []), { bridge, back: best.back }];
    }
  }
  // One aircraft to a place: alternative lines (a wide stand's left and right) yield to the one
  // with a bridge, then to the plainest number.
  const plain = (s) => (/^[A-Z]*\d+$/i.test(s.ref ?? '') ? 0 : 1);
  stands.sort(
    (a, b) =>
      (b.bridges?.length ?? 0) - (a.bridges?.length ?? 0) ||
      plain(a) - plain(b) ||
      (a.key < b.key ? -1 : 1),
  );
  const middle = (s) => add(s.nose, s.axis, -18);
  const apart = (a, b) => {
    const d = sub(middle(b), middle(a));
    if (turn(a.heading, b.heading) < 0.6 || Math.PI - turn(a.heading, b.heading) < 0.6) {
      const [along, across] = [Math.abs(dot(d, a.axis)), Math.abs(dot(d, left(a.axis)))];
      return along > 62 ? Infinity : across;
    }
    return len(d) * 0.85;
  };
  const kept = [];
  for (const s of stands) {
    const light = (s.long ?? 60) < 16 && !s.bridges;
    if (kept.some((k) => apart(k, s) < (light || k.light ? 10 : 27))) continue;
    kept.push({ ...s, light });
  }
  const contactGap = (s) => s.gap >= 5 && s.gap <= 46;
  // No stands mapped at a terminal: along each wall that faces an apron, at the size's pitch.
  const mappedAt = new Set(kept.filter((s) => s.gap < 80).map((s) => s.terminal));
  if (apronShapes.length && size !== 'small')
    for (const t of passenger) {
      if (mappedAt.has(t) || t.area < 1500) continue;
      const pitch = size === 'large' ? 42 : 39;
      const ring = simplify(signedArea(t.outer) > 0 ? t.outer : [...t.outer].reverse(), 2.5);
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = [ring[i - 1], ring[i]];
        const l = len(sub(b, a));
        const n = Math.floor((l + 8) / pitch);
        if (n < 1) continue;
        const along = unit(sub(b, a));
        const out = [along[1], -along[0]];
        for (let k = 0; k < n; k++) {
          const wall = add(a, along, l / 2 + (k - (n - 1) / 2) * pitch);
          const nose = add(wall, out, 17);
          let paved = 0;
          for (const u of [-15, -5, 5, 15])
            for (const v of [4, 16, 28, 40]) if (onApron(add(add(nose, along, u), out, v))) paved++;
          if (paved < 14) continue;
          const s = {
            nose,
            axis: [-out[0], -out[1]],
            heading: bearing([-out[0], -out[1]]),
            gap: 17,
            terminal: t,
            long: 60,
            inferred: true,
          };
          const center = add(nose, out, 20);
          if (kept.some((o) => apart(o, s) < 34)) continue;
          if (
            solids.some(
              (o) =>
                inBox(center, o.box, 30) &&
                (within(center, o) || ringNearest(center, o.outer).d < 17),
            )
          )
            continue;
          kept.push(s);
        }
      }
    }
  // Bridges an airport's map leaves out. An airport that maps most of its contact stands' bridges
  // means the rest are walked to; one that maps few or none has only not drawn them yet.
  const contact = kept.filter(
    (s) => !s.light && contactGap(s) && s.terminal && s.terminal.area >= 2500,
  );
  const served = contact.filter((s) => s.bridges).length;
  const infer =
    served < contact.length * 0.35 &&
    ((airport.type === 'large_airport' && hallArea >= 15_000) ||
      (size !== 'small' && hallArea >= 12_000));
  const outBridges = [];
  const finish = (path, stand) => {
    outBridges.push({ path, stand });
  };
  for (const s of kept) {
    if (!s.bridges) continue;
    // The aircraft stands with its door where the bridge ends, close to the mapped stop.
    const front = [...s.bridges].sort((a, b) => a.back - b.back)[0];
    const shift = Math.max(-9, Math.min(9, front.back - DOOR));
    s.nose = add(s.nose, s.axis, -shift);
    for (const [k, { bridge, back }] of [...s.bridges].sort((a, b) => a.back - b.back).entries()) {
      if (k > 1) continue;
      const door = k === 0 ? DOOR : Math.max(DOOR + 9, back - shift);
      const end = add(add(s.nose, s.axis, -door), left(s.axis), REACH);
      finish([...bridge.path.slice(0, -1), end], s);
    }
  }
  for (const b of bridges) if (!b.stand) finish(b.path, undefined);
  if (infer)
    for (const s of contact) {
      if (s.bridges) continue;
      // Out from the wall on the aircraft's left, then across to its door.
      const beside = add(add(s.nose, left(s.axis), 14), s.axis, -2);
      const near = nearestTerminal(beside);
      if (!(near.d >= 4 && near.d <= 46)) continue;
      const end = add(add(s.nose, s.axis, -DOOR), left(s.axis), REACH);
      const outward = unit(sub(beside, near.at));
      const rotunda = add(near.at, outward, Math.min(9, Math.max(3.4, near.d * 0.45)));
      const path = [near.at, rotunda, end];
      if (len(sub(end, rotunda)) < 9) continue;
      if (
        outBridges.some(
          (o) =>
            crosses(rotunda, end, o.path.at(-2), o.path.at(-1)) || len(sub(o.path[0], near.at)) < 6,
        )
      )
        continue;
      s.bridges = [];
      finish(path, s);
      count('bridges inferred');
    }

  // What each stand holds: the span between its neighbours, less the clearance they keep.
  const ga = size === 'small' && !hallArea;
  const outStands = [];
  for (const s of kept) {
    let room = Infinity;
    for (const o of kept) if (o !== s) room = Math.min(room, apart(s, o));
    const wide =
      room === Infinity || room > 75
        ? s.light || ga
          ? 16
          : airport.type === 'large_airport'
            ? 48
            : 40
        : room;
    let span = Math.max(10, Math.min(68, wide - (wide > 30 ? 4.5 : 3)));
    if (s.light) span = Math.min(span, 16);
    // Nose to tail inside whatever stands behind and beside: the terminal's own corners.
    const half = Math.min(18, span / 2);
    for (const back of [6, 18, 32])
      for (const side of [-1, 0, 1]) {
        const p = add(
          add(s.nose, s.axis, -back),
          left(s.axis),
          side * (back === 18 ? half : Math.min(half, 5)),
        );
        for (const o of solids)
          if (inBox(p, o.box, 1) && within(p, o))
            span = side === 0 ? 0 : Math.min(span, Math.max(0, half * 2 - 6));
      }
    if (span < 9.5) continue;
    const cargo =
      !s.bridges &&
      nearestTerminal(
        s.nose,
        terminals.filter((t) => t.kind === 'cargo'),
      ).d < 60;
    const kind =
      s.light || ga || span < 19 ? 'light' : cargo ? 'cargo' : s.gap < 60 ? 'gate' : 'remote';
    s.index = outStands.length;
    s.span = span;
    outStands.push([
      ...local.from(s.nose),
      (Math.round(((s.heading * 180) / Math.PI + 360) * 10) % 3600) / 10,
      Math.floor(span),
      kind,
      s.ref && s.ref.length <= 6 ? s.ref : '',
    ]);
    count(`stands ${kind}`);
    if (s.inferred) count('stands inferred');
  }

  // Stands with clear ground on the working side, the aircraft's right, where trains of carts turn
  // and a loader stands (the scenes of content/dioramas/generate-airside.mjs, and the ground each
  // needs, in meters right of the centre line and back from the nose).
  const taken = kept
    .filter((s) => s.index !== undefined)
    .flatMap((s) => {
      const [length, half] = s.light ? [9, 5] : [s.span > 50 ? 62 : 38, s.span / 2 - 3];
      const points = [];
      for (let back = 0; back <= length; back += 3) points.push(add(s.nose, s.axis, -back));
      for (let out = -half; out <= half; out += 3)
        points.push(
          add(add(s.nose, s.axis, -(length * 0.32 + Math.abs(out) * 0.55)), left(s.axis), out),
        );
      return points.map((p) => ({ s, p }));
    });
  for (const bridge of outBridges)
    for (let i = 1; i < bridge.path.length; i++) {
      const [a, b] = [bridge.path[i - 1], bridge.path[i]];
      const steps = Math.ceil(len(sub(b, a)) / 2);
      for (let k = 0; k <= steps; k++) taken.push({ p: add(a, sub(b, a), k / Math.max(1, steps)) });
    }
  for (const s of kept) {
    if (s.index === undefined || s.light || s.span < 34) continue;
    const grounds =
      s.span >= 52
        ? [
            [4, 24, -1.5, 25],
            [10, 17, 24, 34],
          ]
        : [
            [4, 20.5, -1, 19],
            [7.5, 13.5, 17, 27],
          ];
    const clear = grounds.every(([r0, r1, b0, b1]) => {
      for (const o of taken) {
        if (o.s === s) continue;
        const [back, across] = fromStand(s, o.p);
        if (-across > r0 - 2 && -across < r1 + 2 && back > b0 - 2 && back < b1 + 2) return false;
      }
      for (let right = r0; right <= r1; right += 2)
        for (let back = b0; back <= b1; back += 2) {
          const p = add(add(s.nose, s.axis, -back), left(s.axis), -right);
          if (solids.some((o) => inBox(p, o.box, 1) && within(p, o))) return false;
        }
      return true;
    });
    if (!clear) continue;
    outStands[s.index].push(1);
    count('stands with room to work');
  }

  // Floodlight masts ahead of the noses, between one stand and the next.
  const masts = [];
  if (size !== 'small')
    for (const s of kept) {
      if (s.index === undefined || s.light || s.span < 24) continue;
      for (const side of [1, -1]) {
        const p = add(add(s.nose, left(s.axis), side * (s.span / 2 + 2.5)), s.axis, 3);
        if (masts.some((m) => len(sub(m, p)) < 62)) continue;
        if (
          solids.some((o) => inBox(p, o.box, 3) && (within(p, o) || ringNearest(p, o.outer).d < 2))
        )
          continue;
        if (
          outBridges.some((o) =>
            o.path.slice(1).some((b, i) => segmentNearest(p, o.path[i], b).d < 5),
          )
        )
          continue;
        if (
          kept.some((o) => {
            const [back, across] = fromStand(o, p);
            return back > -2 && back < 45 && Math.abs(across) < (o.span ?? 20) / 2;
          })
        )
          continue;
        masts.push(p);
        break;
      }
    }
  count('masts', masts.length);

  // Ground a map's aprons leave out where aircraft stand: round each stand, and between a
  // terminal's wall and the apron in front of it.
  const quads = [];
  const pad = (corners) => {
    let bare = 0;
    for (const u of [0.1, 0.3, 0.5, 0.7, 0.9])
      for (const v of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        const p = add(
          add(corners[0], sub(corners[1], corners[0]), u),
          sub(corners[3], corners[0]),
          v,
        );
        if (!onApron(p) && !solids.some((o) => inBox(p, o.box) && within(p, o))) bare++;
      }
    if (bare >= 2) quads.push(corners);
  };
  for (const s of kept) {
    if (s.index === undefined) continue;
    const w = s.span / 2 + 3,
      l = left(s.axis);
    const front = add(s.nose, s.axis, Math.min(s.light ? 3 : 24, Math.max(3, s.gap)));
    const back = add(s.nose, s.axis, -(s.light ? 12 : s.span > 50 ? 78 : 48));
    pad([add(front, l, w), add(front, l, -w), add(back, l, -w), add(back, l, w)]);
  }
  for (const t of passenger) {
    const ring = signedArea(t.outer) > 0 ? t.outer : [...t.outer].reverse();
    const simple = simplify(ring, 1.5);
    for (let i = 1; i < simple.length; i++) {
      const [a, b] = [simple[i - 1], simple[i]];
      const l = len(sub(b, a));
      if (l < 8) continue;
      const along = unit(sub(b, a));
      const out = [along[1], -along[0]];
      const mid = add(a, along, l / 2);
      if (![20, 32, 44].some((d) => onApron(add(mid, out, d)))) continue;
      pad([
        add(a, along, -1),
        add(b, along, 1),
        add(add(b, along, 1), out, 26),
        add(add(a, along, -1), out, 26),
      ]);
    }
  }
  const pads = paving(quads, onApron, solids);
  count('pads', pads.length);
  const windsocks = features
    .filter((f) => f.kind === 'windsock' && f.e.type === 'node')
    .map((f) => local.from(local.to(f.points[0])))
    .slice(0, 6);
  count('windsocks', windsocks.length);
  count('bridges', outBridges.length);
  if (!buildings.length && !outStands.length && !windsocks.length) continue;
  const every = [
    ...buildings.map((b) => local.to(b.at)),
    ...outStands.map((s) => local.to([s[0], s[1]])),
    ...outBridges.flatMap((b) => b.path),
    ...windsocks.map(local.to),
    ...passenger.flatMap((t) => t.outer),
  ];
  const [w, s, e, n] = boxOf(every, 60);
  records.push({
    id: airport.id,
    size,
    bounds: [...local.from([w, s]), ...local.from([e, n])],
    ...(buildings.length ? { buildings } : {}),
    ...(outBridges.length
      ? {
          bridges: outBridges.map(({ path, stand }) => ({
            path: path.map(local.from),
            ...(stand?.index !== undefined ? { stand: stand.index } : {}),
          })),
        }
      : {}),
    ...(outStands.length ? { stands: outStands } : {}),
    ...(masts.length ? { masts: masts.map(local.from) } : {}),
    ...(windsocks.length ? { windsocks } : {}),
    ...(pads.length ? { pads: pads.map((p) => p.map((ring) => ring.map(local.from))) } : {}),
  });
  count(`airports ${size}`);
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
for (const record of records) {
  const [w, s, e, n] = record.bounds;
  const a = tileOf(w, n),
    b = tileOf(e, s);
  for (let x = a[0]; x <= b[0]; x++)
    for (let y = a[1]; y <= b[1]; y++) {
      const k = `${x}-${y}`;
      if (!shards.has(k)) shards.set(k, []);
      shards.get(k).push(record);
    }
}
await rm(join(OUT, SHARDS), { recursive: true, force: true });
await mkdir(join(OUT, SHARDS), { recursive: true });
const facilityCells = {};
const sizes = [];
for (const [k, list] of [...shards].sort(([a], [b]) => (a < b ? -1 : 1))) {
  facilityCells[k] = `${SHARDS}/${k}.json`;
  const text = `${JSON.stringify(list)}\n`;
  sizes.push(text.length);
  await writeFile(join(OUT, facilityCells[k]), text);
}
sizes.sort((a, b) => a - b);
const summary = {
  airports: records.length,
  ...Object.fromEntries(Object.entries(counts).sort(([a], [b]) => (a < b ? -1 : 1))),
};
if (OUT === EARTH) {
  await writeFile(
    join(OUT, 'airports/index.json'),
    `${JSON.stringify({ ...index, facilityCells }, null, 2)}\n`,
  );
  const osmBase = [...bases].sort();
  await writeFile(
    join(OUT, 'airports/facilities-provenance.json'),
    `${JSON.stringify(
      {
        source:
          'OpenStreetMap via the Overpass API (packages/earth/scripts/fetch-airport-facilities.mjs)',
        license: 'ODbL-1.0',
        osmBase: osmBase.length ? [osmBase[0], osmBase.at(-1)] : [],
        inputSha256: digest.digest('hex'),
        queries: files.length,
        ...summary,
        unassigned,
        note: 'Terminals, hangars, garages, control towers, aircraft stands, jet bridges and windsocks within 3 km of a catalog runway, each kept for the nearest one. Heights without `mapped` are interpreted from footprint size; stands and bridges counted as inferred are placed by rule along a mapped terminal, not surveyed.',
      },
      null,
      2,
    )}\n`,
  );
}
console.log({
  ...summary,
  unassigned,
  shards: shards.size,
  totalMB: +(sizes.reduce((s, n) => s + n, 0) / 1e6).toFixed(2),
  largestKB: Math.round((sizes.at(-1) ?? 0) / 1000),
  medianKB: Math.round((sizes[sizes.length >> 1] ?? 0) / 1000),
});

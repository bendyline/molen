import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  cap,
  edge,
  face,
  floorSampler,
  mix,
  pairs,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const read = (file) => JSON.parse(readFileSync(new URL('../' + file + '.json', import.meta.url)));
const plan = read('plan-controls');
const frame = read('map-frame');
const grade = floorSampler(read('terrain-grid'));
const colors = Object.fromEntries(
  Object.entries({
    concrete: 'd3c9bb',
    pale: 'e2dcd0',
    shade: 'a49e93',
    brick: 'b9826c',
    brickDark: '9a6a58',
    bench: 'dadde0',
    chair: 'cdd4dc',
    tread: '6b7178',
    treadBlue: '4d6497',
    treadChair: '8493ab',
    standFar: 'a9aeb4',
    westFar: '8391b0',
    chairFar: 'a9b2be',
    seatOrange: 'e0603f',
    treadOrange: 'b8432a',
    orangeFar: 'd35638',
    orange: 'e8491f',
    step: 'cf7352',
    navy: '22335a',
    blue: '2a55a0',
    letter: '27488c',
    seatPink: 'e0a49c',
    boardBlue: '8fa9c9',
    clubSeat: '5f86bd',
    clubFar: '54729f',
    letterRed: 'd24a2b',
    white: 'e6e6e1',
    glazing: '7d9791',
    windowDark: '4c5a61',
    recess: '4a5055',
    steel: 'a9aeac',
    lamp: 'd9ddde',
    screen: '1d2226',
    turfA: '4d7445',
    turfB: '53794a',
    turfVerge: '4a6f43',
    goal: 'e2d04a',
    ink: 'e4e8de',
    roof: '8b8f94',
    roofDark: '5d646c',
    gravel: 'b08f6a',
    vault: '8fb9ab',
  }).map(([key, value]) => [key, rgb(value)]),
);
const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  bleacher: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
  detail: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  mark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.08 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.79, metallic: 0.28 },
};
const up = [0, 1, 0];
const turfY = 0.07;

function block(out, slot, x0, x1, z0, z1, y0, y1, color) {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
}
function patch(out, slot, x0, x1, z0, z1, y, color) {
  if (x0 < x1 && z0 < z1)
    quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
}
/** A wall over the line a-b that looks to the side of the point `to`. */
function wallTo(out, slot, a, b, lowA, lowB, highA, highB, to, color) {
  const w = edge(a, b, 1);
  const side = (to[0] - a[0]) * w.normal[0] + (to[1] - a[1]) * w.normal[2] < 0 ? -1 : 1;
  face(
    out,
    slot,
    [at(a, lowA), at(b, lowB), at(b, highB), at(a, highA)],
    w.normal.map((v) => v * side),
    color,
  );
}
function lerp(a, b, t) {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
}
const center = [0, 0];

// ---- Seating decks. Each lies on one plane: rows run along its lower edge a-b. The plan follows the
// mapped parts, the heights were fitted to two aerial photographs (see plan-controls.json).
function deck(name, poly, a, b, y0, slope, rows, look) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let n = [(a[1] - b[1]) / length, (b[0] - a[0]) / length];
  const middle = [0, 1].map((k) => poly.reduce((s, p) => s + p[k], 0) / poly.length);
  if ((middle[0] - a[0]) * n[0] + (middle[1] - a[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const base = a[0] * n[0] + a[1] * n[1];
  const off = (p) => p[0] * n[0] + p[1] * n[1] - base;
  return {
    name,
    poly,
    n,
    off,
    depth: Math.max(...poly.map(off)),
    y: (p) => y0 + off(p) * slope,
    y0,
    slope,
    rows,
    look,
  };
}
const { upperSlope, southSlope, northSlope, lowerSlope } = plan.decks;
const lowerY = plan.decks.lowerFrontM,
  upperY = plan.decks.upperFrontM,
  southY = plan.decks.southUpperFrontM,
  northY = plan.decks.northUpperFrontM;
const mirror = (p) => p.map(([x, z]) => [-x, z]);
const decks = {
  eastLower: deck(
    'eastLower',
    [
      [33.7, -56.7],
      [54.2, -65.3],
      [65.5, -38.6],
      [65.5, 36.7],
      [56.4, 59.3],
      [33.5, 59.3],
    ],
    [33.6, -1],
    [33.6, 1],
    lowerY,
    lowerSlope,
    38,
    'pale',
  ),
  westLower: deck(
    'westLower',
    [
      [-33.7, -56.7],
      [-54.2, -65.3],
      [-65.5, -38.6],
      [-65.5, 36.7],
      [-56.4, 59.3],
      [-33.5, 59.3],
    ],
    [-33.6, -1],
    [-33.6, 1],
    lowerY,
    lowerSlope,
    38,
    'blue',
  ),
  northLower: deck(
    'northLower',
    [
      [-28, -61.6],
      [28, -61.6],
      [38.8, -87],
      [-38.8, -87],
    ],
    [-28, -61.6],
    [28, -61.6],
    lowerY,
    lowerSlope,
    30,
    'pale',
  ),
  eastUpper: deck(
    'eastUpper',
    [
      [65.5, -38.6],
      [91.5, -43.7],
      [91.7, 42.6],
      [65.5, 36.7],
    ],
    [65.5, -1],
    [65.5, 1],
    upperY,
    upperSlope,
    32,
    'pale',
  ),
  westUpper: deck(
    'westUpper',
    [
      [-65.5, -38.6],
      [-89.6, -43.2],
      [-89.8, 42.3],
      [-65.5, 36.7],
    ],
    [-65.5, -1],
    [-65.5, 1],
    upperY,
    upperSlope,
    30,
    'blue',
  ),
  south: deck(
    'south',
    [
      [-38.1, 93],
      [38.1, 93],
      [46.6, 114],
      [-46.6, 114],
    ],
    [-38.1, 93],
    [38.1, 93],
    southY,
    southSlope,
    26,
    'pale',
  ),
  southMiddle: deck(
    'southMiddle',
    [
      [-33.6, 82.3],
      [33.6, 82.3],
      [38.1, 93],
      [-38.1, 93],
    ],
    [-33.6, 82.3],
    [33.6, 82.3],
    plan.decks.southMiddleFrontM,
    0.5,
    12,
    'chair',
  ),
  southLower: deck(
    'southLower',
    [
      [-25.4, 66.9],
      [25.4, 66.9],
      [33.6, 82.3],
      [-33.6, 82.3],
    ],
    [-25.4, 66.9],
    [25.4, 66.9],
    1.6,
    0.5,
    18,
    'pale',
  ),
  terrace: deck(
    'terrace',
    [
      [-35, -78.1],
      [35, -78.1],
      [40.2, -90],
      [-40.2, -90],
    ],
    [-35, -78.1],
    [35, -78.1],
    plan.decks.terraceFrontM,
    0.5,
    11,
    'orange',
  ),
  north: deck(
    'north',
    [
      [-36, -80.45],
      [36, -80.45],
      [47.5, -108.2],
      [-47.5, -108.2],
    ],
    [-36, -80.45],
    [36, -80.45],
    northY,
    northSlope,
    33,
    'pale',
  ),
};
// Corner decks are the same on both sides.
for (const [side, turn] of [
  ['East', (p) => p],
  ['West', mirror],
]) {
  const add = (name, poly, a, b, y, slope, rows, look) => {
    const [A, B] = turn([a, b]);
    decks[name + side] = deck(name + side, turn(poly), A, B, y, slope, rows, look);
  };
  const tone = side === 'West' ? 'blue' : 'pale';
  add(
    'northLowerCorner',
    [
      [33.7, -56.7],
      [28, -61.6],
      [38.8, -87],
      [53.3, -73.7],
      [54.2, -65.3],
    ],
    [33.7, -56.7],
    [28, -61.6],
    lowerY,
    lowerSlope,
    30,
    'pale',
  );
  add(
    'northUpperCorner',
    [
      [54.2, -65.3],
      [77.4, -74.9],
      side === 'West' ? [89.6, -43.2] : [91.5, -43.7],
      [65.5, -38.6],
    ],
    [54.2, -65.3],
    [65.5, -38.6],
    upperY,
    upperSlope,
    side === 'West' ? 30 : 32,
    tone,
  );
  add(
    'southUpperSide',
    [
      [65.5, 36.7],
      [54.4, 64.2],
      [59, 66.2],
      [55.5, 75.4],
      [73.1, 87.7],
      side === 'West' ? [89.8, 42.3] : [91.7, 42.6],
    ],
    [65.5, 36.7],
    [54.4, 64.2],
    upperY,
    upperSlope,
    side === 'West' ? 30 : 32,
    'pale',
  );
  add(
    'southUpperCorner',
    [
      [55.5, 75.4],
      [38.1, 93],
      [46.6, 114],
      [73.1, 87.7],
    ],
    [55.5, 75.4],
    [38.1, 93],
    southY,
    southSlope,
    26,
    'pale',
  );
  add(
    'southMiddleCorner',
    [
      [46.5, 69.2],
      [33.6, 82.3],
      [38.1, 93],
      [55.5, 75.4],
    ],
    [46.5, 69.2],
    [33.6, 82.3],
    plan.decks.southMiddleFrontM,
    0.5,
    12,
    'chair',
  );
  add(
    'southMiddleEnd',
    [
      [48.5, 64.2],
      [46.5, 69.2],
      [55.5, 75.4],
      [59, 66.2],
      [54.4, 64.2],
    ],
    [48.5, 64.2],
    [46.5, 69.2],
    plan.decks.southMiddleFrontM,
    0.5,
    12,
    'chair',
  );
  add(
    'southLowerCorner',
    [
      [33.5, 59.3],
      [25.4, 66.9],
      [33.6, 82.3],
      [46.5, 69.2],
      [48.5, 64.2],
      [54.4, 64.2],
      [56.4, 59.3],
    ],
    [33.5, 59.3],
    [25.4, 66.9],
    1.6,
    0.5,
    18,
    'pale',
  );
  add(
    'terraceCorner',
    [
      [46.3, -67],
      [35, -78.1],
      [40.2, -90],
      [55.3, -75.7],
    ],
    [46.3, -67],
    [35, -78.1],
    plan.decks.terraceFrontM,
    0.5,
    11,
    'orange',
  );
  add(
    'northCorner',
    [
      [48.1, -68.6],
      [36, -80.45],
      [47.5, -108.2],
      [67.5, -87.9],
    ],
    [48.1, -68.6],
    [36, -80.45],
    northY,
    northSlope,
    33,
    'pale',
  );
}
/** The part of a polygon with t0 <= f(p) <= t1. */
function clip(poly, f, t0, t1) {
  let out = poly;
  for (const g of [(p) => f(p) - t0, (p) => t1 - f(p)]) {
    const next = [];
    out.forEach((p, i) => {
      const q = out[(i + 1) % out.length],
        a = g(p),
        b = g(q);
      if (a >= -1e-9) next.push(p);
      if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) next.push(lerp(p, q, a / (a - b)));
    });
    out = next.filter(
      (p, i) => Math.hypot(p[0] - next[(i + 1) % next.length][0], p[1] - next[(i + 1) % next.length][1]) > 1e-4,
    );
    if (out.length < 3) return [];
  }
  return out;
}
/** The ends of the line f = t inside a polygon. */
function across(poly, D, t) {
  const along = (p) => -p[0] * D.n[1] + p[1] * D.n[0];
  const cuts = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length],
      a = D.off(p) - t,
      b = D.off(q) - t;
    if (Math.abs(a) < 1e-6) cuts.push(p);
    else if (a * b < 0 && Math.abs(b) > 1e-6) cuts.push(lerp(p, q, a / (a - b)));
  });
  cuts.sort((p, q) => along(p) - along(q));
  return cuts.length > 1 ? [cuts[0], cuts.at(-1)] : null;
}
const looks = {
  pale: { bench: 'bench', tread: 'tread', far: 'standFar' },
  blue: { bench: 'chair', tread: 'treadBlue', far: 'westFar' },
  chair: { bench: 'bench', tread: 'treadChair', far: 'chairFar' },
  orange: { bench: 'seatOrange', tread: 'treadOrange', far: 'orangeFar' },
  club: { bench: 'clubSeat', tread: 'navy', far: 'clubFar' },
};
/** A strip of a deck, cut into triangles where its outline turns inward. */
function deckFace(out, slot, poly, heightOf, color) {
  const turns = poly.map((p, i) => {
    const q = poly[(i + 1) % poly.length],
      r = poly[(i + 2) % poly.length];
    return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]);
  });
  if (turns.every((v) => v > -1e-6) || turns.every((v) => v < 1e-6)) {
    face(out, slot, poly.map((p) => at(p, heightOf(p))), up, color);
    return;
  }
  const three = earcut(poly.flat());
  for (let i = 0; i < three.length; i += 3) {
    const [p, q, r] = three.slice(i, i + 3).map((k) => poly[k]);
    if (Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) < 1e-3) continue;
    face(out, slot, [p, q, r].map((v) => at(v, heightOf(v))), up, color);
  }
}
function seats(out, D, lod) {
  const look = looks[D.look];
  if (lod < 2) {
    // The plane itself, cut where the plan has an inner corner.
    const stops = [0, ...D.poly.map(D.off).filter((v) => v > 0.6 && v < D.depth - 0.6), D.depth]
      .sort((a, b) => a - b)
      .filter((v, i, all) => i === 0 || v - all[i - 1] > 0.6);
    // The nearer of the two far levels shows the rows as light and dark strips.
    const parts = Math.ceil(D.rows / 4);
    const steps =
      lod === 0 ? stops : Array.from({ length: parts + 1 }, (_, i) => (D.depth * i) / parts);
    for (let i = 0; i + 1 < steps.length; i++) {
      const strip = clip(D.poly, D.off, steps[i], steps[i + 1]);
      if (strip.length < 3) continue;
      const tone = lod === 0 ? 1 : i % 2 ? 1.12 : 0.88;
      deckFace(out, 'bleacher', strip, D.y, colors[look.far].map((v) => Math.min(1, v * tone)));
    }
    return;
  }
  const rows = lod === 2 ? Math.ceil(D.rows / 2) : D.rows,
    step = D.depth / rows,
    rise = step * D.slope;
  for (let i = 0; i < rows; i++) {
    const t = i * step,
      y = D.y0 + t * D.slope;
    const strip = clip(D.poly, D.off, t, t + step);
    if (strip.length < 3) continue;
    deckFace(out, 'bleacher', strip, () => y, colors[look.tread]);
    const front = add2(center, D.n, -500);
    const riser = across(D.poly, D, t + 1e-4);
    if (riser && i > 0)
      wallTo(out, 'bleacher', riser[0], riser[1], y - rise, y - rise, y, y, front, colors[look.tread]);
    // The bench: a closed board on the back half of the row.
    const a = across(D.poly, D, t + step * 0.46),
      b = across(D.poly, D, t + step * 0.999);
    if (!a || !b) continue;
    const top = y + rise * 0.72;
    face(out, 'bleacher', [at(a[0], top), at(a[1], top), at(b[1], top), at(b[0], top)], up, colors[look.bench]);
    wallTo(out, 'bleacher', a[0], a[1], y, y, top, top, front, colors[look.bench]);
  }
}
function add2(p, n, d) {
  return [p[0] + n[0] * d, p[1] + n[1] * d];
}
/** A strip up the deck through the point p: the stairs between the rows. */
function stair(out, D, p, t0, t1, lod) {
  const t = [-D.n[1], D.n[0]];
  const o = D.off(p);
  const half = 0.55;
  if (lod === 3) {
    const step = D.depth / D.rows,
      rise = step * D.slope;
    for (let i = Math.max(1, Math.round(t0 / step)); i < Math.min(D.rows, Math.round(t1 / step)); i++) {
      const c = add2(p, D.n, i * step - o),
        y = D.y0 + i * step * D.slope + rise * 0.86;
      const L = add2(c, t, -half),
        R = add2(c, t, half);
      const l = add2(L, D.n, step * 0.93),
        r = add2(R, D.n, step * 0.93);
      face(out, 'bleacher', [at(L, y), at(R, y), at(r, y), at(l, y)], up, colors.step);
      wallTo(out, 'bleacher', L, R, y - rise * 0.86, y - rise * 0.86, y, y, add2(c, D.n, -9), colors.orange);
    }
    return;
  }
  const a = add2(p, D.n, t0 - o),
    b = add2(p, D.n, t1 - o);
  const lift = lod === 2 ? 0.92 : 0.6;
  const P = [add2(a, t, -half), add2(a, t, half), add2(b, t, half), add2(b, t, -half)];
  face(out, 'bleacher', P.map((q) => at(q, D.y(q) + lift)), up, colors.step);
}
/** An entrance through the deck: a dark way between two orange walls and a wall behind it. */
function portal(out, D, p, lod, long = 4.4) {
  const t = [-D.n[1], D.n[0]];
  const half = 1.35,
    y = D.y(p);
  const lift = lod === 1 ? 0.5 : 0.75;
  const Q = (u, v) => add2(add2(p, t, u), D.n, v);
  const h = (v) => y + v * D.slope;
  const floor = [Q(-half, -long / 2), Q(half, -long / 2), Q(half, long / 2), Q(-half, long / 2)];
  if (lod === 1) {
    face(out, 'bleacher', floor.map((q) => at(q, D.y(q) + lift)), up, colors.orange);
    return;
  }
  face(out, 'bleacher', floor.map((q) => at(q, D.y(q) + lift)), up, colors.recess);
  for (const s of [-1, 1]) {
    const inner = [Q(s * half, -long / 2), Q(s * half, long / 2)],
      outer = [Q(s * (half + 0.28), -long / 2), Q(s * (half + 0.28), long / 2)];
    const low = [h(-long / 2) - 0.4, h(long / 2) - 0.4],
      high = [h(-long / 2) + 1.5, h(long / 2) + 1.35];
    wallTo(out, 'detail', inner[0], inner[1], low[0], low[1], high[0], high[1], p, colors.orange);
    wallTo(out, 'detail', outer[0], outer[1], low[0], low[1], high[0], high[1], Q(s * 9, 0), colors.orange);
    face(out, 'detail', [at(inner[0], high[0]), at(outer[0], high[0]), at(outer[1], high[1]), at(inner[1], high[1])], up, colors.orange);
    wallTo(out, 'detail', inner[0], outer[0], low[0], low[0], high[0], high[0], Q(0, -99), colors.orange);
  }
  const back = [Q(-half - 0.28, long / 2), Q(half + 0.28, long / 2)],
    behind = [Q(-half - 0.28, long / 2 + 0.3), Q(half + 0.28, long / 2 + 0.3)];
  const top = h(long / 2) + 1.75;
  wallTo(out, 'detail', back[0], back[1], top - 2.1, top - 2.1, top, top, Q(0, -99), colors.orange);
  wallTo(out, 'detail', behind[0], behind[1], top - 1.6, top - 1.6, top, top, Q(0, 99), colors.orange);
  face(out, 'detail', [at(back[0], top), at(back[1], top), at(behind[1], top), at(behind[0], top)], up, colors.orange);
  if (lod === 3) {
    const sign = [Q(-0.9, long / 2 - 0.08), Q(0.9, long / 2 - 0.08)];
    wallTo(out, 'detail', sign[0], sign[1], top - 0.75, top - 0.75, top - 0.15, top - 0.15, Q(0, -99), colors.blue);
  }
}
const lanes = [-49.7, -35.7, -22, -8, 5.9, 19.4, 33.6, 47.4];
function entrances(out, lod) {
  if (lod === 0) return;
  for (const side of [1, -1]) {
    const lower = side === 1 ? decks.eastLower : decks.westLower,
      upper = side === 1 ? decks.eastUpper : decks.westUpper,
      north = decks['northUpperCorner' + (side === 1 ? 'East' : 'West')],
      southSide = decks['southUpperSide' + (side === 1 ? 'East' : 'West')],
      southCorner = decks['southUpperCorner' + (side === 1 ? 'East' : 'West')];
    lanes.forEach((z, i) => {
      const p = [side * 56.6, z];
      if (lod >= 2) stair(out, lower, p, 0.8, 20.4, lod);
      portal(out, lower, p, lod);
      if (i === 0 || i === 7) return;
      const middle = z === -8 || z === 5.9;
      const q = [side * (middle ? 69.2 : 73.1), z - 0.7];
      if (lod >= 2) stair(out, upper, q, middle ? 6.2 : 10.2, (side === 1 ? 25.4 : 16), lod);
      portal(out, upper, q, lod);
    });
    for (const p of [
      [64.9, -60],
      [70.2, -47.8],
    ]) {
      if (lod >= 2) stair(out, north, [side * p[0], p[1]], 10.4, side === 1 ? 25.4 : 16, lod);
      portal(out, north, [side * p[0], p[1]], lod);
    }
    for (const p of [
      [70.5, 44],
      [65.6, 57],
      [67.6, 78.8],
    ]) {
      if (lod >= 2) stair(out, southSide, [side * p[0], p[1]], p[1] > 70 ? 21.6 : 10.4, 25.4, lod);
      portal(out, southSide, [side * p[0], p[1]], lod);
    }
    portal(out, southCorner, [side * 53.6, 80.9], lod, 3.4);
    for (const p of [
      [60.6, 89],
      [46.3, 103.4],
    ]) {
      portal(out, southCorner, [side * p[0], p[1]], lod);
      if (lod >= 2) stair(out, southCorner, [side * p[0], p[1]], 0.6, 20.2, lod);
    }
    const lowNorth = decks['northCorner' + (side === 1 ? 'East' : 'West')];
    for (const p of [
      [45.3, -87.4],
      [54, -78.6],
    ]) {
      portal(out, lowNorth, [side * p[0], p[1]], lod);
      if (lod >= 2) stair(out, lowNorth, [side * p[0], p[1]], 14, 27, lod);
    }
  }
  for (const x of [-27.9, -9, 9, 27.9]) {
    portal(out, decks.south, [x, 95.4], lod, 3.4);
    portal(out, decks.south, [x, 105.6], lod);
    if (lod >= 2) {
      stair(out, decks.south, [x, 105.6], 14.6, 20.4, lod);
      stair(out, decks.south, [x, 105.6], 4.2, 10.2, lod);
      stair(out, decks.southMiddle, [x, 90], 0.6, 10.4, lod);
      stair(out, decks.southLower, [x * 0.8, 74], 0.6, 13, lod);
    }
  }
  for (const x of [-33, -20.3, -7.7, 5, 17.7, 30.4]) {
    portal(out, decks.north, [x, -92], lod);
    if (lod >= 2) {
      stair(out, decks.north, [x, -92], 14, 27, lod);
      stair(out, decks.north, [x, -92], 0.8, 9, lod);
      stair(out, decks.northLower, [x * 0.86, -70], 0.8, 16.4, lod);
    }
  }
}
// ---- Walls between and round the decks.
const at3 = (D, p, d) => at(p, D.y(p) + d);
/** A low wall on the edge a-b of a deck: inner face, top and outer face. */
function coping(out, a, b, y0, y1, rise, drop, thick, colorIn, colorTop, colorOut, to, lod, slotOut = 'concrete') {
  const w = edge(a, b, 1);
  const s = (to[0] - a[0]) * w.normal[0] + (to[1] - a[1]) * w.normal[2] < 0 ? 1 : -1;
  const n = [w.normal[0] * s, w.normal[2] * s];
  // The outer edge runs a little past the ends, so that two walls meet at a corner.
  const past = 0.2 / w.length;
  const A = add2(lerp(a, b, -past), n, thick),
    B = add2(lerp(b, a, -past), n, thick);
  wallTo(out, 'detail', a, b, y0 - 0.3, y1 - 0.3, y0 + rise, y1 + rise, to, colorIn);
  if (lod === 0) {
    wallTo(out, slotOut, a, b, y0 - drop - 1.6, y1 - drop - 1.6, y0 + rise, y1 + rise, add2(a, n, 99), colorOut);
    return;
  }
  const e0 = y0 - (y1 - y0) * past,
    e1 = y1 + (y1 - y0) * past;
  face(out, 'detail', [at(a, y0 + rise), at(b, y1 + rise), at(B, e1 + rise), at(A, e0 + rise)], up, colorTop);
  wallTo(out, slotOut, A, B, e0 - drop, e1 - drop, e0 + rise, e1 + rise, add2(A, n, 99), colorOut);
}
const eastRim = [
  [77.4, -74.9],
  [91.5, -43.7],
  [91.7, 42.6],
  [73.1, 87.7],
];
const southRim = [
  [73.1, 87.7],
  [46.6, 114],
  [-46.6, 114],
  [-73.1, 87.7],
];
const rimY = 29.55;
const westEnd = [-76.6, 78.9];
const northRim = [
  [67.5, -87.9],
  [47.5, -108.2],
  [-47.5, -108.2],
  [-67.5, -87.9],
];
const northRimY = northY + 27.75 * northSlope;

/** Open frame under the decks: beams and columns before brick walls, glass and dark galleries. */
function openFrame(out, a, b, top, lod, { inset = 1.6, solid = false, beams = [22.4, 18.2, 14, 9.8, 5.6] } = {}) {
  const F = facadeOut(a, b);
  const L = F.length;
  const low = (u) => grade([F.P(u, 0)[0], F.P(u, 0)[2]]) - 1.8;
  quad4(out, solid ? 'brick' : 'concrete', F.P(0, low(0), -inset), F.P(L, low(L), -inset), F.P(L, top, -inset), F.P(0, top, -inset), solid ? colors.brick : lod === 0 ? colors.brickDark : colors.recess);
  if (lod === 0) return;
  // A soffit closes the top of the recess.
  quad4(out, 'concrete', F.P(0, top, -inset - 0.2), F.P(L, top, -inset - 0.2), F.P(L, top, 0.45), F.P(0, top, 0.45), colors.shade);
  const ground = Math.max(low(0), low(L)) + 1.8;
  const floors = beams.filter((y, i) => y > ground + 2 && (lod >= 2 || i % 2 === 0));
  floors.forEach((y, i) => {
    fbox(out, 'concrete', F, 0, L, y - 0.45, y + 0.45, -inset, -0.15, colors.pale, { bottom: lod >= 2 });
    const next = lod === 1 ? y + 3.75 : i === 0 ? top : floors[i - 1] - 0.45;
    if (i > 0 || solid) {
      quad4(out, 'brick', F.P(0, y + 0.45, -0.5), F.P(L, y + 0.45, -0.5), F.P(L, y + 2.05, -0.5), F.P(0, y + 2.05, -0.5), colors.brick);
      if (lod >= 2)
        quad4(out, 'brick', F.P(0, y + 2.05, -0.5), F.P(L, y + 2.05, -0.5), F.P(L, y + 2.05, -inset), F.P(0, y + 2.05, -inset), colors.brick);
      if (lod >= 1)
        quad4(out, 'glass', F.P(0, y + 2.05, -inset + 0.12), F.P(L, y + 2.05, -inset + 0.12), F.P(L, next, -inset + 0.12), F.P(0, next, -inset + 0.12), colors.glazing);
    }
  });
  const bays = Math.max(1, Math.round(L / (lod === 1 ? 20 : 6.7)));
  for (let i = 0; i <= bays; i++) {
    const u = Math.min(L - 0.4, Math.max(0.4, (L * i) / bays));
    fbox(out, 'concrete', F, u - 0.4, u + 0.4, low(u), top, -inset, 0.05, colors.concrete);
  }
}
/** The facade frame of the wall a-b that looks away from the field. */
function facadeOut(a, b) {
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if ((0 - a[0]) * F.normal[0] + (0 - a[1]) * F.normal[1] > 0) {
    const R = facade(b, [a[0] - b[0], a[1] - b[1]]);
    return { ...R, length };
  }
  return { ...F, length };
}
function walls(out, lod) {
  const by = (name) => decks[name];
  // The wall round the field.
  const ring = [
    [-33.6, 59.3],
    [-33.6, -56.7],
    [-28, -61.6],
    [28, -61.6],
    [33.6, -56.7],
    [33.6, 59.3],
  ];
  pairs(ring).forEach(([a, b], i) => {
    wallTo(out, 'detail', a, b, -0.05, -0.05, 1.35, 1.35, center, colors.orange);
    if (lod >= 2 && i === 2)
      for (const x of [-14, 5, 22])
        wallTo(out, 'detail', [x - 4.6, -61.54], [x + 4.6, -61.54], 0.1, 0.1, 1.25, 1.25, center, colors.navy);
  });
  for (const s of [1, -1]) {
    wallTo(out, 'detail', [s * 33.5, 59.3], [s * 25.4, 66.9], -0.05, -0.05, 1.85, 1.85, center, colors.orange);
    // Upper stand over the lower: an orange wall that runs out where the two planes meet.
    const lower = by(s === 1 ? 'eastLower' : 'westLower');
    const side = s === 1 ? 'East' : 'West';
    for (const [p, q] of [
      [[54.2, -65.3], [65.5, -38.6]],
      [[65.5, 36.7], [54.4, 64.2]],
    ]) {
      const a = [s * p[0], p[1]],
        b = [s * q[0], q[1]];
      wallTo(out, 'detail', a, b, lower.y(a) - 0.5, lower.y(b) - 0.5, upperY + 0.95, upperY + 0.95, center, colors.orange);
      if (lod >= 2) {
        const w = [add2(a, by('eastUpper').n, s * 0.3), add2(b, by('eastUpper').n, s * 0.3)];
        face(out, 'detail', [at(a, upperY + 0.95), at(b, upperY + 0.95), at(w[1], upperY + 0.95), at(w[0], upperY + 0.95)], up, colors.orange);
        wallTo(out, 'detail', w[0], w[1], upperY, upperY, upperY + 0.95, upperY + 0.95, [s * 200, 0], colors.orange);
      }
    }
    wallTo(out, 'detail', [s * 65.5, -38.6], [s * 65.5, 36.7], lower.y([s * 65.5, 0]) - 0.4, lower.y([s * 65.5, 0]) - 0.4, upperY + (lod >= 2 ? 0.1 : 0), upperY + (lod >= 2 ? 0.1 : 0), center, colors.shade);
    // End of the raised middle tier in the south.
    const end = by('southMiddleEnd' + side),
      corner = by('southLowerCorner' + side);
    for (const [p, q] of [
      [[48.5, 64.2], [54.4, 64.2]],
      [[54.4, 64.2], [59, 66.2]],
    ]) {
      const a = [s * p[0], p[1]],
        b = [s * q[0], q[1]];
      wallTo(out, 'detail', a, b, corner.y(a) - 1, corner.y(b) - 1, end.y(a) + 0.9, end.y(b) + 0.9, [a[0], 0], colors.white);
    }
    // Side of the upper stand toward the middle tier.
    const sideDeck = by('southUpperSide' + side);
    const c = [s * 59, 66.2],
      d = [s * 55.5, 75.4];
    wallTo(out, 'detail', c, d, end.y(c) - 0.5, end.y(d) - 0.5, sideDeck.y(c) + 0.95, sideDeck.y(d) + 0.95, center, colors.orange);
    const front = [
      [s * 48.5, 64.2],
      [s * 46.5, 69.2],
      [s * 33.6, 82.3],
    ];
    for (const [a, b] of pairs(front))
      wallTo(out, 'detail', a, b, corner.y(a) - 1, corner.y(b) - 1, plan.decks.southMiddleFrontM + 0.9, plan.decks.southMiddleFrontM + 0.9, center, colors.blue);
    wallTo(out, 'detail', [s * 55.5, 75.4], [s * 38.1, 93], southY - 1.6, southY - 1.6, southY + 0.95, southY + 0.95, center, colors.orange);
    // Field-level ways in at the four corners.
    if (lod >= 2)
      for (const [x, z, D] of [[39.5, 72, corner]])
        portal(out, D, [s * x, z], lod, 5.2);
    // North: terrace and upper deck fronts.
    const low = by('northLowerCorner' + side);
    const T = [
      [s * 46.3, -67],
      [s * 35, -78.1],
    ];
    wallTo(out, 'detail', T[0], T[1], low.y(T[0]) - 0.4, low.y(T[1]) - 0.4, plan.decks.terraceFrontM + 0.85, plan.decks.terraceFrontM + 0.85, center, colors.navy);
    const N = [
      [s * 48.1, -68.6],
      [s * 36, -80.45],
    ];
    wallTo(out, 'detail', N[0], N[1], northY - 1.5, northY - 1.5, northY + 0.95, northY + 0.95, center, colors.orange);
    // Ends of the north decks toward the notches.
    const deckEnd = by('northCorner' + side),
      terraceEnd = by('terraceCorner' + side);
    const from = [s * 48.1, -68.6],
      till = [s * 67.5, -87.9];
    coping(out, from, till, deckEnd.y(from), deckEnd.y(till), 0.95, 1.7, 0.4, colors.orange, colors.orange, colors.pale, [0, -80], lod);
    const cut = lerp(from, till, 0.7);
    const g = (p) => grade(p) - 0.9;
    wallTo(out, 'concrete', from, cut, g(from), g(cut), deckEnd.y(from) - 1.6, deckEnd.y(cut) - 1.6, [s * 99, -60], colors.shade);
    const te = [s * 46.3, -67],
      tb = [s * 55.3, -75.7];
    wallTo(out, 'concrete', te, tb, low.y(te) - 6, low.y(tb) - 6, terraceEnd.y(te) + 0.85, terraceEnd.y(tb) + 0.85, [s * 99, -60], colors.pale);
    // The end of the side stand at the notch: brick under a concrete edge.
    const e0 = [s * 54.2, -65.3],
      e1 = [s * 77.4, -74.9];
    const upperEnd = by('northUpperCorner' + side);
    coping(out, e0, e1, upperEnd.y(e0), upperEnd.y(e1), 0.95, 1.7, 0.4, colors.orange, colors.orange, colors.pale, [s * 70, 0], lod);
    wallTo(out, 'brick', e0, e1, g(e0), g(e1), upperEnd.y(e0) - 1.6, upperEnd.y(e1) - 1.6, [s * 70, -200], colors.brickDark);
    if (lod >= 2) {
      const F = facadeOut(e0, e1);
      for (const y of [12, 16.2, 20.4])
        for (let u = 3; u < F.length - 2; u += 3.4) {
          const q = F.P(u, 0),
            plane = upperEnd.y([q[0], q[2]]) - 3.4;
          if (y + 1.6 < plane && y > grade([q[0], q[2]]) + 1.5)
            quad4(out, 'glass', F.P(u, y, 0.05), F.P(u + 1.3, y, 0.05), F.P(u + 1.3, y + 1.6, 0.05), F.P(u, y + 1.6, 0.05), colors.windowDark);
        }
    }
    // The low corner below the notch.
    wallTo(out, 'concrete', [s * 53.3, -73.7], [s * 54.2, -65.3], g([s * 53.3, -73.7]), g(e0), low.y([s * 53.3, -73.7]) + 0.9, low.y(e0) + 0.9, [s * 99, -70], colors.shade);
  }
  wallTo(out, 'detail', [-25.4, 66.9], [25.4, 66.9], -0.05, -0.05, 1.85, 1.85, center, colors.orange);
  wallTo(out, 'detail', [-33.6, 82.3], [33.6, 82.3], 8.6, 8.6, plan.decks.southMiddleFrontM + 0.9, plan.decks.southMiddleFrontM + 0.9, center, colors.blue);
  wallTo(out, 'detail', [-38.1, 93], [38.1, 93], southY - 1.6, southY - 1.6, southY + 0.95, southY + 0.95, center, colors.orange);
  wallTo(out, 'detail', [-35, -78.1], [35, -78.1], 7, 7, plan.decks.terraceFrontM + 0.85, plan.decks.terraceFrontM + 0.85, center, colors.navy);
  wallTo(out, 'detail', [-36, -80.45], [36, -80.45], northY - 1.5, northY - 1.5, northY + 0.95, northY + 0.95, center, colors.orange);
  // The gap between the terrace rows and the deck above ends at a dark wall.
  for (const [a, b] of [
    [[-55.3, -75.7], [-40.2, -90]],
    [[-40.2, -90], [40.2, -90]],
    [[40.2, -90], [55.3, -75.7]],
  ])
    wallTo(out, 'concrete', a, b, 7, 7, 24.6, 24.6, center, colors.recess);
  // Rims.
  for (const [a, b] of pairs(eastRim))
    coping(out, a, b, rimY, rimY, 1, 3, 0.45, colors.orange, b[1] > 50 ? colors.pale : colors.orange, colors.concrete, center, lod);
  for (const [a, b] of pairs(southRim))
    coping(out, a, b, rimY, rimY, 0.75, a[1] === b[1] ? 4.4 : 3, 0.45, colors.orange, a[0] < -40 ? colors.orange : colors.pale, colors.concrete, center, lod);
  coping(out, [-73.1, 87.7], westEnd, rimY, rimY, 0.9, 3, 0.45, colors.orange, colors.orange, colors.concrete, center, lod);
  for (const [a, b] of pairs(northRim))
    coping(out, a, b, northRimY, northRimY, 1, 2.9, 0.45, colors.orange, colors.orange, colors.concrete, center, lod);
  // The west stand runs back under the club deck to the west building.
  wallTo(out, 'concrete', [-89.75, -43.2], [-89.75, 42.3], 27, 27, 38.4, 38.4, center, colors.recess);
  // Frames under the rims.
  for (const [a, b] of [
    ...pairs(eastRim),
    southRim.slice(0, 2),
    southRim.slice(2),
    [southRim[3], westEnd],
  ])
    openFrame(out, a, b, rimY - 2.9, lod);
}
// ---- North side: open concourse under the deck, brick base, gate buildings and ramps.
const promenadeY = 25;
function northSide(out, lod) {
  const wallLine = [
    [61.5, -81.9],
    [43.7, -99.5],
    [-43.7, -99.5],
    [-61.5, -81.9],
  ];
  const edgeLine = [
    [67, -89.2],
    [48.3, -110.3],
    [27, -110.8],
    [26.6, -114.1],
    [-26.6, -114.1],
    [-27, -110.8],
    [-48.3, -110.3],
    [-67, -89.2],
  ];
  const soffit = northRimY - 2.8;
  cap(out, 'concrete', [...wallLine, ...edgeLine.slice().reverse()], promenadeY, colors.shade);
  for (const [a, b] of pairs(wallLine)) {
    wallTo(out, 'concrete', a, b, promenadeY - 0.2, promenadeY - 0.2, 29.6, 29.6, [a[0] * 3, -300], colors.shade);
  }
  // Underside of the deck.
  for (let i = 0; i < 3; i++) {
    const a = wallLine[i],
      b = wallLine[i + 1],
      c = northRim[i + 1].map((v) => v * 1.006),
      d = northRim[i].map((v) => v * 1.006);
    face(out, 'concrete', [at(a, 29.4), at(b, 29.4), at(c, soffit), at(d, soffit)], [0, -1, 0], colors.shade);
  }
  for (const [a, b] of pairs(edgeLine)) {
    const F = facadeOut(a, b);
    const L = F.length;
    const low = (u) => grade([F.P(u, 0)[0], F.P(u, 0)[2]]) - 0.9;
    quad4(out, 'brick', F.P(0, lod === 0 ? low(0) : 17.4, 0), F.P(L, lod === 0 ? low(L) : 17.4, 0), F.P(L, lod === 0 ? 26.3 : 24.5, 0), F.P(0, lod === 0 ? 26.3 : 24.5, 0), colors.brick);
    if (lod === 0) continue;
    // The parapet stands open where a ramp arrives.
    const way = L > 18 && Math.abs(a[1] - b[1]) < 1;
    const gap = way ? [28.4, 34.3].map((x) => Math.abs(Math.sign(a[0]) * x - F.P(0, 0)[0])).sort((p, q) => p - q) : [L, L];
    for (const [u0, u1] of [
      [0, gap[0]],
      [gap[1], L],
    ]) {
      if (u1 - u0 < 0.1) continue;
      quad4(out, 'brick', F.P(u0, 24.5, 0), F.P(u1, 24.5, 0), F.P(u1, 26.3, 0), F.P(u0, 26.3, 0), colors.brick);
      if (lod >= 2) quad4(out, 'brick', F.P(u1, 24.9, -0.35), F.P(u0, 24.9, -0.35), F.P(u0, 26.3, -0.35), F.P(u1, 26.3, -0.35), colors.brick);
      fbox(out, 'concrete', F, u0, u1, 26.3, 26.55, -0.42, 0.09, colors.pale);
    }
    fbox(out, 'concrete', F, 0, L, 23.5, 24.3, -0.1, 0.09, colors.pale, { bottom: true });
    if (lod >= 2) fbox(out, 'concrete', F, 0, L, 17.2, 17.8, -1.3, 0.09, colors.pale, { bottom: true });
    quad4(out, 'concrete', F.P(0, low(0), -1.3), F.P(L, low(L), -1.3), F.P(L, 17.2, -1.3), F.P(0, 17.2, -1.3), colors.pale);
    if (lod >= 2) {
      const n = Math.max(1, Math.round(L / 7));
      for (let i = 0; i <= n; i++) {
        const u = Math.min(L - 0.45, Math.max(0.45, (i * L) / n));
        fbox(out, 'concrete', F, u - 0.35, u + 0.35, low(u), 17.2, -1.3, -0.1, colors.concrete);
      }
    }
  }
  // Columns and raking beams of the deck, stalls between them.
  if (lod >= 1)
    for (const x of [-45.7, -33.4, -21, -8.6, 3.8, 16.2, 28.6, 41, 45.7]) {
      if (lod === 1 && Math.abs(x) < 45) continue;
      block(out, 'concrete', x - 0.45, x + 0.45, -104.7, -103.7, promenadeY - 0.1, 32.6, colors.concrete);
      if (lod >= 2) {
        for (const s of [-0.4, 0.4]) {
          const A = [x + s, 28, -99.6],
            B = [x + s, 32.7, -107.9],
            C = [x + s, soffit + 0.05, -108],
            D = [x + s, 29.45, -99.6];
          face(out, 'concrete', [A, B, C, D], [s, 0, 0], colors.concrete);
        }
        face(out, 'concrete', [[x - 0.4, 28, -99.6], [x + 0.4, 28, -99.6], [x + 0.4, 32.7, -107.9], [x - 0.4, 32.7, -107.9]], [0, -1, 0], colors.concrete);
      }
    }
  if (lod >= 1)
    [
      [-42, -36.5, 'blue'],
      [-31, -23.5, 'orange'],
      [-18, -11, 'blue'],
      [6, 14, 'orange'],
      [20, 27, 'blue'],
      [31, 39.5, 'orange'],
    ].forEach(([x0, x1, tone]) => {
      block(out, 'detail', x0, x1, -102.6, -99.6, promenadeY, 28.3, colors[tone]);
      if (lod >= 2)
        quad4(out, 'detail', [x1 - 1.4, promenadeY + 0.9, -102.66], [x0 + 1.4, promenadeY + 0.9, -102.66], [x0 + 1.4, promenadeY + 2.3, -102.66], [x1 - 1.4, promenadeY + 2.3, -102.66], colors.pale);
    });
  // Lift tower and the building with the glass vault at the gate.
  const gate = grade([0, -136]) - 1.2;
  block(out, 'brick', -10.3, 2.4, -127.9, -119.3, gate, 32.6, colors.brick);
  if (lod === 0) {
    block(out, 'brick', -13.6, 13.6, -145, -119.3, gate, 16, colors.brick);
    return;
  }
  block(out, 'concrete', -10.5, 2.6, -128.1, -119.1, 32.6, 33, colors.pale);
  block(out, 'brick', -10.2, 10.2, -119.3, -114.1, gate, 24.1, colors.brick);
  block(out, 'brick', 2.4, 10.2, -127.9, -119.3, gate, 23, colors.brick);
  block(out, 'concrete', 2.3, 10.4, -128.1, -119.2, 23, 23.4, colors.pale);
  for (const y of lod === 1 ? [] : [17.4, 21.6, 25.8, 29.6])
    ring(out, [[-10.3, -127.9], [2.4, -127.9], [2.4, -119.3], [-10.3, -119.3]], y, y + 0.5, 0.07);
  if (lod >= 2)
    for (const y of [18.6, 22.6, 26.8])
      quad4(out, 'glass', [-1.2, y, -127.96], [-6.6, y, -127.96], [-6.6, y + 1.9, -127.96], [-1.2, y + 1.9, -127.96], colors.windowDark);
  block(out, 'brick', -13.6, 13.6, -145, -127.9, gate, 15.4, colors.brick);
  block(out, 'concrete', -13.8, 13.8, -145.2, -127.9, 15.4, 16, colors.pale);
  for (const [x0, x1] of [
    [-12.4, -5.4],
    [5.4, 12.4],
  ])
    if (lod >= 2)
      for (const y of [9.7, 12.6])
        quad4(out, 'glass', [x1, y, -145.06], [x0, y, -145.06], [x0, y + 1.7, -145.06], [x1, y + 1.7, -145.06], colors.windowDark);
  const r = 4.4,
    y0 = 15,
    z0 = -150.6,
    z1 = -139,
    steps = lod === 1 ? 6 : 10;
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (Math.PI * i) / steps;
    return [r * Math.cos(t), y0 + r * Math.sin(t)];
  });
  for (let i = 0; i < steps; i++) {
    const [p, q] = [arc[i], arc[i + 1]];
    face(out, 'glass', [[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]], [p[0] + q[0], p[1] + q[1] - 2 * y0, 0], colors.vault);
    if (lod >= 2)
      for (const z of [z0, -147.7, -144.8, -141.9])
        beam(out, 'steel', [p[0] * 1.02, p[1] + 0.05, z], [q[0] * 1.02, q[1] + 0.05, z], 0.3, 0.3, colors.white);
    for (const [z, s] of [
      [z0, -1],
      [z1, 1],
    ])
      face(out, 'glass', [[0, y0, z], [p[0], p[1], z], [q[0], q[1], z]], [0, 0, s], colors.vault);
  }
  block(out, 'glass', -r, r, z0, -145, gate, y0, colors.vault);
  if (lod >= 2)
    for (const x of [-r, -r / 3, r / 3, r]) block(out, 'steel', x - 0.18, x + 0.18, z0 - 0.18, z0 + 0.1, gate, y0, colors.white);
}
function ring(out, points, y0, y1, d) {
  for (const [a, b] of pairs([...points, points[0]])) {
    const middle = [0, 1].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
    let F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if ((middle[0] - a[0]) * F.normal[0] + (middle[1] - a[1]) * F.normal[1] > 0) F = facade(b, [a[0] - b[0], a[1] - b[1]]);
    fbox(out, 'concrete', F, -d, L + d, y0, y1, -0.02, d, colors.pale, { bottom: true });
  }
}
/** Round ramps: two turns down from the promenade, on columns. */
function ramps(out, lod) {
  const { rampInnerM: r0, rampOuterM: r1, rampTopM: high, rampFallPerTurnM: fall } = plan.north;
  const turn = [8, 12, 16, 32][lod],
    turns = 2;
  for (const s of [1, -1]) {
    const c = [s * 37.8, -122.1];
    const ground = grade(c) - 0.8;
    // From the south side round by the gate (the side toward the axis) to the north.
    const angle = (t) => Math.PI / 2 + s * (0.33 + 2 * Math.PI * t);
    const P = (r, t, y) => [c[0] + r * Math.cos(angle(t)), y, c[1] + r * Math.sin(angle(t))];
    const deckAt = (t) => Math.max(ground + 0.9, high - 1.05 - fall * t);
    if (lod === 0) {
      for (let i = 0; i < turn; i++) {
        const a = i / turn,
          b = (i + 1) / turn;
        const mid = (a + b) / 2;
        const n = [Math.cos(angle(mid)), 0, Math.sin(angle(mid))];
        face(out, 'concrete', [P(r1, a, ground), P(r1, b, ground), P(r1, b, deckAt(b) + 1), P(r1, a, deckAt(a) + 1)], n, colors.shade);
        face(out, 'concrete', [P(r0, a, deckAt(a)), P(r1, a, deckAt(a)), P(r1, b, deckAt(b)), P(r0, b, deckAt(b))], up, colors.roof);
      }
      continue;
    }
    for (let i = 0; i < turn * turns; i++) {
      const a = i / turn,
        b = (i + 1) / turn,
        ya = deckAt(a),
        yb = deckAt(b);
      const mid = angle((a + b) / 2),
        n = [Math.cos(mid), 0, Math.sin(mid)],
        m = n.map((v) => -v);
      const band = (r, slot, d0, d1, dir, color) =>
        face(out, slot, [P(r, a, ya + d0), P(r, b, yb + d0), P(r, b, yb + d1), P(r, a, ya + d1)], dir, color);
      face(out, 'concrete', [P(r0, a, ya), P(r1, a, ya), P(r1, b, yb), P(r0, b, yb)], up, colors.roof);
      face(out, 'concrete', [P(r0, a, ya - 0.75), P(r1, a, ya - 0.75), P(r1, b, yb - 0.75), P(r0, b, yb - 0.75)], [0, -1, 0], colors.shade);
      band(r1, 'concrete', -0.75, 1.05, n, colors.pale);
      band(r0, 'concrete', -0.75, 1.05, m, colors.pale);
      if (lod >= 2) {
        band(r1 - 0.25, 'concrete', 0, 1.05, m, colors.concrete);
        band(r0 + 0.25, 'concrete', 0, 1.05, n, colors.concrete);
        for (const [q, w] of [
          [r1 - 0.25, r1],
          [r0, r0 + 0.25],
        ])
          face(out, 'concrete', [P(q, a, ya + 1.05), P(w, a, ya + 1.05), P(w, b, yb + 1.05), P(q, b, yb + 1.05)], up, colors.pale);
      }
    }
    const posts = lod === 1 ? 6 : 11;
    for (let i = 0; i < posts; i++)
      for (const r of lod === 1 ? [r1 - 0.8] : [r1 - 0.8, r0 + 0.7]) {
        const t = (i + 0.5) / posts,
          p = P(r, t, 0);
        block(out, 'concrete', p[0] - 0.27, p[0] + 0.27, p[2] - 0.27, p[2] + 0.27, ground, deckAt(t) - 0.55, colors.concrete);
      }
  }
}
/** The single-storey shops at the foot of the north side. */
const shops = [
  [
    [67.3, -87.9],
    [54.7, -100.8],
    [62.2, -108.3],
    [61.3, -109.1],
    [63.4, -111.1],
    [63.4, -122.6],
    [61.2, -124.8],
    [67.5, -130.7],
    [80.3, -116.9],
    [73.8, -110.9],
    [79.9, -104.7],
    [73, -97.9],
    [75.2, -95.6],
  ],
  [
    [-67.6, -87.8],
    [-59, -96.6],
    [-60.2, -97.9],
    [-54.4, -103.8],
    [-62, -111.6],
    [-61.8, -121.2],
    [-59.8, -123],
    [-67.4, -130.7],
    [-77.7, -120.3],
    [-81, -117],
    [-69, -105],
    [-74.7, -99.5],
    [-71.3, -96.2],
    [-73.7, -93.7],
  ],
];
function shopsAtGate(out, lod) {
  if (lod === 0) return;
  for (const outline of shops) {
    cap(out, 'concrete', outline, 12.6, colors.roofDark);
    for (const [a, b] of pairs([...outline, outline[0]])) {
      const w = edge(a, b, areaSign(outline));
      const low = Math.min(grade(a), grade(b)) - 0.9;
      const quad = (y0, y1, d, dir, slot, color) =>
        face(out, slot, [w.p(0, y0, d), w.p(w.length, y0, d), w.p(w.length, y1, d), w.p(0, y1, d)], w.normal.map((v) => v * dir), color);
      quad(low, 12.95, 0, 1, 'brick', colors.brick);
      if (lod >= 2) {
        quad(12.5, 12.95, -0.35, -1, 'concrete', colors.pale);
        face(out, 'concrete', [w.p(0, 12.95, 0.06), w.p(w.length, 12.95, 0.06), w.p(w.length, 12.95, -0.35), w.p(0, 12.95, -0.35)], up, colors.white);
      }
    }
  }
}
// ---- South side: gravel roof behind the score board, ramp with open galleries to the street.
function southSide(out, lod) {
  const z1 = 128.5,
    x0 = -53.3,
    x1 = 53.8;
  const roofY = plan.south.roofM;
  const outline = [
    [x0, 106.8],
    [x0, z1],
    [x1, z1],
    [x1, 106.8],
  ];
  patch(out, 'concrete', -46.6, 46.6, 113.6, 121.4, roofY - 0.5, colors.gravel);
  patch(out, 'concrete', x0, x1, 121.4, z1, roofY - 0.5, colors.pale);
  for (const s of [-1, 1])
    patch(out, 'concrete', s < 0 ? x0 : 46.6, s < 0 ? -46.6 : x1, 106.8, 121.4, roofY - 0.5, colors.pale);
  for (const [a, b] of pairs(outline)) {
    const F = facadeOut(a, b);
    const L = F.length;
    const low = (u) => grade([F.P(u, 0)[0], F.P(u, 0)[2]]) - 0.9;
    const inset = L > 50 ? 4.5 : 0.6;
    quad4(out, 'brick', F.P(0, low(0), -inset), F.P(L, low(L), -inset), F.P(L, roofY - 0.6, -inset), F.P(0, roofY - 0.6, -inset), L > 50 && lod >= 1 ? colors.recess : colors.brickDark);
    fbox(out, 'concrete', F, 0, L, roofY - 1.6, roofY + 0.5, -0.35, 0, colors.pale, { bottom: true });
    if (lod === 0) continue;
    quad4(out, 'concrete', F.P(0, roofY - 1.55, -inset), F.P(L, roofY - 1.55, -inset), F.P(L, roofY - 1.55, 0), F.P(0, roofY - 1.55, 0), colors.shade);
    for (const y of [17.9, 10.9, 4.1]) {
      if (y < Math.min(low(0), low(L)) + 3) continue;
      fbox(out, 'concrete', F, 0, L, y - 0.8, y + 0.9, -inset, 0, colors.pale, { bottom: true });
    }
    const n = Math.max(1, Math.round(L / (lod === 1 ? 18 : 6.5)));
    for (let i = 0; i <= n; i++) {
      const u = Math.min(L - 0.4, Math.max(0.4, (L * i) / n));
      fbox(out, 'concrete', F, u - 0.4, u + 0.4, low(u), roofY - 1.6, Math.max(-inset, -0.9), 0.02, colors.concrete);
      // Brick fills the end bays.
      if ((i === 0 || i === n - 1) && L > 50) {
        const v = Math.min(L - 0.4, (L * (i + 1)) / n);
        quad4(out, 'brick', F.P(u, low(u), -0.3), F.P(v, low(v), -0.3), F.P(v, roofY - 1.6, -0.3), F.P(u, roofY - 1.6, -0.3), colors.brick);
      }
    }
  }
  // Brick hall at the southwest corner.
  const hall = [
    [-76.8, 81],
    [-92.5, 95.2],
    [-81.7, 106.5],
    [-84.7, 108.8],
    [-74.9, 119.1],
    [-58.6, 104.6],
  ];
  const top = plan.south.hallTopM;
  cap(out, 'concrete', hall, top, colors.roof);
  for (const [a, b] of pairs([...hall, hall[0]])) {
    const w = edge(a, b, areaSign(hall));
    const low = Math.min(grade(a), grade(b)) - 0.9;
    face(out, 'brick', [w.p(0, low), w.p(w.length, low), w.p(w.length, top), w.p(0, top)], w.normal, colors.brick);
    if (lod >= 1)
      face(out, 'concrete', [w.p(0, top - 0.7, 0.05), w.p(w.length, top - 0.7, 0.05), w.p(w.length, top, 0.05), w.p(0, top, 0.05)], w.normal, colors.pale);
  }
}
// ---- West building and club deck.
const front = [
  [-71, 76.4],
  [-85.3, 41.4],
  [-85.7, -42.3],
  [-71.2, -77.2],
];
const back = [
  [-98.3, -88.2],
  [-110, -60.3],
  [-114.6, -48.8],
  [-115, -32.6],
  [-115, 29.3],
  [-114.7, 47.3],
  [-105.6, 69.4],
  [-98.1, 87.3],
];
const split = [
  [-80.6, 80.3],
  [-98, 41.8],
  [-98, -42.8],
  [-81.4, -81.3],
];
function westBuilding(out, lod) {
  const top = plan.west.fieldRoofM,
    rear = plan.west.rearRoofM;
  cap(out, 'concrete', [...front, ...split.slice().reverse()], top - 0.7, colors.roof);
  cap(out, 'concrete', [...split, ...back], rear - 0.7, colors.roof);
  for (const [a, b] of pairs(split)) wallTo(out, 'concrete', a, b, rear - 0.8, rear - 0.8, top, top, [-200, (a[1] + b[1]) / 2], colors.pale);
  // Field side: two bands of glass between white bands, over the club deck.
  const letters = 'STEVE SPURRIER-FLORIDA FIELD';
  pairs(front).forEach(([a, b], i) => {
    const F = facadeTo(a, b, center);
    const L = F.length;
    if (lod === 0) {
      quad4(out, 'glass', F.P(0, 38.5), F.P(L, 38.5), F.P(L, 47.3), F.P(0, 47.3), colors.glazing);
      quad4(out, 'concrete', F.P(0, 47.3), F.P(L, 47.3), F.P(L, top), F.P(0, top), colors.white);
      return;
    }
    quad4(out, 'glass', F.P(0, 39.9, -0.12), F.P(L, 39.9, -0.12), F.P(L, 47.4, -0.12), F.P(0, 47.4, -0.12), colors.glazing);
    fbox(out, 'detail', F, 0, L, 47.3, top, -0.4, 0.05, colors.white, { bottom: true });
    fbox(out, 'detail', F, 0, L, 42.95, 43.95, -0.2, 0.05, colors.white, { bottom: true });
    fbox(out, 'detail', F, 0, L, 38.5, 39.95, -0.4, 0.05, colors.white, { bottom: true });
    if (lod >= 2) {
      const n = Math.round(L / (lod === 2 ? 4.4 : 2.2));
      for (let k = 1; k < n; k++)
        for (const [y0, y1] of [
          [39.95, 42.95],
          [43.95, 47.3],
        ])
          quad4(out, 'mark', F.P((L * k) / n - 0.07, y0, -0.05), F.P((L * k) / n + 0.07, y0, -0.05), F.P((L * k) / n + 0.07, y1, -0.05), F.P((L * k) / n - 0.07, y1, -0.05), colors.white);
      if (i === 1) text(out, F, letters, L / 2, 48.2, 1.75, 0.11, colors.navy, 0.95);
      // Flood lights on the roof edge.
      for (let u = 5; u < L; u += i === 1 ? 10.5 : 11.5) {
        beam(out, 'steel', F.P(u, top - 0.2, -0.8), F.P(u, top + 2.1, -0.8), 0.16, 0.16, colors.steel);
        fbox(out, 'steel', F, u - 1.7, u + 1.7, top + 2, top + 2.75, -1, -0.65, colors.lamp, { bottom: true });
      }
    }
  });
  // Underside between the glass front and the stand.
  const under = [
    [-80.6, 80.3],
    [-94, 41.8],
    [-94, -42.8],
    [-81.4, -81.3],
  ];
  if (lod >= 1)
    for (let i = 0; i < 3; i++)
      face(out, 'concrete', [at(front[i], 38.5), at(front[i + 1], 38.5), at(under[i + 1], 38.5), at(under[i], 38.5)], [0, -1, 0], colors.shade);
  clubDeck(out, lod);
  // End walls: glass returns, white panels, then open landings over brick piers.
  for (const [a, m, b, s] of [
    [front[3], split[3], back[0], -1],
    [front[0], split[0], back[7], 1],
  ]) {
    const E = facadeTo(a, b, [-90, s * 300]);
    const L = E.length;
    const flip = Math.hypot(E.P(0, 0)[0] - a[0], E.P(0, 0)[2] - a[1]) > 1;
    const U = (u0, u1) => (flip ? [L - u1, L - u0] : [u0, u1]);
    const low = Math.min(grade(b), grade(m)) - 2;
    const box = (slot, u0, u1, y0, y1, d0, d1, color, opt) => fbox(out, slot, E, ...U(u0, u1), y0, y1, d0, d1, color, opt);
    const flat = (slot, u0, u1, y0, y1, d, color) => {
      const [p, q] = U(u0, u1);
      quad4(out, slot, E.P(p, y0, d), E.P(q, y0, d), E.P(q, y1, d), E.P(p, y1, d), color);
    };
    const panel = 15.2;
    if (lod === 0) {
      flat('concrete', 0, L, 33.3, rear, 0, colors.pale);
      flat('brick', 3, L, low, 33.3, 0, colors.brick);
      flat('concrete', 0, 11, rear, top, 0, colors.pale);
      continue;
    }
    flat('concrete', 3.6, panel, 33.3, rear, 0, colors.pale);
    flat('concrete', 0, Math.hypot(m[0] - a[0], m[1] - a[1]), rear, top, 0, colors.pale);
    flat('concrete', 0, 3.6, 38.5, rear, 0, colors.white);
    for (const [y0, y1] of [
      [39.95, 42.95],
      [43.95, 46.8],
    ])
      flat('glass', 0.3, 3.4, y0, y1, 0.04, colors.glazing);
    if (lod >= 2)
      for (const y of [36, 40.2, 44.4]) flat('glass', 11.2, 12.8, y, y + 2.1, 0.04, colors.windowDark);
    flat('concrete', panel, L, 33.3, 37.6, 0, colors.pale);
    flat('concrete', panel, L, 45.3, rear, 0, colors.pale);
    flat('brick', panel, L, 37.6, 45.3, -1.8, colors.brickDark);
    for (const [y, color] of [
      [37.6, colors.pale],
      [45.3, colors.shade],
    ]) {
      const [p, q] = U(panel, L);
      quad4(out, 'concrete', E.P(p, y, -1.8), E.P(q, y, -1.8), E.P(q, y, 0), E.P(p, y, 0), color);
    }
    box('concrete', panel, L, 41.1, 42, -1.8, -0.05, colors.pale, { bottom: true });
    box('concrete', panel, panel + 0.5, 37.6, 45.3, -1.8, 0, colors.pale);
    box('concrete', L - 1, L, 37.6, 45.3, -1.8, 0, colors.pale);
    // Below: a concrete column, landings, a brick pier at the corner.
    flat('concrete', 3.2, L, low, 33.3, -2.4, colors.recess);
    box('concrete', 3.2, 5.2, low, 33.3, -2.4, 0, colors.pale);
    box('brick', 21.5, L, low, 33.3, -2.4, 0, colors.brick);
    if (lod >= 2) box('brick', 13, 17, low, 33.3, -2.4, -1.2, colors.brickDark);
    for (const y of lod === 1 ? [30.4, 20.4] : [30.4, 25.4, 20.4, 15.2]) box('concrete', 5.2, 21.5, y - 0.7, y + 0.7, -2.4, -0.1, colors.pale, { bottom: true });
  }
  // Street side.
  pairs(back).forEach(([a, b]) => {
    const F = facadeTo(a, b, [-400, (a[1] + b[1]) / 2]);
    const L = F.length;
    const low = (u) => grade([F.P(u, 0)[0], F.P(u, 0)[2]]) - 2;
    if (lod === 0) {
      quad4(out, 'brick', F.P(0, low(0)), F.P(L, low(L)), F.P(L, 33.3), F.P(0, 33.3), colors.brick);
      quad4(out, 'concrete', F.P(0, 33.3), F.P(L, 33.3), F.P(L, rear), F.P(0, rear), colors.pale);
      return;
    }
    quad4(out, 'concrete', F.P(0, 33.3), F.P(L, 33.3), F.P(L, 37.6), F.P(0, 37.6), colors.pale);
    quad4(out, 'concrete', F.P(0, 45.3), F.P(L, 45.3), F.P(L, rear), F.P(0, rear), colors.pale);
    quad4(out, 'glass', F.P(0, 37.6, -1.4), F.P(L, 37.6, -1.4), F.P(L, 45.3, -1.4), F.P(0, 45.3, -1.4), colors.windowDark);
    quad4(out, 'concrete', F.P(0, 37.6, -1.4), F.P(L, 37.6, -1.4), F.P(L, 37.6, 0), F.P(0, 37.6, 0), colors.pale);
    quad4(out, 'concrete', F.P(0, 45.3, -1.4), F.P(L, 45.3, -1.4), F.P(L, 45.3, 0), F.P(0, 45.3, 0), colors.shade);
    quad4(out, 'concrete', F.P(0, low(0), -1.6), F.P(L, low(L), -1.6), F.P(L, 33.4, -1.6), F.P(0, 33.4, -1.6), colors.recess);
    quad4(out, 'concrete', F.P(0, 33.3, -1.6), F.P(L, 33.3, -1.6), F.P(L, 33.3, 0), F.P(0, 33.3, 0), colors.shade);
    for (const y of lod === 1 ? [29, 19.4] : [29, 24.2, 19.4, 14.6])
      fbox(out, 'concrete', F, 0, L, y - 0.8, y + 0.8, -1.6, -0.35, colors.pale, { bottom: lod >= 2 });
    const n = Math.max(1, Math.round(L / (lod === 1 ? 17.6 : 8.8)));
    for (let i = 0; i <= n; i++) {
      const u = Math.min(L - 1.1, Math.max(1.1, (L * i) / n));
      if (L > 2.4) fbox(out, 'brick', F, u - 1.1, u + 1.1, low(u), 33.3, -1.6, 0, colors.brick);
      if (lod >= 2 && L > 2.4) fbox(out, 'concrete', F, u - 0.3, u + 0.3, 37.6, 45.3, -1.4, 0, colors.pale);
      if (lod === 3 && i < n && L > 6)
        fbox(out, 'concrete', F, u + L / n / 2 - 0.2, u + L / n / 2 + 0.2, 37.6, 45.3, -1.4, -0.1, colors.pale);
    }
  });
  // Brick stair tower and lift block on the street side.
  const stairTower = [
    [-115, -32.6],
    [-121.6, -32.8],
    [-121.5, -29.2],
    [-127.9, -29.1],
    [-127.9, -22],
    [-133, -19.4],
    [-133, -12.9],
    [-124.5, -10.4],
    [-115, -10.4],
  ];
  const wing = [
    [-114.9, -10.4],
    [-118.8, -10.4],
    [-119, 29.3],
    [-114.9, 29.3],
  ];
  for (const [outline, height, slot, color] of [
    [stairTower, plan.west.stairTowerM, 'brick', colors.brick],
    [wing, 37.6, 'brick', colors.brick],
  ]) {
    cap(out, 'concrete', outline, height, colors.roof);
    for (const [a, b] of pairs([...outline, outline[0]])) {
      const w = edge(a, b, areaSign(outline));
      const low = Math.min(grade(a), grade(b)) - 2;
      face(out, slot, [w.p(0, low), w.p(w.length, low), w.p(w.length, height), w.p(0, height)], w.normal, color);
      if (lod >= 2)
        for (let y = 15; y < height - 2; y += 6.6)
          face(out, 'concrete', [w.p(0, y, 0.04), w.p(w.length, y, 0.04), w.p(w.length, y + 0.22, 0.04), w.p(0, y + 0.22, 0.04)], w.normal, colors.pale);
      if (lod >= 1)
        face(out, 'concrete', [w.p(0, height - 0.6, 0.05), w.p(w.length, height - 0.6, 0.05), w.p(w.length, height, 0.05), w.p(0, height, 0.05)], w.normal, colors.pale);
    }
  }
  // Plant on the roofs.
  if (lod >= 2)
    for (const [x0, x1, z0, z1, y0, h] of [
      [-104, -96.5, -70, -60, rear - 0.8, 6.8],
      [-95, -89, -34, -20, top - 0.8, 3.4],
      [-96, -90, 4, 15, top - 0.8, 2.6],
      [-94, -88.6, 40, 52, top - 0.8, 3.2],
      [-109, -101, -20, -6, rear - 0.8, 3],
      [-110, -102, 14, 26, rear - 0.8, 2.6],
      [-104, -96, 58, 70, rear - 0.8, 3.4],
    ])
      block(out, 'concrete', x0, x1, z0, z1, y0, y0 + h, colors.concrete);
}
/** Facade frame of a-b that looks toward the point `to`. */
function facadeTo(a, b, to) {
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if ((to[0] - a[0]) * F.normal[0] + (to[1] - a[1]) * F.normal[1] > 0) return { ...F, length };
  return { ...facade(b, [a[0] - b[0], a[1] - b[1]]), length };
}
function clubDeck(out, lod) {
  const edgeLine = [
    [-68.3, 75.3],
    [-82.6, 41],
    [-82.8, -42],
    [-68.3, -75.9],
  ];
  const rearLine = [
    [-76.2, 78.6],
    [-89.7, 42.3],
    [-89.6, -43.2],
    [-76.3, -79.2],
  ];
  const { clubFrontM: y0, clubSlope: slope } = plan.west;
  const D = [0, 1, 2].map((i) =>
    deck('club' + i, [edgeLine[i], edgeLine[i + 1], rearLine[i + 1], rearLine[i]], edgeLine[i], edgeLine[i + 1], y0, slope, 8, 'club'),
  );
  D.forEach((d, i) => {
    seats(out, d, lod);
    const [a, b] = [edgeLine[i], edgeLine[i + 1]];
    wallTo(out, 'detail', a, b, y0 - 1.2, y0 - 1.2, y0 + 0.55, y0 + 0.55, center, colors.white);
    if (lod === 0) return;
    face(out, 'concrete', [at(a, y0 - 1.2), at(b, y0 - 1.2), at(rearLine[i + 1], y0 - 0.6), at(rearLine[i], y0 - 0.6)], [0, -1, 0], colors.shade);
    if (lod >= 2 && i === 1) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.round(L / 12);
      for (let k = 1; k < n; k++) stair(out, { ...d, rows: 8 }, lerp(a, b, k / n), 0.6, d.depth - 0.6, 2);
    }
    if (lod >= 2 && i !== 1) seatText(out, d, i === 0 ? 'GATORS' : 'FLORIDA', a, b, lod);
  });
  // Triangular ends.
  for (const [a, b, s] of [
    [edgeLine[0], rearLine[0], 1],
    [edgeLine[3], rearLine[3], -1],
  ]) {
    const d = D[s === 1 ? 0 : 2];
    wallTo(out, 'concrete', a, b, y0 - 1.2, y0 - 0.6, d.y(a) + 0.55, d.y(b) + 0.9, [-75, s * 300], colors.pale);
  }
  // The glazed press level under the middle of the deck.
  const box = [
    [-79.4, 9.5],
    [-77.4, 4],
    [-77.4, -22],
    [-79.4, -27.5],
  ];
  const low = 20.4;
  if (lod >= 1) {
    cap(out, 'concrete', [...box, [-89.7, -27.5], [-89.7, 9.5]], 27, colors.pale);
    for (const [a, b] of [[[-89.7, 9.5], box[0]], ...pairs(box), [box[3], [-89.7, -27.5]]]) {
      const to = [0, (a[1] + b[1]) / 2 + (a[0] < -80 || b[0] < -80 ? (a[1] > 0 ? 400 : -400) : 0)];
      wallTo(out, 'detail', a, b, low, low, 23.6, 23.6, to, colors.white);
      wallTo(out, 'glass', a, b, 23.6, 23.6, 26.4, 26.4, to, colors.glazing);
      wallTo(out, 'detail', a, b, 26.4, 26.4, 27, 27, to, colors.white);
    }
  }
  // Struts at the two ends.
  if (lod >= 2)
    for (const s of [1, -1])
      beam(out, 'concrete', [-72.5, y0 - 1.1, s * 74], [-76.4, 27.6, s * 72.5], 0.9, 0.9, colors.pale);
}
// ---- Letters. Strokes in a box of width 1 and height 1, drawn as flat bars.
const strokes = {
  A: [[0, 0, 0.42, 1], [0.58, 1, 1, 0], [0.2, 0.33, 0.8, 0.33]],
  B: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.8, 0.95], [0.08, 0.52, 0.8, 0.52], [0.08, 0.05, 0.8, 0.05], [0.86, 0.55, 0.86, 0.92], [0.9, 0.08, 0.9, 0.48]],
  D: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.7, 0.95], [0.08, 0.05, 0.7, 0.05], [0.7, 0.95, 0.92, 0.7], [0.92, 0.72, 0.92, 0.28], [0.92, 0.3, 0.7, 0.05]],
  E: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.95, 0.95], [0.08, 0.52, 0.78, 0.52], [0.08, 0.05, 0.95, 0.05]],
  F: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.95, 0.95], [0.08, 0.52, 0.78, 0.52]],
  G: [[0.92, 0.95, 0.2, 0.95], [0.08, 0.85, 0.08, 0.15], [0.2, 0.05, 0.92, 0.05], [0.92, 0.05, 0.92, 0.48], [0.55, 0.48, 0.92, 0.48]],
  H: [[0.08, 0, 0.08, 1], [0.92, 0, 0.92, 1], [0.08, 0.52, 0.92, 0.52]],
  I: [[0.5, 0, 0.5, 1]],
  L: [[0.08, 0, 0.08, 1], [0.08, 0.05, 0.92, 0.05]],
  M: [[0.06, 0, 0.06, 1], [0.94, 0, 0.94, 1], [0.1, 1, 0.5, 0.35], [0.5, 0.35, 0.9, 1]],
  N: [[0.08, 0, 0.08, 1], [0.92, 0, 0.92, 1], [0.1, 1, 0.9, 0]],
  O: [[0.2, 0.95, 0.8, 0.95], [0.2, 0.05, 0.8, 0.05], [0.08, 0.12, 0.08, 0.88], [0.92, 0.12, 0.92, 0.88]],
  P: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.85, 0.95], [0.08, 0.45, 0.85, 0.45], [0.9, 0.48, 0.9, 0.92]],
  R: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.85, 0.95], [0.08, 0.48, 0.85, 0.48], [0.9, 0.5, 0.9, 0.92], [0.45, 0.46, 0.95, 0]],
  S: [[0.92, 0.95, 0.12, 0.95], [0.08, 0.9, 0.08, 0.55], [0.1, 0.52, 0.9, 0.52], [0.92, 0.48, 0.92, 0.1], [0.88, 0.05, 0.08, 0.05]],
  T: [[0.5, 0, 0.5, 1], [0, 0.95, 1, 0.95]],
  U: [[0.08, 0.1, 0.08, 1], [0.92, 0.1, 0.92, 1], [0.12, 0.05, 0.88, 0.05]],
  V: [[0, 1, 0.5, 0], [0.5, 0, 1, 1]],
  Y: [[0, 1, 0.5, 0.45], [0.5, 0.45, 1, 1], [0.5, 0, 0.5, 0.5]],
  '-': [[0.15, 0.48, 0.85, 0.48]],
};
const narrow = { I: 0.35, ' ': 0.62, '-': 0.7 };
function layout(word, height, wide) {
  const w = height * 0.74 * wide,
    gap = height * 0.24 * wide;
  let u = 0;
  const places = [...word].map((c) => {
    const width = w * (narrow[c] ?? 1);
    const at0 = u;
    u += width + gap;
    return { c, u: at0, width };
  });
  return { places, total: u - gap };
}
function text(out, F, word, middle, y0, height, weight, color, d, wide = 1) {
  const { places, total } = layout(word, height, wide);
  const thick = Math.max(weight * 1.6, height * 0.13);
  for (const { c, u, width } of places)
    for (const [x0, v0, x1, v1] of strokes[c] ?? []) {
      const a = [middle - total / 2 + u + x0 * width, y0 + v0 * height],
        b = [middle - total / 2 + u + x1 * width, y0 + v1 * height];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [(-(b[1] - a[1]) / L) * thick * 0.5, ((b[0] - a[0]) / L) * thick * 0.5];
      const P = [
        [a[0] - n[0], a[1] - n[1]],
        [b[0] - n[0], b[1] - n[1]],
        [b[0] + n[0], b[1] + n[1]],
        [a[0] + n[0], a[1] + n[1]],
      ];
      face(out, 'mark', P.map(([p, q]) => F.P(p, q, d)), [F.normal[0], 0, F.normal[1]], color);
    }
}
/** A word laid on the seats of a deck, read from the field. */
function seatText(out, D, word, a, b, lod) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const height = D.depth * 0.66;
  const { places, total } = layout(word, height, 0.86);
  const origin = add2(add2(a, along, (L - total) / 2), D.n, D.depth * 0.14);
  const lift = (D.depth / D.rows) * D.slope * (lod === 3 ? 0.9 : 1.8);
  for (const { c, u, width } of places)
    for (const [x0, v0, x1, v1] of strokes[c] ?? []) {
      const p = [u + x0 * width, v0 * height],
        q = [u + x1 * width, v1 * height];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = [(-(q[1] - p[1]) / l) * 0.36, ((q[0] - p[0]) / l) * 0.36];
      const at2 = ([r, s]) => {
        const g = add2(add2(origin, along, r), D.n, s);
        return at(g, D.y(g) + lift);
      };
      face(out, 'mark', [[p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]].map(at2), up, D.look === 'orange' ? colors.navy : colors.seatPink);
    }
}
// ---- Score boards, name band and light masts.
function boards(out, lod) {
  const north = plan.north,
    south = plan.south;
  // North board: screen to the field, white back with the name of the university to the street.
  {
    const F = facade([0, -106.4], [1, 0]);
    const [y0, y1] = [north.boardFootM, north.boardTopM];
    fbox(out, 'detail', F, -10.8, 10.8, y0, y1, -4.1, 0, colors.white, { bottom: true });
    quad4(out, 'mark', F.P(-10.4, y0 + 1.3, 0.05), F.P(10.4, y0 + 1.3, 0.05), F.P(10.4, y1 - 2, 0.05), F.P(-10.4, y1 - 2, 0.05), colors.screen);
    if (lod >= 1) quad4(out, 'mark', F.P(-10.4, y1 - 1.8, 0.05), F.P(10.4, y1 - 1.8, 0.05), F.P(10.4, y1 - 0.2, 0.05), F.P(-10.4, y1 - 0.2, 0.05), colors.boardBlue);
    if (lod >= 2) text(out, F, 'BEN HILL GRIFFIN STADIUM', 0, y1 - 1.5, 1, 0.09, colors.white, 0.1, 0.8);
    const B = facade([0, -110.5], [-1, 0]);
    if (lod >= 2) {
      text(out, B, 'UF', -6.1, y0 + 5.4, 3, 0.38, colors.letter, 0.06, 1.1);
      text(out, B, 'UNIVERSITY', 3.2, y0 + 7.1, 1.15, 0.1, colors.letter, 0.06, 0.95);
      text(out, B, 'FLORIDA', 3.2, y0 + 4.6, 1.95, 0.2, colors.letter, 0.06, 1.05);
      quad4(out, 'mark', B.P(-2.75, y0 + 4.8, 0.06), B.P(-2.6, y0 + 4.8, 0.06), B.P(-2.6, y0 + 8.3, 0.06), B.P(-2.75, y0 + 8.3, 0.06), colors.letterRed);
      for (const x of [-8, 0, 8]) block(out, 'steel', x - 0.35, x + 0.35, -108, -107.3, northRimY - 0.4, y0 + 0.1, colors.steel);
    } else if (lod === 1) {
      quad4(out, 'mark', B.P(-7.6, y0 + 5.2, 0.05), B.P(8, y0 + 5.2, 0.05), B.P(8, y0 + 7.6, 0.05), B.P(-7.6, y0 + 7.6, 0.05), colors.boardBlue);
      block(out, 'steel', -8, 8, -108, -107.4, northRimY - 0.4, y0 + 0.1, colors.steel);
    } else block(out, 'steel', -8, 8, -108, -107.4, northRimY - 1, y0 + 0.1, colors.steel);
    // The band with the name of the stadium on the rim.
    if (lod >= 1) {
      const N = facade([north.nameBandCenterX, -109.4], [-1, 0]);
      const half = north.nameBandWidthM / 2;
      const [b0, b1] = [north.nameBandFootM, north.nameBandTopM];
      fbox(out, 'detail', N, -half, half, b0, b1, -0.9, 0, colors.blue, { bottom: true });
      quad4(out, 'mark', N.P(-half + 1.3, b0 + 0.25, 0.05), N.P(half - 1.3, b0 + 0.25, 0.05), N.P(half - 1.3, b1 - 0.25, 0.05), N.P(-half + 1.3, b1 - 0.25, 0.05), colors.white);
      if (lod >= 2) text(out, N, 'BEN HILL GRIFFIN STADIUM', 0, b0 + 0.75, b1 - b0 - 1.5, 0.2, colors.letter, 0.1, 1.05);
    }
  }
  // South board: a long white casing on steel trusses over the gravel roof.
  {
    const F = facade([0, 113.4], [-1, 0]);
    const [y0, y1] = [south.boardFootM, south.boardTopM];
    fbox(out, 'detail', F, -20.85, 20.85, y0, y1, -3.1, 0, colors.white, { bottom: true });
    quad4(out, 'mark', F.P(-20.3, y0 + 0.5, 0.05), F.P(20.3, y0 + 0.5, 0.05), F.P(20.3, y1 - 1.7, 0.05), F.P(-20.3, y1 - 1.7, 0.05), colors.screen);
    if (lod >= 1) quad4(out, 'mark', F.P(-20.3, y1 - 1.6, 0.05), F.P(20.3, y1 - 1.6, 0.05), F.P(20.3, y1 - 0.15, 0.05), F.P(-20.3, y1 - 0.15, 0.05), colors.letter);
    if (lod >= 2) text(out, F, 'BEN HILL GRIFFIN STADIUM', 0, y1 - 1.4, 1, 0.1, colors.white, 0.1, 1.3);
    const B = facade([0, 116.5], [1, 0]);
    if (lod >= 2) {
      text(out, B, 'UF', -8.6, y0 + 3.1, 3.4, 0.42, colors.letter, 0.06, 1.05);
      text(out, B, 'UNIVERSITY', 3, y0 + 5.2, 1.3, 0.12, colors.letter, 0.06, 1.05);
      text(out, B, 'FLORIDA', 3, y0 + 2.5, 2.2, 0.24, colors.letter, 0.06, 1.15);
      quad4(out, 'mark', B.P(-4.6, y0 + 2.7, 0.06), B.P(-4.4, y0 + 2.7, 0.06), B.P(-4.4, y0 + 6.6, 0.06), B.P(-4.6, y0 + 6.6, 0.06), colors.letterRed);
    } else if (lod === 1)
      quad4(out, 'mark', B.P(-10.6, y0 + 3, 0.05), B.P(9.4, y0 + 3, 0.05), B.P(9.4, y0 + 6.2, 0.05), B.P(-10.6, y0 + 6.2, 0.05), colors.boardBlue);
    const feet = lod === 0 ? [-18.5, 18.5] : lod === 1 ? [-18.5, 0, 18.5] : [-18.5, -11.1, -3.7, 3.7, 11.1, 18.5];
    for (const x of feet) {
      beam(out, 'steel', [x, south.roofM - 0.2, 114.9], [x, y0 + 0.1, 114.9], 0.5, 0.5, colors.steel);
      if (lod >= 1) beam(out, 'steel', [x, south.roofM - 0.1, 121], [x, y0 + 0.4, 116], 0.45, 0.45, colors.steel);
      if (lod >= 2) beam(out, 'steel', [x, south.roofM + 0.25, 114.9], [x, south.roofM + 0.25, 121], 0.35, 0.35, colors.steel);
    }
    if (lod >= 2)
      for (const z of [114.95, 120.9]) beam(out, 'steel', [-18.5, south.roofM + 0.6, z], [18.5, south.roofM + 0.6, z], 0.3, 0.3, colors.steel);
    if (lod >= 2) for (const x of [-9, 0, 9]) beam(out, 'steel', [x, y1 - 0.1, 115], [x, y1 + 6.5, 115], 0.16, 0.16, colors.steel);
  }
  // Light masts outside the east rim.
  if (lod >= 1)
    for (const z of plan.east.mastsZ) {
      const x = 93.4,
        top = plan.east.mastTopM;
      const foot = grade([x, z]) - 1.5;
      beam(out, 'steel', [x, foot, z], [x, top - 0.6, z], lod === 1 ? 0.8 : 0.55, lod === 1 ? 0.8 : 0.55, colors.lamp);
      const F = facade([x - 0.35, z], [0, -1]);
      if (lod === 1) fbox(out, 'steel', F, -2.2, 2.2, top - 5.4, top, -0.25, 0.1, colors.lamp, { bottom: true });
      else
        for (let i = 0; i < 5; i++) {
          const y = top - 5.3 + i * 1.15;
          fbox(out, 'steel', F, -2.2, 2.2, y, y + 0.16, -0.12, 0.12, colors.steel, { bottom: true });
          for (const u of lod === 2 ? [-1.35, 1.35] : [-1.75, -0.7, 0.7, 1.75])
            fbox(out, 'steel', F, u - (lod === 2 ? 0.7 : 0.36), u + (lod === 2 ? 0.7 : 0.36), y + 0.16, y + 0.8, -0.1, 0.38, colors.lamp, { bottom: true });
        }
    }
}
function grassAndField(out, lod) {
  const x = plan.dimensions.pitchWidthM / 2,
    z = plan.dimensions.pitchLengthM / 2;
  const inner = [
    [-33.6, -56.7],
    [-28, -61.6],
    [28, -61.6],
    [33.6, -56.7],
    [33.6, 59.3],
    [25.4, 66.9],
    [-25.4, 66.9],
    [-33.6, 59.3],
  ];
  cap(out, 'turf', inner, turfY - 0.01, colors.turfVerge);
  if (lod >= 1) patch(out, 'concrete', -25.4, 25.4, 62.7, 66.9, turfY + 0.03, colors.shade);
  for (let i = 0; i < 20; i++) {
    const a = -z + (z * i) / 10,
      b = -z + (z * (i + 1)) / 10;
    if (lod === 0 && i % 2) continue;
    patch(out, 'turf', -x, x, a, lod === 0 ? b + z / 10 : b, turfY, i % 2 ? colors.turfA : colors.turfB);
  }
  for (const side of [-1, 1]) {
    const poleZ = side * (z + 1.2);
    beam(out, 'steel', [0, 0.02, poleZ + side * 1.2], [0, 3.1, poleZ], 0.21, 0.23, colors.goal);
    if (lod === 0) continue;
    beam(out, 'steel', [-2.83, 3.1, poleZ], [2.83, 3.1, poleZ], 0.13, 0.14, colors.goal);
    for (const u of [-2.83, 2.83])
      beam(out, 'steel', [u, 3.1, poleZ], [u, 12.2, poleZ], 0.13, 0.16, colors.goal);
  }
  if (lod === 0) return;
  const line = turfY + 0.035;
  const goal = z - 9.144;
  // A white line round the field, then the goal lines and one line each five yards.
  for (const s of [-1, 1]) {
    patch(out, 'mark', s > 0 ? x : -x - 0.3, s > 0 ? x + 0.3 : -x, -z - 0.3, z + 0.3, line, colors.ink);
    patch(out, 'mark', -x, x, s > 0 ? z : -z - 0.3, s > 0 ? z + 0.3 : -z, line, colors.ink);
  }
  for (let i = 0; i <= 20; i++) {
    const Z = -goal + (goal * i) / 10;
    const width = i === 0 || i === 20 ? 0.12 : 0.07;
    patch(out, 'mark', -x, x, Z - width, Z + width, line, colors.ink);
  }
  if (lod < 2) return;
  for (let i = 1; i < 100; i++) {
    if (i % 5 === 0 || (lod === 2 && i % 2)) continue;
    const Z = -goal + i * 0.9144;
    for (const X of [-6.11, 6.11]) patch(out, 'mark', X - 0.3, X + 0.3, Z - 0.06, Z + 0.06, line, colors.ink);
  }
  // Yard numbers, read from the near side line, and the words in the end zones.
  const flat = (cx, cz, dir, axis) => ({
    normal: [0, 0],
    P: (u, v, d) => (axis === 'x' ? [cx + dir * u, line + 0.035 + d, cz - dir * v] : [cx + dir * v, line + 0.035 + d, cz + dir * u]),
  });
  const lay = (F, word, height, wide, color) => {
    const { places, total } = layout(word, height, wide);
    for (const { c, u, width } of places)
      for (const [x0, v0, x1, v1] of strokes[c] ?? digits[c] ?? []) {
        const a = [u - total / 2 + x0 * width, (v0 - 0.5) * height],
          b = [u - total / 2 + x1 * width, (v1 - 0.5) * height];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          thick = height * 0.17,
          n = [(-(b[1] - a[1]) / L) * thick * 0.5, ((b[0] - a[0]) / L) * thick * 0.5];
        face(out, 'mark', [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]].map(([p, q]) => F.P(p, q, 0)), up, color);
      }
  };
  for (let i = 1; i < 10; i++) {
    const Z = -goal + i * 9.144;
    const number = String(i <= 5 ? i * 10 : 100 - i * 10);
    for (const s of [-1, 1]) lay(flat(s * 15.5, Z, s, 'z'), number, 1.83, 0.85, colors.ink);
  }
  for (const s of [-1, 1]) lay(flat(0, s * (z - 4.57), s, 'x'), s > 0 ? 'FLORIDA' : 'GATORS', 4.6, 1.15, colors.letter);
}
const digits = {
  0: strokes.O,
  1: [[0.5, 0, 0.5, 1]],
  2: [[0.08, 0.95, 0.9, 0.95], [0.92, 0.9, 0.92, 0.55], [0.1, 0.52, 0.9, 0.52], [0.08, 0.48, 0.08, 0.1], [0.08, 0.05, 0.92, 0.05]],
  3: [[0.08, 0.95, 0.9, 0.95], [0.92, 0.05, 0.92, 0.95], [0.25, 0.52, 0.9, 0.52], [0.08, 0.05, 0.9, 0.05]],
  4: [[0.1, 0.4, 0.1, 1], [0.1, 0.42, 0.95, 0.42], [0.75, 0, 0.75, 1]],
  5: strokes.S,
};

function build(out, lod) {
  grassAndField(out, lod);
  for (const D of Object.values(decks)) seats(out, D, lod);
  entrances(out, lod);
  walls(out, lod);
  northSide(out, lod);
  ramps(out, lod);
  shopsAtGate(out, lod);
  southSide(out, lod);
  westBuilding(out, lod);
  boards(out, lod);
  if (lod >= 2) seatText(out, decks.terrace, 'GATORS', [-35, -78.1], [35, -78.1], lod);
}
// The orange bands lie on the concrete faces of the decks.
const bands = { over: ['trim'] };
export const skyline = layered(
  outward((out) => build(out, 0), { maxTriangles: 1000, bowl: true, ground: ['bleacher', 'mark'] }),
  bands,
);
export const district = layered(
  outward((out) => build(out, 1), { maxTriangles: 4000, bowl: true, ground: ['bleacher', 'mark'] }),
  bands,
);
export const street = layered(
  outward((out) => build(out, 2), { maxTriangles: 16000, bowl: true, ground: ['bleacher', 'mark'] }),
  bands,
);
export const closeup = layered(
  outward((out) => build(out, 3), { bowl: true, ground: ['bleacher', 'mark'] }),
  bands,
);
const recipe = 'ben-hill-griffin-stadium-model.mjs';
const camera = [207, 132, -207],
  lookAt = [-13, 13, 0];
// Two meters outside the field wall, under the lowest rows, so that no ground covers them.
const cutout = [
  [-35.6, -57.6],
  [-28.8, -63.6],
  [28.8, -63.6],
  [35.6, -57.6],
  [35.6, 60.2],
  [26.2, 68.9],
  [-26.2, 68.9],
  [-35.6, 60.2],
];
export const model = {
  id: plan.model,
  key: plan.model,
  cell: plan.cell,
  recipe,
  title: plan.title,
  wikidataId: plan.wikidataId,
  category: 'stadium',
  surfaces,
  build: closeup,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'mapped-footprint',
  groundContactBasis: frame.terrainContact.basis,
  brief:
    'Ben Hill Griffin Stadium: the sunken grass field, bleachers with orange stairs and entrances, the raised north deck over orange seats, the west building with two bands of glass, two score boards, light masts and round ramps.',
  camera,
  lookAt,
  sunDirection: [-53, 59, 42],
  mediumFiContext: {
    scale: 1.95,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  groundCutout: {
    outline: cutout,
    minHeight: -0.24,
    basis: 'Restricts any raised surrounding ground to the native open playing bowl.',
  },
  embeddedCanonicalGraphs: [...new Set(Object.values(surfaces).flatMap((s) => s.graph ?? []))],
  recipeDependencies: [
    'place-recipe-kit.mjs',
    'montreal-museum-pavilion-geometry.mjs',
    'authored-structure-mesh.mjs',
    'polygon-triangulation.mjs',
    'layered-faces.mjs',
  ],
  sourceDocuments: plan.requiredSourceDocuments,
  progressLedger: 'qualla-004.PROGRESS.md',
  qaCameras: [
    { name: 'documented-bowl-and-northern-spiral-entry', position: camera, lookAt },
    { name: 'west-skybox-and-south-concourse', position: [-174, 71, 134], lookAt: [-26, 18, 0] },
    {
      name: 'north-sunshine-seats-from-playing-field',
      position: [28, 10, 54],
      lookAt: [-13, 18, -48],
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'ben-hill-griffin-stadium-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: 'content/worldgen/source/places/' + plan.cell + '/' + plan.model + '/models/' + recipe,
    level: 'skyline',
    export: 'skyline',
    errorMeters: 1.6,
    surfaces,
    authoredLevels: {
      district: { export: 'district', errorMeters: 0.7, surfaces },
      street: { export: 'street', errorMeters: 0.34, surfaces },
      closeup: { export: 'closeup', errorMeters: 0.12, surfaces },
    },
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry based on public-domain photography, native ODbL features and USDA/USGS open geospatial data.',
};

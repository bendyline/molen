/** Utah State Capitol: granite temple fronts, 52 free columns and a dark ribbed dome on a colonnaded drum. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.89 },
  carved: { slot: 'trim', graph: 'stone_limestone', roughness: 0.78 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.62, metallic: 0.2 },
  flat: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#4a555e', name: 'Dark exterior glazing', roughness: 0.39 },
};
const stone = rgb('d5d2c9');
const shaded = rgb('c6c3ba');
const rough = rgb('c3bfb5');
const crisp = rgb('dedbd2');
const roofing = rgb('a9a8a2');
const pane = rgb('56626c');
const bar = rgb('d3d0c6');
const metal = rgb('6e6b63');
const rib = rgb('504e49');
const crown = rgb('45443f');
const gold = rgb('cfa347');
const steps = rgb('cdc8bc');

// Meters: x east, z south, both from the mapped anchor. The plan is mirrored about CX.
const CX = -1.5;
const FOOT = -4;
const FLOOR = 7.3;
const CAPITAL = 19.5;
const CORNICE = 22.7;
const DECK = 23.1;
const RAIL = 25.4;
const DOME = [-1.8, -5.3];

/** Half outlines, from the south around to the north; the other half is their mirror image. */
const half = (points) => [
  ...points.map(([u, z]) => [CX + u, z]),
  ...points.map(([u, z]) => [CX - u, z]).reverse(),
];
const podium = half([
  [16.8, 24.7],
  [16.8, 19.7],
  [59.75, 19.7],
  [59.75, 11.4],
  [62.4, 11.4],
  [62.4, -21.1],
  [59.75, -21.1],
  [59.75, -29.7],
  [18.7, -29.7],
  [18.7, -42.4],
  [12.4, -42.4],
  [12.4, -42.9],
]);
const lintel = half([
  [16.3, 24.05],
  [16.3, 18.95],
  [59.1, 18.95],
  [59.1, 11.6],
  [61.85, 11.6],
  [61.85, -21.3],
  [59.1, -21.3],
  [59.1, -29.35],
  [18.35, -29.35],
  [18.35, -42.05],
  [12.3, -42.05],
  [12.3, -42.5],
]);

/** Moves every side of a right-angled outline outwards by `d`. */
function grown(ring, d) {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[(i + 1) % ring.length];
    const out = [a, b].map((q, k) => {
      const [dx, dz] = k ? [q[0] - p[0], q[1] - p[1]] : [p[0] - q[0], p[1] - q[1]];
      const l = Math.hypot(dx, dz);
      return [-dz / l, dx / l];
    });
    return [p[0] + (out[0][0] + out[1][0]) * d, p[1] + (out[0][1] + out[1][1]) * d];
  });
}
function plate(out, slot, ring, y, up, color) {
  const faces = earcut(ring.flat());
  for (let i = 0; i < faces.length; i += 3) {
    const pts = faces.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]);
    if (normalFor(...pts)[1] * up < 0) pts.reverse();
    out.addTriangle(slot, 'palette:#ffffff', pts, normalFor(...pts), pts.map((p) => [p[0], p[2]]), color);
  }
}
/** Upright band around an outline, with the ledge that joins it to a band `step` further in. */
function band(out, slot, ring, y0, y1, color) {
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    quad(
      out,
      slot,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l],
      color,
    );
  }
}
function ledge(out, slot, inner, outer, y, up, color) {
  for (let i = 0; i < inner.length; i++) {
    const j = (i + 1) % inner.length;
    const pts = [inner[i], inner[j], outer[j], outer[i]].map((p) => [p[0], y, p[1]]);
    quad(out, slot, up * normalFor(...pts.slice(0, 3))[1] > 0 ? pts : pts.reverse(), [0, up, 0], color);
  }
}

/** A straight front: s runs along it, o outwards from it. */
const front = (x, z, [sx, sz], [ox, oz]) => (s, y, o) => [x + sx * s + ox * o, y, z + sz * s + oz * o];
function block(out, slot, f, [s0, s1], [y0, y1], [o0, o1], color) {
  const [a, b] = [f(s0, y0, o0), f(s1, y1, o1)];
  box(out, slot, a.map((v, i) => Math.min(v, b[i])), a.map((v, i) => Math.max(v, b[i])), color);
}
const normalOf = (f) => {
  const [a, b] = [f(0, 0, 0), f(0, 0, 1)];
  return a.map((v, i) => b[i] - v);
};
function pane4(out, slot, f, [s0, s1], [y0, y1], o, color) {
  quad(out, slot, [f(s0, y0, o), f(s1, y0, o), f(s1, y1, o), f(s0, y1, o)], normalOf(f), color);
}
function windowAt(out, tier, f, s, [y0, y1], width) {
  const w = width / 2;
  pane4(out, 'glass', f, [s - w, s + w], [y0, y1], 0.05, pane);
  if (tier < 2) return;
  if (tier < 3) return pane4(out, 'carved', f, [s - w - 0.15, s + w + 0.15], [y0 - 0.22, y0], 0.08, crisp);
  block(out, 'carved', f, [s - w - 0.18, s + w + 0.18], [y0 - 0.22, y0], [0, 0.2], crisp);
  pane4(out, 'carved', f, [s - 0.04, s + 0.04], [y0, y1], 0.09, bar);
  pane4(out, 'carved', f, [s - w, s + w], [(y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05], 0.1, bar);
  for (const e of [-1, 1]) pane4(out, 'carved', f, [s + e * w - 0.07, s + e * w + 0.07], [y0, y1], 0.09, bar);
}
const storeys = [
  [7.75, 10.8],
  [12.7, 15.5],
  [17, 19.2],
];
function windowBay(out, tier, f, s, width = 2.2, from = 0) {
  for (const y of storeys.slice(from)) windowAt(out, tier, f, s, y, width);
}
function cellarWindow(out, tier, f, s) {
  windowAt(out, Math.min(tier, 2), f, s, [3.7, 6.2], 1.7);
}

/** Ring of quads between two circles about a center. */
function drumBand(out, slot, [cx, cz], sides, [y0, r0], [y1, r1], color, turn = 0) {
  for (let i = 0; i < sides; i++) {
    const [a, b] = [i, i + 1].map((k) => turn + (k / sides) * Math.PI * 2);
    const p = (t, y, r) => [cx + Math.sin(t) * r, y, cz + Math.cos(t) * r];
    const pts = [p(a, y0, r0), p(b, y0, r0), p(b, y1, r1), p(a, y1, r1)];
    const m = (a + b) / 2;
    const slope = Math.hypot(y1 - y0, r0 - r1) || 1;
    const n = [(Math.sin(m) * (y1 - y0)) / slope, (r0 - r1) / slope, (Math.cos(m) * (y1 - y0)) / slope];
    quad(out, slot, pts, n, color);
  }
}
/** Column with a square plinth, a tapering shaft and a flared capital under a square slab. */
function column(out, tier, x, z, y0, y1, r) {
  const at = [x, z];
  if (tier === 0) return drumBand(out, 'granite', at, 3, [y0, r * 1.05], [y1, r * 1.05], stone, 0.5);
  const head = r * 1.95;
  const foot = tier > 2 ? r * 0.75 : 0;
  const sides = [0, 4, 8, 14][tier];
  if (foot) {
    box(out, 'granite', [x - r * 1.35, y0, z - r * 1.35], [x + r * 1.35, y0 + foot * 0.5, z + r * 1.35], stone);
    drumBand(out, 'granite', at, sides, [y0 + foot * 0.5, r * 1.25], [y0 + foot, r], stone);
  }
  drumBand(out, 'granite', at, sides, [y0 + foot, r], [y1 - head, r * 0.86], stone);
  if (tier === 1)
    return drumBand(out, 'carved', at, 4, [y1 - head, r], [y1, r * 1.75], crisp, Math.PI / 4);
  drumBand(out, 'carved', at, sides, [y1 - head, r * 0.98], [y1 - head * 0.45, r * 1.12], crisp);
  drumBand(out, 'carved', at, sides, [y1 - head * 0.45, r * 1.02], [y1 - head * 0.12, r * 1.42], crisp);
  box(out, 'carved', [x - r * 1.35, y1 - head * 0.12, z - r * 1.35], [x + r * 1.35, y1, z + r * 1.35], crisp);
}
function pilaster(out, tier, f, s, width = 1.15) {
  const w = width / 2;
  if (tier < 2) {
    pane4(out, 'granite', f, [s - w, s + w], [FLOOR, CAPITAL], 0.3, stone);
    for (const e of [-1, 1]) {
      const [a, b] = [f(s + e * w, 0, 0), f(s, 0, 0)];
      const pts = [f(s + e * w, FLOOR, 0), f(s + e * w, FLOOR, 0.3), f(s + e * w, CAPITAL, 0.3), f(s + e * w, CAPITAL, 0)];
      const m = [a[0] - b[0], 0, a[2] - b[2]].map((v) => v / w);
      const facing = normalFor(...pts.slice(0, 3)).reduce((t, v, i) => t + v * m[i], 0) > 0;
      quad(out, 'granite', facing ? pts : pts.reverse(), m, stone);
    }
    return;
  }
  block(out, 'granite', f, [s - w, s + w], [FLOOR, CAPITAL - 1.3], [-0.1, 0.3], stone);
  block(out, 'granite', f, [s - w - 0.12, s + w + 0.12], [FLOOR, FLOOR + 0.55], [-0.1, 0.42], stone);
  block(out, 'carved', f, [s - w, s + w], [CAPITAL - 1.3, CAPITAL - 0.7], [-0.1, 0.38], crisp);
  block(out, 'carved', f, [s - w - 0.14, s + w + 0.14], [CAPITAL - 0.7, CAPITAL], [-0.1, 0.5], crisp);
}

/** Balustrade between two points of a front: plinth, rail, posts and balusters. */
function balustrade(out, tier, f, s0, s1, solid = [0, 0]) {
  const depth = [-0.75, -0.15];
  const [a, b] = [s0 + solid[0], s1 - solid[1]];
  if (tier < 2) return block(out, 'granite', f, [s0, s1], [DECK, RAIL], depth, stone);
  if (solid[0]) block(out, 'granite', f, [s0, a], [DECK, RAIL], depth, stone);
  if (solid[1]) block(out, 'granite', f, [b, s1], [DECK, RAIL], depth, stone);
  block(out, 'granite', f, [a, b], [DECK, 23.75], depth, stone);
  block(out, 'granite', f, [a, b], [25.05, RAIL], [-0.8, -0.1], stone);
  const bays = Math.max(1, Math.round((b - a) / 4.13));
  for (let i = 0; i < bays; i++) {
    const [p, q] = [a + ((b - a) * i) / bays, a + ((b - a) * (i + 1)) / bays];
    if (i) block(out, 'granite', f, [p - 0.45, p + 0.45], [23.75, 25.05], depth, stone);
    const n = Math.max(2, Math.round((q - p - 0.9) / (tier === 3 ? 0.42 : 1.2)));
    for (let k = 0; k < n; k++) {
      const s = p + 0.45 + ((q - p - 0.9) * (k + 0.5)) / n;
      const [lo, hi] = [f(s - 0.1, 23.75, -0.55), f(s + 0.1, 25.05, -0.35)];
      drumBand(out, 'carved', [(lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2], 4, [23.75, 0.16], [25.05, 0.13], crisp, Math.PI / 4);
    }
  }
}

/** Triangular pediment over a front, with the plain attic block that stands behind it. */
function pediment(out, tier, f, w, apex, [a0, a1], attic, top) {
  const n = normalOf(f);
  const edge = w + 0.95;
  const rise = apex - DECK;
  const thick = 0.75;
  const reach = a0 + 0.05;
  out.addTriangle(
    'granite',
    'palette:#ffffff',
    [f(-edge, DECK, -0.3), f(edge, DECK, -0.3), f(0, apex - 0.1, -0.3)],
    n,
    [[-edge, DECK], [edge, DECK], [0, apex]],
    shaded,
  );
  for (const e of [-1, 1]) {
    const [lo, hi, under] = [
      [e * edge, DECK],
      [0, apex],
      [e * (edge - (edge * thick) / rise), DECK],
    ];
    const low = [0, apex - thick];
    const face = [f(...lo, 0.85), f(...hi, 0.85), f(...low, 0.85), f(...under, 0.85)];
    quad(out, 'carved', face, n, crisp);
    const slope = normalFor(f(...lo, 0.85), f(...hi, 0.85), f(...hi, -reach));
    const up = slope[1] > 0 ? slope : slope.map((v) => -v);
    quad(out, 'flat', [f(...lo, 0.85), f(...hi, 0.85), f(...hi, -reach), f(...lo, -reach)], up, roofing);
    quad(out, 'carved', [f(...under, 0.85), f(...low, 0.85), f(...low, -0.3), f(...under, -0.3)], up.map((v) => -v), crisp);
  }
  block(out, 'granite', f, [-attic, attic], [DECK, top], [-a1, -a0], stone);
  if (tier > 1) block(out, 'carved', f, [-attic - 0.2, attic + 0.2], [top, top + 0.3], [-a1 - 0.2, -a0 + 0.2], crisp);
}

const SOUTH = front(CX, 0, [1, 0], [0, 1]);
const NORTH = front(CX, 0, [-1, 0], [0, -1]);
const EAST = front(CX, 0, [0, -1], [1, 0]);
const WEST = front(CX, 0, [0, 1], [-1, 0]);
const shift = (f, d, along = 0, flip = 1) => (s, y, o) => f(along + flip * s, y, d + o);

function body(out, tier) {
  // Rough granite basement down into the hill, and the floor on which the columns stand.
  band(out, 'ashlar', podium, FOOT, FLOOR, rough);
  plate(out, 'flat', podium, FLOOR, 1, shaded);
  if (tier > 1) {
    const lip = grown(podium, 0.2);
    band(out, 'carved', lip, FLOOR - 0.45, FLOOR, crisp);
    ledge(out, 'carved', podium, lip, FLOOR, 1, crisp);
    ledge(out, 'carved', podium, lip, FLOOR - 0.45, -1, crisp);
  }
  // Walls behind the colonnades, and the rooms of the three temple fronts.
  const wall = half([
    [16.3, 19.7],
    [16.3, 14.6],
    [54.9, 14.6],
    [54.9, 11.3],
    [57.6, 11.3],
    [57.6, -21],
    [54.9, -21],
    [54.9, -27.6],
    [59.1, -27.6],
    [59.1, -29.35],
    [18.35, -29.35],
    [18.35, -42.05],
    [12.3, -42.05],
    [12.3, -42.5],
  ]);
  band(out, 'granite', wall, FLOOR, CAPITAL, stone);
  for (const e of [-1, 1]) {
    const x = (a, b) => [CX + e * a, CX + e * b].sort((p, q) => p - q);
    const pier = ([u0, u1], [z0, z1]) => {
      const [x0, x1] = x(u0, u1);
      box(out, 'granite', [x0, FLOOR, z0], [x1, CAPITAL, z1], stone);
    };
    if (tier === 0) column(out, tier, CX + e * 58.3, 18.1, FLOOR, CAPITAL, 0.9);
    else pier([57.3, 59.1], [17.15, 18.95]);
    if (tier > 0) {
      pier([57.6, 60.2], [10.2, 11.3]);
      pier([57.6, 60.2], [-21, -19.9]);
    }
    for (let i = 0; i < 10; i++) column(out, tier, CX + e * (19 + i * 4.13), 18.2, FLOOR, CAPITAL, 0.68);
    for (let i = 0; i < 4; i++) column(out, tier, CX + e * (2.17 + i * 4.34), 23.3, FLOOR, CAPITAL, 0.68);
    for (const z of tier ? [15.4, 13, -23.3, -25.8] : []) column(out, tier, CX + e * 58.35, z, FLOOR, CAPITAL, 0.68);
    for (let i = 0; i < 8; i++) column(out, tier, CX + e * 61.1, 10.25 - i * 4.31, FLOOR, CAPITAL, 0.68);
  }

  // Entablature and cornice carry around the whole building.
  if (tier === 0) {
    band(out, 'granite', lintel, CAPITAL, DECK, stone);
    plate(out, 'flat', lintel, DECK, 1, roofing);
    return;
  }
  band(out, 'granite', lintel, CAPITAL, CORNICE, stone);
  plate(out, 'granite', lintel, CAPITAL, -1, shaded);
  const eaves = grown(lintel, 0.95);
  band(out, 'carved', eaves, CORNICE, DECK, crisp);
  ledge(out, 'carved', lintel, eaves, CORNICE, -1, shaded);
  plate(out, 'flat', eaves, DECK, 1, roofing);
  if (tier > 1) {
    const mid = grown(lintel, 0.15);
    band(out, 'carved', mid, 20.75, 20.95, crisp);
    ledge(out, 'carved', lintel, mid, 20.95, 1, crisp);
    ledge(out, 'carved', lintel, mid, 20.75, -1, crisp);
    const teeth = grown(lintel, 0.4);
    band(out, 'carved', teeth, CORNICE - 0.35, CORNICE, crisp);
    ledge(out, 'carved', lintel, teeth, CORNICE - 0.35, -1, shaded);
  }
}

function windows(out, tier) {
  if (tier === 0) {
    // One dim field behind each colonnade stands for its windows.
    const dim = (f, s, d) => pane4(out, 'glass', shift(f, d), s, [7.75, 19.2], 0.05, rgb('8b8f90'));
    for (const e of [-1, 1]) {
      const wide = (a, b) => [e * a, e * b].sort((p, q) => p - q);
      dim(SOUTH, wide(17.5, 54.5), 14.6);
      dim(NORTH, wide(20, 58), 29.35);
      dim(e > 0 ? EAST : WEST, wide(20.5, -11), 57.6);
    }
    dim(SOUTH, [-15.5, 15.5], 19.7);
    return dim(NORTH, [-11, 11], 42.5);
  }
  const wing = shift(SOUTH, 14.6);
  const porch = shift(SOUTH, 19.7);
  const low = shift(SOUTH, 19.7);
  for (const e of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const s = e * (19 + (i + 0.5) * 4.13);
      windowBay(out, tier, wing, s);
      cellarWindow(out, tier, low, s);
    }
  for (let i = -3; i <= 3; i++) {
    const s = i * 4.34;
    if (Math.abs(i) > 1) windowBay(out, tier, porch, s);
    else {
      windowBay(out, tier, porch, s, 2.2, 1);
      windowAt(out, Math.min(tier, 2), porch, s, [7.35, 11.2], 2.4);
    }
  }
  for (const f of [EAST, WEST]) {
    const turn = f === EAST ? 1 : -1;
    const recess = shift(f, 57.6);
    const base = shift(f, 62.4);
    for (let i = 0; i < 7; i++) {
      const s = turn * (-8.1 + i * 4.31);
      windowBay(out, tier, recess, s);
      cellarWindow(out, tier, base, s);
    }
    for (const z of [13, -24.5]) windowBay(out, tier, shift(f, 54.9), turn * -z, 1.8);
  }
  // The north side has pilasters instead of free columns.
  const back = shift(NORTH, 29.35);
  const porchN = shift(NORTH, 42.5);
  const corner = shift(NORTH, 42.05);
  const lowN = shift(NORTH, 29.7);
  for (const e of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const s = e * (21.4 + (i + 0.5) * 4.1);
      windowBay(out, tier, back, s, 1.9);
      cellarWindow(out, tier, lowN, s);
      pilaster(out, tier, back, e * (21.4 + (i + 1) * 4.1));
    }
    windowBay(out, tier, corner, e * 15.3, 1.9);
    pilaster(out, tier, corner, e * 17.75);
    const side = shift(e > 0 ? EAST : WEST, 18.35);
    const dir = e > 0 ? 1 : -1;
    for (let i = 0; i < 3; i++) {
      windowBay(out, tier, side, dir * (32 + i * 3.7), 1.9);
      cellarWindow(out, tier, shift(e > 0 ? EAST : WEST, 18.7), dir * (32 + i * 3.7));
    }
    for (let i = 0; i < 4; i++) pilaster(out, tier, side, dir * (30.2 + i * 3.7), 1);
  }
  for (let i = -3; i <= 3; i++) {
    pilaster(out, tier, porchN, i * 3.85);
    if (i === 3) break;
    windowBay(out, tier, porchN, (i + 0.5) * 3.85, 1.8);
    const door = i > -3 && i < 2;
    const base = shift(NORTH, 42.9);
    windowAt(out, Math.min(tier, 2), base, (i + 0.5) * 3.85, door ? [0.4, 5.2] : [3.7, 6.2], door ? 2.1 : 1.7);
  }
}

function roofs(out, tier) {
  if (tier === 0) return fronts(out, tier);
  const s = shift(SOUTH, 18.95);
  const n = shift(NORTH, 29.35);
  for (const e of [-1, 1]) {
    // The ends over the corner piers are solid stone.
    const run = (f, a, b, solid) => balustrade(out, tier, f, Math.min(a, b), Math.max(a, b), solid);
    run(s, e * 16.9, e * 59.1, e > 0 ? [0, 3.2] : [3.2, 0]);
    run(n, e * 18.5, e * 58.5, e > 0 ? [0, 3.2] : [3.2, 0]);
    run(shift(NORTH, 42.05), e * 13.5, e * 18.35, e > 0 ? [0, 1.6] : [1.6, 0]);
    const f = e > 0 ? EAST : WEST;
    const side = shift(f, 59.1);
    const span = (a, b, solid) => balustrade(out, tier, side, Math.min(a, b), Math.max(a, b), solid);
    span(e * -18.2, e * -12.5, e > 0 ? [1.6, 0] : [0, 1.6]);
    span(e * 21.6, e * 29.3, e > 0 ? [0, 1.6] : [1.6, 0]);
  }
  // Raised roofs over the wings, hidden from the street by the balustrades.
  for (const e of [-1, 1])
    for (const [u0, u1, z0, z1, y] of [
      [17, 39.2, -22, 12, 26.4],
      [39.2, 50, -16, 6, 25.9],
    ]) {
      const [x0, x1] = [CX + e * u0, CX + e * u1].sort((a, b) => a - b);
      box(out, 'flat', [x0, DECK, z0], [x1, y, z1], roofing);
    }
  box(out, 'flat', [CX - 7.2, DECK, -36], [CX + 7.2, 26.6, -21], roofing);
  fronts(out, tier);
}

function fronts(out, tier) {
  if (tier === 0) band(out, 'granite', grown(lintel, -0.15), DECK, RAIL, stone);
  pediment(out, tier, shift(SOUTH, 24.05), 16.3, 28.7, [4.6, 12.7], 16.8, 28.1);
  pediment(out, tier, shift(NORTH, 42.5), 12.3, 27.3, [3.2, 7.5], 13.4, 26.8);
  for (const f of [EAST, WEST])
    pediment(out, tier, shift(f, 61.85, f === EAST ? 4.85 : -4.85), 16.45, 28.7, [4.4, 11.8], 15.4, 26.6);
}

/** Square base, colonnaded drum, windowed attic drum, ribbed dome and lantern. */
function rotunda(out, tier) {
  const sides = [12, 20, 32, 48][tier];
  const turn = Math.PI / sides;
  const ring = (slot, a, b, color, k = sides) => drumBand(out, slot, DOME, k, a, b, color, turn);
  box(out, 'granite', [CX - 16.3, DECK, -21.3], [CX + 16.3, 29.5, 11.4], stone);
  if (tier > 1) box(out, 'carved', [CX - 16.7, 29.5, -21.7], [CX + 16.7, 30, 11.8], crisp);
  const plinth = tier > 1 ? 30 : 29.5;
  ring('granite', [plinth, 14.75], [tier ? 33.6 : 34.2, tier ? 14.5 : 14.8], stone);
  if (tier > 0) ring('carved', [33.6, 14.8], [34.2, 14.8], crisp);
  ring('carved', [34.2, 14.8], [34.2001, 10.2], shaded);
  ring('granite', [34.2, 10.3], [42.8, 10.3], stone);
  const count = tier === 0 ? 10 : 24;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * Math.PI * 2;
    column(out, tier, DOME[0] + Math.sin(a) * 12.6, DOME[1] + Math.cos(a) * 12.6, 34.2, 42.8, tier ? 0.5 : 0.62);
  }
  const radial = (a, r) =>
    front(DOME[0] + Math.sin(a) * r, DOME[1] + Math.cos(a) * r, [Math.cos(a), -Math.sin(a)], [Math.sin(a), Math.cos(a)]);
  const cut = (r) => r * Math.cos(Math.PI / sides);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    if (tier === 0) continue;
    const f = radial(a, cut(10.3));
    if (i % 2 === 0) {
      pane4(out, 'glass', f, [-0.8, 0.8], [35.4, 40.2], 0.09, pane);
      if (tier > 1) {
        const arch = Array.from({ length: 5 }, (_, k) => [0.8 * Math.cos((k * Math.PI) / 4), 40.2 + 0.8 * Math.sin((k * Math.PI) / 4)]);
        for (let k = 1; k < 4; k++) {
          const pts = [arch[0], arch[k], arch[k + 1]].map(([s, y]) => f(s, y, 0.09));
          out.addTriangle('glass', 'palette:#ffffff', pts, normalOf(f), [[0, 0], [1, 0], [1, 1]], pane);
        }
        for (const s of [-1.05, 1.05]) pane4(out, 'carved', f, [s - 0.18, s + 0.18], [34.9, 41.2], 0.13, crisp);
        pane4(out, 'carved', f, [-0.04, 0.04], [35.4, 40.9], 0.14, bar);
      }
    }
    const g = radial(a, cut(10.9));
    pane4(out, 'glass', g, [-0.6, 0.6], [47.1, 49.1], 0.07, pane);
    if (tier > 2) {
      pane4(out, 'carved', g, [-0.04, 0.04], [47.1, 49.1], 0.11, bar);
      for (const s of [-1.35, 1.35]) pane4(out, 'carved', g, [s - 0.22, s + 0.22], [46.6, 50.1], 0.1, crisp);
    }
  }
  ring('granite', [42.8, 13.15], [44.3, 13.15], stone);
  if (tier > 0) {
    ring('granite', [42.8001, 10.3], [42.8, 13.15], shaded);
    ring('carved', [44.3, 13.15], [44.35, 13.95], shaded);
  }
  ring('carved', [44.35, 13.95], [44.8, 13.95], crisp);
  ring('flat', [44.8, 13.95], [44.8001, 10.9], roofing);
  if (tier > 1) {
    ring('granite', [44.8, 13], [45.1, 13], stone);
    ring('granite', [45.5, 13.05], [45.75, 13.05], stone);
    ring('granite', [45.75, 13.05], [45.7501, 12.6], stone);
    ring('granite', [45.5, 12.6], [45.5001, 13.05], stone);
    const posts = tier === 3 ? 120 : 60;
    for (let i = 0; i < posts; i++) {
      const a = (i / posts) * Math.PI * 2;
      const at = [DOME[0] + Math.sin(a) * 12.82, DOME[1] + Math.cos(a) * 12.82];
      drumBand(out, 'carved', at, 4, [44.8, i % 5 ? 0.13 : 0.42], [45.55, i % 5 ? 0.13 : 0.42], crisp, a + Math.PI / 4);
    }
  } else if (tier > 0) ring('granite', [44.8, 12.9], [45.7, 12.9], stone);
  ring('granite', [44.8, 10.9], [50.4, 10.9], stone);
  if (tier > 0) ring('carved', [50.4, 10.9], [50.45, 11.6], shaded);
  if (tier > 0) ring('carved', [50.45, 11.6], [50.95, 11.6], crisp);
  ring('carved', [50.95, 11.6], [51.6, 9.9], crisp);
  if (tier > 1)
    for (let i = 0; i < 24; i++) {
      // Upright scallops stand around the foot of the dome.
      const a = ((i + 0.5) / 24) * Math.PI * 2;
      const at = [DOME[0] + Math.sin(a) * 10.45, DOME[1] + Math.cos(a) * 10.45];
      drumBand(out, 'carved', at, 4, [51, 0.62], [51.9, 0.45], crisp, a + Math.PI / 4);
      drumBand(out, 'carved', at, 4, [51.9, 0.4], [53, 0.16], crisp, a + Math.PI / 4);
    }
  if (tier > 0) ring('carved', [51.3, 10.15], [52.1, 10.05], crisp);

  const levels = [3, 4, 8, 12][tier];
  const curve = (t) => {
    const a = t * 1.232;
    return [51.6 + 13.7 * Math.sin(a), 9.7 * Math.cos(a)];
  };
  for (let i = 0; i < levels; i++) ring('dome', curve(i / levels), curve((i + 1) / levels), metal);
  if (tier > 0)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const wide = 0.17;
      for (let k = 0; k < levels; k++) {
        const [p, q] = [curve(k / levels), curve((k + 1) / levels)];
        const point = (s, [y, r], lift) => radial(a, r)(s, y, lift);
        const narrow = (r) => wide * (0.45 + 0.55 * (r / 9.7));
        const face = [point(-narrow(p[1]), p, 0.13), point(narrow(p[1]), p, 0.13), point(narrow(q[1]), q, 0.13), point(-narrow(q[1]), q, 0.13)];
        quad(out, 'dome', face, normalFor(...face.slice(0, 3)), rib);
        if (tier < 3) continue;
        for (const e of [-1, 1]) {
          const flank = [point(e * narrow(p[1]), p, -0.05), point(e * narrow(p[1]), p, 0.13), point(e * narrow(q[1]), q, 0.13), point(e * narrow(q[1]), q, -0.05)];
          const m = normalFor(...flank.slice(0, 3));
          const outwards = m[0] * Math.cos(a) * e - m[2] * Math.sin(a) * e > 0;
          quad(out, 'dome', outwards ? flank : flank.reverse(), outwards ? m : m.map((v) => -v), rib);
        }
      }
    }
  // Dark deck, white lantern of small columns, dark cupola and gilded ball.
  const few = [5, 8, 12, 24][tier];
  const small = (slot, a, b, color) => drumBand(out, slot, DOME, few, a, b, color, Math.PI / few);
  if (tier === 0) {
    small('dome', [64.4, 3.3], [65.1, 2.6], crown);
    small('granite', [65.1, 1.7], [68.1, 1.7], stone);
    small('dome', [68.1, 2.05], [71.2, 0.5], crown);
    small('carved', [71.2, 0.5], [72.8, 0.1], gold);
    return;
  }
  small('dome', [64.1, 3.3], [64.5, 3.45], crown);
  small('dome', [64.5, 3.45], [64.5001, 0.6], crown);
  small('dome', [64.5, 2.95], [65.1, 2.75], crown);
  small('dome', [65.1, 2.75], [65.1001, 0.6], crown);
  drumBand(out, 'granite', DOME, 8, [65.1, 1.6], [68.1, 1.6], stone, Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const f = radial((i / 8) * Math.PI * 2, 1.6 * Math.cos(Math.PI / 8));
    pane4(out, 'glass', f, [-0.27, 0.27], [65.6, 67.3], 0.05, rgb('3c444b'));
    if (tier < 2) continue;
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const at = [DOME[0] + Math.sin(a) * 1.62, DOME[1] + Math.cos(a) * 1.62];
    drumBand(out, 'carved', at, tier === 3 ? 8 : 5, [65.1, 0.2], [68.1, 0.18], crisp);
  }
  // Rounded cap on a dark cornice, a short neck, and the ball.
  small('dome', [68.1, 0.8], [68.1001, 2.05], crown);
  const cap = [
    [68.1, 2.05],
    [68.6, 2],
    [68.9, 1.45],
    [69.7, 1.4],
    [70.4, 1.05],
    [70.9, 0.5],
    [71.7, 0.26],
  ];
  for (let i = 1; i < cap.length; i++) small('dome', cap[i - 1], cap[i], i === 3 || i === 4 ? metal : crown);
  small('carved', [71.6, 0.2], [71.95, 0.52], gold);
  small('carved', [71.95, 0.52], [72.4, 0.52], gold);
  small('carved', [72.4, 0.52], [72.8, 0.03], gold);
}

/** Broad south stair between two stone cheeks; a driveway arch opens in each cheek. */
function stair(out, tier) {
  const f = shift(SOUTH, 24.7);
  const [far, bottom] = [11.5, 2.4];
  const wide = 13;
  for (const e of [-1, 1]) {
    const s = [e * wide, e * 16].sort((a, b) => a - b);
    block(out, 'ashlar', f, s, [FOOT, FLOOR - 0.35], [0, 5.4], rough);
    if (tier > 0) block(out, 'carved', f, [s[0] - 0.12, s[1] + 0.12], [FLOOR - 0.35, FLOOR], [0, 5.55], crisp);
    if (tier > 0) block(out, 'ashlar', f, s, [FOOT, 5], [5.4, 9.2], rough);
    if (tier > 1) block(out, 'carved', f, [s[0] - 0.12, s[1] + 0.12], [5, 5.3], [5.55, 9.35], crisp);
    if (tier === 0) continue;
    const side = shift(e > 0 ? EAST : WEST, 16);
    const mid = e > 0 ? -27.4 : 27.4;
    const arch = [[-1.7, 0], [1.7, 0]];
    for (let k = 0; k <= 6; k++) arch.push([1.7 * Math.cos((k * Math.PI) / 6), 3.6 + 1.2 * Math.sin((k * Math.PI) / 6)]);
    for (let k = 1; k < arch.length - 1; k++) {
      const pts = [arch[0], arch[k], arch[k + 1]].map(([t, y]) => side(mid + t, y, 0.06));
      out.addTriangle('glass', 'palette:#ffffff', pts, normalOf(side), [[0, 0], [1, 0], [1, 1]], rgb('2b2f33'));
    }
  }
  const n = [1, 6, 15, 30][tier];
  const [run, rise] = [(far - 1) / n, (FLOOR - bottom) / n];
  if (tier === 0) {
    const slope = [f(-wide, bottom, far), f(wide, bottom, far), f(wide, FLOOR, 0), f(-wide, FLOOR, 0)];
    quad(out, 'carved', slope, normalFor(...slope.slice(0, 3)), steps);
  } else
    for (let i = 0; i < n; i++) {
      const [o, y] = [1 + i * run, FLOOR - (i + 1) * rise];
      pane4(out, 'carved', f, [-wide, wide], [y, y + rise], o, shaded);
      quad(out, 'carved', [f(-wide, y, o + run), f(wide, y, o + run), f(wide, y, o), f(-wide, y, o)], [0, 1, 0], steps);
    }
  // The top tread begins where the lip of the podium ends.
  const lip = tier > 1 ? 0.2 : 0;
  if (tier > 0) quad(out, 'carved', [f(-wide, FLOOR, 1), f(wide, FLOOR, 1), f(wide, FLOOR, lip), f(-wide, FLOOR, lip)], [0, 1, 0], steps);
  pane4(out, 'ashlar', f, [-wide, wide], [FOOT, bottom], far, rough);
  for (const e of [-1, 1]) {
    const g = shift(e > 0 ? EAST : WEST, wide);
    const at = (o) => (e > 0 ? -(24.7 + o) : 24.7 + o);
    pane4(out, 'ashlar', g, [at(9.2), at(far)].sort((a, b) => a - b), [FOOT, bottom], 0, rough);
  }
  if (tier < 3) return;
  const dark = rgb('3f3e3a');
  for (const s of [-6.5, 0, 6.5]) {
    const p = (o) => f(s, FLOOR - ((o - 1) / (far - 1)) * (FLOOR - bottom) + 0.95, o);
    tube(out, 'dome', p(1), p(far), 0.045, dark, 5);
    for (let i = 0; i <= 5; i++) {
      const q = p(1 + ((far - 1) * i) / 5);
      tube(out, 'dome', [q[0], q[1] - 1, q[2]], q, 0.04, dark, 5);
    }
  }
  for (const e of [-1, 1]) tube(out, 'dome', [CX + e * 43, 25.9, 8], [CX + e * 43, 32.3, 8], 0.06, rgb('8b8a86'), 6);
}

function build(out, tier) {
  body(out, tier);
  windows(out, tier);
  roofs(out, tier);
  rotunda(out, tier);
  stair(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 995 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 3990 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 15900 });
export const buildCloseup = outward((out) => build(out, 3));

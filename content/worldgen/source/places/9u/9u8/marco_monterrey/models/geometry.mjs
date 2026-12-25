/**
 * Exterior of the Museo de Arte Contemporáneo de Monterrey: plain terracotta walls with a stone
 * base, the entrance plaza cut into the northwest corner, its porch with violet columns, the wall
 * openings over the roof terrace and the tall block turned by 45 degrees. North side, west side and
 * plaza are measured in openly licensed photographs; the plan is the mapped outline. Units are
 * metres; y = 0 is the sidewalk at the plaza, +Z looks north to the cathedral, +X west to the
 * Macroplaza.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'concrete_plain', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.25 },
};

const red = rgb('b4573a');
const shade = rgb('8e3a2a');
const tall = rgb('a2452f');
const pale = rgb('d6cfc0');
const reveal = rgb('b9b3a4');
const coping = rgb('ddd6c8');
const plaza = rgb('c9c0ae');
const tread = rgb('aaa08c');
const violet = rgb('6a5bb5');
const dark = rgb('241f1f');
const pane = rgb('4c5a61');
const deck = rgb('a59b8d');
const pebble = rgb('8d8a84');

const HN = 16.35; // north block
const HW = 13.1; // west walls and galleries
const HT = 24.5; // turned block
const BASE = 2; // stone base
const LOW = -4;

const A = [19.9, 42.9];
const B = [19.8, 22.9];
const C = [40.2, 31.1];
const E = [-22.3, 42.8];
const W = [39.9, -40.8];
const S = [-48.2, -37.8];
const EAST = [-43.5, 19.6];
const TURNED = [
  [-22.2, 34.5],
  [-31.1, 43.4],
  [-42.3, 32.2],
  [-33.8, 23.7],
];

/** Convex polygon whose visible side looks toward `dir`. */
function face(out, slot, points, dir, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : [...points].reverse();
  const m = normalFor(p[0], p[1], p[2]);
  if (p.length === 4) quad(out, slot, p, m, color);
  else out.addConvexPolygon(slot, 'palette:#ffffff', p, m, (v) => [v[0], v[2]], color);
}
const flat = (out, slot, ring, y, color, up = 1) =>
  face(
    out,
    slot,
    ring.map(([x, z]) => [x, y, z]),
    [0, up, 0],
    color,
  );

/** Frame of an upright wall from `p` to `q`; `inside` is a point behind it. */
function plane(p, q, inside) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  let n = [u[1], -u[0]];
  if (n[0] * (inside[0] - p[0]) + n[1] * (inside[1] - p[1]) > 0) n = [-n[0], -n[1]];
  const at = (a, y, d = 0) => [p[0] + u[0] * a + n[0] * d, y, p[1] + u[1] * a + n[1] * d];
  return { l, u, n: [n[0], 0, n[1]], at };
}
const panel = (out, slot, w, a, b, y0, y1, d, color, back = false) =>
  face(
    out,
    slot,
    [w.at(a, y0, d), w.at(b, y0, d), w.at(b, y1, d), w.at(a, y1, d)],
    back ? w.n.map((v) => -v) : w.n,
    color,
  );

/** Wall with rectangular openings: { a, b, y0, y1, depth, back, side, frame }. */
function wall(out, w, y0, y1, holes, color, slot = 'stucco') {
  const steps = (values) => [...new Set(values)].sort((p, q) => p - q);
  const cuts = steps([0, w.l, ...holes.flatMap((h) => [h.a, h.b])]);
  const rows = steps([y0, y1, ...holes.flatMap((h) => [h.y0, h.y1])]).filter((v) => v >= y0 && v <= y1);
  // One grid over the whole wall, so that no panel corner lies on the edge of another panel.
  for (let i = 1; i < cuts.length; i++)
    for (let k = 1; k < rows.length; k++) {
      const x = (cuts[i - 1] + cuts[i]) / 2;
      const y = (rows[k - 1] + rows[k]) / 2;
      if (holes.some((h) => h.a < x && h.b > x && h.y0 < y && h.y1 > y)) continue;
      panel(out, slot, w, cuts[i - 1], cuts[i], rows[k - 1], rows[k], 0, color);
    }
  for (const h of holes) {
    const d = -h.depth;
    const side = h.side ?? color;
    const t = w.u.length ? [w.u[0], 0, w.u[1]] : [1, 0, 0];
    face(out, slot, [w.at(h.a, h.y0), w.at(h.a, h.y1), w.at(h.a, h.y1, d), w.at(h.a, h.y0, d)], t, side);
    face(
      out,
      slot,
      [w.at(h.b, h.y0), w.at(h.b, h.y1), w.at(h.b, h.y1, d), w.at(h.b, h.y0, d)],
      t.map((v) => -v),
      side,
    );
    face(out, slot, [w.at(h.a, h.y0), w.at(h.b, h.y0), w.at(h.b, h.y0, d), w.at(h.a, h.y0, d)], [0, 1, 0], side);
    face(out, slot, [w.at(h.a, h.y1), w.at(h.b, h.y1), w.at(h.b, h.y1, d), w.at(h.a, h.y1, d)], [0, -1, 0], side);
    if (h.back) panel(out, h.backSlot ?? 'glass', w, h.a, h.b, h.y0, h.y1, d, h.back);
    if (h.frame) {
      const f = 0.12;
      for (const [a, b, lo, hi] of [
        [h.a - f, h.a, h.y0 - f, h.y1 + f],
        [h.b, h.b + f, h.y0 - f, h.y1 + f],
        [h.a, h.b, h.y1, h.y1 + f],
        [h.a, h.b, h.y0 - f, h.y0],
      ])
        panel(out, 'stone', w, a, b, lo, hi, 0.04, h.frame);
    }
  }
}

/** Stone base with its rounded top edge, between two stations of a wall. */
function base(out, w, a, b, detail, color = pale) {
  panel(out, 'stone', w, a, b, LOW, BASE, 0.08, color);
  face(
    out,
    'stone',
    [w.at(a, BASE, 0.08), w.at(b, BASE, 0.08), w.at(b, BASE, -0.02), w.at(a, BASE, -0.02)],
    [0, 1, 0],
    color,
  );
  if (detail < 2) return;
  panel(out, 'stone', w, a, b, BASE - 0.22, BASE, 0.14, coping);
  face(
    out,
    'stone',
    [w.at(a, BASE, 0.14), w.at(b, BASE, 0.14), w.at(b, BASE + 0.02, -0.02), w.at(a, BASE + 0.02, -0.02)],
    [0, 1, 0],
    coping,
  );
}

/** Free-standing back and pale top of a parapet wall `t` thick. */
function parapet(out, w, a, b, floor, y, t = 0.5, color = red) {
  panel(out, 'stucco', w, a, b, floor, y, -t, color, true);
  face(
    out,
    'stone',
    [w.at(a, y, 0.05), w.at(b, y, 0.05), w.at(b, y, -t - 0.05), w.at(a, y, -t - 0.05)],
    [0, 1, 0],
    coping,
  );
}

function column(out, x, z, r, y0, y1, sides, color) {
  for (let i = 0; i < sides; i++) {
    const a = (2 * Math.PI * i) / sides;
    const b = (2 * Math.PI * (i + 1)) / sides;
    const p = [
      [x + Math.sin(a) * r, y0, z + Math.cos(a) * r],
      [x + Math.sin(b) * r, y0, z + Math.cos(b) * r],
      [x + Math.sin(b) * r, y1, z + Math.cos(b) * r],
      [x + Math.sin(a) * r, y1, z + Math.cos(a) * r],
    ];
    face(out, 'stucco', p, [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)], color);
  }
}

function northBlock(out, detail) {
  const mid = [0, 30];
  const north = plane(A, E, mid);
  const west = plane(A, [19.7, 18.3], mid);
  const slits = [
    [12.2, 13.8, 2.6, 12.1],
    [20.5, 22.1, 2.6, 12.1],
    [29.1, 30.9, 2.6, 12.1],
    [5.3, 7.9, 8, 11],
    [5.3, 7.4, 2, 4.8],
  ].map(([a, b, y0, y1], i) => ({
    a,
    b,
    y0,
    y1,
    depth: i < 3 ? 0.9 : 1.6,
    back: i < 3 ? reveal : pane,
    backSlot: i < 3 ? 'stone' : 'glass',
    side: reveal,
    frame: detail > 1 ? coping : null,
  }));
  wall(out, north, BASE, HN, detail > 0 ? slits : [], red);
  base(out, north, 0, north.l, detail);
  // Entrance side: eight openings of the upper gallery over the porch.
  const holes = [];
  const porch = { a: 4.3, b: 19.3, y0: 0.6, y1: 3.6, depth: 6.5, back: shade, backSlot: 'stucco', side: shade };
  if (detail > 0) holes.push(porch);
  if (detail > 0)
    for (let i = 0; i < 8; i++)
      holes.push({ a: 4.3 + i * 1.97, b: 5.7 + i * 1.97, y0: 7.55, y1: 10.25, depth: 1.7, back: dark, side: shade });
  wall(out, west, LOW, HN, holes, red);
  base(out, west, -0.1, 4.3, detail);
  if (detail > 0) {
    for (const u of [7.55, 11.5, 15.3]) {
      const p = west.at(u, 0, -0.65);
      column(out, p[0], p[2], 0.48, 0.6, 3.6, detail > 1 ? 16 : 8, violet);
    }
    panel(out, 'glass', west, 13, 19, 0.6, 3.2, -6.4, dark);
  }
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const a = 4.3 + i * 1.97;
      panel(out, 'stone', west, a, a + 1.4, 8.18, 8.3, -0.1, coping);
      for (let k = 0; k < 5; k++)
        panel(out, 'stucco', west, a + 0.05 + k * 0.3, a + 0.21 + k * 0.3, 7.55, 8.18, -0.1, red);
    }
  // Back and east side of the block over the lower roofs.
  const south = plane([19.7, 18.3], [-22.1, 18.3], mid);
  const east = plane(E, [-22.1, 18.3], mid);
  panel(out, 'stucco', south, 0, south.l, 7, HN, 0, red);
  panel(out, 'stucco', east, 0, east.l, LOW, HN, 0, red);
  flat(out, 'roof', [A, E, [-22.1, 18.3], [19.7, 18.3]], HN - 0.7, deck);
  for (const w of [north, west, south, east]) parapet(out, w, 0, w.l, HN - 0.7, HN);
}

function turnedBlock(out) {
  const mid = [-32.3, 33.5];
  for (let i = 0; i < 4; i++) {
    const w = plane(TURNED[i], TURNED[(i + 1) % 4], mid);
    panel(out, 'stucco', w, 0, w.l, LOW, HT, 0, tall);
    parapet(out, w, 0, w.l, HT - 0.7, HT, 0.5, tall);
  }
  flat(out, 'roof', TURNED, HT - 0.7, deck);
}

function westWalls(out, detail) {
  const mid = [0, 0];
  const slant = plane(B, C, [25, 10]);
  const west = plane(C, W, mid);
  // The corner walls stand free over a roof terrace, so their openings show the sky.
  const open = (a, b) => ({ a, b, y0: 8.7, y1: 11.8, depth: 0.55, side: shade });
  wall(out, slant, LOW, HW, detail > 0 ? [open(17.6, 20.3)] : [], red);
  const holes = detail > 0 ? [open(1.8, 4.9), open(15.6, 18.7)] : [];
  if (detail > 1)
    for (let i = 0; i < 5; i++)
      holes.push({ a: 20.6 + i * 2.2, b: 21.2 + i * 2.2, y0: 8.7, y1: 9.5, depth: 0.5, back: dark, side: shade });
  wall(out, west, LOW, HW, holes, red);
  base(out, slant, 1.2, slant.l + 0.1, detail);
  base(out, west, -0.1, west.l, detail);
  if (detail > 1) for (let i = 0; i < 28; i++) panel(out, 'glass', slant, 1.8 + i * 0.52, 2.12 + i * 0.52, 1.35, 1.55, 0.12, dark);
  if (detail > 0) {
    // Violet pillar and boxed window farther along the west side.
    const p = [west.at(32.4, 0, 0.7), west.at(34.2, 0, -0.1)];
    box(
      out,
      'stucco',
      [Math.min(p[0][0], p[1][0]), BASE, Math.min(p[0][2], p[1][2])],
      [Math.max(p[0][0], p[1][0]), 10.2, Math.max(p[0][2], p[1][2])],
      violet,
    );
    const q = [west.at(42, 0, 1), west.at(45, 0, -0.1)];
    const lo = [Math.min(q[0][0], q[1][0]), 9, Math.min(q[0][2], q[1][2])];
    const hi = [Math.max(q[0][0], q[1][0]), 11.8, Math.max(q[0][2], q[1][2])];
    box(out, 'stucco', lo, hi, red);
    panel(out, 'glass', west, 42.3, 44.7, 9.3, 11.5, 1.05, pane);
    // Letters of the name as one pale band.
    if (detail > 1) sign(out, west);
  }
  parapet(out, slant, 0, slant.l, 7.6, HW);
  parapet(out, west, 0, 20, 7.6, HW);
  parapet(out, west, 20, west.l, HW - 0.9, HW);
  // Terrace behind the two walls.
  flat(out, 'roof', [B, C, west.at(20, 0).filter((_, i) => i !== 1), [19.7, 11.1]], 7.6, pebble);
  const inner = plane(west.at(20, 0).filter((_, i) => i !== 1), [19.7, 11.1], [20, 0]);
  panel(out, 'stucco', inner, 0, inner.l, 7.6, HW, 0, red);
  const side = plane([19.7, 18.3], [19.7, 11.1], [0, 15]);
  panel(out, 'stucco', side, 0, side.l, 7.6, HW, 0, red);
}

/** The five letters of the name on the west wall, as plain strokes. */
function sign(out, w) {
  const h = 1.15;
  const y = 4.45;
  const s = 0.24;
  const bar = (a, b, lo, hi) => {
    panel(out, 'stone', w, a, b, y + lo, y + hi, 0.16, coping);
    face(
      out,
      'stone',
      [w.at(a, y + hi, 0.16), w.at(b, y + hi, 0.16), w.at(b, y + hi, 0), w.at(a, y + hi, 0)],
      [0, 1, 0],
      coping,
    );
  };
  // Read from the street, the word runs from the plaza corner to the south.
  const x = [2.4, 4.25, 5.65, 6.75, 8];
  for (const d of [0, 0.68, 1.36]) bar(x[0] + d, x[0] + d + s, 0, h - s);
  bar(x[0], x[0] + 1.6, h - s, h);
  for (const k of [x[1], x[4]]) {
    bar(k, k + 1.1, h - s, h);
    bar(k, k + 1.1, 0, s);
    bar(k + 1.1 - s, k + 1.1, s, h - s);
    bar(k, k + s, s, k === x[1] ? 0.6 : h - s);
  }
  bar(x[2], x[2] + s, 0, h);
  bar(x[2] + s, x[2] + 0.75, h - s, h);
  bar(x[3], x[3] + s, 0, h);
  bar(x[3] + s, x[3] + 0.95, h - s, h);
  bar(x[3] + s, x[3] + 0.95, 0, s);
}

function rest(out, detail) {
  const mid = [0, 0];
  const y = HW - 0.9;
  const south = plane(W, S, mid);
  const east = plane(S, EAST, mid);
  const court = plane(EAST, [-34, 19.4], mid);
  const link = plane([-34, 19.4], [-33.8, 23.7], [0, 20]);
  for (const w of [south, east]) {
    panel(out, 'stucco', w, 0, w.l, LOW, HW, 0, red);
    base(out, w, 0, w.l, detail);
    parapet(out, w, 0, w.l, y, HW);
  }
  for (const w of [court, link]) {
    panel(out, 'stucco', w, 0, w.l, LOW, HW, 0, red);
    parapet(out, w, 0, w.l, y, HW);
  }
  // Recess between the north block and the turned block.
  const recess = plane([-33.8, 23.7], [-22.2, 34.5], [-22, 20]);
  panel(out, 'stucco', recess, 0, recess.l, LOW, HW, 0, red);
  parapet(out, recess, 0, recess.l, y, HW);
  // Gallery roofs around the patio, and the raised patio roof with its strips of skylight.
  flat(out, 'roof', [W, S, EAST, [-34, 19.4], [19.7, 11.1], [39.97, 11.1]], y, deck);
  flat(out, 'roof', [[-34, 19.4], [-33.8, 23.7], [-22.2, 34.5], [-22.1, 18.3]], y, deck);
  flat(out, 'roof', [[-34, 19.4], [19.7, 18.3], [19.7, 11.1]], y, deck);
  const [x0, x1, z0, z1, top] = [-14, 14, -27, 1, 15.6];
  box(out, 'stucco', [x0, y, z0], [x1, top, z1], red);
  if (detail === 0) return;
  for (let i = 0; i < 8; i++) {
    const x = x0 + 1.6 + i * 3.2;
    box(out, 'glass', [x, top, z0 + 1.5], [x + 1.7, top + 0.25, z1 - 1.5], pane);
  }
}

function entrancePlaza(out, detail) {
  // Four steps climb from the corner to the platform in front of the porch.
  const foot = plane(B, C, [25, 10]);
  const n = detail > 1 ? 4 : 1;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const y = n === 1 ? 0.6 : 0.6 - i * 0.16;
    const c = foot.at(20.6 + t * 1.3, 0, 0.1);
    const ring = [
      [19.95, 23.1],
      [c[0], c[2]],
      [40 * t + 37.4 * (1 - t), 33.4 + 1.2 * t],
      [34.9 + 3.3 * t, 37.2 + 3.6 * t],
      [19.95, 38.7 + 3.9 * t],
    ];
    flat(out, 'stone', ring, y, plaza);
    for (let k = 1; k < 4; k++) {
      const w = plane(ring[k], ring[k + 1], [25, 30]);
      panel(out, 'stone', w, 0, w.l, i === n - 1 ? LOW : y - 0.16, y, 0, tread);
    }
  }
}

function build(out, detail) {
  northBlock(out, detail);
  turnedBlock(out);
  westWalls(out, detail);
  rest(out, detail);
  entrancePlaza(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);

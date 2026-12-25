/** Three granite slabs with stepped Dutch gables, one behind the other, and the stepped banking hall at their foot. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  trim: { slot: 'trim', graph: 'stone_granite', metallic: 0, roughness: 0.8 },
  cap: { slot: 'roof', graph: 'metal_painted', metallic: 0.1, roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.42 },
};

const granite = rgb('94695f');
const pier = rgb('9f746a');
const ledge = rgb('8a6158');
const silver = rgb('c9cfcc');
const glass = rgb('30363d');
const dark = rgb('24272b');
const skylight = rgb('a9b7b8');

const FLOOR = 4;
const BASE = 17.5;
const FOOT = -1.6;
/** Depth of the piers in front of the glass, meters. */
const PIER = 0.5;
/** The tower strip along Smith Street: axis and half depth, twelve bays. */
const AXIS = -20.05;
const BAY = 36.3 / 12;
/** South-west to north-east, each lower than the last; eave is the first terrace. */
const slabs = [
  { x0: -38.6, x1: -6.3, bays: 10, eave: 189.5 },
  { x0: -6.3, x1: 21.75, bays: 9, eave: 145.5 },
  { x0: 21.75, x1: 38.05, bays: 5, eave: 85.5 },
];
/** Terrace k is one bay in and two floors up from the last. */
const inset = (k) => (6 - k) * BAY;
const rise = (slab, k) => slab.eave + 2 * FLOOR * k;

function face(out, slot, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? pts : [...pts].reverse();
  out.addQuad(
    slot,
    'palette:#ffffff',
    p,
    normalFor(...p.slice(0, 3)),
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    color,
  );
}
function triangle(out, slot, pts, dir, color) {
  const n = normalFor(...pts);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? pts : [...pts].reverse();
  out.addTriangle(slot, 'palette:#ffffff', p, normalFor(...p), p.map((v) => [v[0] + v[2], v[1]]), color);
}

/** A vertical plane: `along` is the axis u runs on, `at` its position, `sign` the way it faces. */
const plane = (along, at, sign) => ({
  p: (u, y, d) => (along === 'x' ? [u, y, at + sign * d] : [at + sign * d, y, u]),
  n: along === 'x' ? [0, 0, sign] : [sign, 0, 0],
  t: along === 'x' ? [1, 0, 0] : [0, 0, 1],
});
const panel = (out, slot, f, [u0, u1, y0, y1], d, color) =>
  face(out, slot, [f.p(u0, y0, d), f.p(u1, y0, d), f.p(u1, y1, d), f.p(u0, y1, d)], f.n, color);

/** An upright bar standing off the plane from d0 to d1; `ends` closes left, right, foot and head. */
function bar(out, slot, f, [u0, u1, y0, y1], d0, d1, color, ends = [1, 1, 0, 1]) {
  panel(out, slot, f, [u0, u1, y0, y1], d1, color);
  const side = (u, s) =>
    face(
      out,
      slot,
      [f.p(u, y0, d0), f.p(u, y0, d1), f.p(u, y1, d1), f.p(u, y1, d0)],
      f.t.map((v) => v * s),
      color,
    );
  const level = (y, s) =>
    face(out, slot, [f.p(u0, y, d0), f.p(u1, y, d0), f.p(u1, y, d1), f.p(u0, y, d1)], [0, s, 0], color);
  if (ends[0]) side(u0, -1);
  if (ends[1]) side(u1, 1);
  if (ends[2]) level(y0, -1);
  if (ends[3]) level(y1, 1);
}

/** Glass behind granite piers and floor bands. `over` lets the end piers turn the corner. */
function wall(out, tier, f, [u0, u1, y0, y1], bays, { over = [0, 0], crest = false } = {}) {
  const step = (u1 - u0) / bays;
  if (tier === 0) {
    panel(out, 'stone', f, [u0, u1, y0, y1], 0, granite);
    if (y1 - y0 > 12)
      for (let i = 0; i < bays; i++)
        panel(out, 'glass', f, [u0 + (i + 0.28) * step, u0 + (i + 0.72) * step, y0 + 1, y1 - 1], 0.12, glass);
    return;
  }
  panel(out, 'glass', f, [u0, u1, y0, y1], 0, glass);
  const first = Math.ceil((y0 - BASE - 0.01) / FLOOR);
  for (let k = first; BASE + k * FLOOR < y1 + 0.01; k++) {
    const y = BASE + k * FLOOR;
    panel(out, 'stone', f, [u0, u1, Math.max(y0, y - 0.95), Math.min(y1, y + 0.7)], 0.16, granite);
  }
  const head = crest ? y1 + 0.75 : y1;
  for (let i = 0; i <= bays; i++) {
    const u = u0 + i * step;
    const left = i === 0 ? u0 - over[0] : u - 0.55;
    const right = i === bays ? u1 + over[1] : u + 0.55;
    const ends = [i > 0 || over[0] > 0 ? 1 : 0, i < bays || over[1] > 0 ? 1 : 0, 0, crest ? 0 : 1];
    if (tier === 1) {
      if (i % 2 === 1 && i < bays && bays > 5) continue;
      panel(out, 'trim', f, [left, right, y0, y1], i === 0 || i === bays ? PIER : 0.4, pier);
      continue;
    }
    bar(out, 'trim', f, [left, right, y0, head], 0, PIER, pier, ends);
    if (crest) {
      // The pier heads stand up as small merlons along the terrace.
      face(
        out,
        'trim',
        [f.p(left, y1, 0), f.p(right, y1, 0), f.p(right, head, 0), f.p(left, head, 0)],
        f.n.map((v) => -v),
        pier,
      );
      face(
        out,
        'trim',
        [f.p(left, head, 0), f.p(right, head, 0), f.p(right, head, PIER), f.p(left, head, PIER)],
        [0, 1, 0],
        pier,
      );
    }
    if (i < bays)
      panel(out, 'trim', f, [u + step / 2 - 0.11, u + step / 2 + 0.11, y0, y1], 0.24, ledge);
  }
}

/** The solid foot: tall grilled openings, paired square windows and a row of octagons. */
function foot(out, tier, f, [u0, u1], bays, over = [0, 0], skip = () => false) {
  panel(out, 'stone', f, [u0 - over[0], u1 + over[1], FOOT, BASE], PIER, granite);
  face(
    out,
    'stone',
    [f.p(u0, BASE, 0), f.p(u1, BASE, 0), f.p(u1, BASE, PIER), f.p(u0, BASE, PIER)],
    [0, 1, 0],
    ledge,
  );
  if (tier === 0) return;
  const step = (u1 - u0) / bays;
  for (let i = 0; i < bays; i++) {
    const u = u0 + (i + 0.5) * step;
    if (skip(u)) continue;
    panel(out, 'glass', f, [u - 0.95, u + 0.95, 2.2, 6.9], PIER + 0.05, dark);
    panel(out, 'glass', f, [u - 0.85, u + 0.85, 9.5, 11.7], PIER + 0.05, glass);
    if (tier === 1) continue;
    panel(out, 'trim', f, [u - 0.15, u + 0.15, 9.5, 11.7], PIER + 0.1, pier);
    panel(out, 'trim', f, [u - 0.85, u + 0.85, 10.5, 10.7], PIER + 0.1, pier);
    const ring = Array.from({ length: 8 }, (_, k) => {
      const a = ((k + 0.5) * Math.PI) / 4;
      return f.p(u + 0.78 * Math.cos(a), 14.6 + 0.78 * Math.sin(a), PIER + 0.05);
    });
    for (let k = 1; k < 7; k++) triangle(out, 'glass', [ring[0], ring[k], ring[k + 1]], f.n, dark);
  }
}

function spike(out, [x, y, z], height, r) {
  const ring = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].map(([a, b]) => [x + a * r, y, z + b * r]);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % 4]];
    triangle(out, 'cap', [a, b, [x, y + height, z]], [a[0] + b[0] - 2 * x, 0.2, a[2] + b[2] - 2 * z], silver);
  }
}

/** Swept roof over the topmost block, silver, with a stone gable at its open ends. */
function crown(out, tier, { x0, x1, y, half, axis, height, ends, ribs }) {
  const n = [2, 3, 5, 5][tier];
  const at = (k) => [half * (1 - k / n), y + height * (0.25 * (k / n) + 0.75 * (k / n) ** 2.4)];
  for (const s of [-1, 1])
    for (let k = 0; k < n; k++) {
      const [a, ya] = at(k);
      const [b, yb] = at(k + 1);
      face(
        out,
        'cap',
        [
          [x0, ya, axis + s * a],
          [x1, ya, axis + s * a],
          [x1, yb, axis + s * b],
          [x0, yb, axis + s * b],
        ],
        [0, 1, s],
        silver,
      );
      for (const [x, d] of ends) {
        const p = [
          [x, y, axis + s * a],
          [x, y, axis + s * b],
          [x, yb, axis + s * b],
          [x, ya, axis + s * a],
        ];
        if (k === 0) triangle(out, 'stone', p.slice(0, 3), [d, 0, 0], granite);
        else face(out, 'stone', p, [d, 0, 0], granite);
      }
      if (tier === 3)
        for (let i = 0; i <= ribs; i++) {
          const x = x0 + 0.25 + ((x1 - x0 - 0.5) * i) / ribs;
          beam(out, 'cap', [x, ya + 0.12, axis + s * a], [x, yb + 0.12, axis + s * b], 0.3, 0.45, silver);
        }
    }
  for (const [x, d] of ends) spike(out, [x - d * 0.45, y + height - 0.4, axis], 4, 0.42);
}

function slab(out, tier, index) {
  const s = slabs[index];
  const next = slabs[index + 1];
  const first = index === 0;
  // Long sides, facing Smith Street and Louisiana Street.
  for (const sign of [-1, 1]) {
    for (let k = 0; k <= 5; k++) {
      const f = plane('x', AXIS + sign * inset(k), sign);
      const top = rise(s, k);
      const low = k === 0 ? BASE : rise(s, k - 1);
      const rows = k === 0 && next ? [[low, next.eave], [next.eave, top]] : [[low, top]];
      for (const [y0, y1] of rows) {
        const free = y0 > BASE || !next;
        wall(out, tier, f, [s.x0, s.x1, y0, y1], s.bays, {
          over: [first ? PIER : 0, free ? PIER : 0],
          crest: y1 === top,
        });
      }
      if (k === 5) continue;
      const [a, b] = [AXIS + sign * inset(k), AXIS + sign * inset(k + 1)];
      face(out, 'stone', [[s.x0, top, a], [s.x1, top, a], [s.x1, top, b], [s.x0, top, b]], [0, 1, 0], ledge);
    }
  }
  // Gable faces: the whole face of the tallest to the south-west, and to the north-east what the
  // lower neighbour leaves free.
  const gables = first ? [[s.x0, -1, null]] : [];
  gables.push([s.x1, 1, next]);
  for (const [x, sign, below] of gables) {
    const f = plane('z', x, sign);
    if (below) {
      for (let k = 1; k <= 5; k++)
        for (const side of [-1, 1]) {
          const u = [AXIS + side * inset(0), AXIS + side * inset(k)].sort((a, b) => a - b);
          wall(out, tier, f, [...u, rise(below, k - 1), rise(below, k)], k);
        }
      wall(out, tier, f, [AXIS - inset(0), AXIS + inset(0), rise(below, 5), s.eave], 12);
    } else wall(out, tier, f, [AXIS - inset(0), AXIS + inset(0), BASE, s.eave], 12);
    for (let k = 1; k <= 5; k++)
      wall(out, tier, f, [AXIS - inset(k), AXIS + inset(k), rise(s, k - 1), rise(s, k)], 2 * (6 - k));
    if (tier === 0) continue;
    for (let k = 0; k <= 5; k++)
      for (const side of [-1, 1])
        spike(out, [x - sign * 0.2, rise(s, k), AXIS + side * (inset(k) - 0.2)], 3.1, 0.55);
  }
  crown(out, tier, {
    x0: s.x0,
    x1: s.x1,
    y: rise(s, 5),
    half: inset(5) + 0.45,
    axis: AXIS,
    height: 4.7,
    ends: gables.map(([x, sign]) => [x, sign]),
    ribs: s.bays,
  });
}

/** Entrance: a stepped granite front standing before the wall, with a tall round arch. */
function portal(out, tier, f, u) {
  const r = 3.8;
  const spring = 19.1;
  const d = 1.5;
  const back = PIER + 0.1;
  for (const s of [-1, 1]) {
    const box = (a, b, y0, y1) => {
      const [u0, u1] = [u + s * a, u + s * b].sort((p, q) => p - q);
      bar(out, 'trim', f, [u0, u1, y0, y1], 0, d, pier, s > 0 ? [0, 1, 0, 1] : [1, 0, 0, 1]);
    };
    box(r, 6.4, FOOT, 25.4);
    box(6.4, 9, FOOT, 22.8);
    face(
      out,
      'trim',
      [f.p(u + s * r, FOOT, back), f.p(u + s * r, FOOT, d), f.p(u + s * r, spring, d), f.p(u + s * r, spring, back)],
      f.t.map((v) => -v * s),
      ledge,
    );
  }
  const n = [4, 6, 10, 14][tier];
  const at = (k) => {
    const a = (Math.PI * k) / n;
    return [u - r * Math.cos(a), spring + r * Math.sin(a)];
  };
  for (let k = 0; k < n; k++) {
    const [[a, ya], [b, yb]] = [at(k), at(k + 1)];
    face(out, 'trim', [f.p(a, ya, d), f.p(b, yb, d), f.p(b, 28, d), f.p(a, 28, d)], f.n, pier);
    face(out, 'trim', [f.p(a, ya, d), f.p(b, yb, d), f.p(b, yb, back), f.p(a, ya, back)], [0, -1, 0], ledge);
    face(out, 'glass', [f.p(a, FOOT, back), f.p(b, FOOT, back), f.p(b, yb, back), f.p(a, ya, back)], f.n, dark);
  }
  face(out, 'trim', [f.p(u - r, 28, 0), f.p(u + r, 28, 0), f.p(u + r, 28, d), f.p(u - r, 28, d)], [0, 1, 0], ledge);
  for (const s of [-1, 1])
    face(
      out,
      'trim',
      [f.p(u + s * r, 25.4, 0), f.p(u + s * r, 25.4, d), f.p(u + s * r, 28, d), f.p(u + s * r, 28, 0)],
      f.t.map((v) => v * s),
      pier,
    );
  if (tier < 2) return;
  for (const v of [-1.9, 0, 1.9]) panel(out, 'trim', f, [u + v - 0.07, u + v + 0.07, 0.1, 22], back + 0.06, ledge);
  for (const y of [4.2, 11.5, 18.9]) panel(out, 'trim', f, [u - r, u + r, y, y + 0.16], back + 0.06, ledge);
}

/** Banking hall: ridge along Louisiana Street, stepped gables at both ends, glazed terraces. */
function hall(out, tier) {
  const [x0, x1, z0, z1] = [-38.6, 38.05, -1.9, 38.9];
  const axis = (z0 + z1) / 2;
  const half = (k) => (z1 - z0) / 2 - k * 3.2;
  const level = (k) => 21 + k * 2.5;
  const front = plane('x', z1 - PIER, 1);
  foot(out, tier, front, [x0, x1], 24, [0, 0], (u) => Math.abs(u) < 9.6);
  panel(out, 'stone', front, [x0, x1, BASE, level(0)], PIER, granite);
  for (const s of [-1, 1]) {
    const f = plane('z', s < 0 ? x0 + PIER : x1 - PIER, s);
    panel(out, 'stone', f, [z0, z1, FOOT, level(0)], PIER, granite);
    for (let k = 1; k <= 5; k++)
      panel(out, 'stone', f, [axis - half(k), axis + half(k), level(k - 1), level(k)], PIER, granite);
    if (tier > 0) {
      for (let i = 0; i < 12; i++) {
        const u = z0 + ((i + 0.5) * (z1 - z0)) / 12;
        panel(out, 'glass', f, [u - 0.85, u + 0.85, 9.5, 11.7], PIER + 0.05, glass);
        if (tier === 1) continue;
        panel(out, 'trim', f, [u - 0.15, u + 0.15, 9.5, 11.7], PIER + 0.1, pier);
        panel(out, 'trim', f, [u - 0.85, u + 0.85, 10.5, 10.7], PIER + 0.1, pier);
      }
      for (let k = 0; k <= 5; k++)
        for (const side of [-1, 1])
          if (side > 0 || k > 0)
            spike(out, [(s < 0 ? x0 : x1) - s * 0.5, level(k), axis + side * (half(k) - 0.5)], 2.8, 0.5);
    }
  }
  for (const s of [-1, 1])
    for (let k = 0; k < 5; k++) {
      const [a, b] = [axis + s * half(k), axis + s * half(k + 1)];
      face(out, 'cap', [[x0, level(k), a], [x1, level(k), a], [x1, level(k), b], [x0, level(k), b]], [0, 1, 0], silver);
      const riser = plane('x', b, s);
      panel(out, 'glass', riser, [x0, x1, level(k), level(k + 1)], 0, skylight);
      if (tier > 1)
        for (let i = 0; i <= 24; i++) {
          const x = x0 + ((x1 - x0) * i) / 24;
          panel(out, 'cap', riser, [Math.max(x0, x - 0.2), Math.min(x1, x + 0.2), level(k), level(k + 1)], 0.08, silver);
        }
    }
  crown(out, tier, {
    x0,
    x1,
    y: level(5),
    half: half(5),
    axis,
    height: 3.6,
    ends: [
      [x0, -1],
      [x1, 1],
    ],
    ribs: 24,
  });
  portal(out, tier, front, 0);
}

function build(out, tier) {
  for (let i = 0; i < 3; i++) slab(out, tier, i);
  const smith = plane('x', AXIS - inset(0), -1);
  foot(out, tier, smith, [slabs[0].x0, slabs[2].x1], 24, [PIER, PIER], (u) => Math.abs(u) < 9.6);
  for (const [x, sign] of [
    [slabs[0].x0, -1],
    [slabs[2].x1, 1],
  ]) {
    const f = plane('z', x, sign);
    const end = AXIS + inset(0);
    foot(out, tier, f, [AXIS - inset(0), end], 12);
    // The end of the foot shows beside the banking hall, which stands half a meter back.
    face(
      out,
      'stone',
      [f.p(end, FOOT, 0), f.p(end, FOOT, PIER), f.p(end, BASE, PIER), f.p(end, BASE, 0)],
      [0, 0, 1],
      granite,
    );
  }
  portal(out, tier, smith, 0);
  hall(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 3990 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));

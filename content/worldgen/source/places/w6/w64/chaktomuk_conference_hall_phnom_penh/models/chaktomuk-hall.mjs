/**
 * Chaktomuk Conference Hall: a quarter circle in eight bays. Every bay carries a steep gable whose
 * legs run down in one line to the edge of the lifted main floor, so that they form V-shaped
 * supports with those of the next bay. A slender spire stands near the narrow river end.
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.12, roughness: 0.62 },
  concrete: { slot: 'wall', graph: 'stucco', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.86 },
  relief: { slot: 'wall', graph: 'clay_fired', roughness: 0.88 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  brass: { slot: 'trim', graph: 'metal_painted', metallic: 0.15, roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.4 },
};
const cream = rgb('dccb98');
const creamDeep = rgb('d2bd82');
const wall = rgb('d9c48c');
const ochre = rgb('bd8f35');
const white = rgb('ebe7db');
const terracotta = rgb('b06c4e');
const carved = rgb('b87a5c');
const carvedLight = rgb('cc9273');
const ceiling = rgb('9c8768');
const under = rgb('b3a588');
const sheet = rgb('a9a298');
const sheetDark = rgb('979087');
const cap = rgb('716b66');
const wood = rgb('6f4a32');
const frame = rgb('a4683f');
const pane = rgb('3f4244');
const curtain = rgb('5b4236');
const paving = rgb('b9ae9c');
const stone = rgb('958774');
const stupa = rgb('bd9680');
const stupaDark = rgb('a67f6b');
const gilt = rgb('b99a58');
const steel = rgb('5c5e62');

// Levels above the forecourt. The eave line and the head of the spire are published; the others
// are measured in the photograph against them.
const FOUND = -12;
const BAND = 4.31;
const FLOOR = 4.91;
const RAIL = 5.82;
const CHORD = 8.88;
const CEIL = 9.76;
const EAVE = 10.37;
const PEAK = 15.1;
// Plan: center of the quarter circle, its radius at the edge of the main floor, the inner wall.
const CX = 3.55;
const CZ = -27.05;
const R = 45.6;
const WALL = 41.5;
const BAYS = 8;
const REAR = [3.565, -21.57];
const SPIRE = 13.9;

const p = (b, radius, y) => {
  const a = ((b - BAYS / 2) * Math.PI) / 16;
  return [CX + radius * Math.sin(a), y, CZ + radius * Math.cos(a)];
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const both = (out, slot, a, b, c, d, color) => {
  quad4(out, slot, a, b, c, d, color);
  quad4(out, slot, d, c, b, a, color);
};

/** Upright strip along the arc, seen from outside. */
function strip(out, slot, b0, b1, radius, y0, y1, color, n) {
  for (let i = 0; i < n; i++) {
    const a = b0 + ((b1 - b0) * i) / n;
    const b = b0 + ((b1 - b0) * (i + 1)) / n;
    quad4(out, slot, p(a, radius, y0), p(b, radius, y0), p(b, radius, y1), p(a, radius, y1), color);
  }
}

/** Level ring, seen from above or from below. */
function ring(out, slot, b0, b1, inner, outer, y, color, n, up) {
  for (let i = 0; i < n; i++) {
    const a = b0 + ((b1 - b0) * i) / n;
    const b = b0 + ((b1 - b0) * (i + 1)) / n;
    const q = [p(a, outer, y), p(b, outer, y), p(b, inner, y), p(a, inner, y)];
    quad4(out, slot, ...(up ? q : q.reverse()), color);
  }
}

/** Beam along the arc with four long faces. */
function rail(out, slot, b0, b1, inner, outer, y0, y1, color, n, covered = false) {
  strip(out, slot, b0, b1, outer, y0, y1, color, n);
  for (let i = 0; i < n; i++) {
    const a = b0 + ((b1 - b0) * i) / n;
    const b = b0 + ((b1 - b0) * (i + 1)) / n;
    quad4(out, slot, p(b, inner, y0), p(a, inner, y0), p(a, inner, y1), p(b, inner, y1), color);
  }
  if (!covered) ring(out, slot, b0, b1, inner, outer, y1, color, n, true);
  ring(out, slot, b0, b1, inner, outer, y0, color, n, false);
}

/** Straight strut between two uprights of its own thickness: ends are vertical, as in the frames. */
function strut(out, slot, at, a, b, thick, color, flat) {
  const [u0, y0] = a;
  const [u1, y1] = b;
  const f = [at(u0, y0, 1), at(u1, y1, 1), at(u1, y1 + thick, 1), at(u0, y0 + thick, 1)];
  const k = [at(u0, y0, 0), at(u1, y1, 0), at(u1, y1 + thick, 0), at(u0, y0 + thick, 0)];
  const s = u1 > u0;
  const face = (...q) => quad4(out, slot, ...(s ? q : q.reverse()), color);
  face(...f);
  face(...k.slice().reverse());
  if (flat) return;
  face(f[3], f[2], k[2], k[3]);
  face(f[0], k[0], k[1], f[1]);
  face(f[1], k[1], k[2], f[2]);
  face(f[0], f[3], k[3], k[0]);
}

/** Zigzag band: eight points a bay, with the points at the top on the bay lines. */
function zigzag(out, slot, at, from, to, low, high, thick, color, flat) {
  for (let i = Math.round(from * 8); i < Math.round(to * 8); i++) {
    strut(out, slot, at, [i / 8, high - thick], [(i + 0.5) / 8, low], thick, color, flat);
    strut(out, slot, at, [(i + 0.5) / 8, low], [(i + 1) / 8, high - thick], thick, color, flat);
  }
}

function outlineAt(radius, y, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(p((BAYS * i) / n, radius, y));
  pts.push([REAR[0], y, REAR[1]]);
  return pts;
}

/** Terrace of the forecourt with the wall that goes down to the river bank. */
function terrace(out, n) {
  const top = outlineAt(R + 0.35, 0, n);
  for (let i = 0; i < top.length; i++) {
    const a = top[i];
    const b = top[(i + 1) % top.length];
    quad4(out, 'foundation', [a[0], FOUND, a[2]], [b[0], FOUND, b[2]], b, a, stone);
    tri(out, 'concrete', [CX, 0, 0], a, b, paving);
    tri(out, 'foundation', [CX, FOUND, 0], [b[0], FOUND, b[2]], [a[0], FOUND, a[2]], stone);
  }
}

function groundFloor(out, tier, n) {
  strip(out, 'concrete', 0.58, 7.42, WALL, 0, BAND, wall, n);
  ring(out, 'concrete', 0, BAYS, WALL - 2, R, BAND, under, n, false);
  if (!tier) {
    strip(out, 'glass', 1, 7, WALL + 0.06, 0.2, 3.68, curtain, 6);
    return;
  }
  for (let b = 1; b <= 7; b++) {
    const u = 0.035;
    if (tier > 1) {
      rail(out, 'trim', b - u, b + u, WALL - 0.05, WALL + 0.3, 0, BAND, ochre, 1);
      for (const s of [-1, 1]) {
        const c = b + s * u;
        const q = [p(c, WALL, 0), p(c, WALL + 0.3, 0), p(c, WALL + 0.3, BAND), p(c, WALL, BAND)];
        quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), ochre);
      }
    } else strip(out, 'trim', b - u, b + u, WALL + 0.1, 0, BAND, ochre, 1);
  }
  for (let bay = 0; bay < BAYS; bay++) {
    const doors = bay === 2 || bay === 5;
    for (const [a, b] of [
      [0.26, 0.47],
      [0.51, 0.72],
    ]) {
      if ((bay === 0 && a < 0.6) || (bay === 7 && b > 0.4)) continue;
      const at = (u, y, k) => p(bay + u, WALL + 0.05 + k * 0.05, y);
      quad4(out, 'glass', at(a, 0.12, 0), at(b, 0.12, 0), at(b, 3.7, 0), at(a, 3.7, 0), doors ? pane : curtain);
      if (tier < 2) continue;
      const bar = (u0, u1, y0, y1) =>
        quad4(out, 'trim', at(u0, y0, 1), at(u1, y0, 1), at(u1, y1, 1), at(u0, y1, 1), frame);
      bar(a, b, 2.78, 2.9);
      bar(a, a + 0.012, 0.12, 2.9);
      bar(b - 0.012, b, 0.12, 2.9);
      bar((a + b) / 2 - 0.009, (a + b) / 2 + 0.009, 0.12, 2.9);
      bar(a, b, 0.12, 0.26);
    }
  }
}

function mainFloor(out, tier, n) {
  // Edge of the floor, veranda, inner wall with four carved doors and high windows at both ends.
  strip(out, 'trim', 0, BAYS, R, BAND, FLOOR, cream, n);
  ring(out, 'concrete', 0, BAYS, WALL - 2, R, FLOOR, paving, n, true);
  strip(out, 'relief', 0.58, 7.42, WALL, FLOOR, CEIL, terracotta, n);
  ring(out, 'concrete', 0, BAYS, WALL - 2, R - 0.2, CEIL, ceiling, n, false);
  for (const b of [0.58, 7.42]) {
    const s = b < 1;
    for (const [y0, y1, slot, color] of [
      [0, BAND, 'concrete', wall],
      [FLOOR, CEIL, 'relief', terracotta],
    ]) {
      const q = [p(b, 30, y0), p(b, WALL, y0), p(b, WALL, y1), p(b, 30, y1)];
      quad4(out, slot, ...(s ? q : q.reverse()), color);
    }
  }
  if (tier) {
    for (const c of [2.57, 3.31, 4.69, 5.43]) {
      const at = (u, y, k) => p(c + u, WALL + 0.05 + k * 0.05, y);
      quad4(out, 'trim', at(-0.14, FLOOR, 0), at(0.14, FLOOR, 0), at(0.14, 9.3, 0), at(-0.14, 9.3, 0), wood);
      if (tier < 2) continue;
      const leaf = (u0, u1, y0, y1, color, slot = 'trim') =>
        quad4(out, slot, at(u0, y0, 1), at(u1, y0, 1), at(u1, y1, 1), at(u0, y1, 1), color);
      leaf(-0.105, 0.105, 7.75, 9.1, pane, 'glass');
      for (const u of [-0.095, 0.01])
        for (let j = 0; j < 4; j++) leaf(u, u + 0.085, 5.05 + j * 0.62, 5.55 + j * 0.62, frame);
    }
    for (const [a, b] of [
      [0.7, 2.3],
      [5.7, 7.3],
    ])
      strip(out, 'glass', a, b, WALL + 0.05, 9.12, 9.66, pane, tier > 1 ? 8 : 2);
  }
  // Eave band with its metal edge.
  rail(out, 'trim', 0, BAYS, R - 0.35, R - 0.05, CEIL, EAVE, cream, n, true);
  if (tier > 1) rail(out, 'roof', 0, BAYS, R - 0.25, R - 0.02, EAVE - 0.04, EAVE + 0.08, cap, n);
  if (tier) {
    rail(out, 'trim', 0, BAYS, R - 0.3, R - 0.1, CHORD - 0.09, CHORD + 0.09, cream, n);
    rail(out, 'trim', 0, BAYS, R - 0.25, R - 0.08, RAIL - 0.12, RAIL, cream, n);
    const at = (u, y, k) => p(u, R - 0.24 + k * 0.12, y);
    zigzag(out, 'trim', at, 0, BAYS, CHORD + 0.05, CEIL, 0.19, cream, tier < 3);
    zigzag(out, 'trim', at, 0, BAYS, FLOOR, RAIL - 0.1, 0.24, white, tier < 3);
  } else strip(out, 'trim', 0, BAYS, R - 0.08, FLOOR, RAIL, white, n);
}

/** Radius at which a roof line ends: near the spire, or at the river wall for the outer gables. */
function rearOf(b) {
  const a = (Math.abs(b - BAYS / 2) * Math.PI) / 16;
  const edge = (R - 0.05) * Math.SQRT1_2;
  const back = REAR[1] - CZ;
  const slope = (edge - back) / edge;
  return Math.max(15, back / (Math.cos(a) - slope * Math.sin(a)) + 0.5);
}

function gables(out, tier) {
  const half = 0.25;
  const ridge = (radius) => EAVE + 0.06 + ((PEAK + 0.04 - EAVE) * radius) / R;
  for (let bay = 0; bay < BAYS; bay++) {
    const c = bay + 0.5;
    const front = R - 0.12;
    const at = (u, y, k) => p(u, R - 0.42 + k * 0.52, y);
    // Legs from the foot between two bays to the peak, and the smaller V below the gable.
    for (const s of [-1, 1]) {
      const foot = c + s * 0.5;
      strut(out, 'trim', at, [foot, BAND], [c, PEAK - 0.78], 0.78, creamDeep, false);
      if (!tier) continue;
      const small = (u, y, k) => p(u, R - 0.4 + k * 0.36, y);
      strut(out, 'trim', small, [c, FLOOR], [c + s * 0.23, CEIL - 0.45], 0.5, cream, false);
      if (tier > 1) {
        // Metal cap on the outer edge of the gable.
        const lid = (u, y, k) => p(u, R - 0.46 + k * 0.62, y);
        const low = c + s * half * 0.98;
        strut(out, 'roof', lid, [low, EAVE - 0.05], [c, PEAK + 0.02], 0.13, cap, false);
      }
    }
    // Field of the gable: plaster, white frame, carved terracotta.
    const f = front - 0.2;
    tri(
      out,
      tier ? 'trim' : 'relief',
      p(c - half, f, EAVE),
      p(c + half, f, EAVE),
      p(c, f, PEAK - 0.4),
      tier ? cream : carved,
    );
    if (tier) {
      const t = (w, y0, y1, k, slot, color) =>
        tri(out, slot, p(c - w, f + k, y0), p(c + w, f + k, y0), p(c, f + k, y1), color);
      t(0.17, 10.4, 13.94, 0.04, 'trim', white);
      t(0.15, 10.53, 13.68, 0.08, 'relief', carved);
      if (tier === 3) {
        // Leaf scrolls, simplified to rings.
        for (const [y, us, r] of [
          [10.98, [-0.104, -0.035, 0.035, 0.104], 0.3],
          [11.58, [-0.07, 0, 0.07], 0.29],
          [12.13, [-0.035, 0.035], 0.26],
          [12.62, [0], 0.24],
          [13.05, [0], 0.15],
        ])
          for (const u of us) {
            const w = 0.112;
            const turn = y * 7 + u * 31 + bay;
            const q = (a, m) => p(c + u + m * Math.cos(a) * w, f + 0.12, y + m * Math.sin(a));
            for (let j = 0; j < 9; j++) {
              const a0 = turn + (j * Math.PI) / 5;
              const a1 = turn + ((j + 1) * Math.PI) / 5;
              quad4(out, 'relief', q(a0, r * 0.62), q(a0, r), q(a1, r), q(a1, r * 0.62), carvedLight);
            }
          }
      }
    }
    // Two steep slopes in narrow metal sheets; pitch is constant, so the ridge falls to the river.
    const sheets = [1, 6, 24, 90][tier];
    for (const s of [-1, 1])
      for (let i = 0; i < sheets; i++) {
        const at = (b, k) => front - ((front - rearOf(b)) * k) / sheets;
        const e = c + s * half;
        const q = [
          p(e, at(e, i), EAVE + 0.06),
          p(e, at(e, i + 1), EAVE + 0.06),
          p(c, at(c, i + 1), ridge(at(c, i + 1))),
          p(c, at(c, i), ridge(at(c, i))),
        ];
        quad4(out, 'roof', ...(s > 0 ? q : q.reverse()), i % 2 && tier > 1 ? sheetDark : sheet);
      }
    const rear = rearOf(c);
    tri(
      out,
      'roof',
      p(c + half, rearOf(c + half), EAVE + 0.06),
      p(c - half, rearOf(c - half), EAVE + 0.06),
      p(c, rear, ridge(rear)),
      sheetDark,
    );
    if (tier) beam(out, 'roof', p(c, front - 0.3, ridge(front - 0.3) + 0.02), p(c, rear, ridge(rear) + 0.02), 0.42, 0.22, cap);
  }
}

/** The two river sides: the same floors, rails and V-shaped supports, with glass behind them. */
function riverSides(out, tier) {
  const E = [p(0, R - 0.05, 0), p(BAYS, R - 0.05, 0)];
  for (const side of [0, 1]) {
    // Seen from the river: along the wall from left to right.
    const A = side ? E[1] : [REAR[0], 0, REAR[1]];
    const B = side ? [REAR[0], 0, REAR[1]] : E[0];
    const L = Math.hypot(B[0] - A[0], B[2] - A[2]);
    const d = [(B[0] - A[0]) / L, (B[2] - A[2]) / L];
    const nrm = [-d[1], d[0]];
    const at = (u, y, k = 0) => [A[0] + d[0] * u + nrm[0] * k, y, A[2] + d[1] * u + nrm[1] * k];
    const plane = (slot, u0, u1, y0, y1, k, color) =>
      quad4(out, slot, at(u0, y0, k), at(u1, y0, k), at(u1, y1, k), at(u0, y1, k), color);
    const inset = 1.6;
    const corner = 1.32; // the two inset walls meet here
    const near = side ? 4.6 : corner;
    const far = side ? L - corner : L - 4.6;
    plane('trim', 0, L, BAND, FLOOR, 0, cream);
    plane('trim', 0, L, CEIL, EAVE, 0, cream);
    plane('concrete', near, far, 0, BAND, -inset, wall);
    plane('glass', near, far, FLOOR, CEIL, -inset, pane);
    both(out, 'concrete', at(0, BAND, 0), at(L, BAND, 0), at(L, BAND, -inset), at(0, BAND, -inset), under);
    both(out, 'concrete', at(0, FLOOR, 0), at(L, FLOOR, 0), at(L, FLOOR, -inset), at(0, FLOOR, -inset), paving);
    both(out, 'concrete', at(0, CEIL, 0), at(L, CEIL, 0), at(L, CEIL, -inset), at(0, CEIL, -inset), ceiling);
    if (!tier) {
      plane('trim', 0, L, FLOOR, RAIL, -0.05, white);
      quad4(out, 'trim', at(L, FLOOR, -0.05), at(0, FLOOR, -0.05), at(0, RAIL, -0.05), at(L, RAIL, -0.05), white);
    }
    const n = 5;
    const S = L / n;
    const V = (u, y, k) => at(u * S, y, -0.4 + k * 0.45);
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1])
        strut(out, 'trim', V, [i + 0.5, BAND], [i + 0.5 + s * 0.5, CEIL - 0.78], 0.78, creamDeep, !tier);
    if (!tier) continue;
    const long = (y0, y1, k0, k1, color) => {
      plane('trim', 0, L, y0, y1, k1, color);
      quad4(out, 'trim', at(L, y0, k0), at(0, y0, k0), at(0, y1, k0), at(L, y1, k0), color);
      quad4(out, 'trim', at(0, y1, k1), at(L, y1, k1), at(L, y1, k0), at(0, y1, k0), color);
      quad4(out, 'trim', at(0, y0, k0), at(L, y0, k0), at(L, y0, k1), at(0, y0, k1), color);
    };
    long(CHORD - 0.09, CHORD + 0.09, -0.26, -0.08, cream);
    long(RAIL - 0.12, RAIL, -0.24, -0.08, cream);
    const Z = (u, y, k) => at(u * S, y, -0.22 + k * 0.12);
    if (tier > 1) {
      zigzag(out, 'trim', Z, 0, n, CHORD + 0.05, CEIL, 0.19, cream, tier < 3);
      zigzag(out, 'trim', Z, 0, n, FLOOR, RAIL - 0.1, 0.24, white, tier < 3);
    } else both(out, 'trim', Z(0, FLOOR, 0.5), Z(n, FLOOR, 0.5), Z(n, RAIL - 0.1, 0.5), Z(0, RAIL - 0.1, 0.5), white);
    const m = tier === 1 ? 6 : 14;
    for (let i = 0; i <= m; i++) {
      const u = near + ((far - near) * i) / m;
      box3(out, at, u, FLOOR, CEIL, -inset, creamDeep);
      if (i < m && tier > 1) {
        const w = (far - near) / m;
        plane('glass', u + w * 0.2, u + w * 0.8, 1.1, 3.5, -inset + 0.05, pane);
      }
    }
    if (tier > 1) for (const y of [6.6, 8.2]) plane('trim', near, far, y - 0.06, y + 0.06, -inset + 0.05, creamDeep);
  }
}

function box3(out, at, u, y0, y1, k, color) {
  const w = 0.12;
  const t = 0.14;
  quad4(out, 'trim', at(u - w, y0, k + t), at(u + w, y0, k + t), at(u + w, y1, k + t), at(u - w, y1, k + t), color);
  quad4(out, 'trim', at(u + w, y0, k + t), at(u + w, y0, k), at(u + w, y1, k), at(u + w, y1, k + t), color);
  quad4(out, 'trim', at(u - w, y0, k), at(u - w, y0, k + t), at(u - w, y1, k + t), at(u - w, y1, k), color);
}

function flatRoof(out, n) {
  const top = outlineAt(R - 0.05, EAVE, n);
  for (let i = 0; i < top.length; i++)
    tri(out, 'roof', [CX, EAVE, 0], top[i], top[(i + 1) % top.length], sheetDark);
}

function spire(out, tier) {
  const [x, , z] = p(BAYS / 2, SPIRE, 0);
  const turn = (rows, n, slot, color, phase = Math.PI / 4) => {
    const k = 1 / Math.cos(Math.PI / n);
    const pts = ([y, w]) =>
      Array.from({ length: n }, (_, i) => {
        const a = phase + (i * 2 * Math.PI) / n;
        return [x + w * k * Math.cos(a), y, z + w * k * Math.sin(a)];
      });
    for (let j = 1; j < rows.length; j++) {
      const a = pts(rows[j - 1]);
      const b = pts(rows[j]);
      for (let i = 0; i < n; i++) {
        const m = (i + 1) % n;
        if (rows[j][1] === 0) tri(out, slot, a[m], a[i], b[i], color);
        else quad4(out, slot, a[m], a[i], b[i], b[m], color);
      }
    }
  };
  // Below 23 m no photograph shows it: a plain stepped foot, an estimate.
  turn([[EAVE, 2.5], [14.1, 2.4], [14.15, 2.75], [14.4, 2.75], [17.3, 1.65]], 4, 'relief', stupa);
  turn([[17.2, 1.4], [18.1, 1.35], [18.15, 1.6], [18.35, 1.6], [20.6, 0.98]], 4, 'relief', stupa);
  turn([[20.5, 0.86], [23.09, 0.66], [24.35, 0.53]], 4, 'relief', stupa);
  if (tier > 1)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const c = Math.round(Math.cos(a));
      const s = Math.round(Math.sin(a));
      const w = (y) => 0.86 - ((y - 20.5) * 0.33) / 3.85 + 0.035;
      const q = (u, y) => [x + c * w(y) - s * u, y, z + s * w(y) + c * u];
      const g = [q(0.36, 21), q(-0.36, 21), q(-0.26, 24.05), q(0.26, 24.05)];
      quad4(out, 'brass', ...g, gilt);
    }
  const n = tier > 2 ? 10 : tier > 1 ? 8 : 4;
  const body =
    tier > 1
      ? [[24.3, 0.5], [24.45, 0.57], [24.62, 0.4], [24.78, 0.4], [24.95, 0.48], [25.2, 0.45], [25.36, 0.33], [25.6, 0.41], [25.85, 0.38], [26.0, 0.27], [26.36, 0.34], [26.58, 0.3], [26.7, 0.21], [26.95, 0.255], [27.15, 0.22], [27.25, 0.15], [27.46, 0.195], [27.65, 0.16], [29.27, 0.09]]
      : [[24.3, 0.5], [27.4, 0.18], [29.27, 0.09]];
  turn(body, n, 'relief', tier > 1 ? stupa : stupaDark, 0);
  turn([[29.2, 0.07], [32.3, 0]], 4, 'brass', steel);
}

function build(out, tier) {
  const n = [8, 16, 32, 64][tier];
  terrace(out, n);
  groundFloor(out, tier, n);
  mainFloor(out, tier, n);
  gables(out, tier);
  riverSides(out, tier);
  flatRoof(out, n);
  spire(out, tier);
}

export const buildSkyline = outward(
  function buildSkyline(out) {
    build(out, 0);
  },
  { grade: -12, maxTriangles: 1000 },
);
export const buildDistrict = outward(
  function buildDistrict(out) {
    build(out, 1);
  },
  { grade: -12, maxTriangles: 4000 },
);
export const buildStreet = outward(
  function buildStreet(out) {
    build(out, 2);
  },
  { grade: -12 },
);
export const buildMaster = outward(
  function buildMaster(out) {
    build(out, 3);
  },
  { grade: -12 },
);

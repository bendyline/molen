/**
 * Winspear Opera House, Dallas: the red auditorium drum rises out of a six-sided building with a
 * tall clear glass lobby, under a very wide flat canopy of thin louvres on slim round columns.
 * The plan is the mapped building, canopy and columns; heights are read from public-domain
 * photographs against the published 60 ft glass wall. Units are metres. +Z is the front on
 * Sammons Park (southeast), +X is northeast, y = 0 is the paving at the entrance.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  drum: { localRef: 'palette:#ffffff', name: 'red auditorium panels', slot: 'wall', metallic: 0.1, roughness: 0.34 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'clear lobby glass',
    slot: 'window',
    metallic: 0.05,
    roughness: 0.15,
    alphaMode: 'BLEND',
    baseColorFactor: [0.62, 0.74, 0.76, 0.3],
  },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.31, roughness: 0.58 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.21, roughness: 0.67 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
};

const red = rgb('b01a1e');
const deepRed = rgb('8c1519');
const glow = rgb('f0b489');
const redRoof = rgb('8f2a2a');
const beam = rgb('c9ccc8');
const louvre = rgb('d6d8d3');
const louvreShade = rgb('aeb2ae');
const column = rgb('b4b9b8');
const mullion = rgb('8f9797');
const darkWall = rgb('4d4c4a');
const paleWall = rgb('cfc3b4');
const clerestory = rgb('9fb0b4');
const lobbyFloor = rgb('b9b2a5');
const lobbyRoof = rgb('b7b8b4');
const inside = rgb('6d5d56');
const glassEnd = rgb('ffffff');

const DEEP = -2;
const EAVE = 17.6;
/** Underside and top of the canopy frame. */
const LOW = 18;
const HIGH = 19.3;
const TOP = 31.6;
/** Mapped outline: glass corner at the south apex B, solid corners at the north. */
const A = [-42.6, 15.3];
const B = [-25.7, 44.7];
const C = [9.25, 45];
const D = [43.4, -15.7];
const E = [25.75, -45.6];
const F = [-8.75, -44.9];
/** Mapped canopy edge. */
const CANOPY = { x0: -65.8, x1: 51.4, z0: -66, z1: 74.9 };
const COLUMNS_X = [-60.4, -25.7, 9, 43.7];
const COLUMNS_Z = [58.6, 28.4, -1.8, -31.9, -62];
/** The drum stands on the axis from the south apex to the north corner. */
const AXIS = [0.495, -0.869];
const HUB = [-7.5, 12.8];
const RADIUS = 23.3;

/** Triangle or quad whose visible side looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : [...points].reverse();
  if (p.length === 4) quad(out, key, p, normalFor(p[0], p[1], p[2]), color);
  else
    out.addTriangle(key, 'palette:#ffffff', p, normalFor(p[0], p[1], p[2]), [[0, 0], [1, 0], [1, 1]], color);
}

/** Triangles of a simple plan polygon (ear clipping). */
function ears(ring) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const left = area > 0 ? [...ring] : [...ring].reverse();
  const done = [];
  while (left.length > 3) {
    const i = left.findIndex((b, k) => {
      const a = left[(k + left.length - 1) % left.length];
      const c = left[(k + 1) % left.length];
      if (cross(a, b, c) <= 1e-9) return false;
      return !left.some(
        (p) => p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0,
      );
    });
    if (i < 0) throw new Error('A plan outline crosses itself');
    done.push([left[(i + left.length - 1) % left.length], left[i], left[(i + 1) % left.length]]);
    left.splice(i, 1);
  }
  return [...done, left];
}

/** Upright block over a plan outline; `low` and `high` are heights or functions of a plan point. */
function block(out, key, ring, low, high, color, { topKey = key, topColor = color, bottom = false } = {}) {
  const lo = typeof low === 'function' ? low : () => low;
  const hi = typeof high === 'function' ? high : () => high;
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const turn = area > 0 ? 1 : -1;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-3) continue;
    face(
      out,
      key,
      [
        [a[0], lo(a), a[1]],
        [b[0], lo(b), b[1]],
        [b[0], hi(b), b[1]],
        [a[0], hi(a), a[1]],
      ],
      [(b[1] - a[1]) * turn, 0, (a[0] - b[0]) * turn],
      typeof color === 'function' ? color(i) : color,
    );
  }
  for (const t of ears(ring)) {
    face(out, topKey, t.map((p) => [p[0], hi(p), p[1]]), [0, 1, 0], topColor);
    if (bottom) face(out, key, t.map((p) => [p[0], lo(p), p[1]]), [0, -1, 0], typeof color === 'function' ? color(0) : color);
  }
}

const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** Upright panel from plan point a to b, seen from the right-hand side of the walk a to b. */
function wall(out, key, a, b, y0, y1, color, inset = 0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l];
  const q = (p, y) => [p[0] - n[0] * inset, y, p[1] - n[2] * inset];
  face(out, key, [q(a, y0), q(b, y0), q(b, y1), q(a, y1)], n, color);
}

/** Outline of the red hall: a round front that runs back into the straight stage house. */
function hall(sides, grow = 0) {
  const [ax, az] = AXIS;
  const at = (along, across) => [HUB[0] + ax * along - az * across, HUB[1] + az * along + ax * across];
  const r = RADIUS + grow;
  const ring = [];
  for (let i = 0; i <= sides; i++) {
    const t = Math.PI * (0.5 + i / sides);
    ring.push(at(r * Math.cos(t), r * Math.sin(t)));
  }
  // The stage house is a little narrower than the drum.
  ring.push(at(12, -r), at(20, -19.5), at(46 + grow, -19.5), at(46 + grow, 19.5), at(20, 19.5), at(12, r));
  return ring;
}

function drum(out, d) {
  const ring = hall(d.sides);
  block(out, 'drum', ring, EAVE + 0.02, TOP, red, { topKey: 'roof', topColor: redRoof });
  // Rounded balconies behind the lobby glass: red fronts with a lit edge below each.
  const n = d.sides;
  const levels = d.levels ? [[0, 4.4], [4.4, 8.2], [8.2, 12], [12, EAVE]] : [[0, EAVE]];
  levels.forEach(([y0, y1], k) => {
    const step = d.levels ? [-2.6, -0.8, 0, 0.6][k] : 0;
    const front = hall(n, step);
    for (let i = 0; i < front.length; i++) {
      if (i > n + 1 && i < n + 6) continue;
      const [a, b] = [front[i], front[(i + 1) % front.length]];
      wall(out, 'drum', b, a, y0 + (d.levels && k ? 0.35 : 0), y1, k === 0 ? deepRed : red);
      if (d.levels && k) wall(out, 'drum', b, a, y0, y0 + 0.35, glow);
      if (d.levels && k && i <= n) {
        const low = hall(n, [-2.6, -0.8, 0, 0.6][k - 1]);
        const [c, e] = [low[i], low[(i + 1) % low.length]];
        face(out, 'drum', [[a[0], y0, a[1]], [b[0], y0, b[1]], [e[0], y0, e[1]], [c[0], y0, c[1]]], [0, -1, 0], glow);
      }
    }
  });
}

function shell(out, d) {
  const c1 = lerp(C, D, 0.375);
  const a1 = lerp(A, F, 0.375);
  // Solid northern half in dark metal with a strip of windows under the eave.
  const solid = [[c1, D], [D, E], [E, F], [F, a1]];
  for (const [a, b] of solid) {
    wall(out, 'steel', a, b, DEEP, 14.8, darkWall);
    wall(out, 'glazing', a, b, 14.8, EAVE, clerestory, 0.4);
    wall(out, 'drum', a, b, 14.8, EAVE, inside, 0.9);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const back = ([x, z]) => [x + ((b[1] - a[1]) / l) * 0.9, 14.8, z - ((b[0] - a[0]) / l) * 0.9];
    face(out, 'roof', [[a[0], 14.8, a[1]], [b[0], 14.8, b[1]], back(b), back(a)], [0, 1, 0], lobbyRoof);
  }
  // Cross walls that close the glass lobby toward the solid half, pale as in the photographs.
  const inner = (p) => {
    const q = [HUB[0] + AXIS[0] * ((p[0] - HUB[0]) * AXIS[0] + (p[1] - HUB[1]) * AXIS[1]), HUB[1] + AXIS[1] * ((p[0] - HUB[0]) * AXIS[0] + (p[1] - HUB[1]) * AXIS[1])];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return lerp(p, q, 7.6 / l);
  };
  wall(out, 'base', inner(c1), c1, 0, EAVE, paleWall);
  wall(out, 'base', a1, inner(a1), 0, EAVE, paleWall);
  // Glass lobby on both sides of the south apex.
  const panes = [[a1, A, 3], [A, B, 4], [B, C, 4], [C, c1, 3]];
  for (const [a, b, n] of panes) {
    wall(out, 'base', a, b, DEEP, 0.12, lobbyFloor);
    wall(out, 'glazing', a, b, 0.12, EAVE, glassEnd, 0);
    for (let i = 0; i < n; i++) {
      const p = lerp(a, b, i / n);
      if (d.posts) box(out, 'steel', [p[0] - 0.22, 0, p[1] - 0.22], [p[0] + 0.22, LOW, p[1] + 0.22], mullion);
      if (!d.bars) continue;
      const m = lerp(a, b, (i + 0.5) / n);
      box(out, 'steel', [m[0] - 0.07, 0.12, m[1] - 0.07], [m[0] + 0.07, EAVE, m[1] + 0.07], mullion);
    }
    if (d.bars)
      for (let y = 1.9; y < EAVE - 1; y += 1.95) {
        wall(out, 'steel', a, b, y - 0.05, y + 0.05, mullion, -0.09);
        wall(out, 'steel', b, a, y - 0.05, y + 0.05, mullion, 0.09);
      }
  }
  const last = c1;
  if (d.posts) box(out, 'steel', [last[0] - 0.22, 0, last[1] - 0.22], [last[0] + 0.22, LOW, last[1] + 0.22], mullion);
  const outline = [A, B, C, D, E, F];
  for (const t of ears(outline)) {
    face(out, 'base', t.map(([x, z]) => [x, 0.12, z]), [0, 1, 0], lobbyFloor);
    face(out, 'roof', t.map(([x, z]) => [x, EAVE, z]), [0, 1, 0], lobbyRoof);
    face(out, 'roof', t.map(([x, z]) => [x, EAVE - 0.02, z]), [0, -1, 0], inside);
  }
  // Low flat roof over the park entrance.
  box(out, 'steel', [-11, 5.2, 45.2], [3, 5.75, 58.5], beam);
  for (const x of [-9.6, 1.6]) for (const z of [51.5, 57.4]) box(out, 'steel', [x - 0.14, 0, z - 0.14], [x + 0.14, 5.2, z + 0.14], column);
}

/** Cuts a line at height z into the parts outside the red hall. */
function outside(ring, z, x0, x1, gap) {
  const hits = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    if (a[1] > z === b[1] > z) return;
    hits.push(a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]));
  });
  if (hits.length < 2) return [[x0, x1]];
  return [[x0, Math.min(...hits) - gap], [Math.max(...hits) + gap, x1]];
}

function canopy(out, d) {
  const { x0, x1, z0, z1 } = CANOPY;
  const ring = hall(d.sides, 0.3);
  const turned = ring.map(([x, z]) => [z, x]);
  const bar = (key, a, b, color) => box(out, key, a, b, color);
  // Edge fascia.
  bar('steel', [x0, LOW, z1 - 0.5], [x1, HIGH, z1], beam);
  bar('steel', [x0, LOW, z0], [x1, HIGH, z0 + 0.5], beam);
  bar('steel', [x0, LOW, z0 + 0.5], [x0 + 0.5, HIGH, z1 - 0.5], beam);
  bar('steel', [x1 - 0.5, LOW, z0 + 0.5], [x1, HIGH, z1 - 0.5], beam);
  // Beams in both directions, open around the drum.
  const cross = [58.6, 43.5, 28.4, 13.3, -1.8, -16.9, -31.9, -47];
  for (const z of [...(d.fine ? cross : cross.filter((_, i) => i % 2 === 0)), -62])
    for (const [a, b] of outside(ring, z, x0 + 0.5, x1 - 0.5, 0.2)) bar('steel', [a, LOW, z - 0.3], [b, HIGH - 0.05, z + 0.3], beam);
  const pitch = 34.7 / 4;
  for (let i = 0; i <= 12; i += d.fine ? 1 : 2) {
    const x = -60.4 + pitch * i;
    for (const [a, b] of outside(turned, x, z0 + 0.5, z1 - 0.5, 0.2))
      bar('steel', [x - 0.25, LOW + 0.05, a], [x + 0.25, HIGH - 0.1, b], beam);
  }
  // Tilted blades, each run from edge to edge.
  const n = d.blades;
  for (let i = 0; i < n; i++) {
    const z = z0 + 1.2 + ((z1 - z0 - 2.4) * (i + 0.5)) / n;
    const w = d.fine ? 0.42 : (0.27 * (z1 - z0)) / n;
    for (const [a, b] of outside(ring, z, x0 + 0.5, x1 - 0.5, 0.5)) {
      const [y0, y1] = [LOW + 0.3, HIGH - 0.25];
      face(out, 'roof', [[a, y0, z + w], [b, y0, z + w], [b, y1, z - w], [a, y1, z - w]], [0, 1, 1], louvre);
      face(out, 'roof', [[a, y0 - 0.06, z + w - 0.04], [b, y0 - 0.06, z + w - 0.04], [b, y1 - 0.06, z - w - 0.04], [a, y1 - 0.06, z - w - 0.04]], [0, -1, -1], louvreShade);
    }
  }
  for (const [i, x] of COLUMNS_X.entries())
    for (const [j, z] of COLUMNS_Z.entries()) {
      if (i % 3 && j % 4) continue;
      const s = d.round;
      for (let k = 0; k < s; k++) {
        const [t0, t1] = [(2 * Math.PI * k) / s, (2 * Math.PI * (k + 1)) / s];
        const p = (t, y) => [x + 0.5 * Math.cos(t), y, z + 0.5 * Math.sin(t)];
        face(out, 'steel', [p(t0, DEEP), p(t1, DEEP), p(t1, LOW), p(t0, LOW)], [Math.cos((t0 + t1) / 2), 0, Math.sin((t0 + t1) / 2)], column);
      }
    }
}

function build(out, d) {
  drum(out, d);
  shell(out, d);
  canopy(out, d);
}
export const buildSkyline = (out) => build(out, { sides: 8, blades: 28, round: 3 });
export const buildDistrict = (out) => build(out, { sides: 16, blades: 72, round: 6, fine: true, posts: true });
export const buildMaster = (out) =>
  build(out, { sides: 32, blades: 72, round: 12, fine: true, posts: true, bars: true, levels: true });

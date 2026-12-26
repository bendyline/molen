/**
 * Exterior of the Museo del Noreste: windowless volumes of pale clay blocks in shifted courses that
 * lean over the plaza, narrow deep gaps between them, the glazed entrance cut into the northwest
 * volume, roof terraces with glass railings and the glazed truss bridge to the older history
 * museum. West and north side are measured in two openly licensed photographs; the plan is the
 * mapped outline. Units are metres; y = 0 is the floor of the entrance, +Z looks west to the plaza,
 * +X south.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  clay: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  plain: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'door', graph: 'metal_painted', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.25 },
};

const tones = ['cbbda8', 'c7b9a4', 'cec0ac', 'c9bba6', 'c4b6a1'].map(rgb);
const clay = rgb('c9bba6');
const under = rgb('8f8271');
const ledge = rgb('b3a693');
const gapWall = rgb('7a6f62');
const gapDark = rgb('45403a');
const deck = rgb('a39c90');
const steps = rgb('77736b');
const stepEdge = rgb('6c6861');
const black = rgb('2b2c2e');
const pane = rgb('27302f');
const pale = rgb('8fa39d');
const rail = rgb('a9c4bf');

const TOP = 14.6;
const LOW = -7;
const COURSES = 24;
const STEP = TOP / COURSES;
const NORTH = -25.45;
const WEST = 25.24;

/** Convex polygon whose visible side looks toward `dir`. */
function face(out, slot, points, dir, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : [...points].reverse();
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}

/** Repeatable scatter of the five block tones. */
const mix = (a, b, c) => {
  const n = (a * 73 + b * 151 + c * 283 + a * b * 37 + b * b * 11) % 101;
  return ((n * n) % 97) % 5;
};

/** Corners of the rectangle [x0, x1, z0, z1] with its sides moved outward by `o` = [n, w, s, e]. */
const ring = ([x0, x1, z0, z1], o) => [
  [x0 - o[0], z0 - o[3]],
  [x0 - o[0], z1 + o[1]],
  [x1 + o[2], z1 + o[1]],
  [x1 + o[2], z0 - o[3]],
];
const DIRS = [
  [-1, 0, 0],
  [0, 0, 1],
  [1, 0, 0],
  [0, 0, -1],
];

/**
 * One volume of the museum. `lean` says how far each side (north, west, south, east) reaches out at
 * the top compared with the foot, `hidden` lists sides inside the building.
 */
function volume(out, v, detail) {
  const top = v.top ?? TOP;
  const n = detail === 0 ? 1 : detail === 1 ? 6 : COURSES;
  const offset = (k) => {
    if (detail === 0) return [0, 0, 0, 0];
    const t = (k + 0.5) / n - 1;
    return v.lean.map((l, i) => {
      const shift = detail === 1 ? 0 : (((k * 7 + i * 5 + v.seed * 3) % 11) / 10 - 1) * 0.13;
      return l * t + shift;
    });
  };
  const at = (p, y) => [p[0], y, p[1]];
  let below = null;
  for (let k = 0; k < n; k++) {
    const y0 = k === 0 ? LOW : (top * k) / n;
    const y1 = (top * (k + 1)) / n;
    const r = ring(v.plan, offset(k));
    for (let i = 0; i < 4; i++) {
      if (v.hidden?.includes(i)) continue;
      const a = r[i];
      const b = r[(i + 1) % 4];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const p = (s, y) => at([a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l], y);
      const door = (q) => (detail > 0 && i === 1 && q >= 0 ? v.door?.(q, n)?.map((x) => NORTH + x - a[0]) : null);
      const cut = door(k);
      const runs = cut ? [[0, cut[0]], [cut[1], l]] : [[0, l]];
      const parts = [];
      if (k === 0 && cut) parts.push([0, l, y0, 0], ...runs.map(([s, e]) => [s, e, 0, y1]));
      else parts.push(...runs.map(([s, e]) => [s, e, y0, y1]));
      // Cut ends of the blocks beside the entrance.
      for (const [e, side] of cut ? [[cut[0], 1], [cut[1], -1]] : []) {
        const [x, , z] = p(e, 0);
        const lo = Math.max(y0, 0);
        face(out, 'clay', [[x, lo, z], [x, y1, z], [x, y1, WEST - 0.95], [x, lo, WEST - 0.95]], [side, 0, 0], clay);
      }
      for (const [s, e, lo, hi] of parts) {
        const blocks = detail > 1 ? Math.max(1, Math.round((e - s) / 2.7)) : 1;
        const half = detail > 1 && k % 2 && blocks > 1 ? 0.5 : 0;
        const marks = [s];
        for (let q = 1; q <= blocks; q++) if (q - half < blocks) marks.push(s + ((e - s) * (q - half)) / blocks);
        marks.push(e);
        for (let q = 1; q < marks.length; q++) {
          if (marks[q] - marks[q - 1] < 0.01) continue;
          const tone = detail > 1 ? tones[mix(q, k, i + v.seed)] : clay;
          face(out, 'clay', [p(marks[q - 1], lo), p(marks[q], lo), p(marks[q], hi), p(marks[q - 1], hi)], DIRS[i], tone);
        }
      }
      if (below && detail > 0) {
        const c = below[i];
        const d = below[(i + 1) % 4];
        const dir = DIRS[i];
        const out2 = (a[0] - c[0]) * dir[0] + (a[1] - c[1]) * dir[2];
        if (Math.abs(out2) > 0.002) {
          // No ledge where the entrance is open above and below the joint.
          const under2 = door(k - 1);
          const q = (from, to, s) => at([from[0] + ((to[0] - from[0]) * s) / l, from[1] + ((to[1] - from[1]) * s) / l], y0);
          const open = cut && under2 ? [Math.max(cut[0], under2[0]), Math.min(cut[1], under2[1])] : null;
          for (const [s, e] of open ? [[0, open[0]], [open[1], l]] : [[0, l]])
            face(out, 'clay', [q(a, b, s), q(a, b, e), q(c, d, e), q(c, d, s)], [0, out2 > 0 ? -1 : 1, 0], out2 > 0 ? under : ledge);
        }
      }
    }
    below = r;
  }
  // Rim and roof.
  const floor = top - 0.35;
  const inner = ring(v.plan, offset(n - 1).map((o) => o - 0.45));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    if (detail > 0) {
      face(out, 'clay', [at(below[i], top), at(below[j], top), at(inner[j], top), at(inner[i], top)], [0, 1, 0], clay);
      face(out, 'clay', [at(inner[i], floor), at(inner[j], floor), at(inner[j], top), at(inner[i], top)], DIRS[i].map((q) => -q), clay);
    }
  }
  const lid = detail > 0 ? inner : below;
  face(out, 'roof', lid.map((p) => at(p, detail > 0 ? floor : top)), [0, 1, 0], deck);
  // A plain core keeps the fine seams between the blocks closed.
  if (detail > 1) {
    const c = ring(v.plan, v.lean.map((l) => -Math.max(0, l) - 0.4));
    for (let i = 0; i < 4; i++)
      face(out, 'plain', [at(c[i], v.door ? 2.9 : LOW), at(c[(i + 1) % 4], v.door ? 2.9 : LOW), at(c[(i + 1) % 4], floor), at(c[i], floor)], DIRS[i], under);
  }
}

const VOLUMES = [
  // Northwest volume with the entrance: the steps of the opening follow the courses.
  {
    plan: [NORTH, -8.15, 14.4, WEST],
    lean: [0.35, 0.3, 0.95, 0.35],
    seed: 1,
    door: (k, n) => (n === COURSES ? (k < 3 ? [0.9, 9.6] : k < 4 ? [0.9, 7.2] : null) : k < 1 ? [0.9, 8.4] : null),
  },
  { plan: [-5.55, 2.45, 4, WEST], lean: [0.6, 0.25, -0.2, 0], seed: 4, hidden: [3] },
  { plan: [5.35, 27.13, -3.9, WEST], lean: [0.3, 0.2, 0.15, 0.2], seed: 2 },
  { plan: [NORTH, -15.7, -15.1, 10.85], lean: [0.3, -0.5, 0, 0.2], seed: 3, top: 14.4, hidden: [2] },
  { plan: [-25.5, -16.55, -26.26, -18.6], lean: [0.15, 0.15, 0.15, 0.15], seed: 6, top: 14.2 },
  // Sides toward the back of the block, in the same manner.
  { plan: [-15.7, 5.9, -18.06, 4], lean: [0, 0, 0.3, 0.3], seed: 5, hidden: [1] },
  { plan: [8.66, 18.25, -6.36, -2], lean: [0.2, 0, 0.2, 0.2], seed: 0, top: 13.4, hidden: [1] },
];

function core(out) {
  // The deep gaps between the volumes end at one plain wall.
  for (const [x0, x1, z0, z1, color] of [
    [NORTH + 3.2, 5.2, -15.3, WEST - 3.4, gapWall],
    [NORTH + 2.4, -15.4, -19, -15.3, gapDark],
    [-15.4, 5.2, -17.4, -15.3, gapWall],
  ]) {
    box(out, 'plain', [x0, LOW, z0], [x1, 14.05, z1], color);
    face(out, 'roof', [[x0, 14.1, z0], [x1, 14.1, z0], [x1, 14.1, z1], [x0, 14.1, z1]], [0, 1, 0], deck);
  }
}

function entrance(out, detail) {
  // Glass front behind the opening; the doors lie deeper under the lower lintel.
  const x0 = NORTH + 0.9;
  const z = WEST - 0.95;
  const high = 4 * STEP;
  const low = 3 * STEP;
  const front = [0, 0, 1];
  const wallAt = (slot, a, b, lo, hi, d, color) =>
    face(out, slot, [[a, lo, d], [b, lo, d], [b, hi, d], [a, hi, d]], front, color);
  const end = detail > 1 ? 9.6 : 8.4;
  wallAt('glass', x0, NORTH + 7.2, 0, 2.95, z, pane);
  wallAt('glass', NORTH + 7.2, NORTH + end, 0, 2.95, z - (detail > 1 ? 1.4 : 0), black);
  face(out, 'plain', [[x0, 0, z - 1.6], [NORTH + end, 0, z - 1.6], [NORTH + end, 0, WEST - 0.1], [x0, 0, WEST - 0.1]], [0, 1, 0], gapWall);
  // Side of the deeper door recess.
  face(out, 'plain', [[NORTH + end, 0, z - 1.6], [NORTH + end, 0, z], [NORTH + end, 2.95, z], [NORTH + end, 2.95, z - 1.6]], [-1, 0, 0], under);
  // Dark stone steps lead from the platform down around the corner to the lower paving.
  const n = detail > 1 ? 13 : 3;
  for (let i = 0; i < n; i++) {
    const t = (i * 12) / (n - 1);
    box(out, 'plain', [NORTH - 0.7 - t * 0.3, LOW + t * 0.05, 24 - t * 0.05], [-14.5 + t * 0.04, -0.02 - t * 0.16, WEST + 0.7 + t * 0.3], i % 2 ? stepEdge : steps);
  }
  if (detail < 2) return;
  face(out, 'plain', [[x0, high, z - 1.6], [NORTH + 7.2, high, z - 1.6], [NORTH + 7.2, high, WEST - 0.1], [x0, high, WEST - 0.1]], [0, -1, 0], black);
  face(out, 'plain', [[NORTH + 7.2, low, z - 1.6], [NORTH + end, low, z - 1.6], [NORTH + end, low, WEST - 0.1], [NORTH + 7.2, low, WEST - 0.1]], [0, -1, 0], black);
  face(out, 'glass', [[NORTH + 7.2, 0, z - 1.4], [NORTH + 7.2, 0, z], [NORTH + 7.2, high, z], [NORTH + 7.2, high, z - 1.4]], [1, 0, 0], pane);
  for (let i = 0; i <= 5; i++) {
    const x = x0 + 0.05 + i * 1.24;
    box(out, 'steel', [x, 0, z], [x + 0.06, high, z + 0.06], black);
  }
}

/** Upright glass of a terrace railing, visible from both sides, with thin posts. */
function railing(out, a, b, y, detail) {
  const dir = [b[1] - a[1], 0, a[0] - b[0]];
  const p = [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 1.1, b[1]], [a[0], y + 1.1, a[1]]];
  face(out, 'glass', p, dir, rail);
  face(out, 'glass', p, dir.map((v) => -v), rail);
  if (detail < 3) return;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.round(l / 2);
  for (let i = 0; i <= n; i++) {
    const x = a[0] + ((b[0] - a[0]) * i) / n;
    const z = a[1] + ((b[1] - a[1]) * i) / n;
    box(out, 'steel', [x - 0.04, y, z - 0.04], [x + 0.04, y + 1.15, z + 0.04], pale);
  }
}

/** Straight steel bar with a square section between two points of one upright plane x or z = const. */
function bar(out, a, b, t, color) {
  const along = a.map((v, i) => b[i] - v);
  const l = Math.hypot(...along);
  const u = along.map((v) => v / l);
  const flat = Math.abs(u[2]) < 1e-6 ? [0, 0, 1] : [1, 0, 0];
  const s = [u[1] * flat[2] - u[2] * flat[1], u[2] * flat[0] - u[0] * flat[2], u[0] * flat[1] - u[1] * flat[0]];
  const c = (p, i, j) => p.map((v, k) => v + (flat[k] * i + s[k] * j) * t * 0.5);
  for (const [i, j, i2, j2] of [[1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]])
    face(out, 'steel', [c(a, i, j), c(a, i2, j2), c(b, i2, j2), c(b, i, j)], flat.map((v, k) => v * (i + i2) + s[k] * (j + j2)), color);
}

function roofs(out, detail) {
  if (detail > 0) {
    railing(out, [NORTH + 0.5, 10.4], [NORTH + 0.5, -2], 14.4, detail);
    railing(out, [NORTH + 0.5, 10.4], [-13, 10.4], 14.4, detail);
    railing(out, [5.9, WEST - 0.3], [26.7, WEST - 0.3], TOP, detail);
    railing(out, [5.9, WEST - 0.3], [5.9, 14], TOP, detail);
    railing(out, [26.7, WEST - 0.3], [26.7, 14], TOP, detail);
    box(out, 'glass', [15.1, 14.2, 18.8], [18.8, 16.7, 22.2], pane);
  }
  // Dark screen on the northeast volume and the open steel frame beside it.
  box(out, 'steel', [NORTH + 0.8, 13.8, -25.4], [-17.4, 15.8, -19.2], black);
  const [x0, x1, z0, z1] = [NORTH + 4, NORTH + 9.4, -20.6, -15.3];
  const y1 = 20.2;
  if (detail < 2) {
    box(out, 'steel', [x0, 13.8, z0], [x1, y1, z1], rgb('5d6266'));
    return;
  }
  const corners = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
  corners.forEach(([x, z], i) => {
    const [x2, z2] = corners[(i + 1) % 4];
    const [mx, mz] = [(x + x2) / 2, (z + z2) / 2];
    bar(out, [x, 13.8, z], [x, y1, z], 0.28, black);
    bar(out, [mx, 13.8, mz], [mx, y1, mz], 0.16, black);
    for (const y of [15.9, 18, y1 - 0.12]) bar(out, [x, y, z], [x2, y, z2], y > 19 ? 0.3 : 0.16, black);
    for (const y of [13.8, 15.9, 18]) {
      bar(out, [x, y, z], [mx, y + 2.1, mz], 0.09, black);
      bar(out, [x2, y, z2], [mx, y + 2.1, mz], 0.09, black);
    }
  });
}

/** Glazed truss bridge to the Museo de Historia Mexicana; its diagonals meet over the middle. */
function bridge(out, detail) {
  const [x0, x1, z0, z1] = [-52.35, NORTH + 0.3, 2.45, 5.45];
  const [y0, y1] = [-0.3, 3.5];
  box(out, 'steel', [x0, y1 - 0.35, z0], [x1, y1, z1], black);
  box(out, 'steel', [x0, y0, z0], [x1, y0 + 0.45, z1], black);
  box(out, 'glass', [x0 + 0.05, y0 + 0.4, z0 + 0.25], [x1, y1 - 0.3, z1 - 0.25], detail > 0 ? pale : black);
  if (detail < 2) return;
  const n = 14;
  const w = (NORTH - x0) / n;
  for (const z of [z0 + 0.08, z1 - 0.08])
    for (let i = 0; i <= n; i++) {
      const x = x0 + 0.08 + i * w * 0.995;
      bar(out, [x, y0 + 0.45, z], [x, y1 - 0.35, z], 0.14, black);
      if (i === n) continue;
      const [lo, hi] = i < n / 2 ? [x + w, x] : [x, x + w];
      bar(out, [lo, y0 + 0.45, z], [hi, y1 - 0.35, z], 0.12, black);
    }
}

function build(out, detail) {
  for (const v of VOLUMES) volume(out, v, detail);
  core(out);
  if (detail > 0) entrance(out, detail);
  roofs(out, detail);
  bridge(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);

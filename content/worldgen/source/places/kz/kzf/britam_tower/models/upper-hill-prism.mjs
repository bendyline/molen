/**
 * Britam Tower, Nairobi: a square base turned by an eighth into a smaller square roof, so that
 * eight tall triangles make the shaft. Blue-green glass follows the folds. The mast above the
 * folded roof carries a cage of helical wind turbine blades. +X is the east side, where the high
 * corner of the roof and one of the two name signs face the photographed view.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube, tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  mast: { graph: 'metal_painted', slot: 'trim', metallic: 0.35, roughness: 0.62 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.58 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.2, roughness: 0.74 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Britam solar glass',
    slot: 'window',
    metallic: 0.22,
    roughness: 0.28,
  },
};

const smoke = ['4d5459', '535a5e', '484f55', '575d60'].map(rgb);
const seam = ['2f7480', '377f89', '2a6b78'].map(rgb);
const lobby = rgb('5b7480');
const fin = rgb('827f79');
const floorLine = rgb('3a4044');
const rail = rgb('b9bdbd');
const deck = rgb('8b8f8f');
const plinth = rgb('9c978c');
const navy = rgb('2c4a66');
const letterBlue = rgb('1d3f9c');
const letterRed = rgb('c9302c');

/** Half side of the mapped base, half diagonal of the roof, and the roof's corner heights. */
const BASE = 20.4;
const TOP = 17;
const HIGH = 133.1;
const LOW = 128.6;
const FLOORS = 32;
const SEAM = 3.7;
const DEEP = -4.4;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b, k) => a.map((v, i) => v + b[i] * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => a.map((v) => v / Math.sqrt(dot(a, a)));

/** Quarter turns about the vertical axis: 0 is the east side, 1 the south side. */
const turn = (k, [x, y, z]) => [
  [x, y, z],
  [-z, y, x],
  [-x, y, -z],
  [z, y, -x],
][k];
const corner = (k) => turn(k, [TOP, k % 2 ? LOW : HIGH, 0]);

/** The eight faces as { left(y), right(y), top, seams }, seen from outside. */
function faces() {
  const list = [];
  for (let k = 0; k < 4; k++) {
    const apex = corner(k);
    const a = turn(k, [BASE, 0, BASE]);
    const b = turn(k, [BASE, 0, -BASE]);
    list.push({ outline: [a, b, apex], left: [a, apex], right: [b, apex], seams: false });
    // Between the top corners of this side and the next one, down to the shared base corner.
    const next = corner((k + 1) % 4);
    list.push({ outline: [a, apex, next], left: [a, next], right: [a, apex], seams: true });
  }
  return list;
}

/** Where the horizontal line at height y meets the edge from its foot to its head. */
const along = ([foot, head], y) => mix(foot, head, y / head[1]);

function shaftFace(out, face, detail) {
  const { outline, left, right, seams } = face;
  const n = unit(cross(sub(outline[1], outline[0]), sub(outline[2], outline[0])));
  const e = unit(cross([0, 1, 0], n));
  const v = cross(n, e);
  const low = Math.min(left[1][1], right[1][1]);
  const width = (y) => {
    const d = sub(along(right, y), along(left, y));
    return Math.sqrt(dot(d, d));
  };
  // The height at which the two seams of a face stop touching each other.
  const open = seams ? (low * 2 * SEAM) / width(low) : 0;
  const step = low / FLOORS;
  const levels = [0];
  const stride = [32, 4, 1][detail];
  for (let j = stride; j <= FLOORS; j += stride) levels.push(j * step);
  if (seams && detail < 2) levels.push(open);
  levels.sort((a, b) => a - b);
  const strip = (y0, y1, from0, to0, from1, to1, tint, d = 0) => {
    const at = (y, t) => add(mix(along(left, y), along(right, y), t), n, d);
    quad4(out, 'glass', at(y0, from0), at(y0, to0), at(y1, to1), at(y1, from1), tint);
  };
  for (let j = 0; j + 1 < levels.length; j++) {
    const [y0, y1] = [levels[j], levels[j + 1]];
    if (y1 - y0 < 0.01) continue;
    if (!seams) {
      if (y1 >= left[1][1] - 0.01) tri(out, 'glass', along(left, y0), along(right, y0), left[1], smoke[j % 4]);
      else strip(y0, y1, 0, 1, 0, 1, y1 < 9 ? lobby : smoke[(j * 3) % 4]);
      continue;
    }
    const s0 = y0 <= open ? 0.5 : SEAM / width(y0);
    const s1 = y1 <= open ? 0.5 : SEAM / width(y1);
    const teal = seam[j % 3];
    if (y0 === 0) {
      tri(out, 'glass', left[0], along(right, y1), along(left, y1), teal);
      continue;
    }
    strip(y0, y1, 0, s0, 0, s1, teal);
    strip(y0, y1, 1 - s0, 1, 1 - s1, 1, teal);
    const dark = smoke[(j * 3) % 4];
    if (s1 > 0.499) continue;
    if (s0 < 0.499) strip(y0, y1, s0, 1 - s0, s1, 1 - s1, dark);
    else {
      const upper = (t) => mix(along(left, y1), along(right, y1), t);
      tri(out, 'glass', mix(along(left, y0), along(right, y0), 0.5), upper(1 - s1), upper(s1), dark);
    }
  }
  if (seams) {
    // The top edge rises to the high corner, so one last triangle closes the face.
    const flat = SEAM / width(low);
    const [L, R] = [along(left, low), along(right, low)];
    const highLeft = left[1][1] > right[1][1];
    const peak = highLeft ? left[1] : right[1];
    if (highLeft) {
      tri(out, 'glass', L, mix(L, R, flat), peak, seam[0]);
      tri(out, 'glass', mix(L, R, flat), R, peak, smoke[1]);
    } else {
      tri(out, 'glass', mix(L, R, 1 - flat), R, peak, seam[0]);
      tri(out, 'glass', L, mix(L, R, 1 - flat), peak, smoke[1]);
    }
  }
  // Fine upright fins on the smoked glass, cut to the shape between the seams.
  const region = seams
    ? [mix(along(left, open), along(right, open), 0.5),
      mix(along(left, low), along(right, low), 1 - SEAM / width(low)),
      mix(along(left, low), along(right, low), SEAM / width(low))]
    : outline;
  const flat = region.map((p) => [dot(sub(p, region[0]), e), dot(sub(p, region[0]), v)]);
  const us = flat.map((p) => p[0]);
  const [u0, u1] = [Math.min(...us), Math.max(...us)];
  const spacing = [6.6, 3.2, 1.6][detail];
  const count = Math.floor((u1 - u0 - 0.6) / spacing);
  const start = (u0 + u1 - count * spacing) / 2;
  const half = [0.34, 0.17, 0.09][detail];
  for (let i = 0; i <= count; i++) {
    const u = start + i * spacing;
    const hits = [];
    for (let k = 0; k < 3; k++) {
      const [p, q] = [flat[k], flat[(k + 1) % 3]];
      if ((p[0] - u) * (q[0] - u) >= 0) continue;
      hits.push(p[1] + ((q[1] - p[1]) * (u - p[0])) / (q[0] - p[0]));
    }
    if (hits.length < 2) continue;
    const [v0, v1] = [Math.min(...hits), Math.max(...hits)];
    if (v1 - v0 < 2) continue;
    const at = (du, w, d) => add(add(add(region[0], e, u + du), v, w), n, d);
    const d = detail === 2 ? 0.26 : 0.09;
    quad4(out, 'trim', at(-half, v0, d), at(half, v0, d), at(half, v1, d), at(-half, v1, d), fin);
    if (detail < 2) continue;
    quad4(out, 'trim', at(-half, v0, 0), at(-half, v0, d), at(-half, v1, d), at(-half, v1, 0), fin);
    quad4(out, 'trim', at(half, v0, d), at(half, v0, 0), at(half, v1, 0), at(half, v1, d), fin);
  }
  if (!detail) return;
  for (let j = 1; j < FLOORS; j += detail === 1 ? 4 : 1) {
    const y = j * step;
    const at = (h, p) => add(along(p, h), n, 0.05);
    if (width(y) < 1.4) continue;
    quad4(out, 'trim', at(y, left), at(y, right), at(y + 0.3, right), at(y + 0.3, left), floorLine);
  }
  const lift = (p) => add(p, n, 0.1);
  for (const [foot, head] of seams ? [] : [left, right])
    tube(out, 'trim', lift(foot), lift(head), 0.2, fin, 4);
}

function crown(out, detail) {
  const c = [0, 1, 2, 3].map(corner);
  tri(out, 'roof', c[0], c[2], c[1], deck);
  tri(out, 'roof', c[2], c[0], c[3], deck);
  if (detail) {
    for (let k = 0; k < 4; k++) {
      const [a, b] = [c[k], c[(k + 1) % 4]].map((p) => [p[0] * 0.985, p[1], p[2] * 0.985]);
      const up = (p, h) => [p[0], p[1] + h, p[2]];
      tube(out, 'trim', up(a, 0.1), up(b, 0.1), 0.22, fin, 4);
      for (const h of detail > 1 ? [0.9, 1.7] : [1.7]) tube(out, 'trim', up(a, h), up(b, h), 0.07, rail, 3);
      const posts = detail > 1 ? 9 : 4;
      for (let i = 0; i <= posts; i++) {
        const p = mix(a, b, i / posts);
        tube(out, 'trim', p, up(p, 1.7), 0.07, rail, 3);
      }
    }
  }
  abox(out, 'roof', [-3.1, 128, -3.8], [3.1, 134.4, 3.8], deck, { bottom: false });
}

/** Strokes of the letters in a 1 x 1.4 box: [x0, y0, x1, y1]; 'i' gets a red dot. */
const letters = [
  { w: 1, bars: [[0, 0, 0.24, 1.4], [0.24, 0, 0.9, 0.22], [0.24, 0.6, 0.84, 0.82], [0.24, 1.18, 0.84, 1.4], [0.72, 0.22, 0.98, 0.62], [0.66, 0.8, 0.9, 1.2]] },
  { w: 0.66, bars: [[0, 0, 0.24, 1], [0.24, 0.76, 0.6, 1]] },
  { w: 0.28, bars: [[0, 0, 0.24, 0.98]], dot: [0, 1.12, 0.24, 1.38] },
  { w: 0.66, bars: [[0.16, 0, 0.4, 1.28], [0, 0.78, 0.62, 1], [0.4, 0, 0.62, 0.2]] },
  { w: 0.9, bars: [[0.58, 0, 0.82, 1], [0.08, 0.8, 0.58, 1], [0.06, 0, 0.58, 0.18], [0, 0.12, 0.22, 0.5], [0.14, 0.42, 0.58, 0.6]] },
  { w: 1.3, bars: [[0, 0, 0.24, 1], [0.24, 0.78, 1.2, 1], [0.5, 0, 0.72, 0.8], [0.98, 0, 1.22, 0.8]] },
];

/** The name across the roof, read from the east (s = 1) or the west (s = -1). */
function sign(out, s, x, detail) {
  const height = 3.15;
  const gap = 0.16;
  const total = letters.reduce((sum, l) => sum + l.w + gap, -gap);
  const y = 134.7;
  const put = (slot, [a, b, c, d], u, tint) => {
    const z = [a, c].map((q) => -s * (u + q - total / 2) * height);
    abox(out, slot, [x - 0.2, y + b * height, Math.min(...z)], [x + 0.2, y + d * height, Math.max(...z)], tint);
  };
  let u = 0;
  for (const letter of letters) {
    const bars = detail ? letter.bars : letter.bars.slice(0, 1);
    for (const bar of bars) put('mast', bar, u, letterBlue);
    if (letter.dot && detail) put('mast', letter.dot, u, letterRed);
    u += letter.w + gap;
  }
  const reach = (total * height) / 2;
  abox(out, 'trim', [x - 0.12, y - 0.35, -reach], [x + 0.12, y, reach], fin);
  if (!detail) return;
  for (let i = 0; i <= 4; i++) {
    const z = -reach + 0.4 + ((2 * reach - 0.8) * i) / 4;
    const roof = HIGH - ((HIGH - LOW) * Math.abs(z)) / TOP;
    abox(out, 'trim', [x - 0.12, roof - 0.5, z - 0.12], [x + 0.12, y - 0.3, z + 0.12], fin, { bottom: false });
  }
}

/** Upright shaft between circles of the given radii. */
function shaft(out, y0, y1, r0, r1, sides, tint, cap = false) {
  const ring = (y, r) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-2 * Math.PI * i) / sides;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    });
  const [a, b] = [ring(y0, r0), ring(y1, r1)];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, 'mast', a[i], a[j], b[j], b[i], tint);
  }
  if (cap) fan(out, 'mast', b, tint);
}

function mast(out, detail) {
  const sides = [6, 8, 14][detail];
  shaft(out, 132, 151, 2, 1.8, sides, navy);
  shaft(out, 151, 183, 1.8, 1.45, sides, navy, true);
  shaft(out, 183, 197.2, 1.05, 0.8, sides, navy);
  shaft(out, 197.2, 197.6, 0.8, 2, sides, navy);
  shaft(out, 197.6, 198.4, 2, 2, sides, navy, true);
  shaft(out, 198.4, 199.3, 0.8, 0.7, sides, navy, true);
  shaft(out, 199.3, 200.1, 0.16, 0.1, detail ? 5 : 3, navy, true);
  const steps = [9, 16, 30][detail];
  const radius = (t) => 2.8 + 2.5 * Math.sin(Math.PI * t);
  const at = (blade, t, r = radius(t)) => {
    const a = (2 * Math.PI * blade) / 3 + 2.1 * Math.PI * t;
    return [r * Math.cos(a), 151 + 31 * t, r * Math.sin(a)];
  };
  for (let blade = 0; blade < 3; blade++) {
    const path = Array.from({ length: steps + 1 }, (_, i) => at(blade, i / steps));
    tubePath(out, 'mast', path, [0.34, 0.3, 0.27][detail], navy, [3, 4, 5][detail]);
    const arms = [2, 5, 9][detail];
    for (let i = 0; i < arms; i++) {
      const t = arms === 2 ? i : i / (arms - 1);
      tube(out, 'mast', at(blade, t, 1.2), at(blade, t), 0.13, navy, 3);
    }
  }
}

function foot(out, detail) {
  abox(out, 'base', [-BASE - 0.1, DEEP, -BASE - 0.1], [BASE + 0.1, 0.02, BASE + 0.1], plinth, { bottom: false });
  if (detail < 2) return;
  // Bays of the ground floor glazing on the four base sides; the map shows no entrance.
  for (let k = 0; k < 4; k++) {
    for (let i = -4; i <= 4; i++) {
      const lean = (BASE - TOP) / (k % 2 ? LOW : HIGH);
      const p = (h, d) => turn(k, [BASE - lean * h + d, h, i * 4.2 * (1 - h / 140)]);
      tube(out, 'trim', p(0, 0.2), p(8, 0.2), 0.17, fin, 4);
    }
  }
}

function build(out, detail) {
  foot(out, detail);
  for (const face of faces()) shaftFace(out, face, detail);
  crown(out, detail);
  sign(out, 1, 3.2, detail);
  sign(out, -1, -5.4, detail);
  mast(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { grade: -2 });

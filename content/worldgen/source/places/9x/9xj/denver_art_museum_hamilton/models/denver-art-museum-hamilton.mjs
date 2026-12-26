/**
 * Denver Art Museum, Hamilton Building: leaning titanium crystals with a long sharp prow over West
 * 13th Avenue and a second, lower prow over Acoma Plaza. The upper corners stand on the mapped
 * outline; heights, leans and the slit window are read from openly licensed photographs.
 * Units are metres. +X is east (Acoma Plaza), +Z is south, y = 0 is the plaza.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  titanium: { slot: 'wall', graph: 'metal_painted', roughness: 0.52, metallic: 0.3 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.25 },
  glass: { localRef: 'palette:#ffffff', name: 'dark slit glazing', slot: 'window', roughness: 0.25, metallic: 0.15 },
};

const wall = rgb('aca294');
const wallLight = rgb('b8afa1');
const wallShade = rgb('9b9184');
const joint = rgb('857c70');
const roof = rgb('b3b5b4');
const slit = rgb('2c4541');
const entry = rgb('2b3336');
const bridge = rgb('6f9288');

const DEEP = -2;
/**
 * Each crystal: upper corners [east, height, south] on the mapped outline, lower corners inset
 * where the wall leans out. `tone` picks the wall tint.
 */
const CRYSTALS = [
  // North prow over the avenue.
  {
    tone: wall,
    points: [[-1.1, 30.5, -83.3], [11.3, 26, -34.8], [-21.6, 24, -48.5], [-19.6, 24, -37.4], [3, 26, -18], [8.8, DEEP, -34.5], [10, DEEP, -27.5], [-12, DEEP, -34], [-10, DEEP, -22]],
  },
  // Block beside it, wide above and narrow below.
  {
    tone: wallLight,
    points: [[12.4, 26.5, -44.8], [25.4, 25.2, -37], [20.9, 27.2, -1.8], [7, 33.5, -1], [5, 31, -30], [9.5, DEEP, -27], [10.5, DEEP, -13], [6, DEEP, -3], [4, DEEP, -25]],
  },
  // West side.
  {
    tone: wallShade,
    points: [[-19.6, 23, -37.4], [-30.6, 19.5, -1.3], [-21, 19.5, 1.7], [0, 24, 2], [2, 25, -32], [-16.5, DEEP, -35], [-25, DEEP, -3], [-17, DEEP, 1], [0, DEEP, 2], [2, DEEP, -32]],
  },
  // Second prow over the plaza.
  {
    tone: wall,
    points: [[30.6, 16, 55.2], [16.2, 14.6, 46.9], [26.7, 13.2, 6.6], [23, 13.2, 18.4], [-4, 14.5, 4], [-6, 13.5, 40], [18.5, DEEP, 43.5], [18.5, DEEP, 9], [-4, DEEP, 6], [-6, DEEP, 40]],
  },
  // Southwest side.
  {
    tone: wallShade,
    points: [[-15, 14, 3.6], [-29.8, 12, 26.1], [-20, 11.5, 43.1], [2, 12, 42], [4, 14, 4], [-14, DEEP, 6], [-25.5, DEEP, 26], [-17.5, DEEP, 41], [2, DEEP, 42], [4, DEEP, 4]],
  },
  // Low south end, rising toward its tip.
  {
    tone: wallLight,
    points: [[13.6, 7.4, 47.4], [11.4, 9.6, 82.5], [-15.7, 8.8, 61.6], [-23.5, 8.6, 53.2], [-20, 8, 43.1], [2, 7.4, 36], [12.8, DEEP, 47.4], [10.2, DEEP, 78], [-13.5, DEEP, 60], [-20.5, DEEP, 52.5], [-17.5, DEEP, 43], [2, DEEP, 36]],
  },
  // Lower cores that close the joints between the crystals.
  {
    tone: wallShade,
    points: [[-10, 18, -36], [9, 18, -30], [14, 18, -4], [12, 14, 8], [-12, 14, 8], [-10, DEEP, -36], [9, DEEP, -28], [10, DEEP, -4], [10, DEEP, 8], [-12, DEEP, 8]],
  },
  {
    tone: wallShade,
    points: [[-17, 7.2, 36], [12, 7.2, 36], [12.6, 6.8, 50], [-17.5, 7.2, 50], [-17, DEEP, 36], [12, DEEP, 36], [12, DEEP, 50], [-16, DEEP, 50]],
  },
  // Low wedge that receives the footbridge.
  {
    tone: wallShade,
    points: [[-21.5, 11.6, -48.4], [-16.6, 11.6, -57], [-6, 11.6, -46], [-8, 11.6, -36], [-19.8, 11.6, -38], [-17.5, DEEP, -44], [-8, DEEP, -44], [-8, DEEP, -36], [-17, DEEP, -37]],
  },
];

/** Triangle or quad whose visible side looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : [...points].reverse();
  if (p.length === 4) quad(out, key, p, normalFor(p[0], p[1], p[2]), color);
  else
    out.addTriangle(key, 'palette:#ffffff', p, normalFor(p[0], p[1], p[2]), [[0, 0], [1, 0], [1, 1]], color);
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.sqrt(dot(a, a));
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Flat faces of the convex solid around some points: outward normal and ordered corners. */
function crystal(points) {
  const faces = [];
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++)
      for (let k = j + 1; k < points.length; k++) {
        const c = cross(sub(points[j], points[i]), sub(points[k], points[i]));
        if (dot(c, c) < 1e-6) continue;
        let n = unit(c);
        const side = points.map((p) => dot(n, sub(p, points[i])));
        if (side.some((v) => v > 0.02) && side.some((v) => v < -0.02)) continue;
        if (side.some((v) => v > 0.02)) n = [-n[0], -n[1], -n[2]];
        const on = points.filter((_, q) => Math.abs(side[q]) <= 0.02);
        // The same face again. A neighbor that only bends away by a little is a face of its own.
        if (faces.some((f) => [i, j, k].every((q) => f.on.includes(points[q])))) continue;
        // Walk around the corners by gift wrapping, counter-clockwise as seen from outside.
        const ring = [on[0]];
        for (const p of on) if (p[0] < ring[0][0] || (p[0] === ring[0][0] && (p[1] < ring[0][1] || (p[1] === ring[0][1] && p[2] < ring[0][2])))) ring[0] = p;
        for (;;) {
          const from = ring[ring.length - 1];
          let next = on.find((p) => p !== from);
          for (const p of on) {
            if (p === from || p === next) continue;
            const t = dot(n, cross(sub(next, from), sub(p, from)));
            const far = dot(sub(p, from), sub(p, from)) > dot(sub(next, from), sub(next, from));
            if (t < -1e-6 || (Math.abs(t) <= 1e-6 && far)) next = p;
          }
          if (next === ring[0] || ring.length > on.length) break;
          ring.push(next);
        }
        faces.push({ n, ring, on });
      }
  return faces;
}

/** Thin horizontal joints of the titanium shingles on one leaning face. */
function joints(out, { n, ring }, pitch) {
  const ys = ring.map((p) => p[1]);
  const [lo, hi] = [Math.max(0, Math.min(...ys)), Math.max(...ys)];
  const level = unit(cross([0, 1, 0], n));
  const rise = unit(cross(n, level));
  for (let y = Math.ceil(lo / pitch) * pitch + 0.4; y < hi - 0.3; y += pitch) {
    const ends = [];
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      if (a[1] > y === b[1] > y) return;
      const t = (y - a[1]) / (b[1] - a[1]);
      ends.push([a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]);
    });
    if (ends.length !== 2) continue;
    const along = sub(ends[1], ends[0]);
    const length = Math.sqrt(dot(along, along));
    if (length < 1.2) continue;
    const u = unit(along);
    const p = (e, s, w) => [0, 1, 2].map((k) => e[k] + u[k] * s * 0.25 + rise[k] * w + n[k] * 0.03);
    face(out, 'titanium', [p(ends[0], 1, -0.035), p(ends[1], -1, -0.035), p(ends[1], -1, 0.035), p(ends[0], 1, 0.035)], n, joint);
  }
}

function build(out, d) {
  for (const { tone, points } of CRYSTALS)
    for (const f of crystal(points)) {
      const top = f.n[1] > 0.75;
      if (f.n[1] < -0.99) continue;
      for (let i = 1; i < f.ring.length - 1; i++)
        face(out, top ? 'roof' : 'titanium', [f.ring[0], f.ring[i], f.ring[i + 1]], f.n, top ? roof : tone);
      if (d.pitch && !top) joints(out, f, d.pitch);
    }
  // Slit window in the long east face of the north prow.
  const east = crystal(CRYSTALS[0].points).find((f) => f.n[0] > 0.8);
  const at = (z, y) => {
    const o = east.ring[0];
    const x = o[0] - (east.n[1] * (y - o[1]) + east.n[2] * (z - o[2])) / east.n[0];
    return [x, y, z].map((v, k) => v + east.n[k] * 0.06);
  };
  face(out, 'glass', [at(-53, 27), at(-52, 27), at(-49.6, 13), at(-50.6, 13)], east.n, slit);
  // Glazed foot of the entrance on the plaza, below the leaning block.
  const front = crystal(CRYSTALS[1].points).find((f) => f.n[0] > 0.6 && f.n[1] < 0 && Math.abs(f.n[2]) < 0.4);
  if (front) {
    const q = (z, y) => {
      const o = front.ring[0];
      const x = o[0] - (front.n[1] * (y - o[1]) + front.n[2] * (z - o[2])) / front.n[0];
      return [x, y, z].map((v, k) => v + front.n[k] * 0.06);
    };
    face(out, 'glass', [q(-27, 0), q(-15, 0), q(-15, 3.4), q(-27, 3.4)], front.n, entry);
    // The wall bends back behind the north half of the glazing: close its end and its top against it.
    const sides = crystal(CRYSTALS[1].points).filter((f) => f.n[0] > 0.1);
    const w = (z, y) => [Math.min(...sides.map(({ n, ring: [o] }) => o[0] - (n[1] * (y - o[1]) + n[2] * (z - o[2])) / n[0])), y, z];
    face(out, 'glass', [q(-27, 0), q(-27, 3.4), w(-27, 3.4)], [0, 0, -1], entry);
    face(out, 'glass', [q(-27, 0), w(-27, 3.4), w(-27, 0)], [0, 0, -1], entry);
    for (let z = -27; z < -15; z += 3) {
      face(out, 'glass', [q(z, 3.4), q(z + 3, 3.4), w(z + 3, 3.4)], [0, 1, 0], entry);
      face(out, 'glass', [q(z, 3.4), w(z + 3, 3.4), w(z, 3.4)], [0, 1, 0], entry);
    }
  }
  // Glass footbridge to the older building across the avenue, on its mapped outline.
  const left = [[-20.6, -51], [-24.4, -68.2], [-28.4, -83.3]];
  const right = [[-17, -57], [-19.1, -68.2], [-22.9, -83.2]];
  for (let i = 0; i < 2; i++) {
    const [a, b, c, e] = [left[i], left[i + 1], right[i + 1], right[i]];
    const P = ([x, z], y) => [x, y, z];
    face(out, 'glass', [P(a, 6), P(b, 6), P(b, 10), P(a, 10)], [-1, 0, 0], bridge);
    face(out, 'glass', [P(e, 6), P(c, 6), P(c, 10), P(e, 10)], [1, 0, 0], bridge);
    face(out, 'roof', [P(a, 10), P(b, 10), P(c, 10), P(e, 10)], [0, 1, 0], roof);
    face(out, 'titanium', [P(a, 6), P(b, 6), P(c, 6), P(e, 6)], [0, -1, 0], wallShade);
  }
  const [s, t] = [left[0], right[0]];
  face(out, 'glass', [[s[0], 6, s[1]], [t[0], 6, t[1]], [t[0], 10, t[1]], [s[0], 10, s[1]]], [0, 0, 1], bridge);
  face(out, 'glass', [[...left[2]], [...right[2]]].flatMap(([x, z], i) => (i ? [[x, 10, z], [x, 6, z]] : [[x, 6, z], [x, 10, z]])), [0, 0, -1], bridge);
}

export const buildSkyline = (out) => build(out, {});
export const buildDistrict = (out) => build(out, { pitch: 3.6 });
export const buildMaster = (out) => build(out, { pitch: 1.2 });

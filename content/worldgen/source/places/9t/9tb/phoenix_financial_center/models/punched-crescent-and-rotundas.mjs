/**
 * Phoenix Financial Center: the curved tower with its scattered narrow slots on the south, gold
 * fins and glass on the hollow north side, and the two round banking pavilions on inverted arches.
 * Plan shapes are the mapped outlines; slots, colonnade, arches and colors follow public-domain
 * photographs of 2013 and 2018. Units are metres; +X is east, +Z is south, y = 0 is the forecourt.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.92, metallic: 0 },
  coping: { graph: 'concrete_plain', slot: 'roof', roughness: 0.87, metallic: 0 },
  gold: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.29 },
  threshold: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.12 },
};

const cream = rgb('e2d6c3');
const pale = rgb('ebe3d4');
const roofTint = rgb('cfc6b6');
const paving = rgb('bfae98');
const gold = rgb('b9a566');
const goldShade = rgb('917f4e');
// The north side: weathered olive-gold fins, dark glass, darker panels at the floors.
const fin = rgb('a89c69');
const spandrel = rgb('2a2d2d');
const roofWhite = rgb('f1eee6');
const white = rgb('e9e6de');
const slot = rgb('2c2725');
const bronzeGlass = rgb('353230');
const northGlass = rgb('4d565a');
const recess = rgb('3a3835');

const ROOF = 228 * 0.3048;
const SOFFIT = 4.4;
const DEEP = -1.4;
// Share of the depth that the ribbed wall takes at each tip of the crescent.
const WALL = 0.45;
const rad = Math.PI / 180;
// Circles through the mapped outer and inner arcs, from the west end (t = 0) to the east end (t = 1).
const OUTER = { x: 0.4, z: -18.31, r: 66.07, a0: 113.15 * rad, a1: 38.53 * rad };
const INNER = { x: 0.67, z: -15.72, r: 44.4, a0: 111.74 * rad, a1: 36.92 * rad };
const PENTHOUSES = [
  { top: 73, color: gold, slot: 'gold', ring: [[-5.9, 37.2], [-5.1, 36.9], [6.7, 36.8], [8, 38.2], [7.5, 40], [8.9, 41.9], [11.6, 42], [11.7, 45.6], [-5.6, 46.3], [-7.3, 44.5], [-7.2, 39.1]] },
  { top: 74.8, color: pale, slot: 'coping', ring: [[6.5, 39.3], [11.4, 35.9], [18.7, 34.2], [23.6, 35.1], [24.2, 37.1], [21.2, 39.5], [14.7, 41.8], [11.6, 42], [7.1, 41.7]] },
  { top: 73, color: cream, slot: 'coping', ring: [[21.2, 39.5], [22.5, 42.6], [28.8, 39.9], [37.5, 35], [38.7, 32.4], [38.5, 30.8], [35.5, 27.1], [33.6, 26.3], [31.9, 26.8], [22.5, 32.3], [23.6, 35.1], [24.2, 37.1]] },
];
const ROTUNDAS = [
  [-37.7, 26.15],
  [-37.53, -31.36],
];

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

const on = (c, t) => {
  const a = c.a0 + (c.a1 - c.a0) * t;
  return [c.x + c.r * Math.cos(a), c.z + c.r * Math.sin(a)];
};
/** Plan point: t runs west to east, s from the outer (0) to the inner arc (1). */
const plan = (t, s) => {
  const [a, b] = [on(OUTER, t), on(INNER, t)];
  return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
};
const P = ([x, z], y) => [x, y, z];

/** Solid between two depths s0 < s1 and two ends of the crescent. */
function crescent(out, key, n, [t0, t1], [s0, s1], [lo, hi], color, topKey = key, topColor = color) {
  for (let i = 0; i < n; i++) {
    const a = t0 + ((t1 - t0) * i) / n;
    const b = t0 + ((t1 - t0) * (i + 1)) / n;
    const out0 = plan((a + b) / 2, 0);
    const in1 = plan((a + b) / 2, 1);
    const away = [out0[0] - in1[0], 0, out0[1] - in1[1]];
    const wall = (s) => [P(plan(a, s), lo), P(plan(b, s), lo), P(plan(b, s), hi), P(plan(a, s), hi)];
    face(out, key, wall(s0), away, color);
    face(out, key, wall(s1), away.map((v) => -v), color);
    const cap = (y) => [P(plan(a, s0), y), P(plan(b, s0), y), P(plan(b, s1), y), P(plan(a, s1), y)];
    face(out, topKey, cap(hi), [0, 1, 0], topColor);
    if (lo > 0) face(out, key, cap(lo), [0, -1, 0], color);
  }
  for (const [t, e] of [
    [t0, -1],
    [t1, 1],
  ]) {
    const [a, b] = [plan(t, s0), plan(t, s1)];
    const c = plan(t + e * 0.01, s0);
    face(out, key, [P(a, lo), P(b, lo), P(b, hi), P(a, hi)], [c[0] - a[0], 0, c[1] - a[1]], color);
  }
}

/** Flat plate on the outer (side 1) or inner (side -1) arc, `lift` metres in front of the wall. */
function plate(out, key, t, half, [lo, hi], side, s, lift, color) {
  const arc = side > 0 ? OUTER : INNER;
  const [a, b] = [plan(t - 0.004, s), plan(t + 0.004, s)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const c = plan(t, s);
  const r = Math.hypot(c[0] - arc.x, c[1] - arc.z);
  const n = [((c[0] - arc.x) / r) * side, ((c[1] - arc.z) / r) * side];
  const q = (w, y) => [c[0] + u[0] * w + n[0] * lift, y, c[1] + u[1] * w + n[1] * lift];
  face(out, key, [q(-half, lo), q(half, lo), q(half, hi), q(-half, hi)], [n[0], 0, n[1]], color);
}

/** Radial fin or square column standing at plan depth s, `depth` metres deep. */
function post(out, key, t, half, [lo, hi], s, depth, side, color) {
  const arc = side > 0 ? OUTER : INNER;
  const c = plan(t, s);
  const r = Math.hypot(c[0] - arc.x, c[1] - arc.z);
  const n = [((c[0] - arc.x) / r) * side, ((c[1] - arc.z) / r) * side];
  const u = [-n[1], n[0]];
  const q = (w, d, y) => [c[0] + u[0] * w + n[0] * d, y, c[1] + u[1] * w + n[1] * d];
  face(out, key, [q(-half, depth, lo), q(half, depth, lo), q(half, depth, hi), q(-half, depth, hi)], [n[0], 0, n[1]], color);
  for (const e of [-1, 1])
    face(out, key, [q(e * half, 0, lo), q(e * half, depth, lo), q(e * half, depth, hi), q(e * half, 0, hi)], [u[0] * e, 0, u[1] * e], color);
  return q;
}

/** Seeded slot rhythm: lengths of a few feet to four floors, some with a small square above. */
function slots(columns, coarse) {
  const lengths = [2, 2.4, 3.1, 3.3, 5.2, 5.6, 7.6, 10.4, 12.8];
  const rows = [];
  let seed = 0x2f6e2b1;
  const next = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    return (seed >>> 8) / 0x800000;
  };
  for (let i = 0; i < columns; i++) {
    let y = SOFFIT + 1.6 + next() * 5.5;
    while (y < ROOF - 4.2) {
      const h = Math.min(coarse ? 4 + next() * 9 : lengths[Math.floor(next() * lengths.length)], ROOF - 2 - y);
      rows.push([i, y, y + h]);
      y += h;
      if (!coarse && next() < 0.36 && y < ROOF - 3.4) {
        rows.push([i, y + 0.75, y + 1.3]);
        y += 1.3;
      }
      y += (coarse ? 3.5 : 2) + next() * 3.6;
    }
  }
  return rows;
}

function tower(out, d) {
  const n = d.columns;
  crescent(out, 'threshold', Math.min(n, 22), [0, 1], [0, 1], [DEEP, 0.12], paving);
  crescent(out, 'glass', Math.min(n, 22), [0.02, 0.98], [0.16, 0.86], [0.1, SOFFIT], bronzeGlass);
  crescent(out, 'concrete', n, [0, 1], [0, WALL], [SOFFIT, ROOF], cream, 'coping', roofTint);
  for (let i = 0; i < d.posts; i++)
    post(out, 'gold', (i + 0.5) / d.posts, 0.8, [0.1, SOFFIT + 0.02], 0.09, 1.5, 1, i % 2 ? gold : goldShade);

  for (const [i, lo, hi] of slots(n, d.coarse))
    plate(out, 'glass', (i + 0.5) / n, d.slot, [lo, hi], 1, 0, 0.06, slot);
  if (d.posts > 12)
    for (let i = 0; i < 5; i++)
      plate(out, 'coping', 0.7 + i * 0.045, 1.95, [SOFFIT - 0.1, SOFFIT + 1], 1, 0, 0.5, white);

  // North: two tall banks of glass and gold fins with the open break of the eleventh floor between.
  const m = d.north;
  crescent(out, 'glass', m, [0.012, 0.988], [WALL - 0.01, 0.97], [SOFFIT, 37.8], northGlass);
  crescent(out, 'concrete', m, [0.03, 0.97], [WALL - 0.01, 0.9], [37.7, 41.2], recess);
  crescent(out, 'glass', m, [0.012, 0.988], [WALL - 0.01, 1], [41.1, ROOF - 3.4], northGlass);
  crescent(out, 'concrete', m, [0.012, 0.988], [WALL - 0.01, 0.9], [ROOF - 3.5, ROOF - 0.9], recess);
  // Under the thin gold cornice the top floor stands back like the eleventh.
  crescent(out, 'gold', m, [0.004, 0.996], [WALL - 0.01, 1.045], [ROOF - 0.95, ROOF + 0.05], fin, 'coping', roofTint);
  const [lower, high] = [37.75, ROOF - 3.5];
  const half = d.fins > 30 ? 0.2 : d.fins > 10 ? 0.38 : 1;
  for (let i = 0; i <= d.fins; i++) {
    const t = 0.012 + (0.976 * i) / d.fins;
    post(out, 'gold', t, half, [SOFFIT, lower], 0.97, 0.78, -1, fin);
    post(out, 'gold', t, half, [41.15, high], 1, 0.78, -1, fin);
  }
  // Each tip of the crescent: the ribbed wall takes the outer part, seven fins the inner part.
  if (d.fins > 10)
    for (const [t, e] of [
      [0.012, -1],
      [0.988, 1],
    ]) {
      const [a, b, c] = [plan(t, WALL + 0.01), plan(t, 1), plan(t + e * 0.01, 0.7)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const side = -u[1] * (c[0] - a[0]) + u[0] * (c[1] - a[1]) > 0 ? 1 : -1;
      const o = [-u[1] * side, u[0] * side];
      const q = (w, k, y) => [a[0] + u[0] * w + o[0] * k, y, a[1] + u[1] * w + o[1] * k];
      for (let i = 0; i < 7; i++) {
        const w = ((i + 0.5) * l) / 7;
        for (const [lo, hi] of [
          [SOFFIT, lower],
          [41.15, high],
        ]) {
          face(out, 'gold', [q(w - 0.2, 0.75, lo), q(w + 0.2, 0.75, lo), q(w + 0.2, 0.75, hi), q(w - 0.2, 0.75, hi)], [o[0], 0, o[1]], fin);
          for (const h of [-0.2, 0.2])
            face(out, 'gold', [q(w + h, 0, lo), q(w + h, 0.75, lo), q(w + h, 0.75, hi), q(w + h, 0, hi)], [u[0] * h, 0, u[1] * h], fin);
        }
      }
      for (let f = 0; f < 18; f++) {
        const y = SOFFIT + 0.4 + f * 3.45;
        if ((y > 35.6 && y < 41) || y > high - 1.2) continue;
        face(out, 'glass', [q(0.05, 0.05, y), q(l - 0.05, 0.05, y), q(l - 0.05, 0.05, y + 1.15), q(0.05, 0.05, y + 1.15)], [o[0], 0, o[1]], spandrel);
      }
    }
  if (d.floors) {
    // Wider piers carry both open floors, one to every four fins.
    for (let i = 0; i <= d.fins; i += 4) {
      const t = 0.012 + (0.976 * i) / d.fins;
      post(out, 'gold', t, 0.3, [lower - 0.1, 41.25], 0.9, 1.5, -1, goldShade);
      post(out, 'gold', t, 0.3, [high - 0.1, ROOF - 0.9], 0.9, 2.2, -1, fin);
    }
    for (let f = 0; f < 18; f++) {
      const y = SOFFIT + 0.4 + f * 3.45;
      if ((y > 35.6 && y < 41) || y > high - 1.2) continue;
      const s = y < 38 ? 0.97 : 1;
      for (let i = 0; i < m; i++)
        plate(out, 'glass', 0.012 + (0.976 * (i + 0.5)) / m, (30 / m) * 0.98, [y, y + 1.15], -1, s, 0.05, spandrel);
    }
  }
  for (const { ring, top, color, slot: key } of PENTHOUSES)
    block(out, key, ring, ROOF - 0.4, top, color, { topKey: 'coping', topColor: roofTint });
  if (!d.floors) return;
  // The drum on the west half of the roof is a ring of fins with dark slots between them.
  const { ring, top } = PENTHOUSES[0];
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.round(l / 1.15);
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    // The ring runs clockwise as drawn on a map with north up, so its outside lies on this hand.
    const o = [u[1] * 0.05, -u[0] * 0.05];
    for (let k = 0; k < n; k++) {
      const q = (w, y) => [a[0] + u[0] * w + o[0], y, a[1] + u[1] * w + o[1]];
      const c = ((k + 0.5) * l) / n;
      face(out, 'glass', [q(c - 0.26, ROOF + 0.3), q(c + 0.26, ROOF + 0.3), q(c + 0.26, top - 0.45), q(c - 0.26, top - 0.45)], [o[0], 0, o[1]], slot);
    }
  }
}

function rotunda(out, center, d) {
  const at = (r, a, y) => [center[0] + r * Math.cos(a), y, center[1] + r * Math.sin(a)];
  const n = d.round;
  const ring = (key, [r0, y0], [r1, y1], color, up = 0) => {
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      const b = (2 * Math.PI * (i + 1)) / n;
      const m = (a + b) / 2;
      face(
        out,
        key,
        [at(r0, a, y0), at(r0, b, y0), at(r1, b, y1), at(r1, a, y1)],
        up ? [0, up, 0] : [Math.cos(m), 0, Math.sin(m)],
        color,
      );
    }
  };
  ring('threshold', [14.9, DEEP], [14.9, 0.3], pale);
  ring('threshold', [14.9, 0.3], [12.5, 0.95], pale, 1);
  ring('glass', [12.6, 0.8], [12.6, 6.95], bronzeGlass);
  ring('coping', [12.5, 6.9], [15.6, 6.9], pale, -1);
  ring('coping', [15.6, 6.9], [15.8, 7.75], pale);
  // Low white cone in broad steps.
  ring('coping', [15.8, 7.75], [11.2, 8.95], roofWhite, 1);
  ring('coping', [11.2, 8.95], [5.6, 9.95], roofWhite, 1);
  ring('coping', [5.6, 9.95], [0.05, 10.35], roofWhite, 1);
  const pitch = (2 * Math.PI) / 20;
  if (d.arch === 0) {
    for (let k = 0; k < 10; k++) {
      const a = 2 * (k + 0.5) * pitch;
      const q = (r, w, y) => at(r, a + w, y);
      face(out, 'coping', [q(14.7, -0.11, 0.7), q(14.7, 0.11, 0.7), q(14.4, 0.07, 6.95), q(14.4, -0.07, 6.95)], [Math.cos(a), 0, Math.sin(a)], pale);
    }
    return;
  }
  // One inverted arch per bay: steep legs under the roof that join in a wide curve at the base.
  const half = d.arch === 2 ? U_FINE : U_COARSE;
  for (let k = 0; k < 20; k++) {
    const middle = (k + 0.5) * pitch;
    for (const e of [-1, 1])
      for (let i = 0; i + 1 < half.length; i++) {
        const [p0, y0, q0, v0] = half[i];
        const [p1, y1, q1, v1] = half[i + 1];
        const [a0, a1, b0, b1] = [p0, p1, q0, q1].map((p) => middle + e * p * pitch);
        const [r0, r1] = [14.75 - 0.05 * y0, 14.75 - 0.05 * y1];
        const front = [at(r0, a0, y0), at(r0, b0, v0), at(r1, b1, v1), at(r1, a1, y1)];
        const m = (a0 + a1) / 2;
        face(out, 'coping', front, [Math.cos(m), 0, Math.sin(m)], pale);
        if (d.arch < 2) continue;
        const back = (r, a, y) => at(r - 0.95, a, y);
        const t = [-Math.sin(m) * e, 0, Math.cos(m) * e];
        face(out, 'coping', [at(r0, a0, y0), at(r1, a1, y1), back(r1, a1, y1), back(r0, a0, y0)], [t[0], -0.6, t[2]], pale);
        face(
          out,
          'coping',
          [at(r0, b0, v0), at(r1, b1, v1), back(r1, b1, v1), back(r0, b0, v0)],
          [-t[0], 0.6, -t[2]],
          pale,
        );
      }
  }
  if (d.arch < 2) return;
  for (let k = 0; k < 40; k++) {
    const a = ((k + 0.5) * pitch) / 2;
    const w = 0.07 / 12.7;
    face(out, 'gold', [at(12.68, a - w, 0.9), at(12.68, a + w, 0.9), at(12.68, a + w, 6.9), at(12.68, a - w, 6.9)], [Math.cos(a), 0, Math.sin(a)], goldShade);
  }
  ring('gold', [12.66, 2.95], [12.66, 3.09], goldShade);
}
// Half an arch: outer edge and inner edge, each as [share of the bay from its middle, height].
const U_FINE = [
  [0, 0.7, 0, 1.15],
  [0.13, 0.85, 0.1, 1.28],
  [0.235, 1.45, 0.17, 1.75],
  [0.31, 2.45, 0.22, 2.6],
  [0.37, 3.8, 0.27, 3.85],
  [0.42, 5.3, 0.32, 5.3],
  [0.455, 6.95, 0.355, 6.95],
];
const U_COARSE = [
  [0, 0.7, 0, 1.2],
  [0.26, 1.6, 0.15, 1.7],
  [0.4, 4.4, 0.27, 4.45],
  [0.455, 6.95, 0.325, 6.95],
];

function build(out, d) {
  tower(out, d);
  for (const center of ROTUNDAS) rotunda(out, center, d);
}

export const buildMaster = (out) =>
  build(out, { columns: 44, slot: 0.27, posts: 22, north: 30, fins: 40, floors: true, round: 40, arch: 2 });
export const buildDistrict = (out) =>
  build(out, { columns: 22, slot: 0.42, posts: 14, north: 10, fins: 20, floors: false, round: 20, arch: 1 });
export const buildSkyline = (out) =>
  build(out, { columns: 9, slot: 0.8, coarse: true, posts: 0, north: 5, fins: 6, floors: false, round: 8, arch: 0 });

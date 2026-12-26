/**
 * New headquarters of the Central Bank of Iraq: a tower of overlapping white blades that opens upward
 * from a closed foot, and the low building it rises from.
 *
 * Meters. +Z is north, +X west, y = 0 the ground; the origin is the middle of the mapped podium. Blades,
 * glass bays and thin fins stand where OpenStreetMap maps the parts of the tower (relation 14152466) and
 * the podium follows way 849301158. How the plan narrows toward the foot, the height of each blade and
 * the notch in the closed north side were measured in two open photographs taken during construction.
 */
import {
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.6 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.1 },
};

const C = {
  white: rgb('dfe0dc'),
  whiteB: rgb('d6d8d4'),
  edge: rgb('eceeea'),
  joint: rgb('7f8583'),
  glass: rgb('2f4a56'),
  floor: rgb('57727b'),
  fin: rgb('c9cfce'),
  roof: rgb('c4c6c1'),
  core: rgb('9c9d98'),
  dark: rgb('23303a'),
  base: rgb('a9a599'),
};

/** Blades in order round the tower: height of the top, then the mapped outline. */
const BLADES = [
  [170, [10.11, -40.29], [6.37, -33.74], [5.09, -33.23], [9.59, -41.31], [9.85, -41.33]],
  [166, [6.72, -40.77], [6.35, -41.77], [6.44, -42.34], [9.35, -47.52], [9.61, -47.58], [10.02, -46.24]],
  [164, [5.69, -47.29], [5.38, -48.05], [5.43, -48.67], [7.98, -53.2], [8.2, -53.28], [8.58, -52.08]],
  [162, [3.27, -53.28], [3.0, -53.99], [3.06, -54.41], [5.36, -58.26], [5.67, -57.23]],
  [160, [-0.64, -58.91], [-0.85, -59.67], [1.0, -62.8], [1.27, -62.05]],
  [159, [-6.46, -64.69], [-5.81, -64.84], [-7.52, -61.74], [-8.46, -61.3]],
  [160, [-13.94, -63.66], [-13.11, -63.85], [-15.23, -60.02], [-16.39, -59.48]],
  [162, [-20.72, -61.77], [-19.71, -62.0], [-22.29, -57.26], [-23.77, -56.56]],
  [164.5, [-26.25, -58.51], [-29.21, -53.05], [-30.69, -52.39], [-27.74, -57.97], [-26.41, -58.64]],
  [166, [-37.05, -47.29], [-33.54, -53.58], [-32.05, -54.25], [-36.58, -46.02]],
  [162, [-36.68, -39.97], [-37.02, -40.84], [-36.95, -41.45], [-34.16, -46.43], [-33.91, -46.48], [-33.5, -45.23]],
  [157, [-35.36, -34.2], [-35.66, -34.93], [-35.62, -35.46], [-33.14, -39.92], [-32.89, -39.99], [-32.53, -38.87]],
  [152, [-32.35, -29.16], [-32.61, -29.78], [-32.55, -30.21], [-30.38, -33.79], [-30.12, -32.82]],
  [149, [-27.91, -24.74], [-28.09, -25.51], [-26.36, -28.41], [-26.14, -27.65]],
  [157, [-20.08, -26.25], [-19.42, -26.41], [-21.14, -23.3], [-22.11, -22.87]],
  [162, [-15.85, -27.79], [-16.11, -26.34], [-17.15, -25.94], [-16.97, -27.32], [-16.03, -27.91]],
  [170, [2.64, -34.18], [1.32, -33.73], [0.01, -34.38], [1.33, -34.93]],
];
/** Glass between each blade and the next one, and between the last and the first. */
const BAYS = [
  [[8.7, -39.98], [6.13, -40.75]],
  [[8.51, -46.26], [5.09, -47.4]],
  [[7.14, -51.95], [2.62, -53.48]],
  [[4.39, -57.34], [-1.11, -58.91]],
  [[0.06, -61.72], [-6.5, -63.47]],
  [[-8.15, -61.08], [-13.69, -62.58]],
  [[-16.02, -59.23], [-20.49, -60.37]],
  [[-23.58, -56.24], [-26.88, -57.12]],
  [[-30.25, -52.12], [-32.83, -52.65]],
  [[-35.89, -47.1], [-33.47, -46.55]],
  [[-35.83, -40.95], [-32.54, -40.15]],
  [[-34.57, -35.07], [-29.98, -33.91]],
  [[-31.68, -29.99], [-25.97, -28.55]],
  [[-27.19, -25.66], [-21.42, -24.3]],
  [[-19.75, -26.7], [-17.24, -26.22]],
  [[-17.4, -27.23], [-10.85, -31.7], [-8.95, -32.72], [-7.1, -33.3], [1.44, -34.95]],
  [[2.63, -34.06], [5.61, -34.48]],
];
/** Thin vertical fins in front of the glass. */
const FINS = [
  [-0.83, -62.54], [-25.62, -57.58], [-12.31, -62.99], [-1.76, -62.83], [-19.26, -60.82], [-5.44, -63.99], [-4.14, -33.19],
  [-31.79, -33.81], [-22.89, -23.97], [-24.93, -24.57], [-10.52, -31.1], [-30.75, -29.3], [-27.88, -28.47], [-28.84, -28.74],
  [-23.91, -24.27], [-26.96, -25.16], [-32.78, -34.09], [-12.69, -29.58], [-33.76, -34.38], [-6.63, -32.72], [-29.8, -29.02],
  [-25.95, -24.87], [7.05, -47.33], [3.98, -57.99], [5.5, -53.02], [3.11, -58.27], [2.14, -58.58], [8.03, -47.02], [4.52, -53.34],
  [6.48, -52.71], [4.22, -33.68], [-18.29, -25.89], [8.07, -40.71], [1.16, -58.9], [-11.33, -62.68], [-9.48, -62.08],
  [-10.35, -62.36], [-17.35, -60.25], [-31.47, -53.04], [-35.28, -46.42], [-4.48, -63.69], [-34.18, -39.92], [-24.84, -57.35],
  [-2.68, -63.12], [-35.2, -40.26], [-3.6, -63.41], [-18.31, -60.56],
];
const PODIUM = [
  [59.67, 60.01], [60.73, 56.12], [59.74, 47.26], [54.42, 29.8], [40.1, -3.69], [4.07, -78.71], [0.15, -80.02], [-18.89, -77.13],
  [-57.66, -58.97], [-60.32, -55.71], [-60.96, -52.16], [-9.51, 56.03], [8.39, 77.83], [12.77, 80.45], [15.79, 80.1], [55.22, 63.37],
];
const MID = [-14, -44.6];
const DECK = 15;
const ROOF = 143;
const STORY = 4.4;

/** Share of the full plan at a height: closed and narrow at the foot, full from 96 m up. */
const SHARE = [[0, 0.58], [18, 0.64], [36, 0.73], [50, 0.81], [64, 0.88], [80, 0.95], [96, 1], [400, 1]];
function share(y) {
  const i = SHARE.findIndex((s) => s[0] >= y);
  if (i < 1) return SHARE[0][1];
  const [a, b] = [SHARE[i - 1], SHARE[i]];
  return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
}
const put = ([x, z], y) => [MID[0] + (x - MID[0]) * share(y), MID[1] + (z - MID[1]) * share(y)];
const levels = (level, y0, y1) => [y0, ...(level > 2 ? [74] : [18, 36, 50, 64, 80, 96]).filter((y) => y > y0 + 1 && y < y1 - 1), y1];
const middle = (ring) => [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);

/** A blade keeps its size while its place moves outward with the height. */
function blade(out, level, top, ring) {
  const c = middle(ring);
  const at = (p, y) => {
    const q = put(c, y);
    return [q[0] + p[0] - c[0], y, q[1] + p[1] - c[1]];
  };
  const ys = levels(level, 8, top);
  const n = ring.length;
  const area = ring.reduce((s, p, i) => s + p[0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * p[1], 0);
  const r = area > 0 ? [...ring].reverse() : ring;
  for (let k = 0; k + 1 < ys.length; k++)
    for (let i = 0; i < n; i++) {
      const [a, b] = [r[i], r[(i + 1) % n]];
      const wide = Math.hypot(a[0] - b[0], a[1] - b[1]) > 2.5;
      quad4(out, 'panel', at(a, ys[k]), at(b, ys[k]), at(b, ys[k + 1]), at(a, ys[k + 1]), wide ? C.white : C.edge);
    }
  for (let i = 1; i + 1 < n; i++) tri(out, 'panel', at(r[0], top), at(r[i], top), at(r[i + 1], top), C.edge);
  if (level > 1) return;
  // Dark joints between the cladding panels on the two broad faces.
  for (let i = 0; i < n; i++) {
    const [a, b] = [r[i], r[(i + 1) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 2.5) continue;
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const p = (s, y) => at([a[0] + u[0] * s - u[1] * 0.04, a[1] + u[1] * s + u[0] * 0.04], y);
    const count = Math.max(2, Math.round(l / 1.7));
    for (let j = 1; j < count; j++)
      for (let k = 0; k + 1 < ys.length; k++) {
        const s = (j * l) / count;
        quad4(out, 'trim', p(s - 0.05, ys[k]), p(s + 0.05, ys[k]), p(s + 0.05, ys[k + 1]), p(s - 0.05, ys[k + 1]), C.joint);
      }
    if (level === 0) for (let y = 22; y < top - 4; y += STORY * 3) quad4(out, 'trim', p(0.1, y), p(l - 0.1, y), p(l - 0.1, y + 0.1), p(0.1, y + 0.1), C.joint);
  }
}

/** The glass wall between two blades. `t` runs along the bay, `d` outward. */
function bay(points) {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  const [a, b] = [points[0], points[points.length - 1]];
  let n = [(b[1] - a[1]) / total, -(b[0] - a[0]) / total];
  const m = middle([a, b]);
  if (n[0] * (m[0] - MID[0]) + n[1] * (m[1] - MID[1]) < 0) n = [-n[0], -n[1]];
  const length = Math.hypot(...n);
  n = n.map((v) => v / length);
  // True when t runs to the right for someone who looks at the outside.
  const right = n[1] * (b[0] - a[0]) - n[0] * (b[1] - a[1]) > 0;
  const stops = [0];
  for (const l of lengths) stops.push(stops[stops.length - 1] + l / total);
  const at = (t, y, d = 0) => {
    let i = 1;
    while (i < stops.length - 1 && stops[i] < t) i++;
    const f = (t - stops[i - 1]) / (stops[i] - stops[i - 1]);
    const p = [0, 1].map((k) => points[i - 1][k] + f * (points[i][k] - points[i - 1][k]));
    const q = put(p, y);
    return [q[0] + n[0] * d, y, q[1] + n[1] * d];
  };
  const wall = (out, slot, t0, t1, y0, y1, d, color, inside = false) => {
    const cuts = [t0, ...stops.filter((s) => s > t0 + 1e-6 && s < t1 - 1e-6), t1];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [s0, s1] = right !== inside ? [cuts[i], cuts[i + 1]] : [cuts[i + 1], cuts[i]];
      quad4(out, slot, at(s0, y0, d), at(s1, y0, d), at(s1, y1, d), at(s0, y1, d), color);
    }
  };
  return { at, wall, right, total, stops };
}

/** Panels that close the foot between two blades and leave a pointed notch. */
function foot(out, level, B, low, high) {
  B.wall(out, 'panel', 0, 1, 8, low, 0.35, C.whiteB);
  const steps = level > 2 ? 1 : 3;
  for (let i = 0; i < steps; i++) {
    const [y0, y1] = [low + ((high - low) * i) / steps, low + ((high - low) * (i + 1)) / steps];
    const [e0, e1] = [0.5 * (1 - i / steps), 0.5 * (1 - (i + 1) / steps)];
    for (const flip of [false, true]) {
      const at = (t, y) => B.at(flip ? 1 - t : t, y, 0.35);
      const p = [at(0, y0), at(e0, y0), ...(e1 > 1e-6 ? [at(e1, y1)] : []), at(0, y1)];
      const q = B.right !== flip ? p : [...p].reverse();
      for (let k = 1; k + 1 < q.length; k++) tri(out, 'panel', q[0], q[k], q[k + 1], C.whiteB);
    }
  }
  if (level > 1) return;
  const lines = Math.round(B.total / 1.7);
  for (let k = 1; k < lines; k++) {
    const t = k / lines;
    const top = Math.max(low, low + (high - low) * (1 - 2 * Math.min(t, 1 - t)));
    for (const [y0, y1] of [[14, 18], [18, low], [low, top]])
      if (y1 > y0 + 0.5) B.wall(out, 'trim', t - 0.05 / B.total, t + 0.05 / B.total, y0, y1, 0.4, C.joint);
  }
}

function tower(out, level) {
  for (const [top, ...ring] of BLADES) blade(out, level, top, ring);
  const n = BAYS.length;
  const walls = BAYS.map((points, i) => ({ ...bay(points), top: Math.min(BLADES[i][0], BLADES[(i + 1) % n][0]) - (i === 15 ? 12 : 5) }));
  walls.forEach((B, i) => {
    const ys = levels(level, 8, B.top);
    for (let k = 0; k + 1 < ys.length; k++) B.wall(out, 'glass', 0, 1, ys[k], ys[k + 1], 0, C.glass);
    if (level > 2) return i === 15 && foot(out, level, B, 24, 49);
    // Back and head of the glass where it stands above the roof.
    B.wall(out, 'glass', 0, 1, ROOF - 0.2, B.top, -0.35, C.floor, true);
    for (let k = 0; k + 1 < B.stops.length; k++) {
      const [s, e] = B.right ? [B.stops[k], B.stops[k + 1]] : [B.stops[k + 1], B.stops[k]];
      quad4(out, 'trim', B.at(s, B.top, 0), B.at(e, B.top, 0), B.at(e, B.top, -0.35), B.at(s, B.top, -0.35), C.fin);
    }
    const [low, high] = i === 15 ? [24, 49] : i === 14 || i === 16 ? [44, 48] : [22, 42];
    foot(out, level, B, low, high);
    if (level < 2)
      for (let y = low + STORY; y < B.top - 1; y += STORY * (level ? 2 : 1)) B.wall(out, 'glass', 0, 1, y, y + (level ? 0.8 : 0.5), 0.06, C.floor);
  });
  if (level < 2)
    for (const p of FINS) {
      // Every fin belongs to the bay it stands nearest to; it is as deep as mapped and points like the blades.
      let best = 0;
      let near = 1e9;
      walls.forEach((B, i) => {
        for (const t of [0.15, 0.35, 0.5, 0.65, 0.85]) {
          const q = B.at(t, 120);
          const d = Math.hypot(q[0] - p[0], q[2] - p[1]);
          if (d < near) [near, best] = [d, i];
        }
      });
      const top = walls[best].top + 0.6;
      const u = best === 15 ? [0, 1] : [-0.584, 0.812];
      const [w, l] = [0.12, best === 15 ? 0.45 : 0.42];
      const ring = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [p[0] + u[0] * l * a - u[1] * w * b, p[1] + u[1] * l * a + u[0] * w * b]);
      const c = middle(ring);
      const at = (q, y) => {
        const m = put(c, y);
        return [m[0] + q[0] - c[0], y, m[1] + q[1] - c[1]];
      };
      const ys = levels(level ? 3 : level, best === 15 ? 36 : 40, top);
      for (let k = 0; k + 1 < ys.length; k++)
        for (let i = 0; i < 4; i++) quad4(out, 'trim', at(ring[i], ys[k]), at(ring[(i + 1) % 4], ys[k]), at(ring[(i + 1) % 4], ys[k + 1]), at(ring[i], ys[k + 1]), C.fin);
      quad4(out, 'trim', ...ring.map((q) => at(q, top)), C.fin);
    }
  // Roof inside the ring of glass, with the concrete core that stands above it.
  extrude(out, 'roof', BAYS.flat(), ROOF - 0.6, ROOF, C.roof, { bottom: false });
  const core = [[-24, -40], [-4, -40], [-4, -55], [-24, -55]];
  extrude(out, 'base', core, ROOF, 152, C.core, { topSlot: 'roof', topColor: C.roof });
  if (level < 2) extrude(out, 'base', [[-20, -44], [-9, -44], [-9, -51], [-20, -51]], 152, 155, C.core, { topSlot: 'roof', topColor: C.roof });
}

/** A ring moved inward by d (mitred corners). */
function inset(ring, d) {
  const n = ring.length;
  const area = ring.reduce((s, a, i) => s + a[0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * a[1], 0);
  const side = area > 0 ? 1 : -1;
  const line = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return { o: [a[0] - u[1] * d * side, a[1] + u[0] * d * side], u };
  };
  return ring.map((b, i) => {
    const [s, t] = [line(ring[(i + n - 1) % n], b), line(b, ring[(i + 1) % n])];
    const den = s.u[0] * t.u[1] - s.u[1] * t.u[0];
    if (Math.abs(den) < 1e-3) return s.o;
    const k = ((t.o[0] - s.o[0]) * t.u[1] - (t.o[1] - s.o[1]) * t.u[0]) / den;
    return [s.o[0] + s.u[0] * k, s.o[1] + s.u[1] * k];
  });
}

/** The low building: a white eave over glass and slanted white fins, with a shallow folded roof. */
function podium(out, level) {
  extrude(out, 'base', PODIUM, -2, 0.8, C.base);
  const wall = inset(PODIUM, 1.6);
  extrude(out, 'glass', wall, 0.8, 12.4, C.glass, { top: false });
  extrude(out, 'panel', PODIUM, 12.4, DECK, C.white, { bottom: true, top: false });
  // Roof: a fold rises from the eave to a ridge line and falls again toward the tower.
  const n = PODIUM.length;
  const mid = [-2, 6];
  const ridge = PODIUM.map(([x, z]) => [mid[0] + (x - mid[0]) * 0.72, mid[1] + (z - mid[1]) * 0.72]);
  const inner = PODIUM.map(([x, z]) => [mid[0] + (x - mid[0]) * 0.4, mid[1] + (z - mid[1]) * 0.4]);
  const area = PODIUM.reduce((s, a, i) => s + a[0] * PODIUM[(i + 1) % n][1] - PODIUM[(i + 1) % n][0] * a[1], 0);
  const strip = (A, ya, B, yb, color) => {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const q = [[A[i][0], ya, A[i][1]], [A[j][0], ya, A[j][1]], [B[j][0], yb, B[j][1]], [B[i][0], yb, B[i][1]]];
      quad4(out, 'roof', ...(area > 0 ? q.reverse() : q), color);
    }
  };
  strip(PODIUM, DECK, ridge, 18.4, C.whiteB);
  strip(ridge, 18.4, inner, 16.6, C.roof);
  extrude(out, 'roof', inner, 16, 16.6, C.roof, { bottom: false });
  if (level > 2) return;
  const step = level > 1 ? 12 : 6;
  for (let i = 0; i < n; i++) {
    const [a, b] = [PODIUM[i], PODIUM[(i + 1) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const side = area > 0 ? 1 : -1;
    const q = (s, d, y) => [a[0] + u[0] * s - u[1] * d * side, y, a[1] + u[1] * s + u[0] * d * side];
    const count = Math.floor(l / step);
    for (let k = 0; k < count; k++) {
      const s = ((k + 0.5) * l) / count;
      const lean = 1.1;
      const [w, d0, d1] = [0.28, 0.15, 1.5];
      const base = [q(s - w, d0, 0.8), q(s + w, d0, 0.8), q(s + w, d1, 0.8), q(s - w, d1, 0.8)];
      const head = [q(s - w + lean, d0, 12.4), q(s + w + lean, d0, 12.4), q(s + w + lean, d1, 12.4), q(s - w + lean, d1, 12.4)];
      for (let m = 0; m < 4; m++) quad4(out, 'panel', base[m], base[(m + 1) % 4], head[(m + 1) % 4], head[m], C.edge);
    }
    if (level === 0 && l > 6)
      for (const y of [4.6, 8.5]) {
        const e = [q(1.7, 1.5, y), q(l - 1.7, 1.5, y), q(l - 1.7, 1.5, y + 0.4), q(1.7, 1.5, y + 0.4)];
        quad4(out, 'trim', ...(area > 0 ? e : e.reverse()), C.fin);
      }
  }
}

const over = ['base', 'panel', 'roof', 'glass', 'trim'];
const model = (level) => layered(outward((out) => {
  podium(out, level);
  tower(out, level);
}), { over, grade: 0 });
export const buildCloseup = model(0);
export const buildStreet = model(1);
export const buildDistrict = model(2);
export const buildSkyline = model(3);

/**
 * National Museum of the American Indian on the National Mall: Douglas Cardinal's wind-carved cliff of
 * golden Kasota limestone. Undulating walls 36 m high, cut by lens-shaped window bands under stone
 * brows; the stepped dome over the Potomac atrium; and the east end, where a great lobe of roof and
 * three curving balconies float over the glass of the entrance, facing the Capitol.
 *
 * Frame (footprint.json): the dome's centre is the origin, +X runs east and +Z south. The plan of
 * every mass and its heights are the mapped building parts; balconies and windows are read from the
 * photographs in reference-observations.json. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  lathe,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const COURSES = [rgb('dfca9f'), rgb('dac598'), rgb('e3cfa6'), rgb('d6bf92')],
  STONE = rgb('ddc79b'),
  PALE = rgb('e9dabb'),
  SOFFIT = rgb('cdbd9c');
const DOME = rgb('ece4d0'),
  GRAVEL = rgb('c6baa0'),
  RIM = rgb('ddd0b2'),
  SCREEN = rgb('d9ceb4');
const GLASS = rgb('2c454c'),
  LIT = rgb('47686f'),
  SHADE = rgb('2a2f30'),
  SOLAR = rgb('2b3442');

const MAIN = [[9.4, 14.8], [6.4, 16.4], [2.4, 17.3], [-4.3, 17.6], [-7.1, 18], [-9, 19.2], [-13.2, 22.9], [-15.2, 23.8], [-20.1, 24.5], [-25.7, 27.1], [-30.8, 29.9], [-36.4, 30.3], [-39.2, 31.3], [-43.6, 34.1], [-45.9, 35], [-53.6, 36.9], [-58.2, 38.5], [-60.8, 39.4], [-64.8, 41.5], [-66.1, 41.7], [-68, 41.5], [-69.2, 40.6], [-69.9, 38.9], [-70.1, 36.9], [-68.9, 27.8], [-70.1, 19.4], [-69.9, 16.6], [-68.9, 14.1], [-69.2, 11.3], [-69.9, 6.6], [-69.4, 2.7], [-69.2, -2.7], [-69.9, -5.5], [-69.4, -10.6], [-69.6, -16.4], [-68.9, -18.9], [-66.8, -23.1], [-63.8, -25.9], [-61.5, -26.8], [-58, -27.5], [-53.8, -26.8], [-50.3, -25.4], [-44.1, -25.2], [-39.6, -25.7], [-36.6, -26.8], [-33.1, -27.1], [-25.5, -24.7], [-23.4, -25.2], [-17.8, -27.5], [-13.8, -27.3], [-10.6, -26.4], [-6.7, -22.9], [-5.2, -21.3], [-3.9, -17.8], [-1.1, -18], [1.9, -17.8], [5.2, -16.8], [11.5, -13.3], [13.8, -11], [16.8, -5.7], [17.8, -0.3], [17.5, 2.5], [16.8, 5.5], [15.7, 8.3], [14, 10.3]];
const PENTHOUSES = [
  [[-28.5, 14.1], [-29.4, 12.9], [-30.6, 6.9], [-30.6, 4.1], [-29.4, 2], [-27.3, 0.8], [-25, 0.8], [-23.1, 1.8], [-20.6, 9.7], [-18.3, 13.8], [-15.5, 16.9], [-15.5, 18.9], [-16.9, 20.8], [-18.7, 21.7], [-20.8, 21], [-22.7, 19.2], [-26.2, 14.5]],
  [[-65.5, 35.7], [-64.5, 32.7], [-64.5, 29.4], [-65.9, 20.4], [-65.5, 18.9], [-64.3, 18.2], [-63.1, 18.5], [-61.7, 21.5], [-60.8, 22.2], [-55.9, 23.4], [-54.5, 24.1], [-53.4, 27.8], [-52, 29.2], [-48.9, 29.6], [-46.9, 28.5], [-45.7, 28.5], [-44.8, 30.1], [-45.5, 31.3], [-46.9, 32], [-58.7, 34.8], [-62.9, 37.1], [-64.3, 37.1]],
];
/** The wall between dome hall and lobe, rising over the lobe's roof (mapped to 34 m and 32 m). */
const SPINE = [[11, -14.4], [16.1, -17.8], [17.5, -17.5], [18.4, -16.4], [18.4, -15], [17.5, -12.4], [19.9, -6.8], [21.2, -1.7], [23.3, -0.3], [29.4, -0.3], [30.8, 0.1], [31.9, 2.2], [31.7, 4.5], [28.9, 7.8], [26.6, 9], [24.3, 9.4], [18.2, 9.4], [13, 11.5], [10, 6], [8, -8]];
const NORTHEAST = [[-9, -22], [-1.8, -24], [3.4, -23.8], [9, -22.6], [12.6, -21], [14, -18.5], [14.4, -16], [11.5, -14.3], [6, -14], [-6, -16]];
/** Outer line of the lobe's roof, and the line the entrance glass draws back to. */
const LOBE = [[-9, -27], [-1.8, -28.3], [10, -28], [21.7, -26.8], [25.4, -26.1], [28.7, -24.5], [32.4, -22.6], [35.6, -20.1], [38.9, -15.7], [42.2, -10.6], [43.8, -6.4], [44.5, -2.4], [44.5, 1.3], [42.4, 3.1], [37.7, 4.8], [29.6, 6.9]];
const BACK = [[-9, -25.5], [-1.8, -26], [6, -24.5], [12, -21.5], [15.5, -18.5], [18.5, -14], [20.5, -8], [22, -3], [24, 0], [29, 2], [30.5, 3.5], [29.6, 6.5]];

const lerp = (a, b, t) => a + (b - a) * t;
/** Closed Catmull-Rom curve through a ring, `n` points a side. */
const curve = (ring, n, closed = true) => {
  if (n < 2) return ring;
  const out = [],
    N = ring.length,
    at = (i) => (closed ? ring[(i + N) % N] : ring[Math.max(0, Math.min(N - 1, i))]);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const steps = Math.hypot(c[0] - b[0], c[1] - b[1]) < 1.6 ? 1 : n;
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
  }
  if (!closed) out.push(ring[N - 1]);
  return out;
};
/** `n + 1` points at equal steps of length along an open line. */
const resample = (line, n) => {
  const s = [0];
  for (let i = 1; i < line.length; i++) s.push(s[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return Array.from({ length: n + 1 }, (_, k) => {
    const d = (s.at(-1) * k) / n;
    let i = 1;
    while (i < s.length - 1 && s[i] < d) i++;
    const t = (d - s[i - 1]) / (s[i] - s[i - 1] || 1);
    return [lerp(line[i - 1][0], line[i][0], t), lerp(line[i - 1][1], line[i][1], t)];
  });
};

/** A mass of stone: walls in courses of uneven color, a raised rim and a roof behind it. */
function mass(out, ring, y0, y1, detail, { rim = 0.9, bottom = false, course = 1.5, inset = 0.8 } = {}) {
  const r = outwardRing(ring);
  const rows = detail < 2 ? 1 : Math.max(1, Math.round((y1 - y0) / (detail === 3 ? course : course * 2)));
  for (let j = 0; j < rows; j++) {
    const a = lerp(y0, y1, j / rows),
      b = lerp(y0, y1, (j + 1) / rows);
    for (let i = 0; i < r.length; i++) {
      const p = r[i],
        q = r[(i + 1) % r.length];
      // Long runs of courses, each a shade off its neighbors.
      const run = ((i + j * 3) / 7) | 0;
      const tone = detail < 2 ? STONE : COURSES[(j * 5 + run * 3 + ((j * run) % 5)) % 4];
      quad4(out, 'stone', [p[0], a, p[1]], [q[0], a, q[1]], [q[0], b, q[1]], [p[0], b, p[1]], tone);
    }
  }
  if (bottom) {
    const n = r.map((p) => [p[0], p[1]]);
    extrude(out, 'stone', n, y0 - 0.02, y0 + 0.02, SOFFIT, { bottom: true, top: false });
  }
  if (!rim || detail === 0) {
    extrude(out, 'roof', r, y1 - 0.05, y1, GRAVEL, { top: true });
    return;
  }
  // The parapet: its top, its inner face, and the gravel below it.
  const inner = r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - (-(b[1] - a[1]) / l) * inset, p[1] - ((b[0] - a[0]) / l) * inset];
  });
  for (let i = 0; i < r.length; i++) {
    const k = (i + 1) % r.length;
    quad4(out, 'stone', [r[i][0], y1, r[i][1]], [r[k][0], y1, r[k][1]], [inner[k][0], y1, inner[k][1]], [inner[i][0], y1, inner[i][1]], PALE);
    quad4(out, 'stone', [inner[k][0], y1 - rim, inner[k][1]], [inner[i][0], y1 - rim, inner[i][1]], [inner[i][0], y1, inner[i][1]], [inner[k][0], y1, inner[k][1]], RIM);
  }
  extrude(out, 'roof', inner, y1 - rim - 0.05, y1 - rim, GRAVEL, { top: true });
}

/** Arc length along the wall of MAIN, for windows. */
function walk(ring) {
  const r = outwardRing(ring);
  const s = [0];
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    s.push(s[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = s.at(-1);
  const at = (u) => {
    const d = ((u % total) + total) % total;
    let i = 0;
    while (s[i + 1] < d) i++;
    const t = (d - s[i]) / (s[i + 1] - s[i]);
    const a = r[i],
      b = r[(i + 1) % r.length],
      l = s[i + 1] - s[i];
    return { p: [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] };
  };
  /** Arc length of the wall point nearest [x, z]. */
  const near = (x, z) => {
    let best = [1e9, 0];
    for (let u = 0; u < total; u += 0.5) {
      const { p } = at(u);
      const d = Math.hypot(p[0] - x, p[1] - z);
      if (d < best[0]) best = [d, u];
    }
    return best[1];
  };
  return { at, near, total };
}

/**
 * Windows on the main walls: where (a point near the wall), centre height, length, height, and a
 * shape: 'lens' tapers to both ends under a stone brow, 'box' is a plain opening.
 */
const WINDOWS = [
  // West, along 4th Street.
  [-70, 21, 30.4, 15, 1.9, 'lens'],
  [-69, 24, 22.5, 6.5, 3.2, 'box'],
  [-69, 25, 13, 7, 3.2, 'box'],
  [-69.5, 17.5, 13, 1.8, 2.6, 'box'],
  [-69, 24, 7, 11, 1.6, 'slits'],
  [-69, 28, 17.8, 13, 0.5, 'ledge'],
  [-70, 4, 30.4, 5, 2, 'box'],
  [-70, -5, 22.5, 12, 2, 'lens'],
  [-70, -8, 13, 9, 2.4, 'lens'],
  // North, over the water.
  [-55, -27.4, 31, 13, 2, 'lens'],
  [-46, -25.4, 23.5, 11, 2.2, 'lens'],
  [-46, -25.4, 17.6, 11, 2.2, 'lens'],
  [-46, -25.4, 11.7, 11, 2.2, 'lens'],
  [-46, -25.4, 6, 9, 2.2, 'lens'],
  [-60, -27.2, 6.5, 6, 2.6, 'box'],
  [-34, -27.1, 31, 12, 2, 'lens'],
  [-23, -25.3, 25.5, 12, 2.2, 'lens'],
  [-23, -25.3, 19.5, 12, 2.2, 'lens'],
  [-23, -25.3, 13.5, 12, 2.2, 'lens'],
  [-34, -27.1, 8, 6, 2.4, 'box'],
  [-23, -25.3, 5.5, 7, 2.6, 'box'],
  [-14, -27.4, 31.5, 9, 1.8, 'lens'],
  // South, along Independence and Maryland Avenues.
  [-8, 18.5, 28, 8, 2.2, 'lens'],
  [-8, 18.5, 22, 8, 2.2, 'lens'],
  [-8, 18.5, 16, 8, 2.2, 'lens'],
  [-8, 18.5, 10, 8, 2.2, 'lens'],
  [-28, 28.4, 31, 12, 1.9, 'lens'],
  [-37, 30.4, 24, 9, 2.2, 'lens'],
  [-37, 30.4, 14, 8, 2.4, 'box'],
  [-52, 36.6, 31, 9, 1.9, 'lens'],
  [-52, 36.6, 20, 6, 2.6, 'box'],
  [-48, 35.6, 4.2, 12, 5, 'door'],
];

function windows(out, ring, detail) {
  const wall = walk(ring);
  // Coarser levels stand their panes further out, clear of the wall's curve.
  const face = detail === 1 ? 0.45 : 0.1;
  for (const [x, z, y, length, height, shape] of WINDOWS) {
    if (detail === 1 && (shape === 'ledge' || shape === 'slits')) continue;
    const mid = wall.near(x, z);
    const steps = detail === 3 ? Math.max(4, Math.round(length)) : detail === 2 ? Math.max(3, Math.round(length / 2)) : 3;
    const P = (u, v, d) => {
      const { p, n } = wall.at(u);
      return [p[0] + n[0] * d, v, p[1] + n[1] * d];
    };
    if (shape === 'slits') {
      for (let i = 0; i < 9; i++) {
        const u = mid - length / 2 + (length * (i + 0.5)) / 9;
        quad4(out, 'glass', P(u - 0.35, y - height / 2, 0.08), P(u + 0.35, y - height / 2, 0.08), P(u + 0.35, y + height / 2, 0.08), P(u - 0.35, y + height / 2, 0.08), SHADE);
      }
      continue;
    }
    const taper = (t) => (shape === 'lens' ? 0.12 + 0.88 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) * (2 * t - 1))) : 1);
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps,
        t1 = (i + 1) / steps;
      const u0 = mid + (t0 - 0.5) * length,
        u1 = mid + (t1 - 0.5) * length;
      const h0 = (height / 2) * taper(t0),
        h1 = (height / 2) * taper(t1);
      if (shape !== 'ledge') {
        quad4(out, 'glass', P(u0, y - h0, face), P(u1, y - h1, face), P(u1, y + h1, face), P(u0, y + h0, face), shape === 'lens' ? SHADE : i % 2 ? GLASS : LIT);
        if (detail === 3 && shape !== 'lens' && i > 0) quad4(out, 'glass', P(u0 - 0.07, y - h0, 0.16), P(u0 + 0.07, y - h0, 0.16), P(u0 + 0.07, y + h0, 0.16), P(u0 - 0.07, y + h0, 0.16), SHADE);
      }
      if (detail === 1) continue;
      // Stone brow over the opening and a lip below it, deepest in the middle.
      const brow = (v0, v1, reach, thick, color) => {
        const d0 = 0.12 + reach * taper(t0),
          d1 = 0.12 + reach * taper(t1);
        quad4(out, 'stone', P(u0, v0, d0), P(u1, v1, d1), P(u1, v1 + thick, d1), P(u0, v0 + thick, d0), color);
        quad4(out, 'stone', P(u0, v0 + thick, d0), P(u1, v1 + thick, d1), P(u1, v1 + thick, 0), P(u0, v0 + thick, 0), PALE);
        quad4(out, 'stone', P(u0, v0, 0), P(u1, v1, 0), P(u1, v1, d1), P(u0, v0, d0), SOFFIT);
        if (i === 0) quad4(out, 'stone', P(u0, v0, 0), P(u0, v0, d0), P(u0, v0 + thick, d0), P(u0, v0 + thick, 0), color);
        if (i === steps - 1) quad4(out, 'stone', P(u1, v1, d1), P(u1, v1, 0), P(u1, v1 + thick, 0), P(u1, v1 + thick, d1), color);
      };
      if (shape === 'lens') {
        brow(y + h0, y + h1, 0.9, 0.55, STONE);
        brow(y - h0 - 0.45, y - h1 - 0.45, 0.45, 0.45, PALE);
      } else if (shape === 'ledge') brow(y, y, 0.8, 0.5, PALE);
      else if (detail === 3) brow(y + h0, y + h1, 0.18, 0.3, PALE);
    }
  }
}

/** The east end: bands of stone between glass, all under the floating lobe of roof. */
function eastEnd(out, detail) {
  const n = [6, 14, 24, 44][detail];
  const outer = resample(curve(LOBE, 4, false), n),
    inner = resample(curve(BACK, 4, false), n);
  const line = (k) => outer.map((p, i) => [lerp(inner[i][0], p[0], k(i / n)), lerp(inner[i][1], p[1], k(i / n))]);
  const close = [
    [22, 6],
    [10, 0],
    [0, -16],
    [-8, -22],
  ];
  const slab = (k) => [...line(k), ...close];
  // Balconies reach furthest to the east and die into the walls at both ends.
  const swell = (m) => (t) => m * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.76))));
  const bands = [
    [4.4, 6.6, swell(0.62)],
    [8.8, 12.2, swell(0.66)],
    [17, 20.6, swell(0.74)],
  ];
  const panes = [
    [6.55, 8.85, swell(0.42), GLASS],
    [12.15, 17.05, swell(0.38), LIT],
    [20.55, 24.1, swell(0.44), GLASS],
  ];
  mass(out, slab(() => 1), 24, 30, detail, { bottom: true, rim: 0.9, course: 1.2 });
  for (const [y0, y1, k] of bands) mass(out, slab(k), y0, y1, detail, { bottom: true, rim: 0, course: 1.2 });
  extrude(out, 'glass', slab(swell(0.3)), -1.2, 4.45, SHADE, { top: false });
  for (const [y0, y1, k, color] of panes) {
    const wall = line(k);
    extrude(out, 'glass', [...wall, ...close], y0, y1, color, { top: false });
    if (detail < 2) continue;
    // Upright fins of the curtain wall.
    const fins = resample(wall, detail === 3 ? 60 : 26);
    for (let i = 2; i < fins.length - 1; i++) {
      const [a, b] = [fins[i], fins[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // LOBE runs clockwise seen from above, so the open side lies to the left of its walk.
      const nx = (b[1] - a[1]) / l,
        nz = -(b[0] - a[0]) / l;
      const w = 0.09;
      const p = (s, d) => [a[0] + ((b[0] - a[0]) / l) * s + nx * d, a[1] + ((b[1] - a[1]) / l) * s + nz * d];
      const c = [p(w, 0.2), p(-w, 0.2), p(-w, 0), p(w, 0)];
      const at = (q, v) => [q[0], v, q[1]];
      quad4(out, 'glass', at(c[0], y0), at(c[1], y0), at(c[1], y1), at(c[0], y1), SHADE);
    }
  }
  if (detail < 2) return;
  // Two rounded shafts at the southeast corner, and the curved rib under the roof.
  const sides = detail === 3 ? 20 : 10;
  for (const [x, z, r, y0, y1] of [
    [33.2, 2.4, 2.7, 17, 24.2],
    [30.6, 3.6, 2.5, 4.4, 17.2],
    [20, -21, 1.3, -1.2, 4.6],
  ])
    lathe(out, 'stone', [x, z], [[y0, r, r], [(y0 + y1) / 2, r * 0.98, r * 0.98], [y1, r, r]], sides, COURSES[0], { capTop: false });
  for (const k of [0.86, 0.62]) {
    const a = line(() => k),
      b = line(() => k - 0.05);
    for (let i = 1; i < a.length - 2; i++) {
      const q = (p, v) => [p[0], v, p[1]];
      quad4(out, 'stone', q(a[i + 1], 23.55), q(a[i], 23.55), q(b[i], 23.55), q(b[i + 1], 23.55), PALE);
      quad4(out, 'stone', q(a[i + 1], 23.55), q(a[i + 1], 23.99), q(a[i], 23.99), q(a[i], 23.55), RIM);
      quad4(out, 'stone', q(b[i], 23.55), q(b[i], 23.99), q(b[i + 1], 23.99), q(b[i + 1], 23.55), RIM);
    }
  }
}

function dome(out, detail) {
  const steps = [0, 6, 12, 12][detail],
    sides = [12, 24, 36, 64][detail];
  if (detail === 0) {
    lathe(out, 'roof', [0, 0], [[35, 15.4, 15.4], [37.2, 15.1, 15.1], [39.9, 11, 11], [41.5, 6, 6], [42.1, 2, 2]], sides, DOME);
    return;
  }
  const R = 15.4,
    foot = 35,
    layers = [[foot, R, R]];
  for (let i = 0; i < steps; i++) {
    const r0 = R - ((R - 2.9) * i) / steps,
      r1 = R - ((R - 2.9) * (i + 1)) / steps;
    const s = r1 / R;
    const y = 36.2 + 5.6 * Math.sqrt(Math.max(0, 1 - s * s));
    layers.push([i === 0 ? 36.6 : layers.at(-1)[0] + (y - layers.at(-1)[0]) * 0.92, r0, r0]);
    layers.push([layers.at(-1)[0] + 0.05, r1, r1]);
  }
  lathe(out, 'roof', [0, 0], layers, sides, DOME, { capTop: false });
  const top = layers.at(-1)[0];
  lathe(out, 'glass', [0, 0], [[top - 0.05, 2.92, 2.92], [top + 0.55, 1.6, 1.6]], detail < 2 ? 8 : 16, LIT, { capTop: true });
}

function roofscape(out, detail) {
  const y = 35.1;
  for (const [x0, z0, x1, z1] of [
    [-58, -21, -17.5, -15.6],
    [-30, -15.6, -17.5, -9.4],
    [-61, -6.4, -35, 1.6],
    [-56, 11, -36, 16.5],
    [-49, 16.5, -32, 21],
  ]) {
    abox(out, 'glass', [x0, y, z0], [x1, y + 0.5, z1], SOLAR, { bottom: false });
    if (detail === 3)
      for (let z = z0 + 1.8; z < z1 - 0.7; z += 1.8) abox(out, 'roof', [x0, y + 0.5, z - 0.12], [x1, y + 0.56, z + 0.12], GRAVEL, { bottom: false });
  }
  for (const [x0, z0, x1, z1] of [
    [-63, -11.2, -33, -9.2],
    [-60.5, 5.4, -35, 7.2],
  ])
    abox(out, 'stone', [x0, y - 0.1, z0], [x1, y + 2.6, z1], SCREEN, { bottom: false });
}

function build(out, detail) {
  const n = [1, 1, 2, 3][detail];
  const main = detail === 0 ? MAIN.filter((_, i) => i % 4 === 0) : curve(MAIN, n);
  // The lower regional terrain leaves up to 0.20 m exposed at the western bend.
  // Extend the buried wall by 0.30 m at every level, leaving the entrance datum fixed.
  mass(out, main, -1.5, 36, detail);
  mass(out, curve(SPINE, detail < 2 ? 1 : n), detail < 2 ? 0 : -1.2, 34, detail, { rim: 0.6 });
  mass(out, curve(NORTHEAST, detail < 2 ? 1 : n), 6, 33, detail, { rim: 0.6, bottom: true });
  if (detail > 0) {
    // Glass of the terrace behind the lobe's roof.
    const strip = resample(curve(NORTHEAST.slice(0, 7), 3, false), 12).map(([x, z]) => [x + 0.06, z - 0.12]);
    for (let i = 1; i < 11; i++)
      quad4(out, 'glass', [strip[i + 1][0], 30, strip[i + 1][1]], [strip[i][0], 30, strip[i][1]], [strip[i][0], 31.9, strip[i][1]], [strip[i + 1][0], 31.9, strip[i + 1][1]], i % 2 ? GLASS : LIT);
  }
  eastEnd(out, detail);
  dome(out, detail);
  if (detail === 0) return;
  for (const p of PENTHOUSES) mass(out, curve(p, Math.min(n, 2)), 35, 39, Math.min(detail, 2), { rim: 0.5, inset: 0.35 });
  roofscape(out, detail);
  windows(out, main, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

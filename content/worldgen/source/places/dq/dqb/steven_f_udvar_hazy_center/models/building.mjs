/**
 * Steven F. Udvar-Hazy Center of the National Air and Space Museum at Dulles (HOK, 2003): the Boeing
 * Aviation Hangar, a barrel vault 103 ft high on 21 arched trusses 50 ft apart; behind it the lower vault of
 * the James S. McDonnell Space Hangar and the flat Mary Baker Engen Restoration Hangar; in front the glass
 * entrance bar and its canopy, the shops' long low wing, the metal drum of the theater and the 164 ft
 * Donald D. Engen Observation Tower with its flaring glass cab.
 *
 * Frame (footprint.json): the origin lies in the Boeing Aviation Hangar, +X runs east and +Z south, Y 0 is
 * the hangar floor; the entrance and its road lie about 4.4 m higher on the east. Plan from OpenStreetMap,
 * published dimensions of the hangar, doors and tower, other heights from photographs
 * (reference-observations.json). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.6 },
  flat: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};

const SKIN = rgb('d3d5d6'),
  SKIN2 = rgb('cacdcf'),
  LOW = rgb('c3c7c9'),
  RIB = rgb('eceeee'),
  RIM = rgb('b9bdbf'),
  WHITE = rgb('e4e6e6'),
  WHITE2 = rgb('d9dcdd');
const WALL = rgb('b9bfc3'),
  DOOR = rgb('858d93'),
  DOOR2 = rgb('7a8288'),
  GRID = rgb('c7cbcd'),
  GRID2 = rgb('c4c8ca');
const DECK = rgb('cfc8bb'),
  MEMBRANE = rgb('dfe0de'),
  CONCRETE = rgb('b3aea6'),
  COFFER = rgb('8d8983');
const DARK = rgb('3d4348'),
  FRAME = rgb('55606a'),
  STONE = rgb('6f8790');
const GLASS = rgb('35505e'),
  GLASS2 = rgb('2c4350'),
  CAB = rgb('2f6477'),
  CAB2 = rgb('285666'),
  CRESCENT = rgb('24382f'),
  CANOPY = rgb('b5d3da');

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/* ------------------------------------------------------------- The Boeing Aviation Hangar */
const CX = -4,
  HALF = 37.8,
  TOP = 31.7,
  Z0 = -105.6,
  Z1 = 206;

/** Half section of the arch from the ground (t 0) to the crown (t 1): [distance from the axis, height]. */
function arch(t, inset = 0) {
  const w = t * Math.PI * 0.5;
  const y = Math.sin(w),
    x = Math.pow(Math.max(0, 1 - y * y), 0.55);
  return [x * (HALF - inset), y * (TOP - inset)];
}

/** Points of the whole arch from the west foot over the crown to the east foot. */
function archLine(n, inset = 0, foot = 0) {
  const points = [];
  for (let i = -n; i <= n; i++) {
    const [x, y] = arch(1 - Math.abs(i) / n, inset);
    points.push([CX + Math.sign(i) * x, Math.max(foot, y)]);
  }
  return points;
}

function boeing(out, L) {
  const n = [5, 7, 10, 18][L],
    line = archLine(n),
    bays = 20,
    step = 15.24,
    first = (Z0 + Z1) / 2 - 10 * step;
  const ribs = Array.from({ length: bays + 1 }, (_, i) => first + i * step);
  const stations = L < 2 ? [Z0, Z1] : [Z0, ...ribs, Z1];
  for (let s = 1; s < stations.length; s++)
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i],
        za = stations[s - 1],
        zb = stations[s];
      const low = Math.min(a[1], b[1]) < 6.5;
      const color = low ? LOW : (s + (L > 1 ? i : 0)) % 2 ? SKIN : SKIN2;
      quad4(out, 'shell', [b[0], b[1], za], [a[0], a[1], za], [a[0], a[1], zb], [b[0], b[1], zb], color);
    }
  // Foundation strips under the feet.
  if (L > 0) for (const side of [-1, 1]) abox(out, 'flat', [CX + side * HALF - 0.6, -1.4, Z0], [CX + side * HALF + 0.3, 0.35, Z1], CONCRETE);
  // Ribs over the arched trusses.
  if (L > 0) {
    const w = [0, 0.7, 0.45, 0.4][L],
      up = [0, 0.32, 0.26, 0.22][L],
      m = n,
      base = archLine(m, 0.2),
      top = archLine(m, -up);
    for (const z of L > 1 ? ribs : ribs.filter((_, i) => i % 2 === 0)) {
      const za = z - w,
        zb = z + w;
      for (let i = 1; i < base.length; i++) {
        const [a, b, c, d] = [base[i - 1], base[i], top[i], top[i - 1]];
        quad4(out, 'steel', [c[0], c[1], za], [d[0], d[1], za], [d[0], d[1], zb], [c[0], c[1], zb], RIB);
        quad4(out, 'steel', [b[0], b[1], za], [a[0], a[1], za], [d[0], d[1], za], [c[0], c[1], za], RIB);
        quad4(out, 'steel', [a[0], a[1], zb], [b[0], b[1], zb], [c[0], c[1], zb], [d[0], d[1], zb], RIB);
      }
    }
  }
  // Slots of windows between the ribs, with the plain lower panel under them.
  if (L > 0) {
    const at = (y) => {
      const s = Math.min(1, y / TOP);
      return Math.pow(Math.max(0, 1 - s * s), 0.55) * HALF;
    };
    for (let s = 0; s < bays; s++) {
      const u0 = ribs[s] + 2,
        u1 = ribs[s + 1] - 2;
      for (const side of [-1, 1]) {
        const slab = (slot, y0, y1, za, zb, d, color) => {
          const p = (y, k) => CX + side * (at(y) + k);
          const A = [p(y0, d), y0, za],
            Bq = [p(y0, d), y0, zb],
            C = [p(y1, d), y1, zb],
            D = [p(y1, d), y1, za],
            a = [p(y0, -0.6), y0, za],
            b = [p(y0, -0.6), y0, zb],
            c = [p(y1, -0.9), y1, zb],
            e = [p(y1, -0.9), y1, za];
          const faces = [[Bq, A, D, C], [b, a, A, Bq], [C, D, e, c], [A, a, e, D], [b, Bq, C, c]];
          for (const f of faces) quad4(out, slot, ...(side > 0 ? f : [f[1], f[0], f[3], f[2]]), color);
        };
        if (L === 1) {
          slab('glass', 7.8, 9.6, u0, u1, 0.3, GLASS2);
          continue;
        }
        slab('steel', 7.6, 9.8, u0 - 0.3, u1 + 0.3, 0.26, RIM);
        slab('glass', 7.95, 9.45, u0, u1, 0.42, GLASS2);
        if (L === 3) for (let k = 1; k < 6; k++) slab('steel', 7.9, 9.5, u0 + ((u1 - u0) * k) / 6 - 0.09, u0 + ((u1 - u0) * k) / 6 + 0.09, 0.52, RIM);
        slab('steel', 3.3, 3.55, u0 - 1.5, u1 + 1.5, 0.2, RIM);
        slab('steel', 7.25, 7.45, u0 - 1.5, u1 + 1.5, 0.2, RIM);
      }
    }
  }
  // Ends: a deep hood of the vault, a crescent of dark glass, the panelled wall and the framed doors.
  for (const [z, d] of [[Z0, 1], [Z1, -1]]) {
    const inner = archLine(n, 1.3),
      back = z + d * 8;
    const face = (slot, a, b, c, e, color) => (d > 0 ? quad4(out, slot, a, b, c, e, color) : quad4(out, slot, b, a, e, c, color));
    for (let i = 1; i < line.length; i++) {
      const [a, b, p, q] = [line[i - 1], line[i], inner[i - 1], inner[i]];
      face('steel', [b[0], b[1], z], [q[0], q[1], z], [p[0], p[1], z], [a[0], a[1], z], RIB);
      face('steel', [q[0], q[1], z], [q[0], q[1], back], [p[0], p[1], back], [p[0], p[1], z], RIM);
    }
    const ring = (inset, zz) => {
      const r = archLine(n, inset).map(([x, y]) => [x, y, zz]);
      return d > 0 ? r.reverse() : r;
    };
    fan(out, 'glass', ring(1.3, back), CRESCENT);
    // Wall of panels in front of the glass, narrower and lower than the vault.
    const wall = ring(5.2, back - d * 0.5),
      rear = ring(5.2, back + d * 0.2);
    fan(out, 'panel', wall, WALL);
    if (L > 0) for (let i = 1; i < wall.length; i++) quad4(out, 'panel', wall[i], wall[i - 1], rear[i - 1], rear[i], WALL);
    const F = wallFace(d > 0 ? [CX + 28.5, back - d * 0.5] : [CX - 28.5, back - d * 0.5], d > 0 ? [CX - 28.5, back - d * 0.5] : [CX + 28.5, back - d * 0.5]);
    // Frame: two piers and a lintel standing out as far as the hood.
    for (const u of [0, 53]) fbox(out, 'panel', F, u, u + 4, -1.2, 18.2, 0, 7.2, WHITE);
    fbox(out, 'panel', F, 4, 53, 14.6, 18.2, 0, 7.2, WHITE, { bottom: true });
    fbox(out, 'panel', F, 4, 53, -1.2, 14.6, 0, 1.4, DOOR);
    if (L > 1)
      for (let k = 0; k < 6; k++) {
        const u = 4 + (49 * k) / 6;
        fbox(out, 'steel', F, u + 0.25, u + 49 / 6 - 0.25, 0.3, 14.2, 1.4, 1.55, k % 2 ? DOOR2 : DOOR, { bottom: true });
        if (L > 2) {
          fbox(out, 'steel', F, u + 0.6, u + 49 / 6 - 0.6, 4.7, 4.95, 1.55, 1.65, WALL, { bottom: true });
          fbox(out, 'steel', F, u + 0.6, u + 49 / 6 - 0.6, 9.4, 9.65, 1.55, 1.65, WALL, { bottom: true });
        }
      }
    if (L > 1) {
      // Mullions of the crescent.
      const m1 = archLine(L > 2 ? 12 : 8, 1.5),
        m2 = archLine(L > 2 ? 12 : 8, 4.9);
      for (let i = 1; i < m1.length - 1; i++) beam(out, 'steel', [m1[i][0], m1[i][1], back - d * 0.15], [m2[i][0], m2[i][1], back - d * 0.15], 0.25, 0.25, DARK);
    }
  }
}

/* ------------------------------------------------ The space hangar and the restoration hangar */
function spaceHangar(out, L) {
  const x0 = -136.9,
    x1 = -54,
    z0 = -29.8,
    z1 = 21.6,
    zc = (z0 + z1) / 2,
    h = (z1 - z0) / 2,
    n = [4, 6, 8, 12][L];
  abox(out, 'panel', [x0 + 1, -1.4, z0], [x1, 14.2, z1], WALL, { bottom: false });
  abox(out, 'panel', [-124.6, -1.4, -37.7], [x1, 14.4, z0], SKIN2, { bottom: false });
  if (L > 0) abox(out, 'flat', [-124.2, 14.4, -37.3], [x1 - 0.4, 14.75, z0], MEMBRANE, { bottom: false });
  const curve = (half, rise, base) => Array.from({ length: n + 1 }, (_, i) => {
    const t = -1 + (2 * i) / n;
    return [zc + t * half, base + rise * (1 - t * t)];
  });
  // Walls rise into low arches at the two ends, with dark glass between them and the roof.
  const wall = curve(h, 5.6, 14.2),
    glass = curve(h, 7.6, 15.3);
  for (const [x, d] of [[x1 + 0.1, 1], [x0 + 0.9, -1]]) {
    const at = (r, xx) => r.map(([z, y]) => [xx, y, z]);
    const g = [[x, 14, z0], ...at(glass, x), [x, 14, z1]],
      w = [[x + d * 0.35, 14, z0], ...at(wall, x + d * 0.35), [x + d * 0.35, 14, z1]];
    fan(out, 'glass', d > 0 ? g.slice().reverse() : g, GLASS2);
    fan(out, 'panel', d > 0 ? w.slice().reverse() : w, WALL);
  }
  for (const z of [z0, z1]) {
    // Low strip of glass under the eaves.
    const s = z === z0 ? 1 : -1;
    const q = [[x0 + 1, 14.2, z + s * 0.05], [x1, 14.2, z + s * 0.05], [x1, 15.4, z + s * 0.05], [x0 + 1, 15.4, z + s * 0.05]];
    quad4(out, 'glass', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q), GLASS2);
  }
  const low = curve(h + 1.2, 8, 14.9),
    up = curve(h + 1.2, 8.1, 15.9),
    xa = x0 - 0.6,
    xb = x1 + 3.4,
    m = [1, 4, 8, 11][L];
  for (let i = 1; i <= n; i++) {
    const [a, b, c, d] = [low[i - 1], low[i], up[i], up[i - 1]];
    for (let k = 0; k < m; k++) {
      const xs = xa + ((xb - xa) * k) / m,
        xe = xa + ((xb - xa) * (k + 1)) / m;
      quad4(out, 'shell', [xs, d[1], d[0]], [xs, c[1], c[0]], [xe, c[1], c[0]], [xe, d[1], d[0]], k % 2 ? SKIN : SKIN2);
    }
    quad4(out, 'steel', [xa, b[1], b[0]], [xa, a[1], a[0]], [xb, a[1], a[0]], [xb, b[1], b[0]], RIM);
    quad4(out, 'steel', [xb, b[1], b[0]], [xb, a[1], a[0]], [xb, d[1], d[0]], [xb, c[1], c[0]], RIB);
    quad4(out, 'steel', [xa, a[1], a[0]], [xa, b[1], b[0]], [xa, c[1], c[0]], [xa, d[1], d[0]], RIB);
  }
  const e0 = low[0],
    e1 = up[0],
    f0 = low[n],
    f1 = up[n];
  quad4(out, 'steel', [xb, e0[1], e0[0]], [xa, e0[1], e0[0]], [xa, e1[1], e1[0]], [xb, e1[1], e1[0]], RIB);
  quad4(out, 'steel', [xa, f0[1], f0[0]], [xb, f0[1], f0[0]], [xb, f1[1], f1[0]], [xa, f1[1], f1[0]], RIB);
  if (L > 1)
    for (let k = 1; k < m; k++) {
      const x = xa + ((xb - xa) * k) / m;
      for (let i = 1; i <= n; i++) beam(out, 'steel', [x, up[i - 1][1] + 0.02, up[i - 1][0]], [x, up[i][1] + 0.02, up[i][0]], 0.3, 0.3, RIB);
    }

  // Restoration hangar, storage and the links along the west side of the big hangar.
  const slab = (ring, y, color, wallColor) => {
    extrude(out, 'panel', ring, -1.4, y, wallColor, { top: false });
    extrude(out, 'flat', ring, y - 0.01, y, color, {});
    if (L > 0) {
      const r = outwardRing(ring);
      for (let i = 0; i < r.length; i++) {
        const F = wallFace(r[i], r[(i + 1) % r.length]);
        if (F.length < 3) continue;
        fbox(out, 'steel', F, -0.12, F.length + 0.12, y - 0.6, y + 0.45, -0.35, 0.14, WHITE2, { bottom: true });
        if (L > 1) for (const yy of L > 2 ? [3.6, 7.2, 10.8] : [7.2]) if (yy < y - 2) fbox(out, 'steel', F, 0, F.length, yy, yy + 0.18, 0, 0.09, WHITE2, { bottom: true });
      }
    }
  };
  slab([[-125.6, 21.6], [-125.6, 216], [-54.8, 216], [-54.2, 21.6]], 14.4, MEMBRANE, SKIN2);
  slab([[-140, 216], [-140, 265.6], [-57.8, 265.6], [-57.8, 216]], 17.6, MEMBRANE, SKIN2);
  slab([[-54.4, -28.8], [-54.4, 83], [-40, 83], [-40, -28.8]], 8.8, MEMBRANE, SKIN2);
  if (L > 0) {
    slab([[-129.3, 27.8], [-129.3, 119], [-125.6, 119], [-125.6, 27.8]], 5.4, MEMBRANE, WALL);
  }
}

/* ------------------------------------------------------------ Entrance bar, wings and canopy */
/** A glass wall between two points with its frame of steel. */
function curtain(out, L, a, b, y0, y1, { pane = 3, rows = 2, color = GLASS, frame = FRAME, off = 0 } = {}) {
  if (L < 1) return;
  const F = wallFace(a, b);
  fbox(out, 'glass', F, 0, F.length, y0, y1, off - 0.2, off + 0.06, color, { bottom: true });
  fbox(out, 'steel', F, 0, F.length, y1 - 0.25, y1 + 0.05, off, off + 0.2, frame, { bottom: true });
  fbox(out, 'steel', F, 0, F.length, y0, y0 + 0.3, off, off + 0.2, frame, { bottom: true });
  if (L < 2) return;
  const count = Math.max(1, Math.round(F.length / (L > 2 ? pane : pane * 2.4)));
  for (let i = 0; i <= count; i++) {
    const u = Math.min(F.length - 0.12, Math.max(0.12, (F.length * i) / count));
    fbox(out, 'steel', F, u - 0.1, u + 0.1, y0 + 0.3, y1 - 0.25, off, off + 0.18, frame);
  }
  for (let r = 1; r < rows; r++) {
    const y = y0 + ((y1 - y0) * r) / rows;
    fbox(out, 'steel', F, 0, F.length, y - 0.08, y + 0.08, off, off + 0.14, frame, { bottom: true });
  }
}

function entrance(out, L) {
  const floor = 4.4;
  // Shops and restaurant: the long low wing beside the road, its raised back strip and the flat roof behind.
  const front = [[62.5, 3], [86.4, 3], [73.2, 118.4], [55, 118.4]];
  if (L > 0) extrude(out, 'flat', front, -1.2, 4.6, CONCRETE, { top: false });
  extrude(out, 'steel', front, L > 0 ? 4.6 : -1.2, 9.3, DARK, { top: false });
  extrude(out, 'flat', front, 9.3, 10.1, DECK, {});
  curtain(out, L, [73.2, 118.4], [86.4, 3], floor, 9, { pane: 3.6, off: 0.1 });
  curtain(out, L, [55, 118.4], [73.2, 118.4], floor, 9, { pane: 3.6, off: 0.1 });
  const strip = [[55.5, 3], [63, 3], [56, 118.8], [48.5, 118.8]];
  extrude(out, 'panel', strip, 9, 13.3, WALL, { topSlot: 'flat', topColor: DECK });
  extrude(out, 'panel', [[33, 3], [56, 3], [49, 118.6], [47.4, 118.6], [48, 93.3], [31, 93.3]], -1.2, 10.8, SKIN2, { topSlot: 'flat', topColor: MEMBRANE });
  if (L > 0) {
    // Louvred sunshade over the pavement and the struts that hold it.
    const F = wallFace([73.2, 118.4], [86.4, 3]);
    const A = F.P(4, 9.9, 0.1),
      Bq = F.P(F.length - 8, 9.9, 0.1),
      C = F.P(F.length - 8, 8.7, 6),
      D = F.P(4, 8.7, 6);
    const lift = (p, k) => [p[0], p[1] + k, p[2]];
    loft(out, 'steel', [[D, C, Bq, A], [D, C, Bq, A].map((p) => lift(p, 0.22))], rgb('8fa0aa'));
    const count = [0, 5, 14, 30][L];
    for (let i = 0; i <= count; i++) {
      const u = 4.5 + ((F.length - 13) * i) / count;
      if (L > 1) beam(out, 'steel', F.P(u, 10, -3.4), F.P(u, 11.6, -3.4), 0.18, 0.18, DARK);
      if (L > 1) beam(out, 'steel', F.P(u, 11.5, -3.4), F.P(u, 8.9, 5.8), 0.18, 0.18, DARK);
      beam(out, 'steel', F.P(u, 4, 5.7), F.P(u, 8.7, 5.7), 0.22, 0.22, DARK);
    }
    // Roof lights with their plant.
    for (const [x, z] of [[73, 16], [71, 35], [69, 54], [67, 73], [65, 92]]) {
      abox(out, 'steel', [x - 1.8, 10, z - 4], [x + 1.8, 11.4, z + 4], RIM, { bottom: false });
      if (L > 1) abox(out, 'glass', [x - 1.4, 11.4, z - 3.5], [x + 1.4, 11.55, z + 3.5], GLASS2, { bottom: false });
    }
  }
  // North wing between the bar and the theater.
  extrude(out, 'panel', [[33.6, -46], [33.6, -6.4], [60, -6.4], [60, -46]], -1.2, 9.6, SKIN2, { topSlot: 'flat', topColor: MEMBRANE });
  extrude(out, 'steel', [[59, -6.4], [79, -6.4], [79, -23], [59, -30]], -1.2, 12.4, STONE, { topSlot: 'flat', topColor: DECK });
  curtain(out, L, [79, -6.4], [79, -23], floor, 12, { pane: 3.4, rows: 3, color: GLASS2 });
  const pavilion = [[78.4, -6.3], [90.2, -6.3], [91.6, -23.6], [88.4, -26], [78.4, -26]];
  if (L > 0) extrude(out, 'flat', pavilion, -1.2, 4.5, CONCRETE, { top: false });
  extrude(out, 'steel', pavilion, L > 0 ? 4.5 : -1.2, 8.7, DARK, { top: false });
  extrude(out, 'panel', pavilion, 8.7, 9.7, WHITE, { bottom: true, topSlot: 'flat', topColor: DECK });
  curtain(out, L, [90.2, -6.3], [91.6, -23.6], floor, 8.6, { pane: 2.6 });
  curtain(out, L, [88.4, -26], [78.4, -26], floor, 8.6, { pane: 2.6 });
  extrude(out, 'steel', [[62, -48], [62, -28], [78, -26], [88, -40], [88, -49]], -1.2, 9.2, STONE, { topSlot: 'flat', topColor: DECK });

  // The raised bar of glass that leads from the canopy through to the hangars.
  const x0 = 30,
    x1 = 98.5,
    z0 = -6.8,
    z1 = 3.4,
    y0 = 10.4,
    y1 = 19.4;
  abox(out, 'steel', [x0, y0, z0 + 0.3], [x1 - 0.3, y1 - 0.3, z1 - 0.3], L > 0 ? DARK : GLASS2);
  abox(out, 'flat', [x0, y1 - 0.3, z0 - 0.15], [x1 + 0.25, y1 + 0.35, z1 + 0.15], RIM);
  abox(out, 'steel', [x0, y0 - 0.5, z0 - 0.1], [x1 + 0.2, y0 + 0.6, z1 + 0.1], DARK);
  curtain(out, L, [x0, z1 - 0.3], [x1 - 0.3, z1 - 0.3], y0 + 0.6, y1 - 0.5, { pane: 3, rows: 4, color: GLASS });
  curtain(out, L, [x1 - 0.3, z0 + 0.3], [x0, z0 + 0.3], y0 + 0.6, y1 - 0.5, { pane: 3, rows: 4, color: GLASS });
  curtain(out, L, [x1 - 0.3, z1 - 0.3], [x1 - 0.3, z0 + 0.3], y0 + 0.6, y1 - 0.5, { pane: 1.7, rows: 5, color: GLASS });
  // Hall under the bar with the doors and the name over them.
  abox(out, 'steel', [33, -1.2, z0 + 0.6], [88, y0 - 0.4, z1 - 0.6], DARK, { bottom: false });
  curtain(out, L, [88, z1 - 0.6], [88, z0 + 0.6], floor, y0 - 0.6, { pane: 2.2, rows: 3, off: 0.05 });
  if (L > 0) for (const z of [z0 + 0.8, z1 - 0.8]) abox(out, 'steel', [95.4, 1, z - 0.35], [96.1, y0 - 0.4, z + 0.35], DARK, { bottom: false });
  if (L > 1) {
    abox(out, 'steel', [88.2, 7.5, -4.6], [89, 8.5, 1.2], DARK);
    abox(out, 'panel', [89, 7.95, -3.4], [89.08, 8.1, 0], WHITE);
  }

  // Glass canopy on its white space frame, carried by two pylons across the road.
  const near = [[98.6, -4.8], [98.6, 1.4]],
    far = [[139, -8.8], [139, 5.4]],
    yn = 10.6,
    yf = 11.4;
  const top = [[near[0][0], yn, near[0][1]], [far[0][0], yf, far[0][1]], [far[1][0], yf, far[1][1]], [near[1][0], yn, near[1][1]]];
  loft(out, 'glass', [top, top.map(([x, y, z]) => [x, y + 0.2, z])], CANOPY);
  if (L > 0) for (const z of [-8.2, 3.6]) {
    abox(out, 'steel', [126, 0.6, z], [135, 8.6, z + 1.2], STONE, { bottom: false });
    if (L > 1) {
      const s = z < 0 ? -1 : 1;
      const zz = s < 0 ? z : z + 1.2;
      curtain(out, L, s < 0 ? [135, zz] : [126, zz], s < 0 ? [126, zz] : [135, zz], 2.4, 8.4, { pane: 1.6, rows: 4, color: STONE });
    }
  }
  if (L > 1) {
    const cells = [0, 3, 6, 12][L],
      lat = [0, 1, 2, 3][L];
    const P = (i, j, drop) => {
      const t = i / cells,
        s = j / lat,
        za = near[0][1] + (far[0][1] - near[0][1]) * t,
        zb = near[1][1] + (far[1][1] - near[1][1]) * t;
      return [98.6 + 40.4 * t, yn + (yf - yn) * t - drop, za + (zb - za) * s];
    };
    const mid = (i, j) => {
      const a = P(i, j, 0),
        b = P(Math.min(cells, i + 1), Math.min(lat, j + 1), 0);
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2, (a[2] + b[2]) / 2];
    };
    const w = L > 2 ? 0.14 : 0.2;
    for (let i = 0; i < cells; i++)
      for (let j = 0; j < lat; j++) {
        const m = mid(i, j);
        if (L > 1) for (const q of [P(i, j, 0.05), P(i + 1, j, 0.05), P(i, j + 1, 0.05), P(i + 1, j + 1, 0.05)]) beam(out, 'steel', m, q, w, w, WHITE);
        if (i + 1 < cells) beam(out, 'steel', m, mid(i + 1, j), w * 1.2, w * 1.2, WHITE);
        if (L > 1 && j + 1 < lat) beam(out, 'steel', m, mid(i, j + 1), w * 1.2, w * 1.2, WHITE);
      }
    for (const j of [0, lat]) beam(out, 'steel', P(0, j, 0.1), P(cells, j, 0.1), 0.25, 0.3, WHITE);
    for (const x of [127.5, 133.5]) for (const z of [-7.6, 4.2]) beam(out, 'steel', [x, 8.4, z], [x, 11.1, z], 0.35, 0.35, WHITE);
  }
}

/* ------------------------------------------------------------------- Theater drum and tower */
function circle(cx, cz, r, n, from = 0, to = Math.PI * 2) {
  const full = Math.abs(to - from - Math.PI * 2) < 1e-6;
  return Array.from({ length: full ? n : n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  });
}

function theater(out, L) {
  const cx = 75.6,
    cz = -65.8,
    r = 20.4,
    n = [12, 20, 36, 64][L];
  const ring = circle(cx, cz, r, n);
  const levels = L > 1 ? Array.from({ length: L > 2 ? 14 : 7 }, (_, i) => i / (L > 2 ? 14 : 7)) : [0];
  for (let k = 0; k < levels.length; k++) {
    const y0 = -1.2 + 21.4 * levels[k],
      y1 = k + 1 < levels.length ? -1.2 + 21.4 * levels[k + 1] : 20.2;
    extrude(out, 'panel', ring, y0, y1, k % 2 ? WHITE2 : mix(WHITE2, WALL, 0.35), { top: false });
  }
  if (L === 0) extrude(out, 'flat', ring, 20.1, 20.2, DECK, {});
  // Parapet with the terrace behind it.
  if (L > 0) {
  const inside = circle(cx, cz, r - 0.7, n);
  extrude(out, 'panel', ring, 20.19, 20.2, WHITE, { holes: [inside] });
  const walls = outwardRing(inside);
  for (let i = 0; i < walls.length; i++) {
    const a = walls[i],
      b = walls[(i + 1) % walls.length];
    quad4(out, 'panel', [b[0], 19, b[1]], [a[0], 19, a[1]], [a[0], 20.2, a[1]], [b[0], 20.2, b[1]], WHITE2);
  }
  extrude(out, 'flat', inside, 18.8, 19, DECK, {});
  }
  // The great curved sheet of square panels on the side toward the road and the entrance to the airport.
  const from = -1.31,
    to = 1.05,
    m = [4, 8, 18, 26][L],
    rows = [1, 1, 5, 8][L],
    skin = circle(cx, cz, r + 0.55, m, from, to),
    back = circle(cx, cz, r - 0.1, m, from, to),
    ya = 5.4,
    yb = 16.6;
  if (L > 0) for (let i = 0; i < m; i++) {
    const [a, b, p, q] = [skin[i], skin[i + 1], back[i], back[i + 1]];
    for (let k = 0; k < rows; k++) {
      const y0 = ya + ((yb - ya) * k) / rows,
        y1 = ya + ((yb - ya) * (k + 1)) / rows;
      quad4(out, 'panel', [b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], L > 1 && (i + k) % 2 ? GRID : GRID2);
    }
    quad4(out, 'panel', [a[0], yb, a[1]], [p[0], yb, p[1]], [q[0], yb, q[1]], [b[0], yb, b[1]], GRID);
    quad4(out, 'panel', [p[0], ya, p[1]], [a[0], ya, a[1]], [b[0], ya, b[1]], [q[0], ya, q[1]], GRID2);
  }
  if (L > 0) for (const [i, s] of [[0, 1], [m, -1]]) {
    const a = skin[i],
      p = back[i];
    const q = [[a[0], ya, a[1]], [p[0], ya, p[1]], [p[0], yb, p[1]], [a[0], yb, a[1]]];
    quad4(out, 'panel', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), GRID2);
  }
  if (L > 2) {
    const w = 0.09;
    for (let i = 0; i <= m; i++) {
      const c = circle(cx, cz, r + 0.57, m, from, to)[i];
      beam(out, 'steel', [c[0], ya, c[1]], [c[0], yb, c[1]], w * 1.4, w * 1.4, WHITE);
    }
    for (let k = 0; k <= rows; k++) {
      const y = ya + ((yb - ya) * k) / rows;
      for (let i = 0; i < m; i++) beam(out, 'steel', [skin[i][0], y, skin[i][1]], [skin[i + 1][0], y, skin[i + 1][1]], w * 1.4, w * 1.4, WHITE);
    }
  }
  // Projection rooms and stairs on the roof, and the round lantern.
  extrude(out, 'panel', [[56.4, -62], [56.4, -46.5], [71.5, -46.5], [71.5, -62]], -1.2, 23.8, WHITE2, { topSlot: 'flat', topColor: MEMBRANE });
  extrude(out, 'panel', [[62, -78], [62, -62], [74.5, -62], [74.5, -72.5], [70, -79]], 18.9, 22, WHITE, { topSlot: 'flat', topColor: DECK });
  const lantern = circle(80.6, -63.4, 8.6, [8, 12, 20, 32][L]);
  extrude(out, 'glass', lantern, 18.9, 21.7, GLASS2, { top: false });
  extrude(out, 'panel', circle(80.6, -63.4, 9.1, [8, 12, 20, 32][L]), 21.6, 22.7, WHITE, { bottom: true, topSlot: 'flat', topColor: DECK });
  if (L > 1)
    for (const c of circle(80.6, -63.4, 8.65, L > 2 ? 24 : 12)) beam(out, 'steel', [c[0], 19, c[1]], [c[0], 21.7, c[1]], 0.16, 0.16, FRAME);
  if (L > 2) {
    const posts = circle(cx, cz, r - 0.35, 40);
    for (let i = 0; i < posts.length; i++) {
      const a = posts[i],
        b = posts[(i + 1) % posts.length];
      if (a[0] < 71.5 && a[1] > -64) continue;
      beam(out, 'steel', [a[0], 20.1, a[1]], [a[0], 21.1, a[1]], 0.1, 0.1, RIM);
      beam(out, 'steel', [a[0], 21.1, a[1]], [b[0], 21.1, b[1]], 0.1, 0.1, RIM);
    }
  }
}

/** Plan of the cab of the tower at its widest (OpenStreetMap way 1152214666). */
const CAB_PLAN = [[71.7, -29.5], [71.9, -34.2], [73.9, -38.9], [78, -45.1], [80.6, -47.7], [83.1, -48.5], [85.6, -48], [88.1, -45.7], [89.8, -42], [90.1, -37.2], [90.3, -30.5], [89.3, -27.6], [87.1, -24.5], [83.5, -22.3], [79.9, -21.8], [76.3, -22.4], [73.7, -24.7]];

function tower(out, L) {
  const cx = 81.2,
    cz = -34.4,
    base = 3.2;
  // Shaft of white panels: a broad core with a deep groove up each side.
  const shaft = [[-5.6, -4.4], [-1.2, -5.4], [-1.2, -4], [1.2, -4], [1.2, -5.4], [5.6, -4.4], [5.6, 4.4], [1.2, 5.4], [1.2, 4], [-1.2, 4], [-1.2, 5.4], [-5.6, 4.4]].map(([x, z]) => [cx + x, cz + z]);
  const plain = [[-5.6, -4.4], [0, -5.5], [5.6, -4.4], [5.6, 4.4], [0, 5.5], [-5.6, 4.4]].map(([x, z]) => [cx + x, cz + z]);
  const courses = [1, 1, 12, 24][L];
  for (let k = 0; k < courses; k++) {
    const y0 = -1.4 + (36.4 * k) / courses,
      y1 = -1.4 + (36.4 * (k + 1)) / courses;
    extrude(out, 'panel', L > 0 ? shaft : plain, y0, y1, k % 2 ? WHITE : mix(WHITE, WALL, 0.22), { top: false });
  }
  const plan = L > 1 ? CAB_PLAN : CAB_PLAN.filter((_, i) => i % 2 === 0);
  const at = (s, y) => plan.map(([x, z]) => [cx + (x - cx) * s, y, cz + (z - cz) * s]).reverse();
  // Coffered soffit and ring of concrete, the leaning glass, the rim and the roof.
  loft(out, 'flat', [at(0.56, base + 30.6), at(0.8, base + 32.4)], COFFER);
  loft(out, 'flat', [at(0.8, base + 32.4), at(0.815, base + 35.4), at(0.76, base + 35.6)], CONCRETE, { cap: false });
  const rows = L > 1 ? 3 : 1,
    s0 = 0.77,
    s1 = 1,
    ya = base + 35.5,
    yb = base + 47.4;
  for (let k = 0; k < rows; k++) {
    const t0 = k / rows,
      t1 = (k + 1) / rows;
    loft(out, 'glass', [at(s0 + (s1 - s0) * t0, ya + (yb - ya) * t0), at(s0 + (s1 - s0) * t1, ya + (yb - ya) * t1)], k % 2 ? CAB2 : CAB, { cap: false });
  }
  loft(out, 'steel', [at(1.02, yb - 0.15), at(1.03, yb + 0.6)], WHITE);
  if (L > 0) loft(out, 'flat', [at(0.97, yb + 0.55), at(0.97, yb + 0.72)], DECK);
  if (L > 1) {
    const lo = at(s0 + 0.004, ya),
      hi = at(s1 + 0.004, yb);
    const between = L > 2 ? 2 : 1;
    for (let i = 0; i < plan.length; i++) {
      const j = (i + 1) % plan.length;
      for (let k = 0; k < between; k++) {
        const t = k / between,
          p = lo[i].map((v, m) => v + (lo[j][m] - v) * t),
          q = hi[i].map((v, m) => v + (hi[j][m] - v) * t);
        beam(out, 'steel', p, q, 0.14, 0.14, FRAME);
      }
      for (const t of [1 / 3, 2 / 3]) {
        const p = lo[i].map((v, m) => v + (hi[i][m] - v) * t),
          q = lo[j].map((v, m) => v + (hi[j][m] - v) * t);
        beam(out, 'steel', p, q, 0.2, 0.2, RIM);
      }
    }
  }
  abox(out, 'panel', [77.4, yb + 0.6, -41.5], [85, base + 50, -36], WHITE2, { bottom: false });
  if (L > 0) abox(out, 'panel', [78.6, yb + 0.6, -36], [86.6, base + 49.4, -29], RIM, { bottom: false });
}

function build(out, L) {
  boeing(out, L);
  spaceHangar(out, L);
  entrance(out, L);
  theater(out, L);
  tower(out, L);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: ['glass', 'steel'] });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: ['glass', 'steel'] });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: ['glass', 'steel'] });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: ['glass', 'steel'] });

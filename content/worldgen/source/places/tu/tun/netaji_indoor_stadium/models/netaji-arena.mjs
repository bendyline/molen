/**
 * Netaji Indoor Stadium: a closed hall with two straight long sides and bowed ends. Leaning blue
 * frames carry the raked stands over the pavement; a pale-blue band, an open truss storey and the
 * dark edge of a low roof lie above them. A carriage porch stands before the north side.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0.05 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.15 },
  pane: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.6, metallic: 0 },
};

const steel = rgb('2f62a6');
const band = rgb('a5c1d6');
const joint = rgb('7d9cb8');
const ledge = rgb('3767ac');
const wall = rgb('93bcd3');
const shade = rgb('33404a');
const soffit = rgb('6f8791');
const concrete = rgb('b3ad9f');
const behind = rgb('7c7a72');
const sheet = rgb('3b3e42');
const roofColor = rgb('565b60');
const paving = rgb('8a5a50');
const duct = rgb('a9cbdc');
const sign = rgb('24408f');
const mosaic = rgb('a3897a');
const stone = rgb('c4ab84');
const white = rgb('dfe4e6');
const towerEdge = rgb('5b6a83');

const BASE = -7.2;
// Heights solved from the photograph along the north side, with the eyes of the visitors at 1.6 m.
const BAND0 = 10.9;
const BAND1 = 14.1;
const EAVE0 = 16.9;
const EAVE1 = 17.4;
const RIDGE = 21;
const WALL = 6;
const BAY = 5.75;

// OpenStreetMap way 102784451 in the model frame: +X south, +Z west (toward Strand Road).
const outline = outwardRing([
  [-32.2, 56.64],
  [-39.29, 51.18],
  [-36.69, -51.45],
  [-30.79, -56.85],
  [-24.14, -61.09],
  [-12.31, -64.43],
  [0.17, -64.95],
  [13.92, -64.01],
  [23.69, -61.41],
  [32.87, -58.29],
  [39.29, -55.09],
  [39.29, 49.93],
  [33.41, 55.05],
  [24.19, 60.5],
  [12.91, 63.88],
  [0.4, 64.95],
  [-13.36, 64.01],
  [-23.38, 61.12],
]);
const count = outline.length;
const edges = outline.map((a, i) => wallFace(a, outline[(i + 1) % count]));
const long = edges.map((F) => F.length > 60);

/** The outline moved `d` meters inward, corner by corner. */
function inset(d) {
  return outline.map(([x, z], i) => {
    const [ax, az] = edges[(i + count - 1) % count].normal;
    const [bx, bz] = edges[i].normal;
    const k = d / (1 + ax * bx + az * bz);
    return [x - (ax + bx) * k, z - (az + bz) * k];
  });
}

/** Faces between two level lines round the building, coloured edge by edge. */
function belt(out, slot, r0, y0, r1, y1, color, keep = () => true) {
  for (let i = 0; i < count; i++) {
    if (!keep(i)) continue;
    const k = (i + 1) % count;
    quad4(
      out,
      slot,
      [r0[i][0], y0, r0[i][1]],
      [r0[k][0], y0, r0[k][1]],
      [r1[k][0], y1, r1[k][1]],
      [r1[i][0], y1, r1[i][1]],
      color,
    );
  }
}

/** Bar with a rectangular section in the plane across a facade: points are [d, y]. */
function strut(out, slot, F, u, half, [d0, y0], [d1, y1], depth, color) {
  const length = Math.hypot(d1 - d0, y1 - y0);
  const nd = ((y1 - y0) / length) * (depth / 2);
  const ny = (-(d1 - d0) / length) * (depth / 2);
  const p = (s, e, side) => {
    const [d, y] = e ? [d1, y1] : [d0, y0];
    return F.P(u + s * half, y + side * ny, d + side * nd);
  };
  const face = (points, look) => {
    const n = normalFor(points[0], points[1], points[2]);
    const dot = n[0] * look[0] + n[1] * look[1] + n[2] * look[2];
    quad4(out, slot, ...(dot < 0 ? [...points].reverse() : points), color);
  };
  const [nx, nz] = F.normal;
  const out3 = [nx * nd, ny, nz * nd];
  face([p(-1, 0, 1), p(1, 0, 1), p(1, 1, 1), p(-1, 1, 1)], out3);
  face([p(-1, 0, -1), p(1, 0, -1), p(1, 1, -1), p(-1, 1, -1)], out3.map((v) => -v));
  const [ax, az] = F.along;
  face([p(1, 0, 1), p(1, 0, -1), p(1, 1, -1), p(1, 1, 1)], [ax, 0, az]);
  face([p(-1, 0, 1), p(-1, 0, -1), p(-1, 1, -1), p(-1, 1, 1)], [-ax, 0, -az]);
}

/** Positions of the frames: equal bays on every side. */
function stations(F) {
  const n = Math.max(1, Math.round(F.length / BAY));
  return Array.from({ length: n + 1 }, (_, i) => (F.length * i) / n);
}

function hall(out, tier) {
  const master = tier === 'master';
  const r = Object.fromEntries([0, 0.6, 1, 1.4, 2.4, WALL].map((d) => [d, inset(d)]));
  // Pavement under the stands, ground wall and the raked underside of the stands.
  belt(out, 'concrete', r[1.4], BASE, r[1.4], 0.12, paving);
  belt(out, 'concrete', r[1.4], 0.12, r[WALL], 0.12, paving);
  const under = (d) => BAND0 - 0.74 * d;
  belt(out, 'concrete', r[WALL], 0.12, r[WALL], 4.3, wall);
  belt(out, 'pane', r[WALL], 4.3, r[WALL], under(WALL), shade);
  belt(out, 'frame', r[WALL], under(WALL), r[0], BAND0, soffit);
  // Cladding band with its ledge, the truss storey and the dark eave.
  belt(out, 'frame', r[0], BAND0, r[0], BAND1, band);
  belt(out, 'concrete', r[0], BAND1, r[2.4], BAND1, behind);
  belt(out, 'concrete', r[2.4], BAND1, r[2.4], EAVE0, behind, (i) => long[i]);
  belt(out, 'roof', r[1], BAND1, r[1], EAVE0, sheet, (i) => !long[i]);
  belt(out, 'roof', r[2.4], EAVE0, r[0.6], EAVE0, sheet);
  belt(out, 'roof', r[0.6], EAVE0, r[0.6], EAVE1, sheet);
  // Low roof toward a short ridge along the hall.
  const spine = outline.map(([, z]) => [0, Math.max(-24, Math.min(24, z))]);
  const level = (t) => r[0.6].map(([x, z], i) => [x + (spine[i][0] - x) * t, z + (spine[i][1] - z) * t]);
  const steps = tier === 'skyline' ? [0, 0.45, 0.92] : [0, 0.22, 0.46, 0.7, 0.92];
  const height = (t) => EAVE1 + (RIDGE - EAVE1) * (1 - (1 - t) ** 1.7);
  for (let i = 0; i + 1 < steps.length; i++)
    belt(out, 'roof', level(steps[i]), height(steps[i]), level(steps[i + 1]), height(steps[i + 1]), roofColor);
  const top = height(steps.at(-1));
  fan(out, 'roof', level(steps.at(-1)).map(([x, z]) => [x, top, z]), roofColor);

  // Where the end sheeting meets the long sides.
  for (let i = 0; i < count; i++) {
    if (!long[i]) continue;
    const F = edges[i];
    for (const [u, side] of [
      [0.9, -1],
      [F.length - 0.9, 1],
    ])
      strut(out, 'roof', F, u, 0.1, [-1.7, BAND1], [-1.7, EAVE0], 1.6, sheet);
  }
  if (tier === 'skyline') return;
  for (let i = 0; i < count; i++) {
    const F = edges[i];
    fbox(out, 'frame', F, 0, F.length, BAND1 - 0.12, BAND1 + 0.14, -0.4, 0.22, ledge, { bottom: true });
    if (master)
      for (const y of [BAND0 + 1.05, BAND0 + 2.1])
        quad4(out, 'frame', F.P(0, y, 0.035), F.P(F.length, y, 0.035), F.P(F.length, y + 0.07, 0.035), F.P(0, y + 0.07, 0.035), joint);
    const places = stations(F).slice(0, long[i] ? undefined : -1);
    for (const u0 of places) {
      const u = long[i] ? Math.min(F.length - 0.6, Math.max(0.6, u0)) : u0;
      // Front leg leaning out, and the raking arm under the stand up to the band.
      strut(out, 'frame', F, u, 0.3, [-3.75, 0], [-1.95, 9.2], 0.75, steel);
      strut(out, 'frame', F, u, 0.3, [-WALL - 0.1, under(WALL) - 0.45], [0.05, BAND0 - 0.38], 0.8, steel);
      if (master) {
        strut(out, 'frame', F, u, 0.26, [-5.1, 0], [-4.4, under(4.4) - 0.5], 0.55, steel);
        strut(out, 'frame', F, u, 0.16, [-5, 4.6], [-2.9, 4.6], 0.35, steel);
      }
    }
    if (master) {
      // Handrail pipes along the frames.
      for (const y of [3.4, 7.2]) fbox(out, 'frame', F, 0, F.length, y, y + 0.09, y < 5 ? -3.5 : -2.6, y < 5 ? -3.41 : -2.51, white, { bottom: true });
    }
    if (!long[i]) continue;
    // Open concrete truss: posts, diagonals and two chords in front of the shaded wall.
    fbox(out, 'concrete', F, 1, F.length - 1, BAND1 + 0.14, BAND1 + 0.45, -1.45, -1.05, concrete);
    fbox(out, 'concrete', F, 1, F.length - 1, EAVE0 - 0.4, EAVE0, -1.45, -1.05, concrete, { bottom: true });
    for (let k = 0; k < places.length; k++) {
      const u = Math.min(F.length - 1.2, Math.max(1.2, places[k]));
      fbox(out, 'concrete', F, u - 0.2, u + 0.2, BAND1 + 0.45, EAVE0 - 0.4, -1.5, -1.02, concrete);
      if (k + 1 === places.length || !master) continue;
      const a = u + 0.2;
      const b = Math.min(F.length - 1.2, places[k + 1]) - 0.2;
      const mid = (a + b) / 2;
      for (const [ua, ub] of [
        [a, mid],
        [b, mid],
      ]) {
        const [y0, y1] = [EAVE0 - 0.45, BAND1 + 0.5];
        const w = 0.13;
        const s = Math.sign(ub - ua);
        const p = [
          F.P(ua, y0 - 0.3, -1.12),
          F.P(ub - s * w, y1, -1.12),
          F.P(ub + s * w, y1, -1.12),
          F.P(ua, y0, -1.12),
        ];
        quad4(out, 'concrete', ...(s > 0 ? p : [...p].reverse()), concrete);
      }
    }
  }
}

const north = () => facade([-36.69, -51.45], [-39.29 + 36.69, 51.18 + 51.45]);

/** Corner stair of the north side: a dark-edged frame with zigzag parapets, open to the street. */
function stairTower(out, tier) {
  const F = north();
  const [u0, u1, d0, d1, top] = [0.2, 7.6, -4, 1.4, 17.6];
  if (tier === 'skyline') {
    fbox(out, 'concrete', F, u0, u1, BASE, top, d0, d1, wall);
    return;
  }
  fbox(out, 'pane', F, u0 + 0.3, u1 - 0.3, BASE, top - 0.4, d0, d1 - 1.5, shade);
  for (const u of [u0, u1 - 0.4]) fbox(out, 'concrete', F, u, u + 0.4, BASE, top, d0, d1, towerEdge);
  fbox(out, 'concrete', F, u0, u1, top - 0.35, top, d0, d1, towerEdge, { bottom: true });
  fbox(out, 'concrete', F, u0 + 0.4, u1 - 0.4, top - 2.7, top - 0.35, d1 - 0.5, d1 - 0.06, wall, { bottom: true });
  // Parapets of the landings and of the sloping flights between them.
  const flight = (ua, ya, ub, yb) => {
    const p = [F.P(ua, ya, d1 - 0.1), F.P(ub, yb, d1 - 0.1), F.P(ub, yb + 1.25, d1 - 0.1), F.P(ua, ya + 1.25, d1 - 0.1)];
    quad4(out, 'concrete', ...p, wall);
    const b = [F.P(ua, ya, d1 - 1.4), F.P(ub, yb, d1 - 1.4), F.P(ub, yb, d1 - 0.1), F.P(ua, ya, d1 - 0.1)];
    quad4(out, 'concrete', ...b, soffit);
    const t = [F.P(ua, ya + 1.25, d1 - 0.1), F.P(ub, yb + 1.25, d1 - 0.1), F.P(ub, yb + 1.25, d1 - 0.35), F.P(ua, ya + 1.25, d1 - 0.35)];
    quad4(out, 'concrete', ...t, white);
  };
  const [a, b] = [u0 + 0.4, u1 - 0.4];
  for (const y of [9.9, 5.9, 1.9]) {
    flight(a, y - 0.9, a + 1.9, y - 0.9);
    flight(a + 1.9, y - 0.9, b - 1.3, y + 0.75);
    flight(b - 1.3, y + 0.75, b, y + 0.75);
  }
  // Stone-faced end wall.
  const p = [F.P(u0 - 0.04, 8.8, d0 + 0.5), F.P(u0 - 0.04, 8.8, d1 - 0.5), F.P(u0 - 0.04, 14.6, d1 - 0.5), F.P(u0 - 0.04, 14.6, d0 + 0.5)];
  quad4(out, 'concrete', ...p, stone);
}

/** Curved air duct that comes out of the band and swings back under the stand. */
function airDuct(out, u, tier) {
  const F = north();
  const path = [
    [-0.4, 13.6],
    [0.8, 13.7],
    [1.7, 12.9],
    [1.6, 11.7],
    [0.4, 10.4],
    [-1.4, 9.1],
    [-2, 8],
    [-2, 0.1],
  ];
  const inner = path.map(([d, y], i) => {
    const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [d + ((b[1] - a[1]) / l) * 1.1, y - ((b[0] - a[0]) / l) * 1.1];
  });
  const half = 1.1;
  const every = tier === 'master' ? 1 : 2;
  const pick = path.map((_, i) => i).filter((i) => i % every === 0 || i === path.length - 1);
  for (let j = 0; j + 1 < pick.length; j++) {
    const [i, k] = [pick[j], pick[j + 1]];
    const P = (s, [d, y]) => F.P(u + s * half, y, d);
    quad4(out, 'frame', P(-1, path[k]), P(1, path[k]), P(1, path[i]), P(-1, path[i]), duct);
    quad4(out, 'frame', P(1, path[k]), P(1, inner[k]), P(1, inner[i]), P(1, path[i]), duct);
    quad4(out, 'frame', P(-1, inner[k]), P(-1, path[k]), P(-1, path[i]), P(-1, inner[i]), duct);
    if (j < pick.length - 2) quad4(out, 'frame', P(1, inner[k]), P(-1, inner[k]), P(-1, inner[i]), P(1, inner[i]), duct);
  }
}

/** Carriage porch: the mapped service way runs between its two rows of piers. */
function porch(out, tier) {
  const F = north();
  const [u0, u1] = [47.8, 54.8];
  fbox(out, 'concrete', F, u0, u1, 4.05, 4.85, -2, 9.8, wall, { bottom: true });
  if (tier !== 'skyline') fbox(out, 'roof', F, u0 + 0.2, u1 - 0.2, 4.85, 4.9, -1.8, 9.6, concrete);
  for (const u of [u0 + 0.05, u1 - 0.75]) {
    fbox(out, 'concrete', F, u, u + 0.7, BASE, 4.05, 8.95, 9.75, white);
    fbox(out, 'concrete', F, u, u + 0.7, BASE, 4.05, 2.1, 2.9, white);
    fbox(out, 'concrete', F, u + 0.12, u + 0.58, BASE, 4.05, -WALL, 2.1, mosaic);
  }
  // The name board faces the approach from the east; its white line stands for the letters.
  fbox(out, 'frame', F, u0 + 0.1, u0 + 0.35, 4.85, 6.15, 1.4, 9.2, sign);
  if (tier !== 'master') return;
  const letters = 'NETAJI INDOOR STADIUM';
  const step = 7 / letters.length;
  for (let i = 0; i < letters.length; i++) {
    if (letters[i] === ' ') continue;
    const d = 1.8 + step * i;
    quad4(
      out,
      'pane',
      F.P(u0 + 0.06, 5.2, d),
      F.P(u0 + 0.06, 5.2, d + step * 0.66),
      F.P(u0 + 0.06, 5.8, d + step * 0.66),
      F.P(u0 + 0.06, 5.8, d),
      white,
    );
  }
}

function arena(out, tier) {
  hall(out, tier);
  stairTower(out, tier);
  porch(out, tier);
  if (tier === 'skyline') return;
  for (const u of [19, 77, 87]) airDuct(out, u, tier);
}

export const buildMaster = (out) => arena(out, 'master');
export const buildDistrict = (out) => arena(out, 'district');
export const buildSkyline = (out) => arena(out, 'skyline');

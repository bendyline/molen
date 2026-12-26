/**
 * 22 Bishopsgate: upright folded glass that ends in steps. The plan and the heights of the steps are
 * the building parts of OpenStreetMap (ways 717373627 to 717373630, 717374379 and 717374380): a
 * three-storey wing at the south-west end, folds that stop at 212 and 220 m, the body at 260 m and the
 * inner crown at 278 m. The north-east corner starts 12 m up and hangs over the pavement.
 *
 * Frame: +Z looks north-west to Bishopsgate, +X south-west. One recipe draws the three levels.
 */
import {
  abox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'Bishopsgate blue-grey insulated curtain wall',
    slot: 'window',
    metallic: 0.21,
    roughness: 0.25,
  },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.31, roughness: 0.53 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.29, roughness: 0.71 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
};

const TOP = 278.2; // published architectural height
const FOOT = -5;
const FLOOR = 4.42; // sixty-two storeys in the published height, less the parapet
const GLASS = rgb('7f97a6');
const DEEP = rgb('465a67'); // louvred plant floors and the recessed glass at the street
const SILVER = rgb('b9c3c9');
const ROOF = rgb('a3a8a8');
const STONE = rgb('b3b0a8');
const tint = (c, k) => c.map((v) => v * k);

// The folds, walked once round the plan.
const west = [
  [-3.2, 18.9],
  [0.4, 20.2],
  [21.3, 16.9],
  [24.5, 18],
  [45.4, 15.5],
  [44.8, 12.3],
];
const wingEdge = [
  [39.2, 2.7],
  [38.7, 0.1],
  [32.9, -10.6],
];
const southFold = [
  [32.8, -13.5],
  [27.7, -22.7],
  [15.9, -26.9],
  [5.3, -25.6],
  [0.2, -22.9],
];
const east = [
  [-8.4, -17.7],
  [-27.4, -14.6],
];
const corner = [
  [-34.4, -17.3],
  [-46.3, -15.8],
  [-45, -5.2],
];
const north = [
  [-42.8, -4.3],
  [-41.3, 5.8],
  [-39, 6.6],
];
const northFold = [
  [-38, 17],
  [-24.7, 21.2],
];
const wing = [
  [45.5, 12.2],
  [52.2, 11],
  [58.1, 6.2],
  [39.8, -15.3],
  [32.8, -13.5],
  [32.9, -10.6],
  [38.7, 0.1],
  [39.2, 2.7],
  [44.8, 12.3],
];
const foot = [...west, ...wingEdge, ...southFold, ...east, ...north, ...northFold];
const shaft = [...west, ...wingEdge, ...southFold, ...east, ...corner, ...north, ...northFold];
const crown = [
  [-18.8, 4.3],
  [-20.4, -8.1],
  [-1.1, -10.8],
  [39.2, 2.7],
  [44.8, 12.3],
  [45.4, 15.5],
  [24.5, 18],
  [21.3, 16.9],
];
/** Rings from the ground up: [ring, y0, y1, seen below]. */
const tiers = [
  [foot, 0, 12],
  [shaft, 12, 212, true],
  [[...west, ...wingEdge, [7, -19.5], ...east, ...corner, ...north, ...northFold], 212, 220],
  [[...west, ...wingEdge, [7, -19.5], ...east, ...corner, ...north], 220, 260],
  [crown, 260, TOP],
];
// Louvred plant floors on the folds of the south-west end, the south fold, the side to Undershaft and
// the north-east end, and the screens round the roof plant along the edges that face away from the
// street (read from photographs).
const plant = [
  [110, 117],
  [178, 185.5],
];
const key = (a, b) => [String(a), String(b)].sort().join('|');
const undershaft = [...east, ...corner];
const louvred = new Map([
  [key([38.7, 0.1], [32.9, -10.6]), plant],
  [key([32.8, -13.5], [27.7, -22.7]), [...plant, [204, 211.6]]],
  [key([27.7, -22.7], [15.9, -26.9]), [...plant, [204, 211.6]]],
  [key([32.9, -10.6], [7, -19.5]), [[250.5, 259.6]]],
  [key([7, -19.5], east[0]), [[250.5, 259.6]]],
  [key([-1.1, -10.8], [39.2, 2.7]), [[268, 277.6]]],
  [key([15.9, -26.9], [5.3, -25.6]), plant],
  [key([5.3, -25.6], [0.2, -22.9]), plant],
  [key([0.2, -22.9], east[0]), plant],
  ...undershaft.slice(1).map((p, i) => [key(undershaft[i], p), [...plant, [250.5, 259.6]]]),
]);

/** Where the low wing leans on the shaft neither has a wall. */
const party = new Set([[44.8, 12.3], ...wingEdge, [32.8, -13.5]].map(String));

function ringWalls(out, ring, y0, y1, level) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const next = r[(i + 1) % r.length];
    if (y0 === 0 && party.has(String(r[i])) && party.has(String(next))) continue;
    const F = wallFace(r[i], next);
    const [nx, nz] = F.normal;
    // Every fold keeps one tone over its whole height, so that the edges between folds show.
    const face = tint(GLASS, 0.92 + 0.1 * nx + 0.06 * nz + (i % 3) * 0.05);
    const low = y0 === 0;
    const sheet = (slot, a, b, y, Y, d, color) =>
      quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
    sheet('glazing', 0, F.length, y0, y1, 0, low ? DEEP : face);
    const dark = (louvred.get(key(r[i], next)) ?? []).filter(([a, b]) => a >= y0 && b <= y1);
    for (const [a, b] of dark) {
      sheet('trim', 0, F.length, a, b, 0.18, DEEP);
      const blades = level === 2 ? Math.round(F.length / 1.5) : 0;
      for (let k = 0; k < blades; k++) {
        const u = (F.length * (k + 0.5)) / blades;
        sheet('trim', u - 0.22, u + 0.22, a + 0.3, b - 0.3, 0.24, tint(SILVER, 0.55));
      }
    }
    if (level === 0) continue;
    const every = level === 1 ? 4 : 1;
    const n = Math.round((y1 - y0) / FLOOR);
    const line = level === 1 ? 0.7 : 0.42;
    for (let k = low ? 0 : 1; k <= n; k++) {
      if (k % every && k !== n) continue;
      const y = low ? y0 + (k * (y1 - y0)) / n : y0 + (k * (y1 - y0)) / n - line;
      if (low && (k === 0 || k === n)) continue;
      sheet('trim', 0, F.length, y, y + line, 0.09, tint(SILVER, low ? 0.8 : 0.9));
    }
    const step = level === 1 ? 9 : low ? 6 : 3;
    const m = Math.max(1, Math.round(F.length / step));
    const w = level === 1 ? 0.22 : low ? 0.2 : 0.075;
    for (let k = 0; k < m; k++) {
      const u = (F.length * (k + (m === 1 ? 0.5 : 0))) / m;
      if (F.length > 2 * w + 0.2)
        sheet('trim', Math.max(0.01, u - w), Math.min(F.length - 0.01, u + w), y0, y1, 0.14, SILVER);
    }
  }
}

function cap(out, slot, ring, y, up, color) {
  const r = outwardRing(ring);
  const index = earcut(r.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((k) => [r[k][0], y, r[k][1]]);
    const rises = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    if (rises === up) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  }
}

function footing(out, ring) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    const [a, b] = [F.P(0, FOOT), F.P(F.length, FOOT)];
    quad4(out, 'grade', a, b, F.P(F.length, 0), F.P(0, 0), STONE);
  }
  cap(out, 'grade', ring, FOOT, false, STONE);
}

function build(out, level) {
  // Foundation: the whole mapped outline, down into the falling street.
  footing(out, foot);
  footing(out, wing);
  for (const [ring, y0, y1, hangs] of tiers) {
    ringWalls(out, ring, y0, y1, level);
    if (hangs) cap(out, 'trim', [...east.slice(1), ...corner, north[0]], y0, false, tint(SILVER, 0.7));
    if (y1 > 12) cap(out, 'roof', ring, y1, true, ROOF);
  }
  ringWalls(out, wing, 0, 12, level);
  cap(out, 'roof', wing, 12, true, ROOF);
  if (level === 0) return;
  // Entrance canopy over the pavement of Bishopsgate, on its row of posts.
  const F = wallFace([0.4, 20.2], [21.3, 16.9]);
  const p = (u, y, d) => F.P(u, y, d);
  const slab = (y, up) => {
    const q = [p(0, y, 0.1), p(F.length, y, 0.1), p(F.length, y, 4.6), p(0, y, 4.6)];
    quad4(out, 'trim', ...(up ? q.reverse() : q), SILVER);
  };
  slab(5.3, false);
  slab(5.75, true);
  quad4(out, 'trim', p(0, 5.3, 4.6), p(F.length, 5.3, 4.6), p(F.length, 5.75, 4.6), p(0, 5.75, 4.6), SILVER);
  for (const [a, b] of [
    [0.1, 4.6],
    [4.6, 0.1],
  ]) {
    const u = a < b ? F.length : 0;
    quad4(out, 'trim', p(u, 5.3, b), p(u, 5.3, a), p(u, 5.75, a), p(u, 5.75, b), SILVER);
  }
  for (const u of level === 1 ? [0.6, F.length - 0.6] : [0.6, 7.2, 13.9, F.length - 0.6]) {
    const [x, , z] = p(u, 0, 4.2);
    abox(out, 'trim', [x - 0.16, FOOT + 3, z - 0.16], [x + 0.16, 5.3, z + 0.16], SILVER);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);

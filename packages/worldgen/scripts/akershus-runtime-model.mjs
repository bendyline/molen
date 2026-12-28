/** Picture-based Akershus Fortress exterior fit to standard viewer PMTiles. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { buildAkershusRuntime } from './akershus-fortress-model.mjs';
import { normalFor } from './authored-structure-mesh.mjs';
import { layered } from './layered-faces.mjs';
import { outward } from './outward-faces.mjs';

const grade = JSON.parse(
    readFileSync(
      new URL(
        '../../../content/worldgen/source/places/u4/u4x/akershus_fortress/pmtiles-fit.json',
        import.meta.url,
      ),
    ),
  ),
  MEANS = {
    stone: [0.7011092892788303, 0.7011092892788303, 0.7011092892788303],
    brick: [0.6203447773399442, 0.5498229265059562, 0.5049628982589958],
    slate: [0.5949296246834199, 0.6327938708909794, 0.6537532348745474],
    tile: [0.5592671977481501, 0.5524651935698748, 0.5295030481008905],
    patina: [0.6357568684279634, 0.680368873795494, 0.6174688939562135],
    plaster: [0.8560149893924018, 0.8277277519506693, 0.7276425175607023],
  };
export function akershusGround(x, z) {
  const g = grade.grid,
    u = Math.max(0, Math.min(g.width - 1.000001, (x - g.origin[0]) / g.stepMeters)),
    v = Math.max(0, Math.min(g.height - 1.000001, (z - g.origin[1]) / g.stepMeters)),
    i = Math.floor(u),
    j = Math.floor(v),
    fx = u - i,
    fz = v - j,
    at = (a, b) => g.heights[(j + b) * g.width + i + a] - grade.datumMeters;
  return (
    (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fz) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fz
  );
}
// Mapped building envelopes in the retained east/south frame, see review-scope.json.
function range(x, z, width, depth, angle, height, rise, kind) {
  const base = akershusGround(x, z) + 8;
  return {
    center: [x, z],
    width,
    depth,
    angle: (angle * Math.PI) / 180,
    base,
    footing: base - 5,
    eave: base + height,
    roof: base + height + rise,
    kind,
  };
}
const mapped = {
  ground: akershusGround,
  upperTerrace: [
    [-51, -50],
    [-37, -55],
    [21, -51],
    [30, -27],
    [23, -9],
    [29, 30],
    [23, 61],
    [-25, 57],
    [-45, 27],
    [-52, -4],
  ],
  royalBastion: [
    [-54, -68],
    [-41, -95],
    [10, -105],
    [34, -87],
    [25, -70],
  ],
  outerBoundary: [
    [-63, -281],
    [-27, -282],
    [0, -269],
    [62, -270],
    [86, -281],
    [154, -246],
    [135, -209],
    [116, -190],
    [104, -162],
    [93, -159],
    [91, -124],
    [90, -105],
    [87, -84],
    [89, -78],
    [83, -34],
    [77, 6],
    [77, 54],
    [49, 67],
    [27, 65],
    [-29, 65],
    [-47, 35],
    [-54, 5],
    [-59, -43],
    [-63, -92],
    [-63, -180],
  ],
  easternGate: { center: [88, -92], width: 6 },
  resistanceMuseum: range(-36, -121, 31, 12, 9, 6, 7.5, 'timber-brick'),
  corpsDeGarde: range(-11, -64, 9, 7, 0, 7, 6, 'cream'),
  skarpenordMagazine: range(-43, -194, 22, 12, -42, 13, 7, 'stone'),
  redHouse: range(117, -253, 60, 12, -26, 7, 6, 'red'),
  outerBuildings: [
    range(75, -194, 59, 11, -39, 12, 9, 'cream'),
    range(91, -227, 40, 16, -26, 12, 6, 'cream'),
    range(22, -222, 34, 18, -35, 11, 7, 'brick'),
    range(83, -122, 78, 10, 87, 12, 7, 'cream'),
    range(74, -63, 42, 12, 75, 10, 6, 'cream'),
    range(95, -57, 41, 12, 78, 10, 6, 'cream'),
  ],
};
function reviewed(o, level) {
  const far = level === 'skyline';
  function emit(s, r, p, n, _uv, c) {
    if ((far && n[1] < -0.98) || (s === 'foliage' && p.some((v) => v[1] < 12))) return;
    const bottom = Math.min(...p.map((v) => v[1]));
    const ps = p.map(([x, y, z]) => [
        x,
        n[1] < 0.98 && y === bottom && (y === 0 || (s === 'stone' && [4, 7, 12].includes(y)))
          ? Math.min(y - 8, akershusGround(x, z) - 3)
          : y - 8,
        z,
      ]),
      col = far ? c.map((v, i) => v * (MEANS[s]?.[i] ?? 1)) : c;
    for (let i = 1; i < ps.length - 1; i++) {
      const t = [ps[0], ps[i], ps[i + 1]];
      o.addTriangle(
        s,
        r,
        t,
        normalFor(...t),
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        col,
      );
    }
  }
  buildAkershusRuntime(
    Object.fromEntries(['addQuad', 'addTriangle', 'addConvexPolygon'].map((k) => [k, emit])),
    level,
    mapped,
  );
}
export const buildAkershusReviewedMaster = layered(
  outward((o) => reviewed(o, 'closeup'), {
    ground: ['foliage'],
    grade: -22,
  }),
);
export const buildAkershusReviewedSkyline = layered(
  outward((o) => reviewed(o, 'skyline'), {
    ground: ['foliage'],
    grade: -22,
    maxTriangles: 1000,
  }),
);
export const buildAkershusReviewedDistrict = layered(
  outward((o) => reviewed(o, 'district'), {
    ground: ['foliage'],
    grade: -22,
  }),
);
export const buildAkershusReviewedStreet = layered(
  outward((o) => reviewed(o, 'street'), {
    ground: ['foliage'],
    grade: -22,
  }),
);
export const buildAkershusReviewedCloseup = layered(
  outward((o) => reviewed(o, 'closeup'), {
    ground: ['foliage'],
    grade: -22,
  }),
);

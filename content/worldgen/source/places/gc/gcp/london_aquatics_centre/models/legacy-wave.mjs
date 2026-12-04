/** Double-curvature legacy roof and glazed infill at the London Aquatics Centre. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import grade from '../site-grade-grid.json' with { type: 'json' };

export const surfaces = {
  metal: { graph: 'metal_painted', slot: 'roof', metallic: 0.42, roughness: 0.55 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.22, roughness: 0.64 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  timber: {
    localRef: 'palette:#ffffff',
    name: 'warm slatted timber soffit',
    slot: 'roof',
    metallic: 0,
    roughness: 0.77,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'post-Games glazing',
    slot: 'window',
    metallic: 0.21,
    roughness: 0.27,
  },
};
const silver = [0.61, 0.65, 0.65],
  hem = [0.45, 0.49, 0.48],
  glass = [0.17, 0.3, 0.35],
  timber = [0.65, 0.48, 0.31];
const concrete = [0.55, 0.56, 0.51],
  white = [0.77, 0.79, 0.75];
const tint = (rgb, f) => rgb.map((a) => a * f);
// Z, half span, center and thin eave. The far roof descends to a single southeast support.
const profile = [
  [-80, 10, 12.8, 11.3],
  [-66, 16.4, 22.4, 14.7],
  [-51, 26.1, 33, 19.1],
  [-35, 35.4, 39.2, 21.7],
  [-19, 39.3, 39, 21.1],
  [0, 40, 37.6, 20.5],
  [17, 39.7, 42.2, 21.5],
  [32, 37.6, 45, 22.3],
  [47, 33.1, 41.4, 21.5],
  [62, 29.7, 31.9, 19.2],
  [75, 24.9, 23.4, 17.2],
  [80, 21.4, 21, 16.8],
];
function dimensions(z) {
  const j = profile.findIndex((row) => row[0] >= z);
  if (j <= 0) return profile[0].slice(1);
  const a = profile[j - 1],
    b = profile[j],
    before = profile[Math.max(0, j - 2)],
    after = profile[Math.min(profile.length - 1, j + 1)];
  const t = (z - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((item, k) => {
    const i = k + 1;
    const slopeA = ((b[i] - before[i]) / (b[0] - before[0])) * (b[0] - a[0]);
    const slopeB = ((after[i] - a[i]) / (after[0] - a[0])) * (b[0] - a[0]);
    const h = t * t * (3 - 2 * t);
    const blended =
      item + (b[i] - item) * h + slopeA * t * (1 - t) * (1 - t) - slopeB * t * t * (1 - t);
    return Math.min(Math.max(blended, Math.min(item, b[i])), Math.max(item, b[i]));
  });
}
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function roofPoint(z, t) {
  const [span, center, eave] = dimensions(z);
  const curvature = 1 - t * t;
  return [t * span, eave + (center - eave) * curvature, z];
}
const lowered = ([x, y, z], t, extra = 0) => [x, y - 0.67 - 1.6 * (1 - t * t) - extra, z];
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function roof(out, tier) {
  const steps = [1, 2, 5][tier],
    half = [3, 6, 13][tier];
  const zs = profile
    .slice(1)
    .flatMap((row, i) => line(profile[i][0], row[0], steps).slice(0, -1))
    .concat(80);
  const ts = line(-1, 1, half * 2);
  for (let i = 0; i < zs.length - 1; i++) {
    const z = zs[i],
      next = zs[i + 1];
    for (let j = 0; j < ts.length - 1; j++) {
      const t = ts[j],
        far = ts[j + 1];
      const [a, b, c, d] = [
        roofPoint(z, t),
        roofPoint(next, t),
        roofPoint(next, far),
        roofPoint(z, far),
      ];
      surface(out, 'metal', [a, b, c, d], [0, 1, 0], tint(silver, 0.98 + 0.006 * (j % 5)));
      const [e, f, g, h] = [lowered(a, t), lowered(b, t), lowered(c, far), lowered(d, far)];
      surface(out, 'timber', [e, f, g, h], [0, -1, 0], tint(timber, 0.91 + 0.022 * (j % 5)));
      if (j === 0) surface(out, 'trim', [a, b, f, e], [-1, 0, 0], hem);
      if (j === ts.length - 2) surface(out, 'trim', [c, d, h, g], [1, 0, 0], hem);
      if (i === 0) surface(out, 'trim', [a, d, h, e], [0, 0, -1], hem);
      if (i === zs.length - 2) surface(out, 'trim', [b, c, g, f], [0, 0, 1], hem);
    }
  }
}
function podiumSide(z) {
  return 3 + 4.3 * Math.max(0, (z + 42) / 110);
}
function glazing(out, tier) {
  const div = [8, 20, 62][tier];
  const end = [-61.5, 61.5];
  for (const sign of [-1, 1]) {
    const foot = (z) => [sign * dimensions(z)[0] * 0.713, podiumSide(z) - 0.2, z];
    const head = (z) => lowered(roofPoint(z, sign * 0.713), 0.713);
    for (let i = 0; i < div; i++) {
      const z = end[0] + ((end[1] - end[0]) * i) / div,
        next = end[0] + ((end[1] - end[0]) * (i + 1)) / div;
      const a = foot(z),
        b = foot(next),
        c = head(next),
        d = head(z);
      surface(out, 'glass', [a, b, c, d], [sign, 0, 0], tint(glass, 0.88 + 0.04 * (i % 5)));
      if (tier === 0) continue;
      const align = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t + (j === 0 ? 0.09 * sign : 0));
      surface(
        out,
        'trim',
        [align(a, b, 0.07), align(a, b, 0.105), align(d, c, 0.105), align(d, c, 0.07)],
        [sign, 0, 0],
        hem,
      );
    }
  }
  for (const z of end) {
    const n = Math.sign(z);
    const ts = line(-0.713, 0.713, [6, 12, 27][tier]);
    for (let i = 0; i < ts.length - 1; i++) {
      const a = lowered(roofPoint(z, ts[i]), ts[i]),
        b = lowered(roofPoint(z, ts[i + 1]), ts[i + 1]);
      const bottom = ([x, , w]) => [x, podiumSide(z) - 0.26, w];
      surface(
        out,
        'glass',
        [bottom(a), bottom(b), b, a],
        [0, 0, n],
        tint(glass, 0.84 + 0.031 * (i % 7)),
      );
    }
  }
}
// The source podium heights and bridge plate are kept, with individual sides seated
// against the retained terrain. The higher bridge plate remains open below its outer edge.
const slabLevels = [
  [-72, -36, 27.7, 3.28],
  [-39, 8, 36.6, 5.22],
  [5, 45, 38.1, 6.58],
  [42, 70, 35.6, 7.45],
];
function terrainAt(x, z) {
  const [ox, oz] = grade.origin;
  const [width, rows] = grade.size;
  const u = (x - ox) / grade.stepMeters,
    v = (z - oz) / grade.stepMeters;
  const i = Math.floor(u),
    j = Math.floor(v);
  if (i < 0 || i + 1 >= width || j < 0 || j + 1 >= rows)
    throw new Error('Podium point lies outside the retained Stratford height samples');
  const dx = u - i,
    dz = v - j;
  const at = (col, row) => grade.elevationsMeters[col + width * row];
  const near = at(i, j) * (1 - dx) + at(i + 1, j) * dx;
  const far = at(i, j + 1) * (1 - dx) + at(i + 1, j + 1) * dx;
  return near * (1 - dz) + far * dz - grade.modelDatumElevationMeters;
}

function footingHeight(x, z) {
  return Math.min(0, terrainAt(x, z) - 0.62);
}

function contouredSlab(out, bounds, top, color, spacing) {
  const [x0, z0, x1, z1] = bounds;
  const alongX = line(x0, x1, 2 * Math.ceil((x1 - x0) / (2 * spacing)));
  const alongZ = line(z0, z1, 2 * Math.ceil((z1 - z0) / (2 * spacing)));
  const sides = [
    { points: alongX.map((x) => [x, z1]), normal: [0, 0, 1] },
    { points: alongZ.map((z) => [x1, z]).reverse(), normal: [1, 0, 0] },
    { points: alongX.map((x) => [x, z0]).reverse(), normal: [0, 0, -1] },
    { points: alongZ.map((z) => [x0, z]), normal: [-1, 0, 0] },
  ];
  const centerX = (x0 + x1) / 2,
    centerZ = (z0 + z1) / 2;
  const bottomCenter = [centerX, footingHeight(centerX, centerZ), centerZ];
  for (const { points, normal } of sides) {
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1],
        [bx, bz] = points[i];
      const a = [ax, footingHeight(ax, az), az],
        b = [bx, footingHeight(bx, bz), bz];
      surface(out, 'base', [a, b, [bx, top, bz], [ax, top, az]], normal, color);
      const p = [bottomCenter, b, a];
      out.addTriangle(
        'base',
        'palette:#ffffff',
        p,
        normalFor(...p),
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        color,
      );
    }
  }
  surface(
    out,
    'base',
    [
      [x0, top, z1],
      [x1, top, z1],
      [x1, top, z0],
      [x0, top, z0],
    ],
    [0, 1, 0],
    color,
  );
}

function foundation(out, tier) {
  const spacing = [20, 9, 4][tier];
  for (const [lo, hi, w, h] of slabLevels) {
    contouredSlab(out, [-w, lo, w, hi], h, concrete, spacing);
  }
  box(out, 'base', [-39.0, 5.85, 64], [39.2, 8.02, 78.9], tint(concrete, 1.08));
  contouredSlab(out, [-22, -76, 22, -71], 1.25, tint(concrete, 1.04), spacing);
  for (const x of [-14.6, 14.6]) {
    beam(out, 'base', [x * 1.06, 7.98, 67.1], [x * 0.9, 22.34, 65], 4.15, 4.35, white);
  }
  beam(out, 'base', [0, 1.2, -74], [0, 17.2, -72], 8.6, 5.45, white);
  if (tier === 0) return;
  for (let i = 0; i < 7; i++) {
    contouredSlab(
      out,
      [-29 - i * 1.68, -54 + i * 0.49, -27 - i * 1.68, -39 + i * 0.8],
      3.28 - i * 0.4,
      tint(concrete, 1 + i * 0.013),
      spacing,
    );
  }
}

export const siteFootingControls = [
  [0, -76],
  [-22, -76],
  [22, -76],
  [-27.7, -54],
  [27.7, -54],
  [-36.6, -15.5],
  [36.6, -15.5],
  [-38.1, 25],
  [38.1, 25],
  [-35.6, 56],
  [35.6, 56],
].map(([x, z]) => [x, footingHeight(x, z), z]);

function build(out, tier) {
  foundation(out, tier);
  glazing(out, tier);
  roof(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);

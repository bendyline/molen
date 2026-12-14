/** Double-curvature legacy roof and glazed infill at the London Aquatics Centre. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import grade from '../site-grade-grid.json' with { type: 'json' };
import surveyedRoof from '../site-roof-profile.json' with { type: 'json' };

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
  canopy: {
    localRef: 'palette:#ffffff',
    name: 'elevated planter foliage',
    slot: 'trim',
    metallic: 0,
    roughness: 0.95,
  },
};
const silver = [0.61, 0.65, 0.65],
  hem = [0.45, 0.49, 0.48],
  glass = [0.08, 0.15, 0.19],
  timber = [0.65, 0.48, 0.31];
const concrete = [0.55, 0.56, 0.51],
  white = [0.77, 0.79, 0.75];
const terraceStone = [0.54, 0.51, 0.46];
const terraceSoil = [0.26, 0.23, 0.17];
const leaf = [0.21, 0.25, 0.15];
const tint = (rgb, f) => rgb.map((a) => a * f);
// Surveyed cross sections record each station's real footprint edges and crown profile.
const profile = surveyedRoof.sections;
function dimensions(z) {
  const j = profile.findIndex((row) => row[0] >= z);
  if (j < 0) return profile.at(-1).slice(1);
  if (j === 0) return profile[0].slice(1);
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
  const [left, right, ...heights] = dimensions(z);
  const across = (t + 1) * 0.5;
  const span = across * (heights.length - 1);
  const i = Math.min(heights.length - 2, Math.floor(span));
  const along = span - i;
  const y = heights[i] + along * (heights[i + 1] - heights[i]);
  return [left + (right - left) * across, y, z];
}
const lowered = ([x, y, z], t, extra = 0) => [x, y - 0.67 - 1.6 * (1 - t * t) - extra, z];
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
function soffitAt(x, z) {
  const [left, right] = dimensions(z);
  const t = (2 * (x - left)) / (right - left) - 1;
  return lowered(roofPoint(z, t), t)[1];
}

function roof(out, tier) {
  const steps = [1, 2, 5][tier],
    half = [3, 6, 13][tier];
  const zs = profile
    .slice(1)
    .flatMap((row, i) => line(profile[i][0], row[0], steps).slice(0, -1))
    .concat(profile.at(-1)[0]);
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
  return z >= 41.9 ? 8.02 : 3 + 4.45 * Math.max(0, (z + 42) / 84);
}
function glassCrossbars(out, a, b, c, d, outward, tier) {
  const bands = tier === 1 ? [0.31, 0.62] : [0.22, 0.44, 0.66, 0.86];
  const position = (from, to, f) => from.map((v, j) => v + (to[j] - v) * f + outward[j] * 0.072);
  for (const f of bands) {
    const edge = 0.01;
    surface(
      out,
      'trim',
      [
        position(a, d, f - edge),
        position(b, c, f - edge),
        position(b, c, f + edge),
        position(a, d, f + edge),
      ],
      outward,
      hem,
    );
  }
}
function glazing(out, tier) {
  const div = [8, 20, 62][tier];
  const end = [-61.5, 61.5];
  for (const sign of [-1, 1]) {
    const head = (z) => lowered(roofPoint(z, sign * 0.713), 0.713);
    const foot = (z) => {
      const [x, y] = head(z);
      const base = podiumSide(z) - 0.2;
      return [x + sign * Math.max(0, y - base) * 0.15, base, z];
    };
    for (let i = 0; i < div; i++) {
      const z = end[0] + ((end[1] - end[0]) * i) / div,
        next = end[0] + ((end[1] - end[0]) * (i + 1)) / div;
      const a = foot(z),
        b = foot(next),
        c = head(next),
        d = head(z);
      surface(out, 'glass', [a, b, c, d], [sign, 0, 0], tint(glass, 0.88 + 0.04 * (i % 5)));
      if (tier === 0) continue;
      glassCrossbars(out, a, b, c, d, [sign, 0, 0], tier);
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
      if (tier) glassCrossbars(out, bottom(a), bottom(b), b, a, [0, 0, n], tier);
    }
  }
}
// The source podium heights and bridge plate are kept, with individual sides seated
// against the retained terrain. The higher bridge plate remains open below its outer edge.
const slabLevels = [
  [-72, -36, 27.7, 3.28],
  [-39, 8, 36.6, 5.22],
  [5, 45, 38.1, 6.58],
  [42, 70, 35.6, 8.02],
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
    beam(
      out,
      'base',
      [x * 1.06, 7.98, 67.1],
      [x * 0.9, soffitAt(x * 0.9, 65) + 0.18, 65],
      4.15,
      4.35,
      white,
    );
  }
  beam(out, 'base', [0, 1.2, -74], [0, soffitAt(0, -72) + 0.2, -72], 8.6, 5.45, white);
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

export const publicBridgeLink = [
  [24.35, 78.86],
  [38.13, 78.86],
  [36.05, 91.38],
  [34.42, 96.78],
  [25.47, 96.78],
  [23.69, 91.38],
];

function bridgeLanding(out, tier) {
  const walkingY = 8.02;
  const underside = 6.83;
  const cap = publicBridgeLink.map(([x, z]) => [x, walkingY, z]);
  const center = [30.28, walkingY, 88.1];
  for (let i = 0; i < cap.length; i++) {
    const first = cap[i],
      second = cap[(i + 1) % cap.length];
    const face = [center, second, first];
    out.addTriangle(
      'base',
      'palette:#ffffff',
      face,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      terraceStone,
    );
    surface(
      out,
      'base',
      [[first[0], underside, first[2]], [second[0], underside, second[2]], second, first],
      [(first[0] + second[0]) / 2 - center[0], 0, (first[2] + second[2]) / 2 - center[2]],
      concrete,
    );
  }
  if (!tier) return;
  for (const group of [
    {
      box: [-29.7, 66.4, -17.1, 77.8],
      trees: [
        [-27.3, 68.9, 2.9],
        [-22.5, 71.9, 3.2],
        [-18.9, 76.3, 2.6],
      ],
    },
    {
      box: [17.8, 67.2, 30.7, 77.8],
      trees: [
        [27.7, 68.3, 2.7],
        [23.2, 71.5, 2.9],
        [20.0, 76.0, 2.5],
      ],
    },
  ]) {
    const [west, north, east, south] = group.box;
    box(out, 'base', [west, walkingY, north], [east, walkingY + 0.43, south], concrete);
    box(
      out,
      'base',
      [west + 0.29, walkingY + 0.415, north + 0.29],
      [east - 0.29, walkingY + 0.445, south - 0.29],
      terraceSoil,
    );
    for (const [x, z, height] of group.trees) {
      const y = walkingY + 0.44;
      beam(out, 'canopy', [x, y, z], [x, y + height * 0.73, z], 0.095, 0.095, terraceSoil);
      loft(
        out,
        'canopy',
        [
          [0.52, 0.36],
          [0.74, 1.08],
          [0.96, 0.73],
          [1.02, 0.16],
        ].map(([step, radius]) =>
          radialRing(y + step * height, radius, radius * 0.83, tier === 1 ? 5 : 7).map(
            ([a, b, d]) => [a + x, b, d + z],
          ),
        ),
        leaf,
      );
    }
  }
}

function entranceDoors(out, tier) {
  if (!tier) return;
  const opening = [-3.75, 5.63],
    floor = 8.02,
    head = 11.5;
  const z = 61.69;
  surface(
    out,
    'glass',
    [
      [opening[0], floor, z],
      [opening[1], floor, z],
      [opening[1], head, z],
      [opening[0], head, z],
    ],
    [0, 0, 1],
    tint(glass, 0.57),
  );
  box(
    out,
    'trim',
    [opening[0] - 0.14, head, z - 0.04],
    [opening[1] + 0.14, head + 0.18, z + 0.13],
    white,
  );
  for (let i = 0; i <= 4; i++) {
    const x = opening[0] + (i * (opening[1] - opening[0])) / 4;
    box(out, 'trim', [x - 0.067, floor, z - 0.048], [x + 0.067, head + 0.03, z + 0.1], white);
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
  bridgeLanding(out, tier);
  entranceDoors(out, tier);
  glazing(out, tier);
  roof(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);

/** Neuer Zollhof’s three independently shaped office houses and the gaps between them. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_flemish', slot: 'wall', roughness: 0.91, metallic: 0 },
  stucco: { graph: 'stucco', slot: 'wall', roughness: 0.84, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'wall', roughness: 0.28, metallic: 0.46 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.22 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.72, metallic: 0.04 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.82, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.21, metallic: 0.19 },
};
const color = {
  brick: [0.435, 0.226, 0.162],
  stucco: [0.852, 0.842, 0.799],
  steel: [0.56, 0.647, 0.678],
  trim: [0.421, 0.466, 0.469],
  shade: [0.26, 0.292, 0.29],
  roof: [0.389, 0.406, 0.392],
  glass: [0.113, 0.201, 0.236],
  paving: [0.608, 0.579, 0.548],
};
const tint = (rgb, m) => rgb.map((x) => x * m);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const face = (out, slot, p, shade) => quad(out, slot, p, normalFor(...p.slice(0, 3)), shade);

// All dimensions are in metres. The outside houses gather several unequal fingers around a hub.
const houses = [
  {
    name: 'brick',
    fingers: [
      {
        x: -46,
        z: 3,
        w: 24,
        d: 22,
        y: 42.9,
        dx: -2.6,
        dz: -3.6,
        twist: 0.13,
        r: 0,
        k: -2.15,
        skew: 0.21,
      },
      {
        x: -53,
        z: -12,
        w: 20,
        d: 22,
        y: 29.5,
        dx: 1.8,
        dz: -2.8,
        twist: -0.11,
        r: 0,
        k: 1.45,
        skew: -0.15,
      },
      {
        x: -33,
        z: -2,
        w: 18,
        d: 24,
        y: 34.8,
        dx: 2.8,
        dz: 3.4,
        twist: 0.095,
        r: 0,
        k: 2.45,
        skew: 0.2,
      },
      {
        x: -46,
        z: 15,
        w: 28,
        d: 13,
        y: 17.4,
        dx: -1.7,
        dz: 1.6,
        twist: -0.015,
        r: 0,
        k: 0.6,
        skew: 0.15,
      },
    ],
  },
  {
    name: 'steel',
    fingers: [
      {
        x: -5.8,
        z: -4,
        w: 16,
        d: 30,
        y: 25.95,
        dx: 3.4,
        dz: -1.25,
        twist: -0.15,
        r: 5.4,
        k: -1.35,
        skew: 0,
      },
      {
        x: 5.5,
        z: 3,
        w: 18,
        d: 24,
        y: 24.8,
        dx: 3.2,
        dz: 2.7,
        twist: 0.14,
        r: 6.5,
        k: 0.98,
        skew: 0,
      },
      {
        x: 1.2,
        z: -16,
        w: 15,
        d: 14,
        y: 17.5,
        dx: -3.1,
        dz: -4.5,
        twist: -0.16,
        r: 5.4,
        k: -2.8,
        skew: 0,
      },
    ],
  },
  {
    name: 'stucco',
    fingers: [
      {
        x: 36,
        z: -4,
        w: 20,
        d: 29,
        y: 48.8,
        dx: -3.2,
        dz: -1.5,
        twist: -0.115,
        r: 4.5,
        k: -1.3,
        skew: 0.055,
      },
      {
        x: 48,
        z: 1,
        w: 19,
        d: 27,
        y: 43.0,
        dx: 3.0,
        dz: 1.8,
        twist: 0.11,
        r: 5.3,
        k: 2.05,
        skew: 0.11,
      },
      {
        x: 57,
        z: -8,
        w: 18,
        d: 25,
        y: 36.8,
        dx: 3.4,
        dz: -3.4,
        twist: -0.09,
        r: 4.6,
        k: 2.15,
        skew: 0.095,
      },
      {
        x: 39,
        z: 13,
        w: 21,
        d: 19,
        y: 30.1,
        dx: -3.4,
        dz: 3.5,
        twist: 0.08,
        r: 4.1,
        k: -0.85,
        skew: -0.09,
      },
    ],
  },
];

function perimeter(finger, tier) {
  const { w, d, r } = finger;
  if (r === 0)
    return [
      [-w / 2, d / 2],
      [w / 2, d / 2],
      [w / 2, -d / 2],
      [-w / 2, -d / 2],
    ];
  const steps = tier === 'master' ? 3 : tier === 'district' ? 2 : 1;
  const corners = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  return corners.flatMap(([sx, sz], i) =>
    Array.from({ length: steps + 1 }, (_, j) => {
      const a = Math.PI * 0.5 * (2 - i - j / steps);
      return [sx * (w / 2 - r) + r * Math.cos(a), sz * (d / 2 - r) + r * Math.sin(a)];
    }),
  );
}

function level(f, p, t, material) {
  const [u, v] = p;
  const swing =
    material === 'steel'
      ? Math.sin(Math.PI * t)
      : material === 'brick'
        ? Math.max(0, t - 0.24)
        : t * t;
  const a = f.twist * (t + swing);
  const shrink = 1 - 0.065 * t + (material === 'steel' ? 0.19 * swing : 0);
  const x = u * shrink,
    v0 = v * shrink + u * f.skew;
  const slope = Math.max(0, (t - 0.8) / 0.2) * (u / f.w + (0.22 * v) / f.d) * f.k;
  return [
    f.x +
      x * Math.cos(a) -
      v0 * Math.sin(a) +
      f.dx * t +
      (material === 'steel' ? (u / f.w) * swing * 7 : 0),
    0.21 + f.y * t + slope,
    f.z + x * Math.sin(a) + v0 * Math.cos(a) + f.dz * t + (material === 'steel' ? 1.8 * swing : 0),
  ];
}

function finger(out, f, material, tier, seed) {
  const plan = perimeter(f, tier);
  const rows =
    tier === 'master'
      ? Math.round(f.y / 3.33)
      : tier === 'district'
        ? Math.round(f.y / 6.8)
        : Math.max(2, Math.round(f.y / 13));
  const n = plan.length;
  const rings = Array.from({ length: rows + 1 }, (_, i) =>
    plan.map((p) => level(f, p, i / rows, material)),
  );
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    for (let row = 0; row < rows; row++) {
      const a = rings[row][i],
        b = rings[row][j],
        c = rings[row + 1][j],
        d = rings[row + 1][i];
      const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const variation = (i * 13 + row * 7 + seed * 11) % 15;
      const gain = material === 'steel' ? 0.64 + 0.046 * variation : 0.9 + 0.012 * variation;
      face(out, material, [a, b, c, d], tint(color[material], gain));
      if (tier === 'skyline' || length < 1.69) continue;
      const dir = normalFor(a, b, d);
      const windows =
        length < 3.1 ? 1 : Math.max(1, Math.round(length / (tier === 'master' ? 3.5 : 6.6)));
      const p = (s, t, shift) =>
        lerp(lerp(a, b, s), lerp(d, c, s), t).map((coord, k) => coord + dir[k] * shift);
      for (let index = 0; index < windows; index++) {
        const id = (index * 17 + row * 13 + i * 11 + seed) % 19;
        if (id < 2 || (length < 3.0 && id < 10)) continue;
        const mid = (index + 0.5 + ((id % 4) - 1.5) * 0.052) / windows;
        const half = Math.min(0.77, (length / windows) * 0.28) / length;
        const yCenter = 0.52 + ((id % 5) - 2) * 0.067;
        const height = (tier === 'master' ? 0.34 : 0.19) + (id % 4) * 0.033;
        const pair = (margin, delta) => [
          p(mid - half - margin, yCenter - height * 0.5 - margin, delta),
          p(mid + half + margin, yCenter - height * 0.5 - margin, delta),
          p(mid + half + margin, yCenter + height * 0.5 + margin, delta),
          p(mid - half - margin, yCenter + height * 0.5 + margin, delta),
        ];
        const protrusion = material === 'steel' ? 0.192 : 0.235;
        const casing = pair(0.009, protrusion);
        face(out, 'trim', casing, tint(color.trim, 0.72 + 0.08 * (id % 5)));
        face(
          out,
          'glass',
          pair(-0.016, protrusion + 0.018),
          tint(color.glass, 0.81 + (id % 8) * 0.049),
        );
        if (tier !== 'master' || id % 3 !== 0) continue;
        const heel = pair(0.009, -0.04);
        face(out, 'trim', [heel[0], heel[3], casing[3], casing[0]], color.shade);
        face(out, 'trim', [casing[1], casing[2], heel[2], heel[1]], color.shade);
      }
    }
  }
  const top = rings.at(-1);
  out.addConvexPolygon(
    material === 'brick' ? 'brick' : 'roof',
    'palette:#ffffff',
    top,
    [0, 1, 0],
    (p) => [p[0], p[2]],
    material === 'brick' ? tint(color.brick, 0.83) : color.roof,
  );
}

function site(out, tier) {
  box(out, 'base', [-65, 0, -26], [69, 0.21, 28], color.paving);
  for (const [index, { name, fingers }] of houses.entries()) {
    for (const [part, f] of fingers.entries()) finger(out, f, name, tier, 20 * index + part);
  }
  if (tier === 'skyline') return;
  for (const x of [-22.2, 15.8, 18.9]) {
    box(out, 'trim', [x, 0.21, -25], [x + 0.14, 0.23, 27], tint(color.trim, 0.68));
  }
  for (const [x, z] of [
    [-54.8, 23.5],
    [-7.2, 18.1],
    [37.4, 24.4],
  ]) {
    box(
      out,
      'base',
      [x - 2.55, 0.21, z - 0.53],
      [x + 2.55, 0.66, z + 0.53],
      tint(color.paving, 1.05),
    );
  }
}
export const buildMaster = (out) => site(out, 'master');
export const buildDistrict = (out) => site(out, 'district');
export const buildSkyline = (out) => site(out, 'skyline');

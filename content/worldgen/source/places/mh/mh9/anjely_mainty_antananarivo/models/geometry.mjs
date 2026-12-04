import {
  cross,
  loft,
  normalFor,
  normalize,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  column: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.91, metallic: 0 },
  step: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  bronze: { graph: 'metal_painted', slot: 'trim', roughness: 0.48, metallic: 0.54 },
  gold: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.32 },
  plaque: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.88, metallic: 0 },
};
const base = [0.63, 0.62, 0.55];
const stone = [0.82, 0.78, 0.66];
const wall = [0.75, 0.71, 0.61];
const gold = [0.82, 0.6, 0.22];
const feather = [0.74, 0.52, 0.2];
const trim = [0.56, 0.49, 0.36];

function seam(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}
function blockRing(y, r) {
  return [
    [-r, y, r],
    [r, y, r],
    [r, y, -r],
    [-r, y, -r],
  ];
}
function limb(out, profile, n, tint) {
  const rings = profile.map(([center, r], i) => {
    const a = profile[Math.max(0, i - 1)][0];
    const b = profile[Math.min(profile.length - 1, i + 1)][0];
    const axis = normalize(b.map((value, j) => value - a[j]));
    const across = normalize(cross(axis, [0, 0, 1]));
    const depth = cross(axis, across);
    return Array.from({ length: n }, (_, k) => {
      const theta = (2 * k * Math.PI) / n;
      return center.map(
        (value, j) => value + r * (Math.cos(theta) * across[j] + Math.sin(theta) * depth[j]),
      );
    });
  });
  loft(out, 'bronze', rings, tint);
}
function wing(out, side, detail) {
  const sx = (x) => x * side;
  const front = [
    [sx(0.36), 15.29, -0.11],
    [sx(1.71), 16, -0.39],
    [sx(2.93), 16.31, -0.65],
    [sx(2.68), 15.55, -0.45],
    [sx(1.81), 14.82, -0.31],
    [sx(0.63), 14.61, -0.12],
  ];
  const back = front.map(([x, y, z]) => [x, y, z - 0.24]);
  const center = [sx(1.3), 15.39, -0.36];
  const apexBack = [center[0], center[1], center[2] - 0.29];
  for (let i = 0; i < front.length; i++) {
    const next = (i + 1) % front.length;
    const a = side > 0 ? next : i;
    const b = side > 0 ? i : next;
    for (const [slot, points, tint] of [
      ['bronze', [center, front[a], front[b]], gold],
      ['gold', [apexBack, back[b], back[a]], feather],
    ]) {
      out.addTriangle(
        slot,
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0.5, 0.5],
          [0, 0],
          [1, 0],
        ],
        tint,
      );
    }
    seam(out, 'bronze', [front[b], front[a], back[a], back[b]], feather);
  }
  if (detail > 0) {
    const count = detail === 2 ? 12 : 6;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const color = i % 3 ? gold : feather;
      limb(
        out,
        [
          [[sx(0.67 + 0.89 * t), 15.09 + 0.43 * t, -0.06 - 0.36 * t], 0.083],
          [[sx(0.98 + 1.67 * t), 14.55 + 0.92 * t, -0.07 - 0.39 * t], 0.048],
          [[sx(1.09 + 1.63 * t), 14.48 + 0.94 * t, -0.11 - 0.42 * t], 0.018],
        ],
        detail === 2 ? 6 : 4,
        color,
      );
    }
  }
}
function wreath(out, center, scale, n) {
  const rings = Array.from({ length: n + 1 }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return Array.from({ length: 5 }, (_, j) => {
      const t = (2 * Math.PI * j) / 5;
      const r = scale + 0.075 * Math.cos(t);
      return [
        center[0] + r * Math.cos(a),
        center[1] + r * Math.sin(a) * 0.89,
        center[2] + 0.075 * Math.sin(t),
      ];
    });
  });
  loft(out, 'bronze', rings, gold, { cap: false });
}

function memorial(out, detail) {
  const steps = detail ? 6 : 3;
  for (let i = 0; i < steps; i++) {
    const radius = 10.4 - (i * 4.2) / steps;
    box(
      out,
      'step',
      [-radius, (i * 1.76) / steps, -radius],
      [radius, ((i + 1) * 1.76) / steps, radius],
      i % 3 ? stone : base,
    );
  }
  box(out, 'column', [-4.85, 1.75, -4.85], [4.85, 2.67, 4.85], wall);
  box(out, 'step', [-4.3, 2.67, -4.3], [4.3, 3.2, 4.3], stone);
  loft(
    out,
    'column',
    [
      [3.2, 2.47],
      [4.62, 2.42],
      [5.02, 1.88],
      [11.9, 1.69],
      [12.4, 1.89],
    ].map(([y, r]) => blockRing(y, r)),
    wall,
  );
  loft(
    out,
    'step',
    [
      [12.4, 1.9],
      [12.58, 2.01],
      [12.89, 2.02],
      [13.01, 1.02],
    ].map(([y, r]) => blockRing(y, r)),
    stone,
  );
  box(out, 'bronze', [-0.71, 13.01, -0.46], [0.74, 13.25, 0.65], feather);
  box(out, 'plaque', [-0.91, 5.21, 1.815], [0.91, 6.35, 1.935], trim);
  if (detail > 0) {
    for (const y of [5.44, 5.67, 5.89, 6.11]) {
      box(out, 'step', [-0.59, y, 1.936], [0.59, y + 0.027, 1.962], stone);
    }
  }
  const n = [6, 8, 12][detail];
  limb(
    out,
    [
      [[0.07, 13.23, 0.12], 0.44],
      [[0.03, 14.04, 0.12], 0.4],
      [[0, 14.77, 0.065], 0.29],
      [[0, 15.34, 0.02], 0.49],
      [[0, 15.7, -0.02], 0.28],
    ],
    n,
    gold,
  );
  limb(
    out,
    [
      [[0, 15.65, -0.015], 0.13],
      [[0, 15.96, -0.014], 0.13],
    ],
    n,
    gold,
  );
  sphere(out, 'bronze', [0, 16.11, 0.02], [0.24, 0.29, 0.23], gold, n, detail === 2 ? 8 : 5);
  limb(
    out,
    [
      [[0.34, 15.39, 0.03], 0.18],
      [[0.72, 15.82, 0.13], 0.135],
      [[0.87, 16.43, 0.36], 0.095],
      [[0.94, 16.92, 0.39], 0.099],
    ],
    n,
    gold,
  );
  limb(
    out,
    [
      [[-0.37, 15.34, 0.03], 0.17],
      [[-0.75, 14.98, 0.22], 0.14],
      [[-0.99, 15.23, 0.312], 0.09],
    ],
    n,
    gold,
  );
  for (const side of [-1, 1]) wing(out, side, detail);
  wreath(out, [1.1, 17.22, 0.4], 0.34, detail === 2 ? 18 : 10);
}

export const buildSkyline = (out) => memorial(out, 0);
export const buildDistrict = (out) => memorial(out, 1);
export const buildMaster = (out) => memorial(out, 2);

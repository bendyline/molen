import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.81, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.78, metallic: 0.12 },
  doors: {
    localRef: 'palette:#ffffff',
    name: 'recessed circus foyer glazing',
    slot: 'window',
    roughness: 0.43,
    metallic: 0.08,
  },
};
const grey = [0.72, 0.71, 0.66],
  stone = [0.86, 0.83, 0.73],
  granite = [0.61, 0.49, 0.43],
  zinc = [0.59, 0.63, 0.6],
  dark = [0.26, 0.32, 0.31];
function ring(y, r, n, z = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    return [r * Math.sin(a), y, z + r * Math.cos(a)];
  });
}
function cylinder(out, slot, rows, n, color, z = 0) {
  loft(
    out,
    slot,
    rows.map(([y, r]) => ring(y, r, n, z)),
    color,
  );
}
function wing(out, detail, sign) {
  const plan = [
    [39, 13],
    [56, -4],
    [10, -50],
    [0, -50],
    [0, -26],
    [32, 7],
  ];
  const footprint = plan.map(([x, z]) => [x * sign, z]);
  if (sign < 0) footprint.reverse();
  const ring = (y, scale) => footprint.map(([x, z]) => [x * scale, y, z * scale]);
  loft(out, 'wall', [ring(-0.9, 1), ring(17.2, 1)], grey);
  loft(out, 'stone', [ring(17.2, 1.012), ring(17.9, 1.012)], stone);
  loft(out, 'roof', [ring(17.9, 1.02), ring(20.7, 0.9)], zinc);
  if (!detail) return;
  for (const [a, b, n] of [
    [0, 1, 5],
    [1, 2, 12],
  ]) {
    const p = (u, y) => [
      (plan[a][0] * (1 - u) + plan[b][0] * u + 0.06) * sign,
      y,
      plan[a][1] * (1 - u) + plan[b][1] * u,
    ];
    for (let i = 0; i < n; i++)
      for (const y of [5, 9.5, 14]) {
        const u = (i + 0.3) / n,
          v = (i + 0.7) / n;
        const pts = [p(u, y), p(v, y), p(v, y + 2.25), p(u, y + 2.25)];
        if (sign < 0) pts.reverse();
        quad(out, 'doors', pts, normalFor(...pts.slice(0, 3)), dark);
      }
  }
}

function circus(out, detail) {
  const n = [12, 28, 48][detail];
  for (const sign of [-1, 1]) wing(out, detail, sign);
  cylinder(
    out,
    'base',
    [
      [-0.9, 31],
      [3.45, 31],
    ],
    n,
    granite,
  );
  cylinder(
    out,
    'wall',
    [
      [3.45, 26.8],
      [18.5, 26.8],
    ],
    n,
    grey,
  );
  cylinder(
    out,
    'stone',
    [
      [18.5, 30.7],
      [20.6, 30.8],
    ],
    n,
    stone,
  );
  cylinder(
    out,
    'roof',
    [
      [20.6, 31],
      [21.5, 31],
      [22.2, 19],
    ],
    n,
    zinc,
  );
  cylinder(
    out,
    'roof',
    detail
      ? [
          [22.2, 19],
          [24.7, 16.5],
          [26.9, 13],
          [28.3, 9],
          [29.3, 3.25],
        ]
      : [
          [22.2, 19],
          [26.9, 13],
          [29.3, 3.25],
        ],
    n,
    [0.68, 0.715, 0.73],
  );
  cylinder(
    out,
    'stone',
    [
      [29.3, 3.2],
      [31.7, 2.9],
    ],
    detail ? 16 : 8,
    stone,
  );
  cylinder(
    out,
    'roof',
    [
      [31.7, 3.4],
      [32.3, 3.4],
      [33, 1.3],
      [38, 0.25],
    ],
    detail ? 16 : 8,
    zinc,
  );
  const steps = [2, 6, 14][detail];
  for (let i = 0; i < steps; i++) {
    const z = 24 + (12 * i) / steps;
    box(out, 'base', [-21.3, -0.9, z], [21.3, 3.46 - (3 * i) / steps, z + 12 / steps], granite);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i - 4.5) * 0.144,
      x = 29.8 * Math.sin(a),
      z = 29.8 * Math.cos(a);
    if (detail) {
      tube(out, 'stone', [x, 3.44, z], [x, 18.57, z], 0.74, stone, detail === 2 ? 12 : 7);
      tube(out, 'stone', [x, 17.79, z], [x, 18.57, z], 0.94, stone, detail === 2 ? 12 : 7);
    } else box(out, 'stone', [x - 0.63, 3.44, z - 0.63], [x + 0.63, 18.61, z + 0.63], stone);
  }
  if (!detail) return;
  for (let i = -7; i <= 7; i++) {
    const a = i * 0.144;
    for (const [y, h] of [
      [3.46, 4.2],
      [9.8, 3.7],
      [15.7, 2.1],
    ]) {
      const p = (a, y) => [27 * Math.sin(a), y, 27 * Math.cos(a)];
      const pts = [p(a - 0.037, y), p(a + 0.037, y), p(a + 0.037, y + h), p(a - 0.037, y + h)];
      quad(out, 'doors', pts, normalFor(...pts.slice(0, 3)), y < 5 ? [0.36, 0.24, 0.17] : dark);
      if (y < 5) tube(out, 'stone', p(a, y), p(a, y + h), 0.067, stone, 4);
    }
  }
  for (let i = 0; i < 12; i++) {
    const p = (k) => [
      1.02 * Math.cos((k * Math.PI) / 6),
      39 + 1.02 * Math.sin((k * Math.PI) / 6),
      0,
    ];
    tube(out, 'roof', p(i), p(i + 1), 0.125, zinc, 5);
  }
}
export function buildMaster(out) {
  circus(out, 2);
}
export function buildDistrict(out) {
  circus(out, 1);
}
export function buildSkyline(out) {
  circus(out, 0);
}

/** Asymmetric granite volumes rise from the Stadtgarten canopy to a standing-seam copper roof. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.81, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  copper: { graph: 'metal_painted', slot: 'roof', roughness: 0.69, metallic: 0.22 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.53, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.07 },
};
const granite = [0.826, 0.794, 0.724];
const wallShadow = [0.677, 0.663, 0.619];
const copper = [0.285, 0.423, 0.369];
const edge = [0.417, 0.448, 0.406];
const glass = [0.145, 0.235, 0.248];
const paving = [0.617, 0.589, 0.538];
const tint = (rgb, value) => rgb.map((x) => x * value);
const wall = (out, slot, p, color) => quad(out, slot, p, normalFor(...p.slice(0, 3)), color);

const auditorium = [
  [-28, 11],
  [-26, 22],
  [-18, 29],
  [-5, 31],
  [8, 29],
  [21, 24],
  [31, 16],
  [35, 7],
  [35, -5],
  [32, -18],
  [23, -28],
  [9, -32],
  [-8, -31],
  [-18, -27],
  [-28, -20],
  [-32, -6],
];
const lowerWing = [
  [-38, 19],
  [-37, 29],
  [-22, 36],
  [-1, 37],
  [19, 31],
  [34, 25],
  [45, 15],
  [46, 4],
  [42, -9],
  [46, -22],
  [46, -36],
  [29, -39],
  [10, -41],
  [-9, -41],
  [-28, -38],
  [-41, -29],
  [-45, -18],
  [-44, -4],
  [-42, 9],
];
const pavilion = [
  [19, 13],
  [30, 16],
  [42, 14],
  [47, 5],
  [48, -8],
  [46, -14],
  [29, -15],
  [20, -8],
];

function curve(plan, steps) {
  return plan.flatMap((a, i) => {
    const before = plan[(i - 1 + plan.length) % plan.length];
    const b = plan[(i + 1) % plan.length],
      after = plan[(i + 2) % plan.length];
    return Array.from({ length: steps }, (_, j) => {
      const t = j / steps,
        q = t * t,
        r = q * t;
      return a.map(
        (coord, axis) =>
          0.5 *
          (2 * coord +
            (-before[axis] + b[axis]) * t +
            (2 * before[axis] - 5 * coord + 4 * b[axis] - after[axis]) * q +
            (-before[axis] + 3 * coord - 3 * b[axis] + after[axis]) * r),
      );
    });
  });
}

function wallBays(out, a, b, y0, topA, topB, detail, seed, windowStyle) {
  const p = (t, y, offset = 0) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = Math.hypot(dx, dz);
    return [a[0] + dx * t - (dz * offset) / len, y, a[1] + dz * t + (dx * offset) / len];
  };
  const upper = (t) => topA + (topB - topA) * t;
  const pane = (u, v, lo, hi, slot, shade, offset = 0) => {
    wall(
      out,
      slot,
      [p(u, lo, offset), p(v, lo, offset), p(v, hi, offset), p(u, hi, offset)],
      shade,
    );
  };
  if (detail === 'skyline' || windowStyle === 0) {
    const y1 = windowStyle === 0 ? y0 : y0 + 0.4;
    wall(
      out,
      'stone',
      [p(0, y1), p(1, y1), p(1, topB), p(0, topA)],
      tint(granite, 0.9 + (seed % 5) * 0.018),
    );
    if (windowStyle === 1) pane(0, 1, y0, y0 + 0.4, 'stone', wallShadow);
    return;
  }
  const n = Math.max(
    1,
    Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail === 'master' ? 2.6 : 3.8)),
  );
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const h = 1 + ((seed + i * 5) % 6) / 5;
    const lo = windowStyle === 1 ? y0 + 1.85 + 0.5 * (i % 2) : y0 + 0.48;
    const hi =
      windowStyle === 1
        ? Math.min(upper(a) - 0.18, upper(b) - 0.18, lo + 3.1 + 1.22 * h)
        : Math.min(lo + 3.7, upper(a) - 0.45, upper(b) - 0.45);
    if (hi <= lo + 0.2) {
      wall(out, 'stone', [p(a, y0), p(b, y0), p(b, upper(b)), p(a, upper(a))], granite);
      continue;
    }
    const center = (a + b) * 0.5;
    const inset = (b - a) * (windowStyle === 1 ? 0.36 : 0.26);
    const left = a + inset,
      right = b - inset;
    const color = tint(granite, 0.91 + ((seed + i * 13) % 9) * 0.011);
    pane(a, b, y0, lo, 'stone', color);
    pane(a, left, lo, hi, 'stone', color);
    pane(right, b, lo, hi, 'stone', color);
    wall(out, 'stone', [p(a, hi), p(b, hi), p(b, upper(b)), p(a, upper(a))], color);
    pane(left, right, lo, hi, 'glass', tint(glass, 0.9 + 0.11 * h), -0.06);
    pane(left, right, lo, lo + 0.105, 'trim', edge, -0.045);
    if (detail === 'master')
      pane(center - 0.015 * (b - a), center + 0.015 * (b - a), lo, hi, 'trim', edge, -0.042);
  }
}

function shell(out, plan, grade, eave, ridge, detail, windowStyle) {
  const uv = [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ];
  const peak = (a, b) => ridge[a[1] + b[1] < -2 ? ridge.length - 1 : 0];
  const normals = curve(plan, detail === 'master' ? 3 : detail === 'district' ? 2 : 1);
  const rgb = windowStyle === 1 ? copper : tint(copper, 0.97);
  const n = normals.length;
  for (let i = 0; i < n; i++) {
    const a = normals[i],
      b = normals[(i + 1) % n];
    const pole = peak(a, b);
    const nextPole = peak(b, normals[(i + 2) % n]);
    const topA = eave(...a),
      topB = eave(...b);
    const p0 = [a[0], topA, a[1]],
      p1 = [b[0], topB, b[1]];
    const visibleWindows =
      windowStyle === 1 ? (a[1] > 4 && b[1] > 4 ? 1 : 0) : a[1] > 13 && b[1] > 13 ? 2 : 0;
    wallBays(out, a, b, grade, topA, topB, detail, i, visibleWindows);
    out.addTriangle(
      'copper',
      'palette:#ffffff',
      [p0, p1, pole],
      normalFor(p0, p1, pole),
      uv,
      tint(rgb, 0.97 + (i % 3) * 0.014),
    );
    if (pole !== nextPole) {
      out.addTriangle(
        'copper',
        'palette:#ffffff',
        [p1, nextPole, pole],
        normalFor(p1, nextPole, pole),
        uv,
        rgb,
      );
    }
    if (detail === 'skyline' || windowStyle !== 1) continue;
    const off = (p, k) => p.map((x, j) => x + (k[j] - x) * 0.018);
    const lift = (p) => [p[0], p[1] + 0.026, p[2]];
    wall(
      out,
      'copper',
      [lift(p0), lift(off(p0, p1)), lift(off(pole, p1)), lift(pole)],
      tint(copper, 0.82),
    );
  }
}

function entrance(out, tier) {
  const canopy = [
    [-38, 24],
    [-33, 31],
    [-24, 36],
    [-13, 39],
    [-2, 40],
    [9, 39],
    [19, 36],
    [30, 31],
    [34, 27],
  ];
  for (let i = 0; i < canopy.length - 1; i++) {
    const [x0, z0] = canopy[i],
      [x1, z1] = canopy[i + 1];
    const width = 4.2;
    const near0 = [x0, 4.91, z0],
      near1 = [x1, 4.91, z1];
    const far0 = [x0, 5.12, z0 - width],
      far1 = [x1, 5.12, z1 - width];
    wall(out, 'copper', [near0, near1, far1, far0], tint(copper, 0.97));
    wall(out, 'trim', [[x0, 4.53, z0], [x1, 4.53, z1], near1, near0], edge);
    wall(
      out,
      'stone',
      [
        [x0, 4.53, z0 - width],
        [x1, 4.53, z1 - width],
        [x1, 4.53, z1],
        [x0, 4.53, z0],
      ],
      wallShadow,
    );
    if (i % 2 === 0 || tier === 'master')
      box(out, 'trim', [x0 - 0.11, 0.21, z0 - 0.84], [x0 + 0.11, 4.53, z0 - 0.6], edge);
    if (i < 2 || i > 6) continue;
    const a = [x0 + 0.25, 0.22, z0 - 1.48],
      b = [x1 - 0.18, 0.22, z1 - 1.48];
    const left = [a[0], 4.31, a[2]],
      right = [b[0], 4.31, b[2]];
    wall(out, 'glass', [a, b, right, left], tint(glass, 0.91 + 0.06 * (i % 3)));
    if (tier === 'skyline') continue;
    wall(
      out,
      'trim',
      [
        [a[0], 2.28, a[2] + 0.04],
        [b[0], 2.28, b[2] + 0.04],
        [b[0], 2.38, b[2] + 0.04],
        [a[0], 2.38, a[2] + 0.04],
      ],
      edge,
    );
  }
  box(out, 'base', [-25.8, 0, 33.4], [15.3, 0.22, 42.6], paving);
  box(out, 'base', [-26.2, 0, 42.6], [15.7, 0.12, 45.2], tint(paving, 0.88));
}

function theatre(out, tier) {
  shell(out, lowerWing, 0, (x, z) => 8.15 + 0.025 * x - 0.04 * z, [[4, 12.6, -9]], tier, 2);
  shell(out, pavilion, 0, (_x, z) => 6.1 - 0.021 * z, [[36, 8.5, -3]], tier, 2);
  shell(
    out,
    auditorium,
    0,
    (x, z) => 15.7 + 0.031 * x - 0.39 * z,
    [
      [-6, 16.25, 15],
      [8, 35, -18],
    ],
    tier,
    1,
  );
  entrance(out, tier);
}

export const buildMaster = (out) => theatre(out, 'master');
export const buildDistrict = (out) => theatre(out, 'district');
export const buildSkyline = (out) => theatre(out, 'skyline');

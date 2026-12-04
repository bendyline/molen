/** Engenhão's open athletics bowl and four distinct suspension arches. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.53, metallic: 0.22 },
  shade: {
    slot: 'window',
    localRef: 'palette:#586562',
    name: 'shadowed concourse bays',
    roughness: 0.72,
    metallic: 0.05,
  },
  seats: {
    slot: 'wall',
    localRef: 'palette:#7b8b97',
    name: 'light seating bands',
    roughness: 0.86,
    metallic: 0,
  },
  track: {
    slot: 'foundation',
    localRef: 'palette:#4e79ac',
    name: 'blue running track',
    roughness: 0.97,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    localRef: 'palette:#6b8c50',
    name: 'playing surface',
    roughness: 0.96,
    metallic: 0,
  },
  line: {
    slot: 'trim',
    localRef: 'palette:#e0e0cf',
    name: 'track and playing field marks',
    roughness: 0.84,
    metallic: 0,
  },
};
const gray = [0.57, 0.56, 0.52];
const dim = [0.36, 0.38, 0.38];
const white = [0.76, 0.78, 0.74];
const blue = [0.3, 0.43, 0.63];
const green = [0.32, 0.49, 0.27];
const benches = [
  [0.41, 0.46, 0.48],
  [0.56, 0.59, 0.57],
  [0.46, 0.5, 0.5],
];

function p(a, y, rx, rz, round = 0.69) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [
    rx * Math.sign(c) * Math.pow(Math.abs(c), round),
    y,
    rz * Math.sign(s) * Math.pow(Math.abs(s), round),
  ];
}
function ring(n, y, rx, rz, round = 0.69) {
  return Array.from({ length: n }, (_, i) => {
    const a = (-2 * Math.PI * i) / n;
    return p(a, typeof y === 'function' ? y(a) : y, rx, rz, round);
  });
}
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function stadiumWalls(out, detail) {
  const n = { master: 76, district: 36, skyline: 16 }[detail];
  const R = (y, x, z) => ring(n, y, x, z);
  loft(out, 'base', [R(0, 117.2, 86.53), R(0.75, 117.2, 86.53), R(0.75, 113.1, 82.7)], dim, {
    cap: false,
  });
  loft(out, 'concrete', [R(0.72, 113.7, 83.1), R(7.4, 114.9, 83.8), R(22.3, 113.2, 83.1)], gray, {
    cap: false,
  });
  for (const sign of [-1, 1]) {
    box(out, 'concrete', [sign * 106 - 8.2, 0.62, -41], [sign * 106 + 8.2, 16.2, 42.2], gray);
    box(out, 'roof', [sign * 106 - 8.62, 16.14, -41.32], [sign * 106 + 8.62, 16.65, 42.52], white);
  }
  if (detail === 'skyline') return;
  for (let i = 0; i < n; i++) {
    const a = (-2 * Math.PI * i) / n,
      d = ((2 * Math.PI) / n) * 0.58;
    face(
      out,
      'shade',
      [
        p(a, 1.27, 114.2, 83.33),
        p(a - d, 1.27, 114.2, 83.33),
        p(a - d, 6.65, 115.0, 83.91),
        p(a, 6.65, 115.0, 83.91),
      ],
      dim,
    );
    if (detail === 'master')
      face(
        out,
        'shade',
        [
          p(a, 9.1, 114.88, 83.84),
          p(a - d, 9.1, 114.88, 83.84),
          p(a - d, 13.7, 114.41, 83.66),
          p(a, 13.7, 114.41, 83.66),
        ],
        dim,
      );
  }
}

function canopy(out, detail) {
  const n = { master: 72, district: 36, skyline: 16 }[detail];
  const y = (a) => 29.5 + 9.15 * Math.abs(Math.sin(a));
  const profile = [
    ring(n, (a) => y(a) - 4.65, 115.35, 84.82),
    ring(n, y, 108.1, 80.6),
    ring(n, (a) => y(a) - 1.39, 91.4, 57.2),
  ];
  loft(out, 'roof', profile, white, { cap: false });
  const bottom = profile.map((row) => row.map(([x, y, z]) => [x, y - 0.58, z])).reverse();
  if (detail !== 'skyline') loft(out, 'concrete', bottom, gray, { cap: false });
  const innermost = profile.at(-1);
  loft(out, 'steel', [innermost.map(([x, y, z]) => [x, y - 0.8, z]), innermost], white, {
    cap: false,
  });
}

function suspension(out, detail) {
  const steps = { master: 29, district: 13, skyline: 5 }[detail];
  for (const side of [-1, 1]) {
    const sideArch = (t) => [99.75 * t, 35 + 32 * (1 - t * t), side * (68 + 2.1 * (1 - t * t))];
    const endArch = (t) => [side * (99.75 + 1.65 * (1 - t * t)), 33 + 28.8 * (1 - t * t), 69.4 * t];
    for (const [width, curve] of [
      [2.0, sideArch],
      [1.91, endArch],
    ]) {
      const points = Array.from({ length: steps + 1 }, (_, i) => curve(-1 + (2 * i) / steps));
      beamPath(out, 'steel', points, width, width, white);
      const hangs = detail === 'master' ? 10 : detail === 'district' ? 5 : 2;
      for (let i = 0; i < hangs; i++) {
        const t = 0.82 * ((i * 2) / (hangs - 1) - 1);
        const top = curve(t);
        const middle = curve(t * 0.98);
        const lower = [middle[0] * 0.97, curve === sideArch ? 37.35 : 29.18, middle[2] * 0.94];
        if (top[1] - lower[1] > 2.7)
          beam(out, 'steel', top, lower, detail === 'skyline' ? 0.24 : 0.13, 0.15, white);
      }
    }
    for (const z of [-68, 68]) {
      const x = side * 99.7;
      box(out, 'concrete', [x - 2.4, 0, z - 2.4], [x + 2.4, 34.5, z + 2.4], gray);
      box(out, 'concrete', [x - 2.72, 34.46, z - 2.72], [x + 2.72, 35.03, z + 2.72], white);
    }
  }
}

function seats(out, detail) {
  const n = { master: 60, district: 30, skyline: 12 }[detail];
  const lower = detail === 'master' ? 10 : detail === 'district' ? 5 : 1;
  const upper = detail === 'master' ? 8 : detail === 'district' ? 4 : 1;
  for (const [rows, start, dx, dz, base, rise] of [
    [lower, [91.4, 51.4], 9.7, 11.6, 1.35, 13.65],
    [upper, [102.8, 65.2], 8.35, 14.85, 16.8, 15.2],
  ]) {
    for (let i = 0; i < rows; i++) {
      const a = i / rows,
        b = (i + 1) / rows;
      const vary = rise > 14 ? (theta) => 0.55 + 0.45 * Math.abs(Math.sin(theta)) : () => 1;
      const band = (t, x, z) =>
        ring(n, (theta) => base + rise * t * vary(theta), start[0] + dx * x, start[1] + dz * z);
      loft(
        out,
        'seats',
        [band(b, b, b), band(a, b, b), band(a, a, a)],
        benches[(i + (rise > 14 ? 1 : 0)) % 3],
        { cap: false },
      );
    }
  }
}

function capsule(y, r, n) {
  return [0, 1].flatMap((side) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const angle = Math.PI / 2 - Math.PI * (side + i / n);
      return [(side === 0 ? 42.195 : -42.195) + r * Math.cos(angle), y, r * Math.sin(angle)];
    }),
  );
}

function field(out, detail) {
  const n = { master: 26, district: 15, skyline: 7 }[detail];
  const lane = 1.22;
  box(out, 'base', [-90.5, 0, -49.5], [90.5, 0.19, 49.5], dim);
  loft(out, 'turf', [capsule(0.2, 36.51, n), capsule(0.42, 36.51, n)], green);
  loft(out, 'track', [capsule(0.42, 36.5 + 9 * lane, n), capsule(0.42, 36.49, n)], blue, {
    cap: false,
  });
  const skips = detail === 'master' ? 1 : detail === 'district' ? 2 : 9;
  for (let i = 0; i <= 9; i += skips) {
    const r = 36.52 + i * lane;
    loft(out, 'line', [capsule(0.425, r + 0.046, n), capsule(0.425, r - 0.046, n)], white, {
      cap: false,
    });
  }
  const line = (x0, z0, x1, z1) => box(out, 'line', [x0, 0.431, z0], [x1, 0.449, z1], white);
  const w = 0.14;
  for (const z of [-34, 34]) line(-52.5, z - w, 52.5, z + w);
  for (const x of [-52.5, 0, 52.5]) line(x - w, -34, x + w, 34);
  if (detail === 'skyline') return;
  loft(out, 'line', [radialRing(0.448, 9.27, 9.27, n), radialRing(0.448, 9.09, 9.09, n)], white, {
    cap: false,
  });
  for (const side of [-1, 1]) {
    const x = side * 52.5,
      inner = x - side * 16.5;
    const [a, b] = [x, inner].sort((a, b) => a - b);
    for (const z of [-20.16, 20.16]) line(a, z - w, b, z + w);
    line(inner - w, -20.16, inner + w, 20.16);
    for (const z of [-3.66, 3.66]) beam(out, 'line', [x, 0.42, z], [x, 2.86, z], 0.13, 0.13, white);
    beam(out, 'line', [x, 2.86, -3.66], [x, 2.86, 3.66], 0.13, 0.13, white);
  }
}

function stadium(out, detail) {
  stadiumWalls(out, detail);
  field(out, detail);
  seats(out, detail);
  canopy(out, detail);
  suspension(out, detail);
}
export const buildModel = (out) => stadium(out, 'master');
export const buildDistrict = (out) => stadium(out, 'district');
export const buildSkyline = (out) => stadium(out, 'skyline');

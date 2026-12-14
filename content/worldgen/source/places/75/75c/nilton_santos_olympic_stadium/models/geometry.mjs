/** Engenhão's open athletics bowl and four distinct suspension arches. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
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
const white = [0.81, 0.82, 0.76];
const blue = [0.135, 0.288, 0.58];
const green = [0.14, 0.285, 0.108];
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
  const n = { master: 76, district: 36, skyline: 12 }[detail];
  const R = (y, x, z) => ring(n, y, x, z);
  loft(out, 'base', [R(-3.2, 130, 112.6), R(0.75, 130, 112.6), R(0.75, 126.1, 109.0)], dim, {
    cap: false,
  });
  loft(out, 'concrete', [R(0.72, 126.6, 109), R(7.4, 127.9, 109.8), R(22.3, 126.3, 109)], gray, {
    cap: false,
  });
  if (detail === 'skyline') return;
  for (const sign of [-1, 1]) {
    box(out, 'concrete', [sign * 121 - 8.2, 0.62, -41], [sign * 121 + 8.2, 16.2, 42.2], gray);
    box(out, 'roof', [sign * 121 - 8.62, 16.14, -41.32], [sign * 121 + 8.62, 16.65, 42.52], white);
  }
  for (let i = 0; i < n; i++) {
    const a = (-2 * Math.PI * i) / n,
      d = ((2 * Math.PI) / n) * 0.58;
    face(
      out,
      'shade',
      [
        p(a, 1.27, 127.1, 109.34),
        p(a - d, 1.27, 127.1, 109.34),
        p(a - d, 6.65, 128.02, 109.92),
        p(a, 6.65, 128.02, 109.92),
      ],
      dim,
    );
    if (detail === 'master')
      face(
        out,
        'shade',
        [
          p(a, 9.1, 127.88, 109.84),
          p(a - d, 9.1, 127.88, 109.84),
          p(a - d, 13.7, 127.41, 109.66),
          p(a, 13.7, 127.41, 109.66),
        ],
        dim,
      );
  }
}

function concourseRamps(out, detail) {
  const n = { master: 28, district: 14, skyline: 6 }[detail];
  const entries = [
    [52.3, -132.2, 15.3, 13.9],
    [-48.7, -131.1, 15.8, 14.5],
    [1.9, 135.7, 29.7, 13.4],
  ];
  for (const [x, z, rx, rz] of entries) {
    const edge = (y, f) => ring(n, y, rx * f, rz * f, 1).map(([u, v, w]) => [x + u, v, z + w]);
    loft(out, 'base', [edge(-2.0, 0.97), edge(0.125, 1), edge(13.8, 1)], gray, { cap: false });
    loft(out, 'roof', [edge(14.25, 1.01), edge(14.21, 0.44)], white, { cap: false });
    if (detail !== 'skyline') {
      loft(out, 'shade', [edge(14.2, 0.44), edge(1.1, 0.44)], dim, { cap: false });
      loft(out, 'steel', [edge(12.15, 1.009), edge(12.65, 1.009)], white, { cap: false });
      const side = Math.sign(z);
      box(
        out,
        'concrete',
        [x - 8.4, 8.1, Math.min(z, side * 105)],
        [x + 8.4, 13.4, Math.max(z, side * 105)],
        gray,
      );
    }
  }
}

function westEntrance(out, detail) {
  if (detail !== 'master') return;
  const steps = 21;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const halfWidth = 25.2 - 5.25 * t;
    const z = -155.25 + i * 1.14;
    box(out, 'base', [-halfWidth, 0.7, z], [halfWidth, 3.15 + 3.05 * t, z + 1.15], gray);
  }
  box(out, 'base', [-19.95, 3.1, -131.3], [19.95, 6.2, -108.4], gray);
  box(out, 'shade', [-19.25, 6.19, -113.2], [19.25, 11.65, -111.8], dim);
  box(out, 'roof', [-22, 11.45, -120.4], [22, 12.08, -108.3], white);
  for (const x of [-17.7, -13.25, -8.85, -4.45, 0, 4.45, 8.85, 13.25, 17.7]) {
    box(out, 'steel', [x - 0.105, 6.21, -113.42], [x + 0.105, 11.48, -112.81], white);
  }
}

function canopy(out, detail) {
  const n = { master: 72, district: 36, skyline: 14 }[detail];
  const y = (a) => 29.5 + 9.15 * Math.abs(Math.sin(a));
  const profile = [
    ring(n, (a) => y(a) - 4.65, 133.5, 114.6),
    ring(n, y, 125.0, 106.2),
    ring(n, (a) => y(a) - 1.39, 98.6, 67.4),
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
    const sideArch = (t) => [110.5 * t, 35 + 32 * (1 - t * t), side * (81.5 + 2.1 * (1 - t * t))];
    const endArch = (t) => [side * (110.5 + 1.65 * (1 - t * t)), 33 + 28.8 * (1 - t * t), 81.5 * t];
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
        if (detail === 'master' && i + 1 < hangs) {
          const next = curve(t + 1.64 / (hangs - 1));
          beam(
            out,
            'steel',
            lower,
            [next[0] * 0.98, lower[1] - 1.2, next[2] * 1.081],
            0.19,
            0.19,
            white,
          );
        }
      }
    }
    for (const z of [-81.5, 81.5]) {
      const x = side * 110.5;
      if (detail === 'skyline')
        box(out, 'concrete', [x - 2.4, 0, z - 2.4], [x + 2.4, 34.5, z + 2.4], gray);
      else tube(out, 'concrete', [x, -2.8, z], [x, 34.5, z], 2.4, gray, 12);
      box(out, 'concrete', [x - 2.72, 34.46, z - 2.72], [x + 2.72, 35.03, z + 2.72], white);
    }
  }
}

function seats(out, detail) {
  const n = { master: 60, district: 30, skyline: 12 }[detail];
  const lower = detail === 'master' ? 10 : detail === 'district' ? 5 : 1;
  const upper = detail === 'master' ? 8 : detail === 'district' ? 4 : 1;
  for (const [rows, start, dx, dz, base, rise] of [
    [lower, [91.4, 51.4], 15.3, 21.6, 1.35, 13.65],
    [upper, [109.3, 74.2], 15.45, 31.2, 16.8, 15.2],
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
  const n = { master: 26, district: 15, skyline: 5 }[detail];
  const lane = 1.22;
  box(out, 'base', [-90.5, 0, -49.5], [90.5, 0.19, 49.5], dim);
  loft(out, 'turf', [capsule(0.2, 36.51, n), capsule(0.42, 36.51, n)], green);
  loft(out, 'track', [capsule(0.42, 36.5 + 9 * lane, n), capsule(0.42, 36.49, n)], blue, {
    cap: false,
  });
  const skips = detail === 'master' ? 1 : detail === 'district' ? 2 : 9;
  for (let i = 0; i <= 9; i += skips) {
    const r = 36.52 + i * lane;
    loft(out, 'line', [capsule(0.482, r + 0.054, n), capsule(0.482, r - 0.054, n)], white, {
      cap: false,
    });
  }
  const pitch = [0.168, 0.319, 0.119];
  if (detail !== 'skyline') {
    const stripes = detail === 'master' ? 10 : 6;
    for (let i = 0; i < stripes; i++) {
      const x = -53.5 + (107 * i) / stripes;
      const color = i % 2 === 0 ? pitch : green;
      face(
        out,
        'turf',
        [
          [x, 0.445, -34.3],
          [x, 0.445, 34.3],
          [x + 107 / stripes, 0.445, 34.3],
          [x + 107 / stripes, 0.445, -34.3],
        ],
        color,
      );
    }
  }
  const line = (x0, z0, x1, z1) => box(out, 'line', [x0, 0.475, z0], [x1, 0.495, z1], white);
  const w = 0.14;
  for (const z of [-34, 34]) line(-52.5, z - w, 52.5, z + w);
  for (const x of [-52.5, 0, 52.5]) line(x - w, -34, x + w, 34);
  if (detail === 'skyline') return;
  loft(out, 'line', [radialRing(0.495, 9.27, 9.27, n), radialRing(0.495, 9.09, 9.09, n)], white, {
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
  concourseRamps(out, detail);
  westEntrance(out, detail);
}
export const buildModel = (out) => stadium(out, 'master');
export const buildDistrict = (out) => stadium(out, 'district');
export const buildSkyline = (out) => stadium(out, 'skyline');

/** Hồ Gươm Opera’s recessed glass lobby and stone colonnade under the arched roof. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outline, stair } from './plan.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.83, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  copper: { graph: 'metal_painted', slot: 'roof', roughness: 0.53, metallic: 0.24 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.43, metallic: 0.23 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.14 },
};
const stone = [0.807, 0.781, 0.713],
  top = [0.861, 0.834, 0.76],
  base = [0.618, 0.583, 0.51],
  rim = [0.557, 0.488, 0.357];
const copper = [0.54, 0.369, 0.252],
  glass = [0.144, 0.258, 0.303],
  bronze = [0.413, 0.324, 0.225];
const tint = (rgb, v) => rgb.map((x) => x * v);
const face = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);

function prism(out, slot, plan, lo, hi, color) {
  for (const [i, a] of plan.entries()) {
    const b = plan[(i + 1) % plan.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const normal = [(b[1] - a[1]) / length, 0, (a[0] - b[0]) / length];
    quad(
      out,
      slot,
      [
        [a[0], lo, a[1]],
        [b[0], lo, b[1]],
        [b[0], hi, b[1]],
        [a[0], hi, a[1]],
      ],
      normal,
      color,
    );
  }
  const indices = earcut(plan.flat());
  for (const [y, sign] of [
    [lo, -1],
    [hi, 1],
  ]) {
    for (let i = 0; i < indices.length; i += 3) {
      const points = indices.slice(i, i + 3).map((index) => [plan[index][0], y, plan[index][1]]);
      const winding = sign * normalFor(...points)[1] > 0 ? points : points.toReversed();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        winding,
        [0, sign, 0],
        [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        color,
      );
    }
  }
}

function facade(out, coord, tier) {
  const [x0, z0, x1, z1] = coord;
  const plan = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  for (let side = 0; side < 4; side++) {
    const a = plan[side],
      b = plan[(side + 1) % 4];
    const distance = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const p = (t, y, off = 0) => [
      a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * off) / distance,
      y,
      a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * off) / distance,
    ];
    const panel = (u, v, lo, hi, slot, c, d = 0) =>
      face(out, slot, [p(u, lo, d), p(v, lo, d), p(v, hi, d), p(u, hi, d)], c);
    const rows = tier === 'master' ? 5 : tier === 'district' ? 4 : 2;
    const n = Math.round(distance / (tier === 'master' ? 2.57 : tier === 'district' ? 4.8 : 10.6));
    for (let i = 0; i < n; i++) {
      const u = i / n,
        v = (i + 1) / n;
      for (let j = 0; j < rows; j++) {
        const low = 0.8 + (17.56 * j) / rows,
          hi = 0.8 + (17.56 * (j + 1)) / rows;
        const brighten = 0.88 + ((i * 7 + j * 13 + side) % 11) * 0.023;
        panel(u, v, low, hi, 'glazing', tint(glass, brighten));
        if (tier === 'skyline') continue;
        panel(u, u + 0.12 / distance, low, hi, 'trim', tint(bronze, 0.89), 0.055);
      }
    }
    const count = tier === 'skyline' ? 2 : 5;
    for (let j = 1; j < count; j++) {
      const y = 0.8 + (17.56 * j) / count;
      panel(0, 1, y - 0.075, y + 0.075, 'trim', rim, 0.068);
    }
  }
}

function colonnade(out, tier) {
  const positions = [];
  const front = 46.1;
  const rear = -46.5;
  const frontSide = [-21.4, 21.4];
  const rearSide = [-17.75, 16.12];
  for (let i = 0; i < 15; i++)
    positions.push([frontSide[0] + ((frontSide[1] - frontSide[0]) * i) / 14, front]);
  for (let i = 0; i < 11; i++)
    positions.push([rearSide[0] + ((rearSide[1] - rearSide[0]) * i) / 10, rear]);
  for (let i = 1; i <= 13; i++) {
    const z = rear + ((front - rear) * i) / 14;
    const cross = outline
      .flatMap(([x0, z0], j) => {
        const [x1, z1] = outline[(j + 1) % outline.length];
        if (z0 > z === z1 > z) return [];
        return [x0 + ((x1 - x0) * (z - z0)) / (z1 - z0)];
      })
      .sort((a, b) => a - b);
    positions.push([cross[0] + 2.7, z], [cross.at(-1) - 2.7, z]);
  }
  const n = tier === 'master' ? 12 : tier === 'district' ? 7 : 5;
  for (const [i, [x, z]] of positions.entries()) {
    if ((tier === 'district' && i % 2 === 1) || (tier === 'skyline' && i % 3 !== 0)) continue;
    const c = [x, z];
    const shaft = [
      radialRing(0.78, 0.54, 0.54, n, c),
      radialRing(17.88, 0.46, 0.46, n, c),
      radialRing(18.78, 0.67, 0.67, n, c),
    ];
    loft(out, 'stone', shaft, tint(stone, 0.96 + (i % 5) * 0.015), { cap: false });
    if (tier === 'skyline') continue;
    loft(
      out,
      'stone',
      [radialRing(0.54, 0.72, 0.72, n, c), radialRing(1.02, 0.72, 0.72, n, c)],
      top,
    );
    loft(
      out,
      'stone',
      [radialRing(18.19, 0.72, 0.72, n, c), radialRing(18.81, 0.74, 0.74, n, c)],
      tint(top, 0.95),
    );
  }
  prism(out, 'stone', outline, 18.84, 20.37, top);
  prism(out, 'copper', outline, 20.33, 20.85, rim);
}

function roof(out, tier) {
  const n = tier === 'master' ? 24 : tier === 'district' ? 15 : 8;
  const segments = [
    [-47.7, -26.2, 17.1],
    [-26.2, -9.19, 16.85],
    [-9.14, 13.5, 23.55],
    [13.5, 32.8, 23.55],
    [32.8, 48.9, 23.55],
  ];
  const arch = (u, z) =>
    20.45 + 8.73 * Math.sqrt(Math.max(0, 1 - u * u)) + 1.42 * (1 - (z / 48.9) * (z / 48.9));
  for (const [z0, z1, half] of segments) {
    for (let i = 0; i < n; i++) {
      const u = -1 + (2 * i) / n,
        v = -1 + (2 * (i + 1)) / n;
      const topFace = [
        [u * half, arch(u, z1), z1],
        [v * half, arch(v, z1), z1],
        [v * half, arch(v, z0), z0],
        [u * half, arch(u, z0), z0],
      ];
      face(out, 'copper', topFace, tint(copper, 0.84 + (i % 8) * 0.035));
      if (z1 === 48.9 && i > 0 && i < n - 1)
        face(
          out,
          'stone',
          [[u * half, 20.83, z1], [v * half, 20.83, z1], topFace[1], topFace[0]],
          tint(top, 0.94),
        );
      if ((z0 === -47.7 || z0 === -9.14) && i > 0 && i < n - 1) {
        face(
          out,
          'stone',
          [[v * half, 20.83, z0], [u * half, 20.83, z0], topFace[3], topFace[2]],
          stone,
        );
      }
    }
  }
  box(out, 'copper', [-11.2, 29.8, -19.2], [13.62, 32.56, -3.1], tint(copper, 0.86));
  box(out, 'trim', [-12, 31.9, -19.6], [14.4, 32.61, -2.5], rim);
}

function arrival(out, tier) {
  const rear = [...outline.slice(0, 3), [24.45, 28.4], [-24.42, 28.4], ...outline.slice(5)];
  const [left, right] = [stair.xs[0], stair.xs.at(-1)];
  const notch = [
    ...outline.slice(0, 4),
    [right, 49.45],
    [right, stair.deckZ],
    [left, stair.deckZ],
    [left, 49.45],
    ...outline.slice(4),
  ];
  prism(out, 'base', outline, -2.15, -1.18, base);
  prism(out, 'base', notch, -1.18, 0.6, base);
  prism(out, 'stone', rear, 0.6, 18.84, tint(stone, 0.94));
  facade(out, [-20.6, 22.6, 20.6, 41.42], tier);
  const risers = tier === 'master' ? 8 : tier === 'district' ? 6 : 4;
  const { xs, deckZ, edgeZ, deck, toes } = stair;
  for (let row = 0; row < risers; row++) {
    const s0 = row / risers,
      s1 = (row + 1) / risers;
    const z0 = deckZ + (edgeZ - deckZ) * s0,
      z1 = deckZ + (edgeZ - deckZ) * s1;
    for (let i = 0; i < xs.length - 1; i++) {
      const left = xs[i],
        right = xs[i + 1];
      const t = row / (risers - 1),
        yL = deck + (toes[i] - deck) * t,
        yR = deck + (toes[i + 1] - deck) * t;
      const stoneColor = tint(base, 0.92 + (row % 3) * 0.035);
      face(
        out,
        'base',
        [
          [left, yL, z1],
          [right, yR, z1],
          [right, yR, z0],
          [left, yL, z0],
        ],
        stoneColor,
      );
      face(
        out,
        'base',
        [
          [left, -1.12, z1],
          [right, -1.12, z1],
          [right, yR, z1],
          [left, yL, z1],
        ],
        stoneColor,
      );
    }
  }
  if (tier === 'skyline') return;
  for (const x of [-17.6, -12.55, -7.54, -2.48, 2.45, 7.48, 12.51, 17.5]) {
    box(out, 'trim', [x - 0.056, 0.58, 41.44], [x + 0.056, 5.5, 41.53], bronze);
  }
  box(out, 'trim', [-20.2, 3.41, 41.43], [20.2, 3.5, 41.54], rim);
  for (const x of [-9.9, 0, 9.9]) {
    const z = 41.51;
    face(
      out,
      'glazing',
      [
        [x - 1.62, 0.601, z],
        [x + 1.62, 0.601, z],
        [x + 1.62, 3.34, z],
        [x - 1.62, 3.34, z],
      ],
      tint(glass, 0.78),
    );
    box(out, 'trim', [x - 0.037, 0.601, z], [x + 0.037, 3.34, z + 0.042], bronze);
  }
}
function opera(out, tier) {
  arrival(out, tier);
  colonnade(out, tier);
  roof(out, tier);
}
export const buildMaster = (out) => opera(out, 'master');
export const buildDistrict = (out) => opera(out, 'district');
export const buildSkyline = (out) => opera(out, 'skyline');

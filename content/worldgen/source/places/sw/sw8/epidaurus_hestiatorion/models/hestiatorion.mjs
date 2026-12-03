import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
};

const palette = {
  footing: rgb('b1ada2'),
  rubble: rgb('d1ccc1'),
  crown: rgb('d7d1c5'),
  ashlar: rgb('d9d1c2'),
  fragments: rgb('bdb6a8'),
};
const grid = site.terrain.footingGrid;
const step = grid.x[1] - grid.x[0];
const mix = (a, b, t) => a + (b - a) * t;
const variation = (color, seed, amplitude) => {
  const shade = 1 + (((seed * 29 + 47) % 101) / 100 - 0.5) * amplitude;
  return color.map((channel) => Math.min(1, channel * shade));
};

export function grade(x, z) {
  const gx = (x - grid.x[0]) / step;
  const gz = (z - grid.z[0]) / step;
  const i = Math.floor(gx);
  const j = Math.floor(gz);
  return mix(
    mix(grid.y[j][i], grid.y[j][i + 1], gx - i),
    mix(grid.y[j + 1][i], grid.y[j + 1][i + 1], gx - i),
    gz - j,
  );
}

function solid(out, slot, plan, low, high, color, cap = color, taper = 1) {
  const center = [0, 1].map((a) => plan.reduce((total, p) => total + p[a], 0) / plan.length);
  const base = plan.map(([x, z], i) => [x, low[i], z]);
  const top = plan.map(([x, z], i) => [
    mix(center[0], x, taper),
    high[i],
    mix(center[1], z, taper),
  ]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, base[j], base[i], top[i], top[j], color);
  }
  quad4(out, slot, top[3], top[2], top[1], top[0], cap);
}

function dressedBlock(out, x, z, dx, dz, bottom, rise, seed, color, slot = 'ashlar', nick = 0.06) {
  const plan = [
    [x - dx / 2, z - dz * 0.47],
    [x + dx * 0.46, z - dz / 2],
    [x + dx / 2, z + dz * 0.42],
    [x - dx * 0.44, z + dz / 2],
  ];
  const y = grade(x, z);
  const high = plan.map((_, i) => y + rise + Math.sin((seed + i * 7) * 1.27) * nick);
  solid(
    out,
    slot,
    plan,
    plan.map(() => y + bottom),
    high,
    variation(color, seed, 0.19),
    color,
    0.91,
  );
}

function showWall(out, trace, level, seed) {
  const [x0, z0, x1, z1, width, rise, importance] = trace;
  if (level === 0 && importance > 0 && (importance === 2 || Math.hypot(x1 - x0, z1 - z0) < 6.1))
    return;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const sections = Math.ceil(length / [10.2, 3.8, 1.68, 1.13][level]);
  const across = [-(z1 - z0) / length, (x1 - x0) / length];
  const axis = (t) => [mix(x0, x1, t), mix(z0, z1, t)];
  const shift = (point, w) => [point[0] + across[0] * w, point[1] + across[1] * w];
  for (let i = 0; i < sections; i++) {
    const n = seed + i * 13;
    const joint = level > 1 ? 0.025 / length : 0;
    const a = axis(i / sections + (i ? joint : 0));
    const b = axis((i + 1) / sections - (i + 1 < sections ? joint : 0));
    const waist = width * (level < 2 ? 0.5 : 0.5 + Math.sin(n * 0.8) * 0.042);
    const plan = [shift(a, -waist), shift(b, -waist), shift(b, waist), shift(a, waist)];
    const surface = plan.map(([x, z]) => grade(x, z));
    const heights = surface.map(
      (y, j) => y + rise * (0.83 + (level > 1 ? 0.18 : 0.1) * Math.sin(n * 0.96 + j * 0.58)),
    );
    const dark = importance === 2 ? palette.footing : palette.rubble;
    solid(
      out,
      'rubble',
      plan,
      surface.map((y) => y - 0.43),
      heights,
      variation(dark, n, 0.14),
      variation(palette.crown, n, 0.12),
    );
    if (level < 2 || n % 7 > (level === 2 ? 2 : 4)) continue;
    const [x, z] = shift(axis((i + 0.52) / sections), waist * Math.sin(n) * 0.33);
    const top = heights.reduce((sum, y) => sum + y, 0) / 4 - grade(x, z);
    const capWidth = Math.min((length / sections) * 0.7, 0.73);
    const [dx, dz] =
      Math.abs(x1 - x0) >= Math.abs(z1 - z0) ? [capWidth, width * 0.49] : [width * 0.51, capWidth];
    dressedBlock(
      out,
      x,
      z,
      dx,
      dz,
      top - 0.15,
      top + 0.045 + (n % 5) * 0.027,
      n,
      n % 4 === 0 ? palette.ashlar : palette.crown,
      n % 4 === 0 ? 'ashlar' : 'rubble',
    );
  }
}

function build(out, level) {
  site.walls.forEach((trace, i) => {
    showWall(out, trace, level, 17 + i * 23);
  });
  for (const [row, [x0, z0, x1, z1, stride, width, height]] of site.baseRows.entries()) {
    if (level === 0 && row > 1) continue;
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / stride);
    for (let i = 0; i <= n; i++) {
      if (level === 0 && i % 2) continue;
      const seed = 11 + row * 23 + i * 7;
      const x = mix(x0, x1, i / n);
      const z = mix(z0, z1, i / n) + Math.sin(seed) * 0.17;
      dressedBlock(
        out,
        x,
        z,
        width * (0.85 + (seed % 6) * 0.062),
        width * 0.94,
        -0.27,
        height * (0.76 + (seed % 5) * 0.091),
        seed,
        palette.ashlar,
        'ashlar',
        0.037,
      );
    }
  }
  site.thresholds.forEach(([x, z, width, depth], i) => {
    dressedBlock(out, x, z, width, depth, -0.28, 0.13, i, palette.ashlar, 'ashlar', 0.025);
  });
  if (level < 2) return;
  for (const [i, [x, z]] of site.fragments.entries()) {
    if (level === 2 && i % 2) continue;
    dressedBlock(
      out,
      x,
      z,
      0.38 + (i % 6) * 0.115,
      0.33 + (i % 5) * 0.12,
      -0.18,
      0.09 + (i % 7) * 0.055,
      i * 31,
      i % 4 ? palette.fragments : palette.ashlar,
      i % 4 ? 'rubble' : 'ashlar',
      0.035,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

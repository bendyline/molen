/** The visible Skana rooms, tall west wall and the separate circular opening. */
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
};
const palette = {
  rubble: rgb('d0c8b7'),
  footing: rgb('aaa397'),
  crown: rgb('d6cfc1'),
  dressed: rgb('dbd4c7'),
  throat: rgb('888172'),
  paleRim: rgb('c8c2b4'),
};
const grid = site.stockGrades;
const pivot = site.pivotInCisternFrame;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (base, seed, amplitude = 0.21) => {
  const weight = 1 + (((seed * 43 + 21) % 103) / 102 - 0.5) * amplitude;
  return base.map((value) => Math.min(1, value * weight));
};
const point = (x, y, z) => [x - pivot[0], y, z - pivot[1]];
export function grade(x, z) {
  const u = x - grid.x[0],
    v = z - grid.z[0];
  const i = Math.floor(u),
    j = Math.floor(v);
  const a = grid.values[j],
    b = grid.values[j + 1];
  return mix(mix(a[i], a[i + 1], u - i), mix(b[i], b[i + 1], u - i), v - j);
}

function prism(out, role, corners, low, high, side, cap = side, taper = 1) {
  const middle = [0, 1].map((axis) => corners.reduce((sum, p) => sum + p[axis], 0) / 4);
  const base = corners.map(([x, z], i) => point(x, low[i], z));
  const top = corners.map(([x, z], i) =>
    point(mix(middle[0], x, taper), high[i], mix(middle[1], z, taper)),
  );
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, role, base[j], base[i], top[i], top[j], side);
  }
  quad4(out, role, top[3], top[2], top[1], top[0], cap);
}

function stone(out, role, x, z, width, depth, low, rise, seed, color) {
  const corners = [
    [x - width * 0.5, z - depth * 0.46],
    [x + width * 0.48, z - depth * 0.5],
    [x + width * 0.5, z + depth * 0.44],
    [x - width * 0.44, z + depth * 0.5],
  ];
  const level = grade(x, z);
  prism(
    out,
    role,
    corners,
    corners.map(() => level + low),
    corners.map((_, i) => level + rise + 0.041 * Math.sin((i + seed) * 1.89)),
    tint(color, seed),
    tint(color, seed + 7, 0.1),
    0.91,
  );
}

function masonry(out, tier, wall, seed) {
  const [x0, z0, x1, z1, width, rise, importance] = wall;
  if (tier === 0 && importance === 2) return;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const steps = Math.ceil(length / [5.8, 2.5, 1.38, 0.96][tier]);
  const transverse = [-(z1 - z0) / length, (x1 - x0) / length];
  const trace = (t) => [mix(x0, x1, t), mix(z0, z1, t)];
  const end = (i) =>
    i === 0 || i === steps ? i / steps : (i + 0.18 * Math.sin((seed + i) * 1.92)) / steps;
  const across = (p, w) => p.map((x, i) => x + transverse[i] * w);
  for (let i = 0; i < steps; i++) {
    const n = seed + i * 11;
    const seam = tier > 1 ? 0.018 / length : 0;
    const a = trace(end(i) + (i ? seam : 0)),
      b = trace(end(i + 1) - (i < steps - 1 ? seam : 0));
    const half = width * (tier > 1 ? 0.5 + 0.025 * Math.sin(n * 1.44) : 0.5);
    const corners = [across(a, -half), across(b, -half), across(b, half), across(a, half)];
    const levels = corners.map(([x, z]) => grade(x, z));
    const high = levels.map((y, k) => y + rise * (0.87 + 0.12 * Math.sin(n * 1.38 + k * 0.73)));
    const low = levels.map((y) => y - 0.38);
    prism(
      out,
      'rubble',
      corners,
      low,
      high,
      tint(importance === 2 ? palette.footing : palette.rubble, n),
      tint(palette.crown, n, 0.15),
      tier > 1 ? 0.98 : 1,
    );
    if (tier < 2 || n % 5 > (tier === 2 ? 1 : 3)) continue;
    const [x, z] = across(trace((end(i) + end(i + 1)) / 2), half * 0.29 * Math.sin(n * 1.71));
    const crown = high.reduce((sum, y) => sum + y, 0) / 4 - grade(x, z);
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const long = Math.min(0.75, (length / steps) * 0.68),
      breadth = width * 0.57;
    stone(
      out,
      n % 3 === 0 ? 'ashlar' : 'rubble',
      x,
      z,
      alongX ? long : breadth,
      alongX ? breadth : long,
      crown - 0.15,
      crown + 0.06 + (n % 7) * 0.014,
      n,
      tint(palette.crown, n, 0.15),
    );
  }
}

function openRim(out, tier) {
  const { x, z, halfX, halfZ, radius, rise } = site.aperture;
  const count = [12, 16, 24, 32][tier];
  const base = grade(x, z) - 0.54;
  const ring = (i) => {
    const a = (2 * Math.PI * i) / count;
    const u = Math.cos(a),
      v = Math.sin(a);
    const stretch = Math.min(
      halfX / Math.max(Math.abs(u), 1e-7),
      halfZ / Math.max(Math.abs(v), 1e-7),
    );
    return {
      inner: [x + u * radius, z + v * radius],
      outer: [x + u * stretch, z + v * stretch],
      tip: grade(x, z) + rise + 0.039 * Math.sin((i % count) * 1.73),
    };
  };
  const at = (p, y) => point(p[0], y, p[1]);
  for (let i = 0; i < count; i++) {
    const a = ring(i),
      b = ring(i + 1),
      light = tint(palette.paleRim, i + 41, 0.18);
    quad4(
      out,
      'rubble',
      at(b.outer, base),
      at(a.outer, base),
      at(a.outer, a.tip),
      at(b.outer, b.tip),
      tint(palette.rubble, i + 16),
    );
    quad4(
      out,
      'rubble',
      at(a.inner, base),
      at(b.inner, base),
      at(b.inner, b.tip),
      at(a.inner, a.tip),
      tint(palette.throat, i + 30, 0.12),
    );
    quad4(
      out,
      'ashlar',
      at(a.outer, a.tip),
      at(a.inner, a.tip),
      at(b.inner, b.tip),
      at(b.outer, b.tip),
      light,
    );
  }
}

function build(out, tier) {
  for (const [i, wall] of site.walls.entries()) masonry(out, tier, wall, 59 + i * 19);
  for (const [i, [x, z, w, d, h]] of site.bases.entries()) {
    if (tier === 0 && i % 3) continue;
    stone(out, 'ashlar', x, z, w, d, -0.23, h, 23 + i * 41, palette.dressed);
  }
  openRim(out, tier);
  if (tier < 2) return;
  for (const [i, [x, z]] of site.fragments.entries()) {
    if (tier === 2 && i % 2) continue;
    stone(
      out,
      i % 4 ? 'rubble' : 'ashlar',
      x,
      z,
      0.42 + (i % 5) * 0.1,
      0.48 + (i % 3) * 0.11,
      -0.16,
      0.09 + (i % 4) * 0.045,
      219 + i * 7,
      i % 4 ? palette.rubble : palette.dressed,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;

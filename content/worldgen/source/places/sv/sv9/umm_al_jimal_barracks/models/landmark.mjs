import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../barracks-plan.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_basalt', roughness: 0.99 },
  broken: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  trim: { slot: 'trim', graph: 'stone_basalt', roughness: 0.96 },
};
const [X, Z] = plan.axis;
const map = (x, z) => [X[0] * x + Z[0] * z, X[1] * x + Z[1] * z];
const F = facade([0, 0], X);
const P = F.P;
const basalt = rgb('7b776a'),
  charcoal = rgb('69675e'),
  warm = rgb('8a7c63'),
  cap = rgb('777361'),
  rubble = rgb('7d7667'),
  deep = rgb('4b483e'),
  lighter = rgb('9f9270');
const mix = (a, b, t) => a + (b - a) * t;
const noise = (i, j, k = 0) =>
  ((((i * 643 + j * 293 + k * 443 + 187) % 1069) + 1069) % 1069) / 1068;
const shade = (c, t) => c.map((v) => v * t);
const profiles = [
  { height: 0, blocks: 0, broken: 0, spills: 0 },
  { height: 1, blocks: 0, broken: 1, spills: 1 },
  { height: 2, blocks: 1, broken: 2, spills: 2 },
  { height: 3, blocks: 2, broken: 3, spills: 3 },
];
const ground = (z) =>
  z < 0
    ? mix(plan.grades[0], plan.grades[1], (z + 26.78) / 26.78)
    : mix(plan.grades[1], plan.grades[2], z / 26.72);
const wall = (a, b) => {
  const f = wallFace(map(...a), map(...b));
  return { ...f, a, b };
};
const foundation = -1.35;

function patch(out, slot, f, u, v, y, Y, d, color, reverse = false) {
  const p = [f.P(u, y, d), f.P(v, y, d), f.P(v, Y, d), f.P(u, Y, d)];
  quad4(out, slot, ...(reverse ? p.reverse() : p), color);
}
function segment(out, f, u, v, y, Y, d, D, color = basalt, slot = 'ashlar') {
  fbox(out, slot, f, u, v, y, Y, d, D, color);
}

/** A broken basalt range with individually placed surviving upper courses and missing faces. */
function wallSection(out, a, b, width, height, cfg, index, options = {}) {
  const f = wall(a, b),
    L = f.length;
  const baseline = options.base ?? foundation;
  const color = options.color ?? (index % 4 === 0 ? warm : basalt);
  const depth = width / 2;
  const levels = Array.isArray(height) ? height : [height];
  const steps = cfg.height === 0 ? Math.min(2, levels.length) : levels.length;
  const heightAt = (i) =>
    levels[
      Math.min(
        levels.length - 1,
        cfg.height === 0 ? Math.round((i * (levels.length - 1)) / Math.max(steps - 1, 1)) : i,
      )
    ];
  const gaps = options.gaps ?? [];
  const edges = [
    ...new Set([
      0,
      L,
      ...Array.from({ length: steps - 1 }, (_, i) => (L * (i + 1)) / steps),
      ...gaps.flatMap(([u, v]) => [Math.max(0, u), Math.min(L, v)]),
    ]),
  ].sort((l, r) => l - r);
  for (let i = 1; i < edges.length; i++) {
    const u = edges[i - 1],
      v = edges[i];
    if (v - u < 0.015) continue;
    const mid = (u + v) / 2,
      Y = heightAt(Math.min(steps - 1, Math.floor((mid / L) * steps)));
    const cut = gaps.find(([a, b]) => mid > a && mid < b);
    const tone = shade(color, 0.94 + noise(i, index) * 0.1);
    if (cut) {
      const [, , y0, Y0] = cut;
      if (y0 > baseline + 0.015) segment(out, f, u, v, baseline, y0, -depth, depth, tone);
      if (Y0 < Y - 0.015) segment(out, f, u, v, Y0, Y, -depth, depth, tone);
      if (cfg.height && Y0 < Y - 0.015) {
        const d = 0.06,
          hi = Math.min(Y, Y0 + 0.23);
        segment(out, f, u - 0.07, v + 0.07, Y0, hi, -depth - d, depth + d, lighter, 'trim');
      }
    } else segment(out, f, u, v, baseline, Y, -depth, depth, tone);
    if (cfg.broken > 1 && levels.length > 1 && (i + index) % 2 === 0) {
      const stop = Math.min(v - 0.04, u + 0.64);
      if (stop > u + 0.1)
        segment(
          out,
          f,
          u + 0.05,
          stop,
          Y,
          Y + 0.12 + noise(i, index, 5) * 0.13,
          -depth + 0.09,
          depth - 0.05,
          cap,
          'broken',
        );
    }
  }
  if (!cfg.blocks || options.rough === false) return;
  const meanHigh = levels.reduce((s, v) => s + v, 0) / levels.length;
  const rows = Math.round((meanHigh + 0.2) / 0.39);
  const columns = Math.max(1, Math.ceil(L / (cfg.blocks === 1 ? 0.87 : 0.55)));
  for (const sign of [-1, 1]) {
    for (let i = 0; i < rows; i++) {
      if (cfg.blocks === 1 && i % 2 !== 0) continue;
      const y = ground(mix(a[1], b[1], (i % 2) * 0.18)) - 0.22 + i * 0.39,
        h = 0.354;
      for (let j = 0; j < columns; j++) {
        if (cfg.blocks === 1 && j % 2 !== 0) continue;
        const u = (L * (j + (i % 2 === 0 ? 0.11 : 0.02))) / columns;
        const v = Math.min(L - 0.01, u + (L / columns) * (0.78 + noise(j, i, index) * 0.18));
        if (v - u < 0.07) continue;
        const mid = (u + v) / 2,
          top = heightAt(Math.min(steps - 1, Math.floor((mid / L) * steps)));
        if (y + h > top - 0.06) continue;
        if (gaps.some(([a, b, low, high]) => v > a && u < b && y + h > low && y < high)) continue;
        patch(
          out,
          'ashlar',
          f,
          u,
          v,
          y,
          y + h,
          sign * (depth + 0.007 + noise(j, index, i) * 0.028),
          shade(color, 0.83 + noise(j, i, index + 55) * 0.3),
          sign < 0,
        );
      }
    }
  }
}

function perimeter(out, cfg) {
  wallSection(
    out,
    [-15.05, -26.14],
    [15.08, -26.14],
    1.25,
    [3.2, 3.76, 3.42, 3.84, 3.14, 2.61],
    cfg,
    1,
  );
  wallSection(
    out,
    [-15.13, 26.09],
    [15.18, 26.09],
    1.28,
    [2.45, 2.5, 2.39, 2.91, 3.4, 3.1],
    cfg,
    2,
    { gaps: [[1.55, 3.24, -0.6, 1.52]] },
  );
  wallSection(
    out,
    [-15.13, 26.09],
    [-15.15, -26.14],
    1.27,
    [2.39, 2.86, 3.18, 2.91, 3.56, 4.11, 3.51, 2.77, 3.26],
    cfg,
    3,
  );
  wallSection(out, [15.11, -26.14], [15.14, -7.87], 1.15, [4.3, 4.01, 3.36, 3.15], cfg, 4, {
    color: warm,
  });
  wallSection(out, [15.15, -4.46], [15.17, -0.22], 1.1, [3.76, 3.15, 2.86], cfg, 5, {
    color: warm,
  });
  wallSection(out, [15.15, -0.22], [15.26, 13.22], 1.08, [2.83, 2.98, 3.16, 2.87], cfg, 6, {
    gaps: [[5.6, 7.12, -0.2, 1.82]],
  });
  wallSection(out, [15.27, 13.22], [15.26, 26.09], 1.2, [4.18, 5.92, 6.62, 5.42, 3.76], cfg, 7);
  if (cfg.height >= 1) {
    const gateway = wall([15.15, -7.87], [15.15, -4.46]);
    segment(out, gateway, -0.36, 0.36, -0.9, 3.35, -0.68, 0.66, warm);
    segment(
      out,
      gateway,
      gateway.length - 0.38,
      gateway.length + 0.31,
      -0.9,
      3.62,
      -0.68,
      0.66,
      basalt,
    );
  }
}

const partitions = [
  [[-14.6, -18.0], [-6.23, -18.0], 0.89, [2.46, 1.66, 1.02], []],
  [[-14.6, -8.51], [-7.43, -8.51], 1.07, [3.22, 2.26, 2.09], [[3.55, 4.78, -0.33, 1.51]]],
  [[-14.61, 1.13], [-7.51, 1.13], 1.0, [3.61, 3.74, 3.12], [[1.87, 3.19, -0.16, 1.69]]],
  [[-14.61, 9.25], [-8.13, 9.25], 0.81, [2.58, 1.98, 1.33], []],
  [[-14.6, 18.31], [-5.87, 18.31], 0.87, [2.77, 2.02, 1.38], [[4.33, 5.53, -0.38, 1.08]]],
  [
    [-7.42, -25.5],
    [-7.44, -8.51],
    1.02,
    [2.66, 2.48, 2.94, 3.44],
    [
      [4.01, 5.31, -0.6, 1.4],
      [10.58, 11.85, -0.1, 1.57],
    ],
  ],
  [[-7.52, 1.13], [-7.95, 24.85], 0.91, [3.13, 2.37, 1.77, 1.38, 2.77], [[3.7, 4.76, -0.25, 1.47]]],
  [[-6.1, -25.55], [-6.1, -20.04], 0.87, [1.77, 2.0], []],
  [[3.87, -25.59], [3.87, -20.99], 0.87, [2.24, 1.64], []],
  [[14.41, -17.56], [8.82, -17.56], 0.85, [2.35, 1.79], []],
  [[14.5, -11.05], [9.28, -11.05], 0.88, [2.18, 1.39], []],
  [[14.52, 3.19], [8.95, 3.19], 0.91, [2.86, 2.12], []],
  [[14.54, 11.9], [8.13, 11.9], 1.02, [3.04, 2.46, 2.12], [[3.3, 4.47, -0.22, 1.51]]],
  [[8.38, -24.83], [8.89, -9.05], 0.93, [3.07, 2.22, 1.65, 2.38], [[5.25, 6.7, -0.3, 1.65]]],
  [[8.92, 0.34], [8.31, 14.64], 1.06, [1.14, 1.74, 2.54, 2.84], [[8.66, 9.72, -0.23, 1.35]]],
  [[7.24, 16.46], [-0.75, 16.46], 1.17, [5.01, 4.71, 3.3, 2.02], [[4.7, 6.03, -0.39, 1.64]]],
  [[-0.72, 16.45], [-0.72, 25.51], 1.03, [3.57, 2.82, 2.41], [[4.22, 5.8, -0.37, 1.67]]],
  [[-6.29, 20.4], [-6.29, 25.45], 0.77, [1.9, 2.33], []],
  [[6.22, 23.5], [6.22, 25.57], 0.83, [4.17, 3.61], []],
];
function ranges(out, cfg) {
  const step = cfg.height === 0 ? 3 : 1;
  for (let i = 0; i < partitions.length; i += step) {
    const [a, b, width, h, gaps] = partitions[i];
    wallSection(out, a, b, width, h, cfg, 15 + i, { gaps });
  }
}

/** South tower, with actual voids at the lit lintels and an open upper room. */
function tower(out, cfg) {
  const west = 7.1,
    east = 13.34,
    back = 16.47,
    front = 23.29,
    p = [west, back];
  wallSection(out, p, [east, back], 1.09, [10.86, 11.24, 11.47], cfg, 39, {
    gaps: [
      [0.93, 2.62, 0.56, 2.54],
      [3.31, 4.06, 5.25, 6.12],
      [2.82, 3.42, 9.14, 9.95],
    ],
    color: warm,
  });
  wallSection(out, [east, back], [east, front], 1.02, [11.45, 11.66, 10.33, 10.45], cfg, 40, {
    gaps: [
      [2.46, 3.56, 2.57, 4.57],
      [1.51, 2.21, 6.32, 6.93],
      [4.44, 5.49, 8.58, 9.37],
    ],
    color: basalt,
  });
  wallSection(out, [east, front], [west, front], 1.08, [10.58, 10.61, 11.74, 11.22], cfg, 41, {
    gaps: [
      [2.7, 4.0, 5.23, 6.72],
      [2.05, 3.26, 9.08, 9.73],
    ],
    color: charcoal,
  });
  wallSection(out, [west, front], p, 1.09, [11.23, 11.36, 10.86], cfg, 42, {
    gaps: [
      [2.58, 3.57, 0.38, 2.37],
      [1.37, 2.17, 5.7, 6.59],
    ],
    color: charcoal,
  });
  const corbel = wall([east, back], [east, front]);
  if (cfg.height) {
    segment(out, corbel, 3.89, 5.62, 8.28, 8.56, 0.39, 1.26, lighter, 'trim');
    for (let i = 0; i < 3; i++)
      segment(out, corbel, 4.04 + i * 0.53, 4.19 + i * 0.53, 7.94, 8.38, 0.4, 0.92, cap, 'trim');
  }
  if (cfg.height > 1) {
    const lower = wall([west, front], p);
    segment(out, lower, 2.38, 3.91, 4.02, 4.25, 0.43, 0.87, cap, 'trim');
    for (let i = 0; i < 2; i++)
      segment(
        out,
        lower,
        2.61 + i * 0.75,
        2.82 + i * 0.75,
        3.71,
        4.17,
        0.42,
        0.79,
        lighter,
        'trim',
      );
  }
  const range = [
    [-13.89, -5.51],
    [-9.14, -5.51],
    [-9.14, -0.94],
    [-13.89, -0.94],
  ];
  for (let i = 0; i < 4; i++) {
    wallSection(out, range[i], range[(i + 1) % 4], 0.87, [4.83, 5.37, 4.13], cfg, 60 + i, {
      rough: cfg.height > 1,
    });
  }
}

function fallenStone(out, x, z, w, l, H, index) {
  const angle = noise(index, 2) * 5.2,
    s = Math.sin(angle),
    c = Math.cos(angle);
  const y = ground(z) - 0.15;
  const a = (xx, yy, zz) => P(x + xx * c - zz * s, y + yy, z + xx * s + zz * c);
  const base = [
    [-w, -l],
    [w, -l],
    [w, l],
    [-w, l],
  ];
  const rim = base.map(([u, v], i) =>
    a(u * (0.72 + 0.17 * noise(i, index, 5)), H * (0.67 + noise(i, index, 4) * 0.31), v * 0.78),
  );
  const low = base.map(([u, v]) => a(u, 0, v));
  const color = shade(rubble, 0.82 + noise(index, 9) * 0.29);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'broken', low[j], low[i], rim[i], rim[j], color);
  }
  tri(out, 'broken', rim[0], rim[2], rim[1], color);
  tri(out, 'broken', rim[0], rim[3], rim[2], shade(color, 1.08));
}

function collapse(out, cfg) {
  if (!cfg.spills) return;
  const positions = [
    [-11.2, -17.5, 2.6, 1.94],
    [11.8, -20.4, 2.2, 2.3],
    [-10.4, 10.4, 1.81, 2.69],
    [9.0, 15.41, 2.3, 2.15],
    [-11.6, 22.9, 2.68, 2.08],
    [12.03, 23.36, 1.84, 1.85],
  ];
  const total = cfg.spills === 1 ? 5 : cfg.spills === 2 ? 17 : 35;
  for (const [i, [cx, cz, dx, dz]] of positions.entries())
    for (let j = 0; j < total; j++) {
      const x = cx + dx * (noise(j, i, 5) * 2 - 1),
        z = cz + dz * (noise(j, i, 7) * 2 - 1);
      fallenStone(
        out,
        x,
        z,
        0.15 + noise(j, i) * 0.42,
        0.14 + noise(j, i, 4) * 0.3,
        0.12 + noise(j, i, 3) * 0.53,
        i * 40 + j,
      );
    }
}

function build(out, cfg) {
  perimeter(out, cfg);
  ranges(out, cfg);
  tower(out, cfg);
  collapse(out, cfg);
}
export const buildSkyline = (out) => build(out, profiles[0]);
export const buildDistrict = (out) => build(out, profiles[1]);
export const buildStreet = (out) => build(out, profiles[2]);
export const buildCloseup = (out) => build(out, profiles[3]);
export const buildMaster = buildCloseup;

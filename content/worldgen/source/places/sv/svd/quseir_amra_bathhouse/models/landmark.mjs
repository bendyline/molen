import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../bathhouse-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  broken: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.98 },
  sill: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  fill: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
};
const [X, Z] = plan.axis;
const F = facade([0, 0], X);
const P = F.P;
const c = rgb('c9a580'),
  light = rgb('dbc09a'),
  rose = rgb('bb9877'),
  dry = rgb('cdb08e'),
  inside = rgb('504139'),
  soil = rgb('a99073');
const mix = (a, b, t) => a + (b - a) * t;
const noise = (i, j, k = 0) => ((((i * 577 + j * 397 + k * 241 + 83) % 1051) + 1051) % 1051) / 1050;
const tint = (x, k) => x.map((v) => v * k);
const cfgs = [
  { arc: 6, round: 9, detail: 0 },
  { arc: 12, round: 16, detail: 1 },
  { arc: 19, round: 24, detail: 2 },
  { arc: 30, round: 38, detail: 3 },
];

function box(out, material, a, b, y, Y, d, D, color, bottom = false) {
  fbox(out, material, F, a, b, y, Y, d, D, color, { bottom });
}
function face(out, material, w, y, Y, z, color) {
  const [a, b] = w;
  quad4(out, material, P(a, y, z), P(b, y, z), P(b, Y, z), P(a, Y, z), color);
}
function facing(out, material, points, color, towardSouth = true) {
  const p = points.map(([x, y, z]) => P(x, y, z));
  tri(out, material, ...(towardSouth ? p : [p[0], p[2], p[1]]), color);
}

/** Plaster vaults lean on their original limestone bays, each with its own camber. */
function barrel(out, left, right, near, far, spring, rise, n, color = light, ends = true) {
  const mid = (left + right) * 0.5,
    half = (right - left) * 0.5;
  const row = (i, z) => {
    const a = (i / n) * Math.PI;
    return [mid - half * Math.cos(a), spring + rise * Math.sin(a), z];
  };
  for (let i = 0; i < n; i++) {
    const a = row(i, near),
      b = row(i + 1, near),
      d = row(i, far),
      e = row(i + 1, far);
    quad4(out, 'roof', P(...a), P(...d), P(...e), P(...b), tint(color, 0.98 + noise(i, 3) * 0.04));
    if (ends) {
      facing(out, 'stone', [[mid, spring, far], e, d], c, true);
      facing(out, 'stone', [[mid, spring, near], b, a], c, false);
    }
  }
}

/** Rectangular high openings cut through the gable rather than painted on it. */
function upperWall(out, left, right, z, from, to, windowBottom, windowTop, w, dir, cfg) {
  const mid = (left + right) * 0.5,
    a = mid - w / 2,
    b = mid + w / 2;
  const d = dir * 0.3;
  const y0 = Math.min(z, z - d),
    y1 = Math.max(z, z - d);
  const segment = (l, r, h, H, material = 'stone', col = c) =>
    box(out, material, l, r, h, H, y0, y1, col);
  segment(left, a, from, to);
  segment(b, right, from, to);
  segment(a, b, from, windowBottom);
  segment(a, b, windowTop, to);
  box(out, 'broken', a, b, windowBottom, windowTop, y0 - dir * 0.75, y1 - dir * 0.75, inside);
  if (cfg.detail > 0) {
    box(
      out,
      'sill',
      a - 0.08,
      b + 0.08,
      windowBottom - 0.08,
      windowBottom,
      y0 - 0.075,
      y1 + 0.075,
      light,
    );
    box(out, 'sill', a - 0.03, b + 0.03, windowTop, windowTop + 0.09, y0 - 0.045, y1 + 0.045, dry);
  }
}

function entry(out, cfg) {
  const a = -0.74,
    b = 0.74,
    z = -7.286,
    inner = z + 0.72,
    y0 = 0.04,
    spring = 2.04,
    rise = 0.66;
  const point = (i) => {
    const t = (i / cfg.arc) * Math.PI;
    return [-0.74 * Math.cos(t), spring + rise * Math.sin(t)];
  };
  const top = 3.59;
  box(out, 'stone', -1.765, a, -0.44, top, z, inner, c);
  box(out, 'stone', b, 1.765, -0.44, top, z, inner, c);
  for (let i = 0; i < cfg.arc; i++) {
    const [x, y] = point(i),
      [u, h] = point(i + 1);
    quad4(out, 'stone', P(u, h, z), P(x, y, z), P(x, top, z), P(u, top, z), c);
    quad4(out, 'stone', P(x, y, z), P(u, h, z), P(u, h, inner), P(x, y, inner), tint(dry, 0.83));
    if (cfg.detail) {
      const rx = x * 1.24,
        ru = u * 1.24,
        hy = spring + (y - spring) * 1.3 + 0.07,
        hu = spring + (h - spring) * 1.3 + 0.07;
      const e = z - 0.018 - noise(i, 7) * 0.012;
      quad4(
        out,
        'sill',
        P(u, h, e),
        P(x, y, e),
        P(rx, hy, e),
        P(ru, hu, e),
        tint(light, 0.86 + noise(i, 6) * 0.14),
      );
    }
  }
  box(out, 'broken', a + 0.04, b - 0.04, y0, 3.1, -4.94, -4.78, inside);
  for (let i = 0; i < (cfg.detail ? 3 : 1); i++) {
    const count = cfg.detail ? 3 : 1,
      h = 0.02 + i * 0.12;
    box(out, 'sill', a - 0.15, b + 0.15, -0.13, h, -7.52 + 0.18 * i, -6.72, dry);
  }
}

function layerMarks(out, cfg) {
  if (cfg.detail < 2) return;
  for (const side of [-1, 1]) {
    for (let i = 0; i < (cfg.detail === 3 ? 17 : 8); i++) {
      const z = mix(-6.6, 3.38, noise(i, side, 3)),
        y = 0.27 + noise(i, side, 5) * 2.99;
      const xm = side * (5.321 + 0.012 * noise(i, side));
      const dz = 0.08 + 0.21 * noise(i, side, 6),
        h = 0.038 + 0.076 * noise(i, side, 7);
      const a = P(xm, y, z),
        b = P(xm, y + h, z - 0.065),
        d = P(xm, y + 0.02, z - dz);
      tri(
        out,
        'broken',
        ...(side > 0 ? [b, a, d] : [a, b, d]),
        tint(dry, 0.82 + noise(i, side, 8) * 0.22),
      );
    }
  }
}

function hall(out, cfg) {
  const lo = -5.3118,
    hi = 5.3118,
    near = -7.286,
    far = 3.79,
    floor = -0.43,
    spring = 4.97;
  box(out, 'fill', lo, hi, floor, 0.035, near + 0.02, 7.27, soil);
  for (const [i, [left, right, rise]] of [
    [lo, -1.765, 1.39],
    [-1.765, 1.765, 1.48],
    [1.765, hi, 1.44],
  ].entries()) {
    if (i !== 1) box(out, 'stone', left, right, floor, 3.59, near, near + 0.73, c);
    upperWall(out, left, right, near, 3.59, 4.97, 3.99, 4.63, 0.54, -1, cfg);
    upperWall(out, left, right, far, 2.86, 4.97, 3.95, 4.57, 0.56, 1, cfg);
    box(out, 'stone', left, right, floor, 2.86, far - 0.72, far, c);
    barrel(out, left, right, near, far, spring, rise, cfg.arc, light);
  }
  entry(out, cfg);
  box(out, 'stone', lo, lo + 0.71, floor, 4.97, near, far, c);
  for (const [z, Z0] of [
    [near, -5.08],
    [-4.58, -1.21],
    [-0.69, far],
  ])
    box(out, 'stone', hi - 0.71, hi, floor, 4.97, z, Z0, c);
  for (const [z, Z0] of [
    [-5.08, -4.58],
    [-1.21, -0.69],
  ]) {
    box(out, 'stone', hi - 0.71, hi, floor, 2.82, z, Z0, c);
    box(out, 'stone', hi - 0.71, hi, 3.45, 4.97, z, Z0, c);
    box(out, 'broken', hi - 1.02, hi - 0.91, 2.81, 3.47, z, Z0, inside);
  }
  layerMarks(out, cfg);
}

function arcProfile(out, x, z, rX, rZ, base, top, depth, cfg) {
  const n = cfg.arc;
  const wall = (i, y) => {
    const a = (i / n) * Math.PI;
    return P(x - rX * Math.cos(a), y, z + rZ * Math.sin(a));
  };
  for (let i = 0; i < n; i++) {
    quad4(
      out,
      'stone',
      wall(i, base),
      wall(i + 1, base),
      wall(i + 1, top),
      wall(i, top),
      tint(c, 0.95 + noise(i, 4) * 0.09),
    );
    for (let k = 0; k < (cfg.detail >= 2 ? 4 : 2); k++) {
      const rows = cfg.detail >= 2 ? 4 : 2;
      const make = (j, l) => {
        const t = l / rows,
          a = (j / n) * Math.PI;
        return P(
          x - rX * Math.cos(a) * Math.cos(t * Math.PI * 0.5),
          top + depth * Math.sin(t * Math.PI * 0.5),
          z + rZ * Math.sin(a) * Math.cos(t * Math.PI * 0.5),
        );
      };
      if (k === rows - 1) tri(out, 'roof', make(i, k), make(i + 1, k), make(i, k + 1), dry);
      else quad4(out, 'roof', make(i, k), make(i + 1, k), make(i + 1, k + 1), make(i, k + 1), dry);
    }
  }
}

function lowerRooms(out, cfg) {
  box(out, 'stone', -5.292, 5.282, -0.42, 2.18, 3.59, 5.49, c);
  box(out, 'stone', -1.666, 1.66, -0.42, 2.46, 4.2, 7.15, rose);
  barrel(out, -1.666, 1.66, 4.18, 7.15, 2.46, 1.21, cfg.arc, dry);
  arcProfile(out, -3.548, 5.47, 1.74, 1.8, -0.43, 2.18, 0.95, cfg);
  arcProfile(out, 3.518, 5.47, 1.76, 1.8, -0.43, 2.18, 1.01, cfg);
}

function dome(out, cx, cz, r, a, b, cfg) {
  const ring = (i, j) => {
    const phi = (j * Math.PI) / 2 / b,
      alpha = (i / a) * Math.PI * 2;
    return P(
      cx + r * Math.cos(alpha) * Math.cos(phi),
      2.92 + 1.55 * Math.sin(phi),
      cz + r * Math.sin(alpha) * Math.cos(phi),
    );
  };
  for (let j = 0; j < b; j++)
    for (let i = 0; i < a; i++) {
      const k = (i + 1) % a;
      if (j === b - 1) tri(out, 'roof', ring(i, j), ring(i, j + 1), ring(k, j), light);
      else
        quad4(
          out,
          'roof',
          ring(i, j),
          ring(i, j + 1),
          ring(k, j + 1),
          ring(k, j),
          tint(dry, 0.97 + noise(i, j) * 0.063),
        );
    }
  if (cfg.detail === 0) return;
  // The photograph shows dark vent openings, with shallow stone surrounds.
  for (const [dx, dz] of [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]) {
    const edge = 0.11,
      point = (u, y, d) => P(cx + dx * d - dz * u, y, cz + dz * d + dx * u);
    const d = r * 0.986,
      d1 = r * 0.994;
    const face = [
      point(edge, 2.97, d),
      point(-edge, 2.97, d),
      point(-edge, 3.36, d),
      point(0, 3.46, d),
      point(edge, 3.36, d),
    ];
    tri(out, 'broken', face[0], face[1], face[2], inside);
    tri(out, 'broken', face[0], face[2], face[3], inside);
    tri(out, 'broken', face[0], face[3], face[4], inside);
    for (const side of [-1, 1])
      quad4(
        out,
        'sill',
        point(edge * side, 2.97, d1),
        point((edge + 0.04) * side, 2.97, d1),
        point((edge + 0.03) * side, 3.35, d1),
        point(edge * side, 3.35, d1),
        tint(light, 0.84),
      );
  }
}

function baths(out, cfg) {
  box(out, 'fill', 5.18, 11.92, -0.44, 0.04, -5.14, 3.86, soil);
  box(out, 'stone', 5.18, 8.1, -0.43, 2.39, -5.16, -1.73, c);
  barrel(out, 5.2, 8.1, -5.16, -1.72, 2.39, 1.02, cfg.arc, light);
  box(out, 'stone', 5.17, 8.52, -0.43, 2.39, -1.75, 1.94, c);
  barrel(out, 5.2, 8.51, -1.75, 1.95, 2.39, 0.84, cfg.arc, dry);
  box(out, 'stone', 8.04, 11.74, -0.43, 2.93, -1.05, 2.88, rose);
  dome(out, 9.91, 0.91, 1.62, cfg.round, cfg.detail > 1 ? 8 : cfg.detail ? 5 : 3, cfg);
  box(out, 'stone', 8.14, 11.7, -0.43, 1.72, 2.88, 4.03, c);
  arcProfile(out, 9.89, 4.02, 1.77, 1.1, -0.43, 1.72, 0.65, cfg);
  if (cfg.detail === 0) return;
  box(out, 'sill', 8.07, 11.73, 2.73, 2.93, -1.11, 2.92, dry);
  box(out, 'sill', 5.28, 7.98, 2.29, 2.39, -5.26, -5.15, dry);
  const length = cfg.detail === 3 ? 13 : 6;
  for (let i = 0; i < length; i++) {
    const x = 8.05 + i * (3.69 / length),
      w = 0.27 + noise(i, 2) * 0.04;
    const y = 1.87 + noise(i, 2, 1) * 0.13;
    box(out, 'broken', x, x + w, 1.62, y, 2.91, 3.12, tint(dry, 0.91 + noise(i, 7) * 0.12));
  }
}

function build(out, cfg) {
  hall(out, cfg);
  lowerRooms(out, cfg);
  baths(out, cfg);
}
export const buildSkyline = (out) => build(out, cfgs[0]);
export const buildDistrict = (out) => build(out, cfgs[1]);
export const buildStreet = (out) => build(out, cfgs[2]);
export const buildCloseup = (out) => build(out, cfgs[3]);
export const buildMaster = buildCloseup;

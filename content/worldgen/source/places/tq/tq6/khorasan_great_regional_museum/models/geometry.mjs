/** Compact pale stone museum, angular flanks and a fluted high drum. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89, metallic: 0 },
  wood: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.14 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.8, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6f7976',
    name: 'Recessed stone facade glazing',
    roughness: 0.44,
    metallic: 0.14,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#4f5854',
    name: 'Entrance glazing',
    roughness: 0.54,
    metallic: 0.13,
  },
};
const stone = [0.59, 0.58, 0.53],
  light = [0.73, 0.73, 0.66],
  mid = [0.63, 0.64, 0.59],
  dark = [0.38, 0.44, 0.43];
const facade = [
  [0.68, 0.69, 0.64],
  [0.72, 0.72, 0.66],
  [0.67, 0.67, 0.61],
  [0.63, 0.65, 0.6],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function drum(out, tier) {
  const n = tier === 2 ? 48 : tier === 1 ? 32 : 16;
  const point = (theta, r, y) => [r * Math.cos(theta), y, -2 + r * Math.sin(theta)];
  const yLow = 22.1,
    yHigh = 46.3;
  const lo = radialRing(yLow, 13.43, 13.43, n, [0, -2]);
  const top = radialRing(yHigh, 13.07, 13.07, n, [0, -2]);
  loft(out, 'wall', [lo, top], mid, { cap: false });
  for (let i = 0; i < n; i++) {
    const t = (-2 * Math.PI * i) / n,
      b = t - (2 * Math.PI) / n;
    const center = (t + b) / 2,
      step = (t - b) / 2,
      m = 0.43 * step;
    const a = center + m,
      c = center - m;
    const flareLow = 12.2,
      flareHigh = 45.46;
    if (i % 2 === 0 || tier !== 0) {
      face(
        out,
        'wall',
        [
          point(t, 13.48, flareLow),
          point(b, 13.48, flareLow),
          point(b, 13.31, flareHigh),
          point(t, 13.31, flareHigh),
        ],
        facade[(i * 3) % facade.length],
      );
    }
    if (tier === 0 && i % 2 === 0) continue;
    const outerLow = 14.08,
      outerHigh = 13.58;
    const bottom = [point(a, outerLow, flareLow), point(c, outerLow, flareLow)];
    const ridge = [point(a, outerHigh, flareHigh), point(c, outerHigh, flareHigh)];
    face(out, 'trim', [bottom[0], bottom[1], ridge[1], ridge[0]], light);
    face(
      out,
      'trim',
      [point(t, 13.51, flareLow), bottom[0], ridge[0], point(t, 13.34, flareHigh)],
      mid,
    );
    face(
      out,
      'trim',
      [bottom[1], point(b, 13.51, flareLow), point(b, 13.34, flareHigh), ridge[1]],
      mid,
    );
    if (tier !== 0 && i % 4 === 0) {
      const r = 13.52;
      const low = point(t - 0.09 * step, r, 26.7),
        right = point(t - 0.43 * step, r, 26.7);
      const high = point(t - 0.09 * step, r, 40.35),
        other = point(t - 0.43 * step, r, 40.35);
      face(out, 'glass', [low, right, other, high], dark);
    }
  }
  loft(
    out,
    'roof',
    [radialRing(45.48, 13.78, 13.78, n, [0, -2]), radialRing(46.4, 13.78, 13.78, n, [0, -2])],
    light,
  );
  loft(
    out,
    'roof',
    [radialRing(46.32, 12.2, 12.2, n, [0, -2]), radialRing(47.2, 11.7, 11.7, n, [0, -2])],
    mid,
  );
}
function body(out, tier) {
  loft(
    out,
    'base',
    [chamferedRectangle(0, 0, 0, 60, 52, 7), chamferedRectangle(0, 1.42, 0, 59.4, 51.5, 7)],
    stone,
  );
  loft(
    out,
    'wall',
    [chamferedRectangle(0, 1.42, 0, 48, 40, 5.0), chamferedRectangle(0, 23.31, 0, 41.7, 37.0, 5.5)],
    light,
  );
  for (const side of [-1, 1]) {
    const x = side * 20.4;
    loft(
      out,
      'wall',
      [
        chamferedRectangle(x, 1.42, 0, 20, 39, 4.6),
        chamferedRectangle(x - 2.35 * side, 17.4, -1.0, 17.3, 31.4, 3.2),
      ],
      facade[1],
    );
    loft(
      out,
      'roof',
      [
        chamferedRectangle(x - 2.35 * side, 17.39, -1, 17.37, 31.5, 3.3),
        chamferedRectangle(x - 2.65 * side, 17.91, -1, 15.81, 29.65, 3),
      ],
      mid,
    );
    for (let i = 0; i < (tier === 2 ? 10 : tier === 1 ? 6 : 3); i++) {
      const div = tier === 2 ? 10 : tier === 1 ? 6 : 3,
        z = -15.1 + ((i + 0.5) * 30.4) / div;
      const a = [x + side * 10.04, 4.15, z - 0.29],
        b = [x + side * 10.06, 4.15, z + 0.29];
      const c = [x + side * 7.95, 13.38, z + 0.29],
        d = [x + side * 7.95, 13.38, z - 0.29];
      face(out, 'glass', side === 1 ? [b, a, d, c] : [a, b, c, d], dark);
    }
  }
  for (const [x, w] of [
    [-12.1, 7.5],
    [12.1, 7.5],
  ]) {
    const y = 3.6;
    box(out, 'glass', [x - w / 2, y, 19.63], [x + w / 2, 16.14, 19.91], dark);
    if (tier !== 0)
      for (let i = 0; i < 5; i++) {
        const xx = x - w / 2 + (i * w) / 4;
        beam(out, 'trim', [xx, 4.3, 20.01], [xx * 0.95, 16.0, 19.22], 0.24, 0.41, light);
      }
  }
  box(out, 'wall', [-8.45, 1.38, 19.2], [8.45, 9.03, 22.21], mid);
  box(out, 'door', [-7, 2.8, 22.18], [7, 7.36, 22.46], dark);
  box(out, 'roof', [-9.34, 8.72, 20.5], [9.34, 9.42, 24.49], mid);
  const ramp = [
    [2.2, 1.42, 21.9],
    [22.7, 0.18, 39.9],
    [17.7, 0.16, 44.7],
    [-2.2, 1.41, 26.7],
  ];
  face(out, 'base', [...ramp].reverse(), stone);
  if (tier === 0) return;
  for (const [a, b] of [
    [ramp[0], ramp[1]],
    [ramp[3], ramp[2]],
  ]) {
    const top = (p, offset = 1.03) => [p[0], p[1] + offset, p[2]];
    beamPath(out, 'wood', [top(a), top(b)], 0.145, 0.14, dark);
    for (let i = 0; i <= 7; i++) {
      const p = a.map((v, k) => v + ((b[k] - v) * i) / 7);
      beam(out, 'wood', p, top(p), 0.078, 0.082, dark);
    }
  }
}
export const buildModel = (out) => {
  body(out, 2);
  drum(out, 2);
};
export const buildDistrict = (out) => {
  body(out, 1);
  drum(out, 1);
};
export const buildSkyline = (out) => {
  body(out, 0);
  drum(out, 0);
};

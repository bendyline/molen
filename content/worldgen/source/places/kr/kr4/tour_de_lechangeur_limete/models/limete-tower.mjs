/** Present-day concrete tower at the center of the Limete interchange. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  body: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.88 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.84 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.58 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.21, roughness: 0.6 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.91 },
};
const body = rgb('bbb3a1');
const stone = rgb('a69a87');
const lower = rgb('a49785');
const shadow = rgb('4e5550');
const honey = rgb('bc9f65');
const lip = rgb('c6b69b');
const silver = rgb('777e77');

function ring(out, slot, center, rows, sides, tint, close = true) {
  loft(
    out,
    slot,
    rows.map(([y, r]) => radialRing(y, r, r, sides, center)),
    tint,
    { cap: close },
  );
}

function shafts(out, detail) {
  const spacing = 3.0;
  for (const x of [-spacing, spacing]) {
    for (const z of [-spacing, spacing]) {
      ring(
        out,
        'body',
        [x, z],
        [
          [3.1, 2.73],
          [10.6, 2.4],
          [111.5, 1.94],
          [134, 1.87],
        ],
        detail.shaft,
        body,
      );
      if (detail.level === 0) continue;
      for (const y of [17.8, 38.4, 59, 79.6, 100.2, 119.8])
        ring(
          out,
          'body',
          [x, z],
          [
            [y, 2.02],
            [y + 0.17, 2.02],
          ],
          detail.shaft,
          lip,
          false,
        );
    }
  }
  for (const y of detail.ties) {
    box(out, 'body', [-3.4, y, -1.83], [3.4, y + 0.79, 1.83], lower);
    if (detail.level > 1) box(out, 'metal', [-2.4, y + 0.8, -1.93], [2.4, y + 0.93, -1.83], silver);
  }
}

function crown(out, detail) {
  ring(
    out,
    'body',
    [0, 0],
    [
      [122.5, 5.05],
      [128.7, 7.55],
      [135.7, 7.72],
    ],
    detail.crown,
    body,
  );
  ring(
    out,
    'shade',
    [0, 0],
    [
      [135.64, 6.8],
      [140.1, 6.8],
    ],
    detail.crown,
    shadow,
  );
  ring(
    out,
    'body',
    [0, 0],
    [
      [140.08, 7.18],
      [141.04, 7.18],
    ],
    detail.crown,
    lip,
  );
  for (const angle of [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
    const center = [Math.cos(angle) * 7.03, Math.sin(angle) * 7.03];
    ring(
      out,
      'body',
      center,
      [
        [128.7, 2.13],
        [131.8, 3.19],
        [136.57, 3.52],
      ],
      detail.crown,
      body,
    );
    ring(
      out,
      'metal',
      center,
      [
        [136.52, 3.61],
        [137.15, 3.63],
        [139.44, 3.59],
      ],
      detail.crown,
      honey,
    );
    ring(
      out,
      'shade',
      center,
      [
        [139.42, 3.5],
        [142.97, 3.5],
      ],
      detail.crown,
      shadow,
    );
    ring(
      out,
      'body',
      center,
      [
        [142.95, 3.67],
        [143.72, 3.68],
        [144.08, 3.51],
      ],
      detail.crown,
      lip,
    );
    if (detail.level < 2) continue;
    for (let k = 0; k < detail.crown; k += 2) {
      const a = (Math.PI * 2 * k) / detail.crown;
      const p = [center[0] + 3.52 * Math.cos(a), center[1] + 3.52 * Math.sin(a)];
      tube(out, 'metal', [p[0], 139.47, p[1]], [p[0], 142.98, p[1]], 0.065, lip, 4);
    }
  }
  ring(
    out,
    'body',
    [0, 0],
    [
      [140.9, 3.34],
      [145.42, 3.09],
    ],
    detail.crown,
    body,
  );
  tube(out, 'metal', [0, 145.39, 0], [0, 150, 0], 0.14, silver, 6);
  if (detail.level === 0) return;
  for (const [a, b] of [
    [-1, 1],
    [1, -1],
  ]) {
    tube(out, 'metal', [a * 2.04, 144.97, b * 1.3], [a * 2.04, 147.9, b * 1.3], 0.086, silver, 6);
  }
}

function walkway(out, detail) {
  const n = detail.ramp;
  const a0 = -0.44;
  const a1 = 1.28;
  const cx = -31;
  const cz = 14;
  const radius = 32.8;
  function p(k, r, y) {
    const a = a0 + ((a1 - a0) * k) / n;
    return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
  }
  function face(slot, points, tint) {
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    const low = 4.15 * (1 - i / n) + 0.29;
    const next = 4.15 * (1 - j / n) + 0.29;
    const ir = radius - 2;
    const or = radius + 2;
    face('base', [p(i, ir, low), p(j, ir, next), p(j, or, next), p(i, or, low)], stone);
    face(
      'body',
      [p(i, or, low - 0.29), p(i, or, low), p(j, or, next), p(j, or, next - 0.29)],
      body,
    );
    face(
      'body',
      [p(i, ir, low - 0.29), p(j, ir, next - 0.29), p(j, ir, next), p(i, ir, low)],
      body,
    );
    if (i % detail.column === 0) {
      const [x, y, z] = p(i, radius, low - 0.28);
      if (y > 0.42)
        ring(
          out,
          'body',
          [x, z],
          [
            [0, 0.39],
            [y, 0.48],
          ],
          6,
          lower,
        );
    }
    if (detail.level > 0) {
      for (const r of [ir, or]) {
        const a = p(i, r, low + 0.74),
          b = p(j, r, next + 0.74);
        tube(out, 'metal', a, b, 0.047, silver, 4);
        if (detail.level > 1) tube(out, 'metal', p(i, r, low), a, 0.039, silver, 4);
      }
    }
  }
}

function build(out, detail) {
  ring(
    out,
    'base',
    [0, 0],
    [
      [0, 12.9],
      [0.58, 12.85],
      [1.1, 12.2],
    ],
    detail.base,
    stone,
  );
  ring(
    out,
    'body',
    [0, 0],
    [
      [1.05, 11.65],
      [4.45, 11.65],
      [4.78, 12.33],
    ],
    detail.base,
    body,
  );
  ring(
    out,
    'roof',
    [0, 0],
    [
      [4.76, 12.16],
      [5.23, 12.16],
    ],
    detail.base,
    lower,
  );
  if (detail.level > 0) {
    for (let k = 0; k < detail.base; k += 2) {
      const a = (Math.PI * 2 * k) / detail.base;
      const x = 10.95 * Math.cos(a),
        z = 10.95 * Math.sin(a);
      tube(out, 'body', [x, 1.04, z], [x, 4.54, z], 0.22, lip, 6);
    }
  }
  shafts(out, detail);
  crown(out, detail);
  walkway(out, detail);
}
export const buildSkyline = (out) =>
  build(out, {
    level: 0,
    shaft: 6,
    crown: 6,
    base: 8,
    ramp: 6,
    column: 4,
    ties: [20, 57, 91, 113],
  });
export const buildDistrict = (out) =>
  build(out, {
    level: 1,
    shaft: 11,
    crown: 12,
    base: 22,
    ramp: 15,
    column: 4,
    ties: [20, 38, 57, 74, 91, 113],
  });
export const buildStreet = (out) =>
  build(out, {
    level: 2,
    shaft: 14,
    crown: 16,
    base: 28,
    ramp: 22,
    column: 4,
    ties: [20, 38, 57, 74, 91, 113],
  });
export const buildCloseup = (out) =>
  build(out, {
    level: 3,
    shaft: 18,
    crown: 22,
    base: 36,
    ramp: 32,
    column: 5,
    ties: [20, 38, 57, 74, 91, 113],
  });

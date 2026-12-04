import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pale: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  roofing: { slot: 'roof', graph: 'plaster_lime', roughness: 0.9 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.93 },
  shadow: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const lime = rgb('dccdb8'),
  cream = rgb('eadbc2'),
  trim = rgb('cfbea4');
const roof = rgb('c8b6a0'),
  paving = rgb('aba49b'),
  dark = rgb('584e45');
const front = 12.25;

function arch(out, x, y, z, w, h, dir, tier) {
  const side = Math.sign(dir),
    n = tier === 2 ? 11 : 5;
  const e = y + 0.66 * h;
  function face(slot, points, color) {
    const vertices = side === 1 ? points : points.slice().reverse();
    if (vertices.length === 3) tri(out, slot, ...vertices, color);
    else quad4(out, slot, ...vertices, color);
  }
  face(
    'shadow',
    [
      [x - w, y, z],
      [x + w, y, z],
      [x + w, e, z],
      [x - w, e, z],
    ],
    dark,
  );
  for (let j = 0; j < n; j++) {
    const t = (Math.PI * j) / n,
      s = (Math.PI * (j + 1)) / n;
    const p = [x + w * Math.cos(t), e + 0.34 * h * Math.sin(t), z],
      q = [x + w * Math.cos(s), e + 0.34 * h * Math.sin(s), z];
    face('shadow', [[x, e, z], p, q], dark);
    if (tier === 2) {
      const f = (a) => [
        x + (w + 0.24) * Math.cos(a),
        e + (0.34 * h + 0.22) * Math.sin(a),
        z + 0.012 * side,
      ];
      face(
        'trim',
        [[p[0], p[1], z + 0.012 * side], f(t), f(s), [q[0], q[1], z + 0.012 * side]],
        cream,
      );
    }
  }
  if (tier === 2) {
    for (const sign of [-1, 1]) {
      const p = x + w * sign;
      box(out, 'trim', [p - 0.09, y, z - 0.05], [p + 0.09, e, z + 0.05], cream);
    }
  }
}

function dome(out, x, z, y, r, h, n) {
  profile(
    out,
    [
      [y, r * 1.06, r * 1.06],
      [y + h * 0.13, r * 1.11, r * 1.11, 'trim', cream],
      [y + h * 0.23, r * 0.84, r * 0.84, 'roofing', roof],
      [y + h * 0.4, r * 0.87, r * 0.87, 'roofing', roof],
      [y + h * 0.58, r * 0.72, r * 0.72, 'roofing', roof],
      [y + h * 0.79, r * 0.45, r * 0.45, 'roofing', roof],
      [y + h * 0.88, r * 0.11, r * 0.11, 'trim', trim],
      [y + h, r * 0.025, r * 0.025, 'trim', cream],
    ],
    n,
    [x, z],
  );
}

function rot([x, y, z], turn) {
  return [x * Math.cos(turn) + z * Math.sin(turn), y, -x * Math.sin(turn) + z * Math.cos(turn)];
}
function clock(out, height, z, r, n, turn) {
  const p = (angle, rr) => rot([rr * Math.cos(angle), height + rr * Math.sin(angle), z], turn);
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    tri(out, 'trim', rot([0, height, z], turn), p(a, r), p(b, r), cream);
    quad4(out, 'shadow', p(a, r), p(a, r + 0.13), p(b, r + 0.13), p(b, r), dark);
  }
  const hand = (x, y, w, h) =>
    quad4(
      out,
      'shadow',
      ...[
        [x, height + y, z + 0.018],
        [x + w, height + y, z + 0.018],
        [x + w, height + y + h, z + 0.018],
        [x, height + y + h, z + 0.018],
      ].map((p) => rot(p, turn)),
      dark,
    );
  hand(-0.07, -0.01, 0.14, r * 0.71);
  hand(0, -0.06, r * 0.46, 0.13);
}

function build(out, tier) {
  box(out, 'paving', [-37.4, 0, -16.75], [37.4, 0.79, 14.53], paving);
  box(out, 'pale', [-35.4, 0.79, -14.6], [35.4, 11.06, front], lime);
  box(out, 'trim', [-35.63, 3.73, -14.76], [35.63, 3.98, 12.42], cream);
  box(out, 'trim', [-36.03, 9.84, -15.29], [36.03, 10.29, 12.76], cream);
  box(out, 'roofing', [-36.13, 10.75, -15.46], [36.13, 11.52, 12.93], roof);
  box(out, 'pale', [-9.47, 0.79, 11.9], [9.47, 13.29, 15.46], cream);
  box(out, 'trim', [-10.04, 12.85, 11.66], [10.04, 13.43, 15.82], trim);
  box(out, 'pale', [-3.41, 11.51, -3.41], [3.41, 23.49, 3.41], lime);
  box(out, 'trim', [-3.74, 22.89, -3.74], [3.74, 23.49, 3.74], cream);
  box(out, 'pale', [-2.87, 23.49, -2.87], [2.87, 25.54, 2.87], cream);
  dome(out, 0, 0, 25.51, 2.91, 6.15, tier === 2 ? 18 : tier === 1 ? 12 : 8);
  for (const x of [-30.86, -16.65, 16.65, 30.86]) {
    const z = Math.abs(x) > 25 ? 9.08 : 2.78;
    box(out, 'pale', [x - 2.58, 10.52, z - 2.58], [x + 2.58, 13.78, z + 2.58], lime);
    box(out, 'trim', [x - 2.72, 13.21, z - 2.72], [x + 2.72, 13.88, z + 2.72], cream);
    dome(out, x, z, 13.85, 2.51, 4.36, tier === 2 ? 12 : 8);
  }
  if (tier) {
    for (const direction of [-1, 1]) {
      const z = direction > 0 ? front + 0.025 : -14.63;
      for (const side of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const x = side * (12.34 + 4.65 * i);
          arch(out, x, 1.31, z, 1.05, 2.77, direction, tier);
          arch(out, x, 5.27, z, 0.95, 3.31, direction, tier);
          if (tier === 2) {
            const xx = x + side * 1.68;
            box(out, 'trim', [xx - 0.1, 1.14, z - 0.14], [xx + 0.1, 9.91, z + 0.14], cream);
          }
        }
    }
    for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2])
      clock(out, 20.65, 3.432, 1.32, tier === 2 ? 16 : 8, angle);
    for (const x of [-5.82, 0, 5.82]) {
      arch(out, x, 1.13, 15.49, x === 0 ? 1.65 : 1.33, x === 0 ? 5.89 : 4.98, 1, tier);
      arch(out, x, 8.11, 15.49, 0.96, 2.96, 1, tier);
    }
    for (const side of [-1, 1]) {
      const a = side < 0 ? -9.15 : 8.61,
        b = side < 0 ? -8.61 : 9.15;
      box(out, 'trim', [a, 2.3, 15.1], [b, 12.88, 15.61], trim);
    }
    if (tier === 2) {
      for (let i = 0; i < 21; i++) {
        const x = (i - 10) * 3.28;
        box(out, 'trim', [x - 0.18, 11.52, 12.58], [x + 0.18, 12.47, 12.9], cream);
      }
      box(out, 'trim', [-35.14, 12.46, 12.51], [35.14, 12.72, 12.94], cream);
      for (let i = 0; i < 6; i++)
        box(out, 'paving', [-8.0, 0, 14.4], [8.0, ((i + 1) * 0.8) / 6, 18.01 - i * 0.45], paving);
    }
  }
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);

import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  band: { slot: 'trim', graph: 'concrete_plain', roughness: 0.89 },
  acrylic: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  face: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.92 },
  hands: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.79 },
};
const concrete = rgb('ccc4b5'),
  pale = rgb('ded9d0'),
  base = rgb('aaa79c');
const blue = rgb('7196a7'),
  white = rgb('d9dbc9'),
  dark = rgb('53534d');

function orient([x, y, z], turn) {
  return [x * Math.cos(turn) + z * Math.sin(turn), y, -x * Math.sin(turn) + z * Math.cos(turn)];
}
function face(out, turn, tier) {
  const y0 = 14.69,
    z0 = 1.053;
  const r = 0.775,
    n = tier === 2 ? 28 : tier === 1 ? 16 : 8;
  const p = (angle, length, z = z0) =>
    orient([length * Math.cos(angle), y0 + length * Math.sin(angle), z], turn);
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    tri(out, 'face', orient([0, y0, z0], turn), p(a, r), p(b, r), white);
    quad4(out, 'hands', p(a, r), p(a, r + 0.048), p(b, r + 0.048), p(b, r), dark);
  }
  if (tier) {
    for (let i = 0; i < 12; i++) {
      const a = (i * 2 * Math.PI) / 12,
        delta = i % 3 === 0 ? 0.036 : 0.021;
      quad4(
        out,
        'hands',
        p(a - delta, r - 0.16, z0 + 0.005),
        p(a - delta, r - 0.07, z0 + 0.005),
        p(a + delta, r - 0.07, z0 + 0.005),
        p(a + delta, r - 0.16, z0 + 0.005),
        dark,
      );
    }
  }
  const bar = (x, y, w, h) =>
    quad4(
      out,
      'hands',
      ...[
        [x, y0 + y, z0 + 0.013],
        [x + w, y0 + y, z0 + 0.013],
        [x + w, y0 + y + h, z0 + 0.013],
        [x, y0 + y + h, z0 + 0.013],
      ].map((v) => orient(v, turn)),
      dark,
    );
  bar(-0.031, -0.03, 0.062, r * 0.77);
  bar(-r * 0.59, -0.035, r * 0.59, 0.072);
}
function build(out, tier) {
  const shaft = 0.76;
  profile(
    out,
    [
      [0, 1.12, 1.12],
      [0.37, 1.12, 1.12, 'band', base],
      [0.67, 0.88, 0.88, 'band', concrete],
      [0.7, shaft, shaft, 'concrete', pale],
      [13.56, shaft, shaft, 'concrete', concrete],
    ],
    6,
  );
  box(out, 'concrete', [-1.04, 13.54, -1.04], [1.04, 15.91, 1.04], pale);
  box(out, 'band', [-1.09, 15.84, -1.09], [1.09, 16.07, 1.09], pale);
  profile(
    out,
    [
      [16.07, 0.69, 0.69],
      [16.85, 0.69, 0.69, 'concrete', concrete],
      [17, 0.65, 0.65, 'band', pale],
    ],
    6,
  );
  for (const s of [-1, 1]) {
    const z = 0.66 * s;
    box(out, 'acrylic', [-0.28, 0.76, z - 0.039], [0.28, 13.4, z + 0.039], blue);
  }
  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) face(out, turn, tier);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);

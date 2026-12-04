/** Original model of the 906-meter Queshi cable-stayed main unit. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.34, roughness: 0.55 },
  road: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Dark composite deck pavement',
    roughness: 0.92,
  },
};
const white = rgb('dbd4c2');
const concrete = rgb('c5c0ad');
const dark = rgb('63665e');
const deck = rgb('a56d59');
const pale = rgb('d6cbac');
const cable = rgb('c1aa71');
const rail = rgb('a9a68f');
const roadY = (z) => 41.8 - 4.8 * Math.pow(z / 453, 2);

function base(out, detail) {
  const z = detail
    ? [-453, -406, -359, -259, -125, 0, 125, 259, 359, 406, 453]
    : [-453, -359, 0, 359, 453];
  beamPath(
    out,
    'concrete',
    z.filter((v) => v <= -359).map((v) => [0, roadY(v) - 1.51, v]),
    30.35,
    2.75,
    concrete,
  );
  beamPath(
    out,
    'metal',
    z.filter((v) => v >= -359 && v <= 359).map((v) => [0, roadY(v) - 1.51, v]),
    30.35,
    2.75,
    deck,
  );
  beamPath(
    out,
    'concrete',
    z.filter((v) => v >= 359).map((v) => [0, roadY(v) - 1.51, v]),
    30.35,
    2.75,
    concrete,
  );
  beamPath(
    out,
    'road',
    z.map((v) => [0, roadY(v) + 0.04, v]),
    28.72,
    0.22,
    dark,
  );
  for (const side of [-1, 1]) {
    for (const p of [359, 406, 453]) {
      const v = side * p;
      box(
        out,
        'concrete',
        [-10.2, roadY(v) - 4.12, v - 2.0],
        [10.2, roadY(v) - 2.18, v + 2.0],
        concrete,
      );
      for (const x of [-6.8, 6.8])
        box(
          out,
          'concrete',
          [x - 2.08, -0.6, v - 2.15],
          [x + 2.08, roadY(v) - 4.0, v + 2.15],
          concrete,
        );
    }
  }
  if (detail) {
    for (const x of [-14.7, 14.7]) {
      beamPath(
        out,
        'metal',
        z.map((v) => [x, roadY(v) + 0.72, v]),
        0.32,
        0.48,
        rail,
      );
      const n = [0, 27, 47, 65][detail];
      for (let i = 0; i < n; i++) {
        const v = -452 + (904 * i) / (n - 1);
        beam(out, 'metal', [x, roadY(v), v], [x, roadY(v) + 0.71, v], 0.12, 0.11, pale);
      }
    }
  }
  if (detail >= 2)
    for (const x of [-8.8, -4.65, 0, 4.65, 8.8])
      beamPath(
        out,
        'road',
        z.map((v) => [x, roadY(v) + 0.16, v]),
        0.11,
        0.02,
        pale,
      );
}

function tower(out, z, detail) {
  for (const sign of [-1, 1]) {
    const crown = [
      [7.62, -0.7, 8.28, 8.3],
      [10.6, 17.6, 7.23, 7.4],
      [18.65, 40.5, 6.58, 7.11],
      [14.76, 72.43, 5.93, 6.81],
      [6.1, 114.1, 5.21, 6.21],
      [2.56, 139.0, 5.18, 6.01],
      [2.21, 148, 4.49, 5.82],
    ];
    const rows = detail
      ? crown
      : crown.filter((_, index) => index !== 1 && index !== 3 && index !== 5);
    const rings = rows.map(([x, y, w, d]) => chamferedRectangle(sign * x, y, z, w, d, 0.58));
    loft(out, 'concrete', rings, white);
    box(
      out,
      'concrete',
      [sign * 7.62 - 4.72, -0.63, z - 5.27],
      [sign * 7.62 + 4.72, 3.43, z + 5.27],
      concrete,
    );
  }
  beam(out, 'concrete', [-17.8, 36.32, z], [17.8, 36.32, z], 7.89, 4.37, concrete);
  box(out, 'concrete', [-4.9, 135.3, z - 3.08], [4.9, 147.25, z + 3.08], white);
}

function stays(out, detail) {
  const n = [3, 7, 11, 15][detail];
  for (const end of [-1, 1]) {
    const z = 259 * end;
    for (const bank of [-1, 1]) {
      for (const direction of [-1, 1]) {
        const length = direction === 1 ? 238 : 181;
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1);
          const dst = z - end * direction * (32 + length * 0.85 * t);
          const topY = 97.2 + t * 47.4;
          const x = bank * (10.55 - 8.05 * t);
          beam(
            out,
            'metal',
            [x, topY, z + end * direction * 0.98],
            [bank * 14.82, roadY(dst) + 0.35, dst],
            detail ? 0.21 : 0.4,
            0.23,
            cable,
          );
        }
      }
    }
  }
}

function buildBridge(out, detail) {
  base(out, detail);
  tower(out, -259, detail);
  tower(out, 259, detail);
  stays(out, detail);
}
export const buildSkyline = (out) => buildBridge(out, 0);
export const buildDistrict = (out) => buildBridge(out, 1);
export const buildStreet = (out) => buildBridge(out, 2);
export const buildCloseup = (out) => buildBridge(out, 3);

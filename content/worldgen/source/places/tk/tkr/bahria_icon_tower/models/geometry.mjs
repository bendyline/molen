/** Original reconstruction of the taller Bahria ICON shaft and visible podium. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.73 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.35 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.78 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque dark curtain-wall glazing',
    metallic: 0.28,
    roughness: 0.3,
  },
};
const deep = rgb('2f4e60');
const shadow = rgb('344451');
const blue = rgb('588390');
const bright = rgb('c4c7bd');
const steel = rgb('a8b3b1');
const roof = rgb('686e6a');
const glazing = ['517280', '73919b', '658492', '436878', '5a8692', '86a0a1'].map(rgb);

function course(out, slot, profiles, tint) {
  loft(
    out,
    slot,
    profiles.map(([x, y, z, w, d]) => chamferedRectangle(x, y, z, w, d, 3.4)),
    tint,
  );
}

function panel(out, points, tint, slot = 'glass') {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}

function towerCurtain(out, detail) {
  const n = [7, 21, 40, 62][detail];
  const bays = [4, 6, 7, 8][detail];
  for (const sign of [-1, 1]) {
    const face = (u, y, z) => [sign * u, y, sign * z];
    for (let floor = 0; floor < n; floor++) {
      const bottom = 19.4 + (229 * floor) / n;
      const top = 19.4 + (229 * (floor + 1)) / n;
      for (let bay = 0; bay < bays; bay++) {
        const left = -22 + (44 * bay) / bays;
        const right = -22 + (44 * (bay + 1)) / bays;
        const d = 20.04;
        const a = face(left, bottom, d),
          b = face(right, bottom, d),
          c = face(right, top, d),
          e = face(left, top, d);
        const tint = glazing[(floor * 5 + bay * 3 + Math.floor(floor / 6)) % glazing.length];
        panel(out, [a, b, c], tint);
        panel(out, [a, c, e], tint);
      }
      if (detail && floor % 2 === 0)
        beam(
          out,
          'frame',
          face(-22.3, bottom, 20.14),
          face(22.3, bottom, 20.14),
          0.36,
          0.36,
          steel,
        );
      if (detail >= 2 && floor % 2 === 0) {
        for (const x of [-1, 1]) {
          const p = x * 25.15;
          box(out, 'glass', [p - 0.19, bottom, -12.6], [p + 0.19, bottom + 1.75, 12.6], shadow);
        }
      }
    }
    for (const u of [-21.5, -16.9, 14.7, 21.7]) {
      beam(
        out,
        'frame',
        face(u, 16.1, 20.29),
        face(u, 250.45, 20.29),
        u === -21.5 ? 1.96 : 1.08,
        0.61,
        bright,
      );
    }
    if (detail)
      for (const u of [-12, -8, -4, 0, 4, 8, 12])
        beam(out, 'frame', face(u, 17.5, 20.11), face(u, 247.3, 20.11), 0.11, 0.1, steel);
  }
}

function buildIcon(out, detail) {
  course(
    out,
    'stone',
    [
      [0, -0.8, 0, 83, 70],
      [0, 2.1, 0, 86, 72],
      [0, 7.6, 0, 82, 70],
    ],
    bright,
  );
  course(
    out,
    'glass',
    [
      [0, 4.4, 0, 79, 67],
      [0, 13.5, 0, 77, 62],
    ],
    shadow,
  );
  course(
    out,
    'frame',
    [
      [0, 13.32, 0, 78, 63],
      [0, 15.55, 0, 74, 60],
    ],
    steel,
  );
  course(
    out,
    'stone',
    [
      [0, 14.9, 0, 60, 51],
      [0, 21.0, 0, 53, 43],
    ],
    bright,
  );
  course(
    out,
    'glass',
    [
      [0, 18.2, 0, 50, 40],
      [0, 247.85, 0, 50, 40],
      [0, 258.65, 0, 44, 35],
    ],
    deep,
  );
  towerCurtain(out, detail);
  box(out, 'stone', [-25.4, 17.1, -9.8], [-23.4, 252.1, 13.4], bright);
  box(out, 'frame', [23.4, 17.1, -9.7], [25.5, 255.5, 10.1], steel);
  course(
    out,
    'frame',
    [
      [0, 248.85, 0, 50.4, 40.3],
      [0, 252.2, 0, 47.5, 39],
    ],
    bright,
  );
  course(
    out,
    'glass',
    [
      [-1.4, 252.01, -2, 44.5, 35],
      [-2.1, 263.2, -2, 39.4, 31.3],
    ],
    shadow,
  );
  course(
    out,
    'stone',
    [
      [-6.2, 262.72, -3.15, 30.1, 32.6],
      [-10.4, 269.02, -3.2, 22.7, 31.4],
      [-12.4, 273, -2.85, 13.9, 28.4],
    ],
    bright,
  );
  course(
    out,
    'roof',
    [
      [6.9, 258.31, -4, 18.6, 27],
      [6.9, 261.2, -4, 16.9, 24.4],
    ],
    roof,
  );
  for (const side of [-1, 1]) {
    beam(
      out,
      'frame',
      [-20.9, 238, side * 20.05],
      [-17.75, 259.8, side * 15.85 - 2.0],
      1.65,
      0.91,
      bright,
    );
    beam(
      out,
      'frame',
      [-17.74, 259.7, side * 15.85 - 2.0],
      [-16.65, 271.5, side * 13.88 - 2.85],
      1.77,
      0.82,
      bright,
    );
  }
  for (let j = 0; j < (detail ? 10 : 6); j++) {
    const x = -27 + j * (54 / (detail ? 9 : 5));
    box(out, 'glass', [x - 1.68, 1.7, 35.73], [x + 1.68, 6.9, 36.08], blue);
    if (detail) beam(out, 'frame', [x, 1.74, 36.12], [x, 6.84, 36.12], 0.13, 0.08, steel);
  }
  const a = [-27, 8.3, 32.1],
    b = [-7, 7.1, 43.7],
    c = [18, 11.55, 36.2],
    d = [15.3, 16.6, 30.1],
    e = [-19.1, 14.2, 26],
    f = [-4.4, 17.05, 36.08];
  for (const [pts, tint] of [
    [[a, b, f], glazing[2]],
    [[b, c, f], glazing[1]],
    [[c, d, f], glazing[4]],
    [[d, e, f], glazing[3]],
    [[e, a, f], glazing[0]],
  ]) {
    panel(out, pts, tint);
    panel(out, [...pts].reverse(), tint);
  }
  for (const p of [a, b, c, d, e]) beam(out, 'frame', p, f, 0.42, 0.35, bright);
  for (const x of [-23, -9, 8, 17])
    beam(out, 'frame', [x, 2, 34], [x * 0.92, 8.49, 36], 0.49, 0.45, steel);
}

export const buildSkyline = (out) => buildIcon(out, 0);
export const buildDistrict = (out) => buildIcon(out, 1);
export const buildStreet = (out) => buildIcon(out, 2);
export const buildCloseup = (out) => buildIcon(out, 3);

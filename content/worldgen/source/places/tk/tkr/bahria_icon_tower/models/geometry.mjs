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
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque dark curtain-wall glazing',
    metallic: 0.28,
    roughness: 0.3,
  },
};
const deep = rgb('233744');
const shadow = rgb('324550');
const blue = rgb('588390');
const bright = rgb('c4c7bd');
const steel = rgb('a8b3b1');
const upperGlass = rgb('515c5d');
const glazing = ['344954', '435763', '3e5360', '2e4350', '3a515e', '4b606a'].map(rgb);
const shaftFace = 23.1;
const shaftShoulder = 219.2;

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
      const bottom = 22.4 + ((shaftShoulder - 22.4) * floor) / n;
      const top = 22.4 + ((shaftShoulder - 22.4) * (floor + 1)) / n;
      for (let bay = 0; bay < bays; bay++) {
        const left = -22 + (44 * bay) / bays;
        const right = -22 + (44 * (bay + 1)) / bays;
        const d = shaftFace + 0.04;
        const a = face(left, bottom, d),
          b = face(right, bottom, d),
          c = face(right, top, d),
          e = face(left, top, d);
        const tint = glazing[(floor * 2 + Math.floor(bay / 4) + Math.floor(floor / 6)) % glazing.length];
        panel(out, [a, b, c], tint);
        panel(out, [a, c, e], tint);
      }
      if (detail && floor % 2 === 0)
        beam(
          out,
          'frame',
          face(-22.3, bottom, shaftFace + 0.14),
          face(22.3, bottom, shaftFace + 0.14),
          0.36,
          0.36,
          shadow,
        );
      if (detail >= 2 && floor % 2 === 0) {
        for (const x of [-1, 1]) {
          const p = x * 25.15;
          box(out, 'glass', [p - 0.19, bottom, -12.6], [p + 0.19, bottom + 1.75, 12.6], shadow);
        }
      }
    }
    for (const u of [-21.5, 21.7]) {
      beam(
        out,
        'frame',
        face(u, 21.1, shaftFace + 0.23),
        face(u, shaftShoulder, shaftFace + 0.23),
        0.84,
        0.61,
        steel,
      );
    }
    if (detail)
      for (const u of [-12, -8, -4, 0, 4, 8, 12])
        beam(out, 'frame', face(u, 22.4, shaftFace + 0.11), face(u, shaftShoulder, shaftFace + 0.11), 0.11, 0.1, shadow);
  }
}

function buildIcon(out, detail) {
  course(
    out,
    'stone',
    [
      [0, -5, 4, 65, 61],
      [0, 2.1, 4.5, 68, 63],
      [0, 7.6, 4.5, 64, 61],
    ],
    bright,
  );
  course(
    out,
    'glass',
    [
      [0, 4.4, 4, 63, 58],
      [0, 13.5, 4, 61, 56],
    ],
    shadow,
  );
  course(
    out,
    'frame',
    [
      [0, 13.32, 4, 62, 57],
      [0, 15.55, 3, 59, 55],
    ],
    steel,
  );
  course(
    out,
    'stone',
    [
      [0, 13.9, 2.5, 57, 53],
      [0, 24.0, 1.0, 53, 47],
    ],
    bright,
  );
  course(
    out,
    'glass',
    [
      [0, 21.7, 0, 50, shaftFace * 2],
      [0, shaftShoulder, 0, 50, shaftFace * 2],
      [0, 221.0, 0, 47, 43],
    ],
    deep,
  );
  towerCurtain(out, detail);
  box(out, 'stone', [-25.1, 20.1, -9.8], [-23.4, shaftShoulder, 13.4], steel);
  box(out, 'frame', [23.4, 20.1, -9.7], [25.2, shaftShoulder, 10.1], steel);
  course(
    out,
    'frame',
    [
      [0, shaftShoulder, 0, 50, 45.5],
      [0, 221.4, 0, 47, 43],
    ],
    shadow,
  );
  course(
    out,
    'glass',
    [
      [-14.4, 220, -1.2, 17.5, 38],
      [-14.4, 239.5, -1.6, 17, 37],
    ],
    shadow,
  );
  course(
    out,
    'glass',
    [
      [12.3, 220, -2.2, 22, 40],
      [13.3, 253.1, -2.5, 19.6, 36.2],
    ],
    upperGlass,
  );
  const sail = chamferedRectangle(-5.6, 220, -0.2, 19, 27, 0.8);
  const slopedCrown = sail.map(([x, , z]) => [x, 273 - ((x + 15.1) * 22.5) / 19, z]);
  loft(out, 'stone', [sail, slopedCrown], bright);
  for (const y of [227.5, 234.5, 241.5, 248.5]) {
    if (y < 239.5) box(out, 'frame', [-23.15, y, -19.6], [-5.65, y + 1.08, 17.8], steel);
    box(out, 'frame', [2.3, y, -21.9], [23.75, y + 1.08, 17.55], steel);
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

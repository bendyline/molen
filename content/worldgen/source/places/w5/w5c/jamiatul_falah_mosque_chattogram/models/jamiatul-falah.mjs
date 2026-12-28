import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  green: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const white = rgb('dbd6cd'),
  pale = rgb('e7e3dc'),
  cream = rgb('cbb2a8');
const mint = rgb('94a9a1'),
  dark = rgb('4a4749'),
  grey = rgb('aaa59a');
function opening(out, x, y, z, halfBay, rise, spring, height, segments, tier, trim) {
  const r = halfBay - 0.48;
  const near = z - 0.42,
    far = z + 0.42;
  box(out, 'wall', [x - halfBay, y, near], [x - r, y + height, far], white);
  box(out, 'wall', [x + r, y, near], [x + halfBay, y + height, far], white);
  const p = (i, step) => {
    const u = (2 * i) / segments - 1;
    return [x + (r + step) * u, y + spring + (rise + step) * (1 - Math.pow(Math.abs(u), 1.63))];
  };
  for (let i = 0; i < segments; i++) {
    const a = p(i, 0),
      b = p(i + 1, 0),
      t = y + height;
    quad4(out, 'wall', [...a, far], [...b, far], [b[0], t, far], [a[0], t, far], pale);
    quad4(out, 'wall', [...b, near], [...a, near], [a[0], t, near], [b[0], t, near], cream);
    quad4(out, 'green', [...a, near], [...b, near], [...b, far], [...a, far], mint);
    if (tier) {
      const c = p(i + 1, 0.14),
        d = p(i, 0.14),
        f = far + 0.02;
      quad4(out, 'green', [...a, f], [...b, f], [...c, f], [...d, f], trim);
    }
  }
}
function pane(out, plane, y, z, tier) {
  const lower = y + 0.69,
    h = 2.91;
  const side = Math.sign(plane),
    x = plane + 0.02 * side;
  const face = (slot, a, b, c, d, color) =>
    quad4(out, slot, ...(side > 0 ? [a, b, c, d] : [d, c, b, a]), color);
  const frame = (zz, yy) => [x, yy, zz];
  face(
    'shade',
    frame(z + 0.57, lower),
    frame(z - 0.57, lower),
    frame(z - 0.57, lower + h),
    frame(z + 0.57, lower + h),
    dark,
  );
  if (tier === 2) {
    face(
      'green',
      frame(z + 0.68, lower - 0.13),
      frame(z - 0.68, lower - 0.13),
      frame(z - 0.68, lower),
      frame(z + 0.68, lower),
      mint,
    );
    face(
      'green',
      frame(z + 0.04, lower),
      frame(z - 0.04, lower),
      frame(z - 0.04, lower + h),
      frame(z + 0.04, lower + h),
      cream,
    );
  }
}
// The five foreground arches span the central 50 m bay of the east facade.
// A second arcade stands between the high outer columns and the hall.
function build(out, tier) {
  // Local zero is the east stair foot. The terrain rises roughly 5 m to the west.
  const levels = [5.6, 11, 16.4, 21.8];
  const top = 27.2;
  box(out, 'base', [-23.15, -2, -36.35], [23.15, 5.6, 38.31], grey);
  box(out, 'base', [-25.02, -1.9, 4.82], [25.02, 5.59, 38.28], cream);
  box(out, 'wall', [-22.92, 5.56, -36.2], [22.92, top, 25.16], white);
  box(out, 'wall', [-25.18, 5.54, 4.92], [25.18, top - 0.1, 25.12], white);
  box(out, 'roof', [-23.13, 27.16, -36.42], [23.13, 27.65, 5.16], grey);
  box(out, 'roof', [-25.16, 27.07, 5.05], [25.16, 27.69, 38.22], grey);
  box(out, 'wall', [-25.25, 27.55, 37.98], [25.25, 27.94, 38.29], white);
  const n = tier === 2 ? 14 : tier ? 5 : 3;
  for (let j = -2; j <= 2; j++) {
    opening(out, j * 10, 5.58, 36.52, 5, 2.26, 10.67, 16.18, n, tier, pale);
    opening(out, j * 10, 21.74, 36.49, 5, 1.16, 2.84, 5.44, n, tier, pale);
    if (tier)
      for (const y of [5.61, 11, 16.4]) {
        opening(out, j * 10, y, 29.88, 5, 1.38, 2.92, 5.4, n, tier, mint);
        if (tier === 2)
          for (const dx of [-2, 2])
            box(
              out,
              'shade',
              [j * 10 + dx - 1.44, y, 25.11],
              [j * 10 + dx + 1.44, y + 3.74, 25.27],
              dark,
            );
      }
  }
  for (let j = 1; j <= 3; j++) {
    const y = levels[j],
      l = j === 3 ? 37.32 : 30.63;
    box(out, 'roof', [-25.14, y - 0.35, 25.09], [25.14, y + 0.06, l], grey);
    box(
      out,
      'wall',
      [-25.11, y - 0.27, l - 0.23],
      [25.11, y + 0.85, l + 0.06],
      j === 2 ? cream : pale,
    );
    if (tier === 2)
      for (let k = -25; k <= 25; k++)
        box(out, 'green', [k - 0.047, y + 0.83, l - 0.125], [k + 0.047, y + 1.37, l - 0.028], mint);
    if (tier) box(out, 'green', [-25, y + 1.31, l - 0.16], [25, y + 1.41, l - 0.01], mint);
  }
  for (const sign of [-1, 1]) {
    function wing(slot, x1, x2, y1, y2, z1, z2, tint) {
      box(out, slot, [sign > 0 ? x1 : -x2, y1, z1], [sign > 0 ? x2 : -x1, y2, z2], tint);
    }
    wing('wall', 24.98, 35.53, -1.8, 28.6, 5.12, 38.48, cream);
    wing('roof', 24.96, 35.64, 28.53, 29.11, 4.97, 38.56, grey);
    wing('wall', 24.88, 27.62, -0.33, 27.5, -2.27, 5.32, cream);
    wing('wall', 18.76, 28.05, -0.35, 27.8, -39.57, -30.58, cream);
    wing('roof', 18.72, 28.12, 27.78, 28.23, -39.68, -30.45, grey);
    wing('shade', 29.07, 31.54, 5.83, 27.88, 38.42, 38.58, dark);
    if (tier)
      for (const y of levels) wing('green', 29.05, 31.55, y + 0.45, y + 0.6, 38.57, 38.7, mint);
    if (tier) {
      // Repeated panels stand in for the much finer pierced lattice.
      for (let i = 0; i < 12; i++) {
        const z = -29.45 + 2.32 * i;
        for (const h of levels) {
          pane(out, 22.92 * sign, h, z, tier);
        }
      }
      if (tier === 2)
        for (let i = 0; i < 14; i++) {
          const x = (i - 6.5) * 2.53;
          for (const h of levels)
            box(out, 'shade', [x - 0.7, h + 1.13, -36.26], [x + 0.7, h + 3.6, -36.15], dark);
        }
    }
  }
  const stair = tier === 2 ? 32 : tier ? 14 : 6;
  for (let i = 0; i < stair; i++)
    box(
      out,
      'base',
      [-8.9, -0.14, 38.27 + (i * 9.54) / stair],
      [8.9, ((stair - i) * 5.58) / stair, 38.27 + ((i + 1) * 9.54) / stair + 0.018],
      grey,
    );
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);

import {
  abox,
  facade,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87 },
  wall: { slot: 'wall', graph: 'brick', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34 },
};
const brick = rgb('ad745f');
const salmon = rgb('ba8b70');
const base = rgb('a69b8b');
const pale = rgb('c3ab8c');
const deep = rgb('65554b');
const glazing = rgb('67716e');
const roof = rgb('687272');

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
  const frame = (F, x, y, width, height, more = {}) =>
    opening(out, F, x, y, width, height, {
      head: 'round',
      d: 0.032,
      frameDepth: 0.12,
      frameWidth: detail === 0 ? 0 : 0.13,
      frame: pale,
      glass: glazing,
      glassSlot: 'window',
      sill: false,
      ...more,
    });
  const front = facade([0, 27.71], [1, 0]);
  box('base', -13.76, 0, -27.62, 13.76, 0.57, 28.28, base);
  box('wall', -8.68, 0.56, -23.82, 8.68, 14.87, 27.72, brick);
  box('wall', -12.9, 0.55, -24.15, -8.49, 7.85, 26.57, salmon);
  box('wall', 8.49, 0.55, -24.15, 12.9, 7.85, 26.57, salmon);
  const zBack = -24.48,
    zFront = 28.11;
  for (const side of [-1, 1]) {
    const a = [0, 22.25, zBack],
      b = [0, 22.25, zFront],
      c = [side * 9.03, 14.51, zFront],
      d = [side * 9.03, 14.51, zBack];
    quad4(out, 'roof', ...(side > 0 ? [a, b, c, d] : [a, d, c, b]), roof);
    const aisle = [
      [side * 8.53, 9.34, zBack],
      [side * 12.97, 7.68, zBack],
      [side * 12.97, 7.68, 26.79],
      [side * 8.53, 9.34, 26.79],
    ];
    quad4(out, 'roof', ...(side > 0 ? aisle.slice().reverse() : aisle), roof);
  }
  tri(out, 'wall', [-8.68, 14.8, 27.78], [8.68, 14.8, 27.78], [0, 22.24, 27.78], salmon);
  tri(out, 'wall', [8.68, 14.8, -24.1], [-8.68, 14.8, -24.1], [0, 22.24, -24.1], brick);
  for (let i = 0; i < 3; i++) {
    const y0 = 0.2 * i;
    box('base', -6.8 + i * 0.25, y0, 27.62, 6.8 - i * 0.25, y0 + 0.24, 31.4 - i * 0.95, base);
  }
  box('trim', -6.37, 0.53, 27.55, 6.37, 0.84, 29.77, pale);
  box('wall', -6.37, 4.92, 27.61, 6.37, 6.22, 29.43, salmon);
  box('roof', -6.58, 6.17, 27.53, 6.58, 6.59, 29.64, roof);
  for (const x of [-5.56, -1.86, 1.86, 5.56])
    box('trim', x - 0.28, 0.83, 29.03, x + 0.28, 4.95, 29.54, pale);
  for (const x of [-3.45, 0, 3.45]) frame(front, x, 0.81, 2.13, 4.48, { glass: deep });
  frame(front, 0, 10.44, 3.45, 5.8, { d: 0.091, frameWidth: 0.28 });
  box('trim', -8.7, 7.8, 27.65, 8.7, 8.16, 27.78, pale);

  const bellX = -9.02,
    bellZ = 16.79,
    w = 8.71;
  box('wall', bellX - w / 2, 0.55, bellZ - w / 2, bellX + w / 2, 28.54, bellZ + w / 2, brick);
  for (const y of [8.38, 17.92, 26.42]) {
    box(
      'trim',
      bellX - w / 2 - 0.11,
      y,
      bellZ - w / 2 - 0.11,
      bellX + w / 2 + 0.11,
      y + 0.27,
      bellZ + w / 2 + 0.11,
      salmon,
    );
  }
  box('trim', bellX - 4.61, 28.32, bellZ - 4.62, bellX + 4.61, 29.26, bellZ + 4.62, pale);
  box('wall', bellX - 4.43, 29.24, bellZ - 4.45, bellX + 4.43, 30.21, bellZ + 4.45, salmon);
  box('roof', bellX - 4.25, 30.2, bellZ - 4.27, bellX + 4.25, 30.64, bellZ + 4.27, roof);
  box('trim', bellX - 0.14, 30.63, bellZ - 0.13, bellX + 0.14, 34, bellZ + 0.13, deep);
  box('trim', bellX - 1.03, 32.7, bellZ - 0.11, bellX + 1.03, 32.96, bellZ + 0.11, deep);
  const towerFaces = [
    facade([bellX, bellZ + w / 2], [1, 0]),
    facade([bellX, bellZ - w / 2], [-1, 0]),
    facade([bellX + w / 2, bellZ], [0, -1]),
    facade([bellX - w / 2, bellZ], [0, 1]),
  ];
  for (const F of towerFaces)
    for (const x of [-1.43, 1.43]) frame(F, x, 20.66, 1.74, 5.12, { glass: deep });
  for (const side of [-1, 1]) {
    const F = facade([side * 12.91, 0], [0, -side]);
    const count = detail === 0 ? 4 : 6;
    for (let j = 0; j < count; j++) {
      const z = -20.6 + (j * 39.7) / (count - 1);
      frame(F, -side * z, 2.66, 1.58, 3.97);
      if (detail > 0) {
        const lo = Math.min(side * 12.82, side * 13.52),
          hi = Math.max(side * 12.82, side * 13.52);
        box('wall', lo, 0.59, z + 2.12, hi, 7.78, z + 2.53, salmon);
      }
      if (detail > 1)
        frame(facade([side * 8.69, 0], [0, -side]), -side * z, 10.34, 1.28, 2.79, {
          frameWidth: 0.1,
        });
    }
  }
  const n = detail === 0 ? 6 : detail === 1 ? 10 : 16;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i * Math.PI) / n,
      b = Math.PI + ((i + 1) * Math.PI) / n;
    const ring = (t, y, r) => [Math.cos(t) * r, y, -23.8 + Math.sin(t) * r];
    quad4(
      out,
      'base',
      ring(a, 0, 6.37),
      ring(a, 0.57, 6.37),
      ring(b, 0.57, 6.37),
      ring(b, 0, 6.37),
      base,
    );
    quad4(
      out,
      'wall',
      ring(a, 0.55, 6.21),
      ring(a, 8.55, 6.21),
      ring(b, 8.55, 6.21),
      ring(b, 0.55, 6.21),
      salmon,
    );
    tri(out, 'roof', [0, 12.33, -23.8], ring(b, 8.53, 6.39), ring(a, 8.53, 6.39), roof);
  }
  if (detail > 0) box('wall', 6.08, 0.52, -26.08, 11.26, 5.67, -19.27, brick);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);

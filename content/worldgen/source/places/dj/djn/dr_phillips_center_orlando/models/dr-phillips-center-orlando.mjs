import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.64 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
};

const limestone = rgb('c7bdaa');
const warmStone = rgb('b4a598');
const base = rgb('aaa79f');
const frame = rgb('7e8586');
const zinc = rgb('a3a5a3');
const underside = rgb('d3c5ae');
const glass = ['557177', '617d81', '57757a', '698286', '62757c'].map(rgb);

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, paint) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], paint);
  box('base', -62.5, 0, -52, 63.5, 0.62, 39, base);
  box('wall', -59, 0.62, -48.5, -9.5, 31.1, 15, limestone);
  box('wall', -55, 28, -45, -15, 34.4, -14, warmStone);
  box('wall', -8.7, 0.62, -51, 58, 23.4, 14.5, warmStone);
  box('wall', 21, 22, -49, 56, 29.8, -17, limestone);
  box('wall', 58, 0.62, -35, 62, 15.9, 17, limestone);
  box('glass', -55, 0.62, 13.5, 58, 25.908, 30, glass[1]);
  box('wall', -60.5, 0.62, 13, -55, 24.75, 30, warmStone);
  box('wall', 58, 0.62, 13, 61, 25.2, 30, limestone);
  box('frame', -55.2, 8.2, 28.9, 58.2, 8.8, 30.13, frame);
  box('frame', -55.2, 17, 28.9, 58.2, 17.6, 30.13, frame);
  box('base', -44, 0.56, 29.8, -11, 1.25, 36.5, warmStone);
  box('glass', -41, 1.23, 30, -14, 5.7, 34.1, glass[0]);

  const top = [
    [-63, 27.4, 5],
    [63, 29.8, 5],
    [62, 28.8, 40],
    [48, 27.6, 52.86],
    [-55, 26.8, 52.86],
    [-63, 27.05, 42],
  ];
  const bottom = [
    [-63, 24.2, 5],
    [63, 25.2, 5],
    [62, 25.1, 40],
    [48, 27.04, 52.86],
    [-55, 26.32, 52.86],
    [-63, 25.8, 42],
  ];
  for (let i = 1; i < top.length - 1; i++) {
    tri(out, 'roof', top[0], top[i + 1], top[i], zinc);
    tri(out, 'roof', bottom[0], bottom[i], bottom[i + 1], underside);
  }
  for (let i = 0; i < top.length; i++) {
    const next = (i + 1) % top.length;
    quad4(out, 'roof', bottom[next], bottom[i], top[i], top[next], zinc);
  }

  const bays = detail === 0 ? 10 : detail === 1 ? 22 : 34;
  for (let bay = 0; bay <= bays; bay++) {
    const x = -55 + (113 * bay) / bays;
    box('frame', x - 0.105, 0.65, 29.96, x + 0.105, 25.82, 30.21, frame);
    if (bay === bays || detail === 0) continue;
    const right = x + 113 / bays - 0.16;
    for (const [panel, y0] of [1.34, 8.83, 17.7].entries()) {
      const y1 = [8.14, 16.94, 25.11][panel];
      quad4(
        out,
        'glass',
        [x + 0.16, y0, 30.032],
        [right, y0, 30.032],
        [right, y1, 30.032],
        [x + 0.16, y1, 30.032],
        glass[(bay + panel * 2) % glass.length],
      );
    }
  }
  for (const x of [-46, -24, 17, 38]) {
    box('wall', x, 1.25, -51.11, x + 9, 5.71, -48, base);
    if (detail > 0) box('frame', x + 0.9, 1.35, -51.18, x + 8.1, 4.84, -51.1, frame);
  }
  if (detail < 2) return;
  for (let x = -58; x < 57; x += 3.4) {
    box('frame', x, 6, -51.05, x + 0.045, 22.8, -50.98, base);
  }
  for (const x of [-40, -28, -16, -8, 23, 38, 48]) {
    box('frame', x, 0.66, 30.25, x + 0.14, 3.85, 34, frame);
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);

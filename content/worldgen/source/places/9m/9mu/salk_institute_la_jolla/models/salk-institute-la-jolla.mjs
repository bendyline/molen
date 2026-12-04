import { abox, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const box = (out, slot, x, z, w, d, bottom, top, paint) =>
  abox(out, slot, [x - w / 2, bottom, z - d / 2], [x + w / 2, top, z + d / 2], paint);
function exportLevels(make) {
  return {
    buildSkyline: (out) => make(out, 0),
    buildDistrict: (out) => make(out, 1),
    buildMaster: (out) => make(out, 2),
  };
}

const cream = rgb('d0c9b8'),
  stone = rgb('c9c2ae'),
  dark = rgb('696c5f'),
  teak = rgb('8a7057'),
  glass = rgb('687d7e');
function make(out, detail) {
  box(out, 'base', 0, 0, 82.296, 28.8, 0, 0.38, stone);
  box(out, 'base', 0.4, 0, 78.4, 0.48, 0.376, 0.405, rgb('8faaa9'));
  box(out, 'base', 36, 0, 6.8, 5, 0.38, 0.42, rgb('91aaa6'));
  for (const side of [-1, 1]) {
    const outer = side * 30.2,
      inward = side * 18.1;
    box(out, 'wall', 0, outer, 74.676, 19.812, 0.4, 15.1, cream);
    box(out, 'base', 0, outer, 75.04, 20.15, 14.66, 15.55, stone);
    box(out, 'dark', 0, side * 21.2, 73.8, 0.32, 1.08, 3.81, dark);
    for (const y of [4.9, 8.3, 11.7]) {
      box(out, 'glass', 0, side * 20.24, 72.9, 0.1, y, y + 1.55, glass);
      box(out, 'base', 0, side * 20.03, 74.08, 0.68, y + 1.45, y + 2.03, stone);
    }
    for (let i = 0; i < 5; i++) {
      const x = -26.9 + 11.85 * i,
        tower = side * 17.3;
      box(out, 'wall', x, tower, 6.55, 8.08, 0.38, 16.9, stone);
      box(out, 'base', x + 0.2, tower, 7.45, 8.6, 16.67, 17.14, cream);
      for (const y of detail ? [4.25, 8, 11.68] : [8]) {
        box(out, 'trim', x + 0.48, inward - side * 5.02, 4.58, 0.14, y, y + 2.29, teak);
        box(out, 'glass', x + 0.47, inward - side * 5.13, 4.21, 0.11, y + 0.28, y + 2.07, glass);
      }
    }
    const strips = tier(detail, 0, 10, 19);
    for (let i = 0; i < strips; i++) {
      const x = -36.4 + ((i + 0.5) * 72.8) / strips;
      const front = outer + side * 9.93;
      for (const y of [2.44, 5.93, 9.34, 12.6]) {
        box(out, 'glass', x, front, (72.8 / strips) * 0.74, 0.14, y, y + 1.59, glass);
      }
    }
    if (detail)
      for (let i = 0; i < 12; i++) {
        const x = -34.1 + ((i + 0.5) * 68.2) / 12;
        box(out, 'base', x, side * 19.48, 0.62, 1.29, 0.4, 3.81, cream);
      }
  }
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(make);

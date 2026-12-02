import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.67 },
};

const concrete = rgb('a5a9a6');
const zinc = rgb('a9aeb1');
const white = rgb('bdc1bc');
const charcoal = rgb('53616a');
const turquoise = rgb('64838a');
const dark = rgb('3c4f57');
const surround = rgb('949da2');
const warm = rgb('7f8e91');
const glass = ['4c727b', '528089', '5d858d', '53757f', '61848b'].map(rgb);
const perimeter = [
  [-86, -57],
  [-61, -74],
  [64, -74],
  [83, -58],
  [83, 50],
  [68, 65],
  [-70, 65],
  [-86, 51],
];

function ring(out, slot, outline, y0, y1, color) {
  const vertices = outline.map(([x, z]) => [x, y1, z]);
  for (const [i, v] of vertices.entries()) {
    const next = vertices[(i + 1) % vertices.length];
    quad4(out, slot, [v[0], y0, v[2]], v, next, [next[0], y0, next[2]], color);
    if (i > 0 && i + 1 < vertices.length) tri(out, slot, vertices[0], next, v, color);
  }
}

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, paint) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], paint);
  box('base', -91, 0, -78, 91, 0.64, 83, concrete);
  ring(out, 'wall', perimeter, 0.63, 32.6, charcoal);
  ring(
    out,
    'wall',
    perimeter.map(([x, z]) => [x * 0.994, z * 0.994]),
    32.6,
    39.2,
    turquoise,
  );
  ring(
    out,
    'roof',
    perimeter.map(([x, z]) => [x * 1.016, z * 1.015]),
    38.86,
    40.2,
    zinc,
  );
  ring(
    out,
    'roof',
    perimeter.map(([x, z]) => [x * 0.95, z * 0.95]),
    40.2,
    41.7,
    surround,
  );
  box('glass', -66, 1.4, 56, 66, 28.6, 73.8, glass[1]);
  box('frame', -65.5, 28.3, 58, 69, 31, 76, white);
  box('roof', -73, 30.8, 56, 68.7, 32.4, 77.3, zinc);
  box('glass', -88, 2, -36, -80, 29, 50, glass[2]);
  box('wall', -84, 0.64, 52, -61, 44.2, 75.6, warm);
  box('glass', -84.1, 6, 74, -60.9, 44.2, 76.67, glass[0]);
  box('frame', -84.2, 43.8, 51.5, -60.8, 45.15, 76.5, white);
  box('frame', -72.91, 44.8, 66.1, -72.49, 54.864, 66.52, white);
  box('frame', -73.56, 44.87, 65.4, -71.84, 48.8, 67.2, surround);

  for (const y of [7.9, 16.1, 24.3]) {
    box('frame', -58.7, y, 63, -16, y + 0.73, 81.7, white);
    box('glass', -58.7, y + 0.72, 81.25, -16.1, y + 1.79, 81.67, glass[2]);
    box('frame', -58.8, y + 1.73, 81.27, -16, y + 1.87, 81.74, zinc);
  }
  box('wall', 17, 16, 73.7, 56, 25.36, 74.42, charcoal);
  box('frame', 17.7, 16.4, 74.4, 55.4, 24.7, 74.53, dark);
  box('frame', -56, 4.25, 67.6, 63.3, 5.16, 77.4, zinc);
  for (const x of [-56, -43, -30, -17, -4, 9, 22, 35, 48, 61]) {
    box('frame', x - 0.25, 0.64, 76.13, x + 0.25, 4.4, 76.58, white);
  }

  const bays = detail === 0 ? 9 : detail === 1 ? 19 : 29;
  for (let bay = 0; bay <= bays; bay++) {
    const pitch = 128 / bays;
    const x = -63.8 + bay * pitch;
    box('frame', x, 1.1, 73.79, x + 0.12, 28.3, 74, surround);
    if (bay < bays && detail > 0) {
      quad4(
        out,
        'glass',
        [x + 0.2, 5.2, 73.84],
        [x + pitch - 0.1, 5.2, 73.84],
        [x + pitch - 0.1, 27.9, 73.84],
        [x + 0.2, 27.9, 73.84],
        glass[bay % glass.length],
      );
    }
  }
  for (const y of [9.8, 15.8, 23.8])
    box('frame', -87.9, y, -35.95, -79.9, y + 0.23, 49.9, surround);
  for (let x = -82.8; x < -61; x += detail === 2 ? 1.24 : 3) {
    box('frame', x, 1.1, 76.69, x + 0.22, 44.1, 76.83, zinc);
  }
  if (detail === 0) return;
  for (const y of [9.6, 18.7, 27.69]) {
    box('frame', -75, y, -74.16, 73.6, y + 0.28, -73.76, surround);
    box('frame', 83, y, -57.9, 83.32, y + 0.28, 49.8, surround);
  }
  for (let i = 0; i < 7; i++) {
    const x = -61 + i * 18.3;
    box('wall', x, 0.65, -75, x + 9.5, 6.23, -73.9, concrete);
    box('frame', x + 0.4, 0.93, -75.04, x + 9.05, 5.85, -74.97, dark);
  }
  for (const x of [-51, -10, 32]) box('roof', x, 41.55, -42, x + 19.4, 43.57, -22, zinc);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);

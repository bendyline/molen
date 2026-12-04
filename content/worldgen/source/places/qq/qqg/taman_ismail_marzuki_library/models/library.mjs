/** Concrete roof steps and the shaded public gallery of Gedung Ali Sadikin. */
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  screen: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.1 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.17 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
};

const concrete = ['b0afa8', 'b7b6af', 'a8a8a2', 'b6b5ad'].map(rgb);
const glass = ['3e4a4d', '455359', '48575b', '414e54'].map(rgb);
const serviceGlass = ['647274', '6c7778', '687879', '717f7b'].map(rgb);
const iron = ['465052', '596265', '626868'].map(rgb);
const roof = rgb('989b93');
const deck = rgb('9b9a90');
const grass = [rgb('7b8c62'), rgb('899571'), rgb('77855d')];

const podiumRoof = 21.2;
const soffit = 6.1;

// Short groups of differing parapet heights form the musical roof profile.
const bays = [
  { min: -70, max: -57, roof: 23.8, front: 14.2 },
  { min: -57, max: -39, roof: 27.4, front: 12.7 },
  { min: -39, max: -23, roof: 30.9, front: 12.7 },
  { min: -23, max: -9, roof: 27.4, front: 12.7 },
  { min: -9, max: 5, roof: 34.5, front: 13.8 },
  { min: 5, max: 19, roof: 34.5, front: 13.8 },
  { min: 19, max: 32, roof: 38.1, front: 11.9 },
  { min: 32, max: 46, roof: 45.3, front: 11.9 },
  { min: 46, max: 59, roof: 50.8, front: 10.9 },
  { min: 59, max: 70, roof: 43.5, front: 11.9 },
];

const tone = (list, index) => list[index % list.length];
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function windows(out, x0, x1, low, high, z, color, front = z > 0) {
  const a = [x0, low, z];
  const b = [x1, low, z];
  const c = [x1, high, z];
  const d = [x0, high, z];
  if (front) quad(out, 'glazing', a, b, c, d, color);
  else quad(out, 'glazing', b, a, d, c, color);
}

function gallery(out, detail) {
  abox(out, 'ground', [-70.6, 0, -18.2], [70.6, 0.34, 19.8], deck);
  abox(out, 'concrete', [-70, 0.34, -17.5], [70, soffit, -4.2], concrete[2]);
  abox(out, 'concrete', [28, 0.34, -4.2], [68.2, soffit, 12.3], concrete[0]);
  abox(out, 'concrete', [-70, soffit, -17.5], [70, podiumRoof, 17.5], concrete[1]);
  abox(out, 'concrete', [-70, soffit - 0.36, -17.56], [70, soffit + 0.06, 17.58], concrete[2]);

  const pierSpacing = detail === 'skyline' ? 17 : 8.1;
  for (let x = -68.5; x <= 68.6; x += pierSpacing) {
    abox(out, 'concrete', [x - 0.54, 0.34, 15.05], [x + 0.54, soffit, 16.32], concrete[1]);
  }
  for (let x = -66.2; x < 16; x += 9.2) {
    windows(out, x + 0.45, x + 7.5, 0.52, 4.67, -4.18, glass[0], true);
  }
  for (const y of [7.8, 12.1, 16.4]) {
    for (let x = -66; x < 63; x += 12.3) {
      windows(out, x, x + 8.9, y, y + 1.74, -17.516, serviceGlass[1]);
    }
  }
  // The three shared reading-room floors read as a single shaded glazed band from the lawn.
  const columns = { skyline: 12, district: 24, street: 64, closeup: 84 }[detail];
  for (let i = 0; i < columns; i++) {
    const x0 = -66.2 + (132.4 * i) / columns;
    const x1 = -66.2 + (132.4 * (i + 1)) / columns;
    windows(out, x0, x1, 7.4, 19.9, 17.515, tone(glass, i));
    if (detail === 'skyline') continue;
    const finWidth = detail === 'district' ? 0.18 : 0.095;
    abox(out, 'screen', [x0, 7.16, 17.53], [x0 + finWidth, 20.02, 17.96], tone(iron, i));
    if (detail === 'closeup' && i % 3 === 1) {
      const span = x1 - x0;
      tri(
        out,
        'screen',
        [x0 + span * 0.19, 11.2, 17.84],
        [x1 - span * 0.19, 11.2, 17.84],
        [x0 + span * 0.5, 13.7, 17.84],
        iron[0],
      );
    }
  }
  for (const y of [7.04, 11.2, 15.58, 19.96]) {
    abox(out, 'concrete', [-66.45, y, 17.48], [66.45, y + 0.25, 17.6], concrete[2]);
  }
  for (const z of [-17.515, 17.59]) {
    abox(out, 'roof', [-70.04, 20.55, z - 0.16], [70.04, 21.32, z + 0.16], concrete[1]);
  }
}

function steppedBays(out, detail) {
  for (const [index, bay] of bays.entries()) {
    const { min, max, roof: high, front } = bay;
    const cap = tone(concrete, index);
    // A thin joint between upper concrete notes keeps individual masses legible at distance.
    const lo = min + 0.065;
    const hi = max - 0.065;
    abox(out, 'concrete', [lo, podiumRoof, -17.25], [hi, high - 0.62, front], cap);
    abox(out, 'roof', [min + 0.025, high - 0.62, -17.33], [max - 0.025, high, front + 0.24], roof);
    for (let y = 22.1; y + 2.0 < high - 0.8; y += 3.59) {
      const columns = detail === 'closeup' ? 6 : detail === 'street' ? 4 : 2;
      for (let i = 0; i < columns; i++) {
        const x = lo + 0.45 + ((hi - lo - 0.9) * i) / columns;
        const end = lo + 0.45 + ((hi - lo - 0.9) * (i + 1)) / columns;
        windows(out, x, end - 0.3, y, y + 2, front + 0.019, tone(glass, index + i));
        windows(out, x, end - 0.32, y + 0.21, y + 1.98, -17.269, tone(serviceGlass, i + index));
      }
      if (detail !== 'skyline') {
        abox(out, 'concrete', [lo, y - 0.25, front - 0.08], [hi, y + 0.01, front + 0.42], cap);
      }
    }
    if (detail === 'closeup' || detail === 'street') {
      for (let x = lo + 0.64; x < hi; x += 1.72) {
        abox(
          out,
          'concrete',
          [x, podiumRoof + 0.15, front],
          [x + 0.19, high - 0.62, front + 0.5],
          cap,
        );
      }
    }
  }
}

function approach(out, detail) {
  // A shallow lawn slope and pedestrian walk preserve the shaded public passage.
  const y = 0.025;
  const sections = [
    [
      [-66, y, 36.8],
      [-46, y, 37.8],
      [-44, 0.72, 25.2],
      [-68, 0.92, 24.2],
    ],
    [
      [-46, y, 37.8],
      [-29, y, 38],
      [-28, 0.86, 23.9],
      [-44, 0.72, 25.2],
    ],
    [
      [-29, y, 38],
      [-15, y, 36],
      [-14, 0.48, 22.5],
      [-28, 0.86, 23.9],
    ],
  ];
  for (const [index, cell] of sections.entries()) {
    quad(out, 'lawn', ...cell, grass[index]);
    const [a, b, c, d] = cell;
    const lower = ([x, , z]) => [x, 0, z];
    quad(out, 'ground', lower(c), lower(d), d, c, deck);
    if (index === 0) quad(out, 'ground', lower(d), lower(a), a, d, deck);
    if (index === sections.length - 1) quad(out, 'ground', lower(b), lower(c), c, b, deck);
  }
  abox(out, 'ground', [-70.1, 0, 19.78], [69.5, 0.23, 23.6], deck);
  abox(out, 'ground', [-13.72, 0, 23.56], [-4.9, 0.18, 39.9], deck);
  if (detail === 'closeup' || detail === 'street') {
    for (const x of [-66, -50, -34, -18, 8, 24]) {
      abox(out, 'screen', [x, 0.23, 21.56], [x + 0.07, 0.97, 21.63], iron[1]);
    }
  }
}

function build(out, detail) {
  gallery(out, detail);
  steppedBays(out, detail);
  approach(out, detail);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');

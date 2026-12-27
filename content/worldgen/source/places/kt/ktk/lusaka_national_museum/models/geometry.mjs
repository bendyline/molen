/** The footprint is inscribed in OSM way 288801150. Local +Z faces the forecourt. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  panel: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#455860', name: 'Museum glazing', roughness: 0.45 },
};
const stone = rgb('c7beaa'),
  ivory = rgb('d7cfbb'),
  shadow = rgb('455860'),
  steel = rgb('666760'),
  paving = rgb('afa898');

function build(out, detail) {
  // The centre of the mapped envelope lies about 4 m west of the runtime anchor.
  const block = (slot, color, x, w, z, d, lo, hi) =>
    box(out, slot, [x - 4.25 - w / 2, lo, z - d / 2], [x - 4.25 + w / 2, hi, z + d / 2], color);
  block('base', paving, 0, 45, -6.5, 42, -2.2, 1.25);
  block('panel', stone, 0, 44.5, -6.5, 41.5, 1.23, 11.3);
  block('roof', ivory, 0, 45, -6.5, 42, 11.25, 11.65);
  // A raised clerestory gives indirect light to the upper gallery.
  block('panel', ivory, 0, 15, -4, 22, 11.6, 13.7);
  block('glass', shadow, 0, 13, 7, 0.12, 12, 13.3);
  block('roof', paving, 0, 15.6, -4, 22.6, 13.65, 14);
  // Keep the stair inside the existing landing envelope and centre the lobby on it.
  block('base', paving, 0, 22, 16.15, 3.4, -2.2, 1.22);
  const n = [3, 5, 7, 7][detail];
  for (let i = 0; i < n; i++) {
    block(
      'base',
      i % 2 ? paving : stone,
      0,
      18,
      17.85 + (3.4 * (i + 0.5)) / n,
      3.4 / n,
      -2.2,
      1.2 - (i * 1.15) / n,
    );
  }
  block('glass', shadow, 0, 15, 14.25, 0.15, 1.18, 9.8);
  block('trim', steel, 0, 16.5, 16.1, 3.8, 5.65, 6);
  for (const side of [-1, 1]) {
    block('panel', ivory, side * 8, 1, 14.5, 0.6, 1.2, 11);
    block('trim', steel, side * 7.25, 0.32, 17.5, 0.32, 1.2, 5.7);
    block('panel', ivory, side * 15, 12, 14.3, 0.19, 2, 10.5);
    if (!detail) continue;
    for (let z = -22; z <= 10; z += 8) {
      block('glass', shadow, side * 22.25, 0.18, z, 2.1, 9, 10);
    }
    for (let x = 10.5; x < 21; x += 3)
      block('panel', stone, side * x, 0.32, 14.45, 0.17, 2.1, 10.4);
    if (detail >= 2)
      for (let y = 4; y < 10; y += 2) block('trim', paving, side * 15, 12, 14.4, 0.095, y, y + 0.1);
  }
  if (detail) {
    for (let x = -6; x <= 6; x += 2) block('trim', steel, x, 0.12, 14.36, 0.12, 1.2, 9.9);
    for (let y = 3.7; y < 10; y += 2.75) block('trim', steel, 0, 15, 14.39, 0.15, y, y + 0.12);
  }
  if (detail >= 2) {
    for (const x of [-3, -1, 1, 3]) block('glass', rgb('56707a'), x, 1.78, 14.45, 0.075, 1.23, 3.6);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);

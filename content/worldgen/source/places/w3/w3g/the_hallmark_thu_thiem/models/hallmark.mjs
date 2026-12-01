/** The 30-storey Hallmark office tower on Tran Bach Dang. */
import {
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.3, roughness: 0.25 },
  trim: { slot: 'trim', graph: 'metal_stainless', metallic: 0.39, roughness: 0.43 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.87 },
  foundation: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.83 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.82 },
};
const greenGlass = rgb('65909a');
const darkGlass = rgb('466573');
const warm = rgb('c4beab');
const silver = rgb('acb8b7');
const spandrel = rgb('7f9197');
const slate = rgb('606d73');
const grass = rgb('809671');

function mass(out, slot, x, z, width, depth, low, high, tint, chamfer = 1.3) {
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, low, z, width, depth, chamfer),
      chamferedRectangle(x, high, z, width, depth, chamfer),
    ],
    tint,
  );
}

function mainTower(out, tier) {
  const width = 40.2;
  const depth = 43.6;
  mass(out, 'glass', 0, -1.9, width, depth, 17.5, 116.8, greenGlass);
  mass(out, 'trim', 0, -1.9, width + 0.18, depth + 0.18, 116.76, 117.7, silver);
  mass(out, 'roof', -1.6, -2.6, 32.9, 31.5, 117.6, 120, slate);
  const divisions = [7, 14, 23, 29][tier];
  for (let index = 0; index <= divisions; index++) {
    const t = index / divisions - 0.5;
    const x = t * (width - 2.4);
    const z = -1.9 + t * (depth - 2.4);
    const thickness = index % 4 === 0 ? 0.25 : 0.17;
    for (const side of [-1, 1]) {
      const zz = -1.9 + (side * depth) / 2;
      const xx = (side * width) / 2;
      box(
        out,
        'trim',
        [x - thickness / 2, 17.48, zz - 0.15],
        [x + thickness / 2, 117.45, zz + 0.15],
        silver,
      );
      box(
        out,
        'trim',
        [xx - 0.15, 17.48, z - thickness / 2],
        [xx + 0.15, 117.45, z + thickness / 2],
        silver,
      );
    }
  }
  const step = [8, 4, 2, 1][tier];
  for (let i = step; i < 26; i += step) {
    const y = 18 + 3.76 * i;
    mass(out, 'trim', 0, -1.9, width + 0.08, depth + 0.08, y, y + 0.13, spandrel);
  }
}

function entry(out, tier) {
  mass(out, 'foundation', 0, 0.8, 56.4, 55.0, 0, 0.39, warm, 2.7);
  mass(out, 'glass', 0.5, 0.7, 47.3, 43.8, 0.38, 17.8, darkGlass, 1.35);
  mass(out, 'wall', 0.5, 0.8, 47.7, 43.8, 17.19, 17.84, slate);
  box(out, 'trim', [-21.7, 7.7, 21.7], [20.6, 8.48, 31.4], silver);
  box(out, 'glass', [-16.8, 0.39, 22.4], [15.7, 7.71, 22.71], greenGlass);
  for (const x of [-19.6, 18.5])
    box(out, 'wall', [x - 0.45, 0.39, 29.2], [x + 0.45, 7.71, 30.12], warm);
  for (let i = 0; i <= [4, 8, 12, 16][tier]; i++) {
    const x = -20.1 + (41 * i) / [4, 8, 12, 16][tier];
    box(out, 'trim', [x - 0.09, 0.41, 22.6], [x + 0.09, 17.18, 22.79], silver);
  }
  if (tier === 0) return;
  for (const side of [-1, 1]) {
    const x = side * 21.6;
    box(out, 'wall', [x - 1.8, 17.84, 14.6], [x + 1.8, 18.45, 21.5], warm);
    box(out, 'roof', [x - 1.6, 18.44, 14.8], [x + 1.6, 18.64, 21.3], grass);
  }
  for (let i = 0; i < [0, 4, 9, 15][tier]; i++) {
    const x = -20.8 + (40.7 / [0, 4, 9, 15][tier]) * (i + 0.5);
    box(out, 'trim', [x - 0.085, 7.45, 22.32], [x + 0.085, 7.7, 31.2], slate);
  }
}

function build(out, tier) {
  entry(out, tier);
  mainTower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);

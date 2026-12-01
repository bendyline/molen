/** Above-ground office blocks of The Nexus at 3A–3B Ton Duc Thang. */
import {
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.3, roughness: 0.26 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.25, roughness: 0.53 },
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.82 },
  foundation: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.82 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.85 },
};
const cyan = rgb('5c8295');
const dusk = rgb('4b6c7e');
const steel = rgb('bec9cc');
const charcoal = rgb('667483');
const pavement = rgb('b0af9d');
const green = rgb('799071');
const roof = rgb('9ba09a');

function mass(out, slot, low, high, width, depth, tint, x, z, cut = 0.8) {
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, low, z, width, depth, cut),
      chamferedRectangle(x, high, z, width, depth, cut),
    ],
    tint,
  );
}

function terrace(out, x, z, width, depth, y, tier) {
  mass(out, 'concrete', y - 0.68, y - 0.19, width, depth, steel, x, z);
  mass(out, 'roof', y - 0.18, y, width - 0.36, depth - 0.36, roof, x, z);
  if (tier === 0) return;
  for (const sign of [-1, 1]) {
    const a = z + sign * (depth / 2 - 1.15);
    box(
      out,
      'concrete',
      [x - width * 0.37, y, a - 0.76],
      [x + width * 0.37, y + 0.42, a + 0.76],
      steel,
    );
    box(
      out,
      'roof',
      [x - width * 0.36, y + 0.42, a - 0.59],
      [x + width * 0.36, y + 0.68, a + 0.59],
      green,
    );
  }
}

function tower(out, tower, tier) {
  const { x, z, width, depth, height, floors, color } = tower;
  mass(out, 'foundation', 0, 0.7, width + 6.0, depth + 5.0, pavement, x, z);
  mass(out, 'glass', 0.7, 15.1, width - 2.4, depth - 1.7, dusk, x, z);
  mass(out, 'glass', 15.05, height - 4.4, width, depth, color, x, z);
  const grid = tower.floors === 35 ? 11 : 13;
  const divisions = tier === 0 ? 2 : tier === 1 ? 5 : tier === 2 ? Math.floor(grid * 0.75) : grid;
  for (let i = 0; i <= divisions; i++) {
    const p = (i / divisions - 0.5) * (width - 2.15);
    for (const q of [-1, 1]) {
      const edge = z + (q * depth) / 2;
      box(
        out,
        'trim',
        [x + p - 0.074, 15.16, edge - 0.061],
        [x + p + 0.074, height - 4.58, edge + 0.061],
        steel,
      );
    }
  }
  for (let i = 0; i <= divisions; i++) {
    const p = (i / divisions - 0.5) * (depth - 2.15);
    for (const q of [-1, 1]) {
      const edge = x + (q * width) / 2;
      box(
        out,
        'trim',
        [edge - 0.067, 15.16, z + p - 0.076],
        [edge + 0.067, height - 4.58, z + p + 0.076],
        steel,
      );
    }
  }
  const courseEvery = [10, 4, 2, 1][tier];
  for (let level = courseEvery; level < floors - 3; level += courseEvery) {
    const y = 15.2 + ((height - 20.1) * level) / (floors - 3);
    mass(out, 'trim', y, y + 0.14, width + 0.09, depth + 0.09, charcoal, x, z);
  }
  terrace(out, x, z, width + 1.2, depth + 1.1, 15.1, tier);
  terrace(out, x, z, width + 0.1, depth + 0.1, height - 4.35, tier);
  mass(out, 'trim', height - 4.4, height, width * 0.66, depth * 0.68, steel, x + 0.45, z - 0.8);
  if (tier < 2) return;
  for (let i = 1; i < 7; i++) {
    const p = (i / 7 - 0.5) * (width - 5);
    box(
      out,
      'trim',
      [x + p - 0.11, 0.69, z + depth / 2 - 1.0],
      [x + p + 0.11, 15.0, z + depth / 2 - 0.71],
      steel,
    );
  }
}

function build(out, tier) {
  tower(
    out,
    { x: 7.0, z: -31, width: 40.2, depth: 39.6, height: 141, floors: 26, color: cyan },
    tier,
  );
  tower(
    out,
    { x: -6.8, z: 28, width: 35.7, depth: 34.7, height: 160, floors: 35, color: dusk },
    tier,
  );
  mass(out, 'foundation', 0.02, 0.25, 32.1, 16.8, pavement, -0.4, -2.05, 1.7);
  if (tier === 0) return;
  for (const x of [-9.8, 8.65]) {
    mass(out, 'concrete', 0.25, 0.88, 4.0, 11.1, steel, x, -2.05);
    mass(out, 'roof', 0.89, 1.09, 3.42, 10.52, green, x, -2.05);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);

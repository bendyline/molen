/** People's Palace exterior, focused on the 32-pier ceremonial front. */
import {
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', metallic: 0, roughness: 0.68 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.19, roughness: 0.36 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'metal_painted', metallic: 0.34, roughness: 0.77 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', metallic: 0.32, roughness: 0.67 },
};
const cream = rgb('ded8c8');
const concrete = rgb('beb6a5');
const stone = rgb('b7b1a5');
const shade = rgb('58717a');
const pale = rgb('92a3a4');
const glyph = rgb('8f7565');
const copper = rgb('9e8774');
const seam = rgb('a89a83');

function block(out, slot, x, z, width, depth, low, high, tint, corner = 1.1) {
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, low, z, width, depth, corner),
      chamferedRectangle(x, high, z, width, depth, corner),
    ],
    tint,
  );
}

function masses(out) {
  block(out, 'base', 0, -1, 225.0, 135.0, 0, 0.92, stone, 1.45);
  block(out, 'wall', 0, -1, 221.5, 130.8, 0.88, 3.12, concrete, 1.0);
  block(out, 'wall', 0, -3.1, 214, 115.6, 3.12, 24.8, cream, 1.6);
  block(out, 'wall', 0, -9.1, 224, 120.0, 24.72, 26.64, cream, 1.6);
  block(out, 'roof', 0, -9.3, 221, 119, 26.59, 26.98, copper, 1.8);
  block(out, 'wall', 0, -14.6, 124, 80.5, 26.88, 29.27, concrete, 2.3);
  block(out, 'roof', 0, -15, 125, 81.0, 29.22, 29.8, copper, 2.3);
}

function front(out, detail) {
  const front = 54.78;
  box(out, 'glass', [-103.6, 3.16, front - 0.3], [103.6, 24.92, front + 0.16], shade);
  box(out, 'wall', [-109.55, 25.08, 49.5], [109.55, 27.06, 65.1], cream);
  box(out, 'roof', [-109.6, 26.93, 49.6], [109.6, 27.46, 65.07], copper);
  for (let i = 0; i < 32; i++) {
    const x = -104.25 + (208.5 * i) / 31;
    box(out, 'marble', [x - 0.91, 3.11, 59.06], [x + 0.91, 25.12, 61.41], cream);
    if (detail.tier < 2) continue;
    box(out, 'base', [x - 1.08, 3.11, 58.88], [x + 1.08, 3.45, 61.59], stone);
    box(out, 'wall', [x - 1.03, 24.62, 58.91], [x + 1.03, 25.16, 61.56], concrete);
  }
  for (const y of [3.33, 10.72, 17.82, 24.42])
    box(out, 'wall', [-104, y, front], [104, y + 0.52, front + 0.66], concrete);
  for (let i = 0; i < detail.frontFrames; i++) {
    const x = -103.5 + ((i + 0.5) * 207) / detail.frontFrames;
    box(out, 'bronze', [x - 0.11, 3.19, front + 0.1], [x + 0.11, 24.76, front + 0.31], glyph);
    if (detail.tier < 2 || i % 3 !== 0) continue;
    box(out, 'bronze', [x + 0.24, 11.55, front + 0.13], [x + 0.52, 16.98, front + 0.31], seam);
  }
  for (let i = 0; i < detail.stairs; i++) {
    const y = (3.12 * (i + 1)) / detail.stairs;
    const z = 76 - (11.7 * i) / detail.stairs;
    box(out, 'base', [-89.7, 0.005, 60.75], [89.7, y, z], i % 2 ? stone : concrete);
  }
}

function sideWindows(out, detail) {
  for (let k = 0; k < 3; k++) {
    const y = 4.5 + k * 6.68;
    for (const sign of [-1, 1]) {
      const x = sign * 106.98;
      box(out, 'glass', [x - 0.11, y, -57.8], [x + 0.11, y + 4.97, 50.65], pale);
      if (detail.tier === 0) continue;
      for (let i = 0; i < detail.sideFrames; i++) {
        const z = -56.4 + ((i + 0.5) * 105.6) / detail.sideFrames;
        box(out, 'marble', [x - 0.19, y, z - 0.13], [x + 0.19, y + 5.0, z + 0.13], cream);
      }
    }
    box(out, 'glass', [-101.2, y, -61.03], [101.2, y + 4.87, -60.77], shade);
    if (detail.tier === 0) continue;
    for (let i = 0; i < detail.sideFrames; i++) {
      const x = -98 + (i * 196) / (detail.sideFrames - 1);
      box(out, 'marble', [x - 0.16, y, -61.1], [x + 0.16, y + 4.9, -60.8], cream);
    }
  }
}

function build(out, detail) {
  masses(out);
  front(out, detail);
  sideWindows(out, detail);
}

export const buildSkyline = (out) =>
  build(out, { tier: 0, frontFrames: 8, sideFrames: 0, stairs: 2 });
export const buildDistrict = (out) =>
  build(out, { tier: 1, frontFrames: 22, sideFrames: 15, stairs: 5 });
export const buildStreet = (out) =>
  build(out, { tier: 2, frontFrames: 43, sideFrames: 23, stairs: 9 });
export const buildCloseup = (out) =>
  build(out, { tier: 3, frontFrames: 62, sideFrames: 31, stairs: 14 });

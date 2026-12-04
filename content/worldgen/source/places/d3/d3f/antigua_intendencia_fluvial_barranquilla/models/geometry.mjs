/** Canal-facing, two-storey port office reconstructed from its restored exterior. */
import { abox, fbox, lathe, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.88 },
  sash: { slot: 'trim', graph: 'wood_plain', roughness: 0.72 },
  railing: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.24 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.05 },
};
const blue = rgb('a1c4cc');
const pale = rgb('eae8dc');
const sandstone = rgb('b9b1a0');
const glazed = rgb('384d56');
const warmSash = rgb('545255');
const darkRail = rgb('4b5151');
const tiles = [rgb('aa503b'), rgb('9e503c'), rgb('be6047'), rgb('ac563d')];

const left = -10.4;
const right = 10.4;
const front = 7.28;
const rear = -8.80;
const foot = -0.72;

function hipRoof(out) {
  const a = [-10.61, 7.01, -9.06];
  const b = [10.67, 7.01, -9.06];
  const c = [10.67, 7.01, 7.82];
  const d = [-10.61, 7.01, 7.82];
  const u = [-3.95, 9.14, -0.66];
  const v = [4.01, 9.14, -0.66];
  quad4(out, 'roof', a, u, v, b, tiles[1]);
  tri(out, 'roof', b, v, c, tiles[0]);
  quad4(out, 'roof', c, v, u, d, tiles[2]);
  tri(out, 'roof', d, u, a, tiles[3]);
}

function opening(out, F, center, width, low, high, tier, doorway = false) {
  const leftJamb = center - width / 2;
  const rightJamb = center + width / 2;
  const rim = tier > 1 ? 0.105 : 0.12;
  if (tier === 0) {
    quad4(out, 'trim', F.P(leftJamb-rim,low-rim,0.05), F.P(rightJamb+rim,low-rim,0.05),
      F.P(rightJamb+rim,high+rim,0.05), F.P(leftJamb-rim,high+rim,0.05), pale);
    quad4(out, 'glass', F.P(leftJamb,low,0.065), F.P(rightJamb,low,0.065),
      F.P(rightJamb,high,0.065), F.P(leftJamb,high,0.065), glazed);
    return;
  }
  fbox(out, 'trim', F, leftJamb - rim, rightJamb + rim, low - rim, high + rim * 1.35, 0.02, 0.17, pale);
  fbox(out, doorway ? 'sash' : 'glass', F, leftJamb, rightJamb, low, high, 0.13, 0.179, doorway ? warmSash : glazed);
  if (tier < 2) return;
  fbox(out, 'sash', F, center - 0.025, center + 0.025, low, high, 0.18, 0.20, warmSash);
  for (const y of [low + (high - low) * 0.33, low + (high - low) * 0.7])
    fbox(out, 'sash', F, leftJamb, rightJamb, y - 0.024, y + 0.024, 0.18, 0.2, warmSash);
  fbox(out, 'trim', F, leftJamb - 0.15, rightJamb + 0.15, high + 0.09, high + 0.19, 0.025, 0.20, pale);
}

function walls(out, tier) {
  abox(out, 'base', [left, foot, rear], [right, 0.20, front], sandstone);
  abox(out, 'shell', [left, 0.20, rear], [right, 6.75, front], blue);
  const solidBand = (y, thickness, projection = 0.13) => abox(out, 'trim',
    [left - projection, y, rear - projection],
    [right + projection, y + thickness, front + projection],
    pale, { bottom: false });
  solidBand(0.26, 0.16, 0.05);
  solidBand(3.35, 0.16);
  solidBand(6.66, 0.34, 0.2);
  if (tier > 0) solidBand(6.47, 0.13, 0.08);
  const sides = [
    wallFace([left, front], [right, front]),
    wallFace([right, front], [right, rear]),
    wallFace([right, rear], [left, rear]),
    wallFace([left, rear], [left, front]),
  ];
  for (const [i, F] of sides.entries()) {
    const count = i % 2 === 0 ? 7 : 5;
    for (let row = 0; row < 2; row++) {
      const low = row ? 4.02 : i === 2 ? 1.90 : 1.02;
      const high = row ? 6.13 : 2.91;
      for (let bay = 0; bay < count; bay++) {
        const center = F.length * (bay + 0.5) / count;
        const portico = i === 0 && bay === 3;
        const width = portico ? 2.0 : 1.32;
        opening(out, F, center, width, portico ? row ? 3.57 : 0.37 : low, high, tier, portico && !row);
      }
    }
    if (tier === 0) continue;
    const blockCount = tier === 1 ? 5 : 10;
    for (const edge of [0.16, F.length - 0.88]) for (let j = 0; j < blockCount; j++) {
      const y = 0.46 + (j / blockCount) * 5.84;
      fbox(out, 'trim', F, edge, edge + (j % 2 ? 0.72 : 0.52), y, y + 0.21, 0.015, 0.095, pale);
    }
  }
}

function canalPortico(out, tier) {
  const slab = [-3, 0.29, front];
  abox(out, 'base', [-3, foot, front], [3, 0.29, 8.92], sandstone);
  abox(out, 'trim', slab, [3, 0.43, 8.92], pale);
  abox(out, 'trim', [-3, 3.28, front], [3, 3.65, 8.92], pale);
  for (const x of [-2.59, -0.86, 0.86, 2.59])
    lathe(out, 'trim', [x, 8.63], [
      [0.43, 0.22, 0.22], [0.67, 0.22, 0.22], [0.74, 0.16, 0.16],
      [3.00, 0.14, 0.14], [3.08, 0.21, 0.21], [3.28, 0.21, 0.21],
    ], [6, 8, 12, 16][tier], pale, { capTop: false });
  const rail = wallFace([-2.94, 8.83], [2.94, 8.83]);
  fbox(out, 'trim', rail, 0, rail.length, 3.65, 3.85, -0.09, 0.04, pale);
  fbox(out, 'trim', rail, 0, rail.length, 4.40, 4.54, -0.09, 0.04, pale);
  const rails = [7, 12, 18, 21][tier];
  for (let i = 0; i < rails; i++) {
    const u = ((i + 0.5) / rails) * rail.length;
    fbox(out, 'railing', rail, u - 0.025, u + 0.025, 3.84, 4.40, -0.055, 0.0, darkRail);
  }
  for (const x of [-2.94, 2.83])
    abox(out, 'trim', [x, 4.40, front], [x + 0.11, 4.54, 8.85], pale);
}

function build(out, tier) {
  walls(out, tier);
  hipRoof(out);
  canalPortico(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);

/**
 * Nabemba Tower, Brazzaville: a round shaft of 48 pale vertical ribs over dark glass, widest at its
 * foot, a little drawn in at mid-height and flaring again to the rim, standing on a set-back stem
 * and a low red-brown podium. Rib count, profile, roof drum and masts are read from the open 2016
 * river photograph (reference-rights/open-review.md); 106 m and 30 storeys are published.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { abox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.63 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.73 },
};
const rib = rgb('d6c8ae');
const ribSide = rgb('b3a68e');
const spandrel = rgb('7d868b');
const soffit = rgb('56585c');
const stone = rgb('a7a294');
const brick = rgb('96624f');
const drum = rgb('5a5870');
const mast = rgb('a9aaa8');
const pane = rgb('5d7078');
const glass = ['5a6c77', '637580', '566771', '606f79'].map(rgb);

const FOOT = 11;
const TOP = 106;
const FLOORS = 30;
// Radius at shares of the shaft height, from the photograph's width at each level.
const PROFILE = [[0, 16.2], [0.08, 15.65], [0.18, 15.0], [0.3, 14.4], [0.42, 14.1], [0.55, 14.0], [0.7, 14.05], [0.82, 14.35], [0.92, 14.95], [1, 15.6]];
const radius = (y) => {
  const t = Math.max(0, Math.min(1, (y - FOOT) / (TOP - FOOT)));
  let i = 1;
  while (i < PROFILE.length - 1 && PROFILE[i][0] < t) i++;
  const [t0, r0] = PROFILE[i - 1];
  const [t1, r1] = PROFILE[i];
  return r0 + ((r1 - r0) * (t - t0)) / (t1 - t0);
};
const point = (y, a, r) => [Math.cos(a) * r, y, Math.sin(a) * r];

function band(out, slot, count, y0, y1, r0, r1, paint) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * 2 * Math.PI;
    const b = ((i + 1) / count) * 2 * Math.PI;
    quad4(out, slot, point(y0, a, r0), point(y1, a, r1), point(y1, b, r1), point(y0, b, r0), Array.isArray(paint[0]) ? paint[i % paint.length] : paint);
  }
}
function disc(out, slot, count, y, r, color) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * 2 * Math.PI;
    const b = ((i + 1) / count) * 2 * Math.PI;
    tri(out, slot, [0, y, 0], point(y, b, r), point(y, a, r), color);
  }
}

function make(out, detail) {
  const ribs = [16, 24, 48][detail];
  const cuts = [[0, 0.18, 0.42, 0.7, 0.88, 1], [0, 0.1, 0.24, 0.42, 0.62, 0.8, 0.92, 1], [0, 0.05, 0.11, 0.18, 0.27, 0.38, 0.5, 0.62, 0.73, 0.82, 0.89, 0.95, 1]][detail];
  const levels = cuts.map((t) => FOOT + t * (TOP - 0.9 - FOOT));

  // Podium, stem and the dark underside of the shaft.
  abox(out, 'base', [-12.6, -2.6, -10.6], [12.6, 0.35, 10.6], stone);
  abox(out, 'wall', [-12, 0.3, -10], [12, 5.6, 10], brick);
  abox(out, 'trim', [-12.25, 5.55, -10.25], [12.25, 6.05, 10.25], rib);
  band(out, 'glazing', ribs, 6, 9.2, 8.2, 8.2, pane);
  band(out, 'wall', ribs, 9.15, FOOT, 8.2, radius(FOOT), soffit);
  if (detail) {
    abox(out, 'glazing', [-6.7, 0.5, 9.9], [6.7, 4.2, 10.07], pane);
    abox(out, 'trim', [-7.05, 4.2, 9.8], [7.05, 4.65, 11.6], rib);
    for (const x of [-6.6, -2.2, 2.2, 6.6]) abox(out, 'wall', [x - 0.22, 0.3, 10], [x + 0.22, 4.25, 10.35], rib);
  }

  // Dark glass skin, then the ribs in front of it.
  for (let j = 0; j + 1 < levels.length; j++) band(out, 'glazing', ribs, levels[j], levels[j + 1], radius(levels[j]), radius(levels[j + 1]), detail > 1 ? glass : glass[0]);
  if (detail > 1) {
    for (let floor = 1; floor < FLOORS; floor++) {
      const y = FOOT + (floor * (TOP - 0.9 - FOOT)) / FLOORS;
      band(out, 'trim', ribs, y - 0.28, y + 0.28, radius(y - 0.28) + 0.05, radius(y + 0.28) + 0.05, spandrel);
    }
  }
  const half = (Math.PI / ribs) * [0.5, 0.46, 0.46][detail];
  const proud = [0.12, 0.35, 0.42][detail];
  for (let i = 0; i < ribs; i++) {
    const a = ((i + 0.5) / ribs) * 2 * Math.PI;
    for (let j = 0; j + 1 < levels.length; j++) {
      const [y0, y1] = [levels[j], levels[j + 1]];
      const [r0, r1] = [radius(y0), radius(y1)];
      quad4(out, 'wall', point(y0, a - half, r0 + proud), point(y1, a - half, r1 + proud), point(y1, a + half, r1 + proud), point(y0, a + half, r0 + proud), rib);
      if (detail < 2) continue;
      quad4(out, 'wall', point(y0, a - half, r0), point(y1, a - half, r1), point(y1, a - half, r1 + proud), point(y0, a - half, r0 + proud), ribSide);
      quad4(out, 'wall', point(y0, a + half, r0 + proud), point(y1, a + half, r1 + proud), point(y1, a + half, r1), point(y0, a + half, r0), ribSide);
    }
  }

  // Thin rim, roof, plant drum and the two masts.
  const rim = radius(TOP) + 0.56;
  band(out, 'trim', ribs, FOOT - 0.05, FOOT + 0.45, radius(FOOT) + 0.56, radius(FOOT + 0.45) + 0.56, rib);
  band(out, 'trim', ribs, TOP - 0.9, TOP, rim - 0.08, rim, rib);
  disc(out, 'roof', ribs, TOP, rim, stone);
  band(out, 'wall', Math.min(ribs, 24), TOP - 0.05, TOP + 2.6, 7, 7, drum);
  disc(out, 'roof', Math.min(ribs, 24), TOP + 2.6, 7, drum);
  beam(out, 'trim', [-1.2, TOP + 2.5, 0.6], [-1.2, 122, 0.6], 0.9, 0.9, mast);
  beam(out, 'trim', [-1.2, 121.9, 0.6], [-1.2, 131, 0.6], 0.36, 0.36, mast);
  beam(out, 'trim', [2.4, TOP + 2.5, -1.4], [2.4, 117.5, -1.4], 0.5, 0.5, mast);
  if (detail) for (const y of [111, 114.5, 118, 121.4]) abox(out, 'trim', [-1.95, y, -0.15], [-0.45, y + 0.3, 1.35], mast);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);

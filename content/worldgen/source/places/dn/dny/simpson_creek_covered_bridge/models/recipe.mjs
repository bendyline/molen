// Simpson Creek Covered Bridge: A red covered timber bridge of one span with vertical boards, an open strip under the eaves, sheltered portals with cut corners and a pale metal roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'simpson_creek_covered_bridge',
  title: 'Simpson Creek Covered Bridge',
  anchor: [-80.27942,39.3087589],
  heading: 73.439,
  description: 'A red covered timber bridge of one span with vertical boards, an open strip under the eaves, sheltered portals with cut corners and a pale metal roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: '8e3f38', trim: '8e3f38', roof: 'c3c8c4', base: '8d8576' },
  mat: { wall: 'wood_vertical', trim: 'wood_vertical', roof: 'metal_standing_seam', base: 'stone_ashlar' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 26,
      w: 5.2,
      h: 4.1,
      rise: 1.55,
      vent: 0.75,
      truss: 'king',
      portal: { shape: 'cant', w: 4.1, h: 3.6, cut: 0.9 },
      shelter: 1.1,
      drop: 8,
      abut: 2.4,
      stone: '8d8576',
      timber: '6b5644'
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

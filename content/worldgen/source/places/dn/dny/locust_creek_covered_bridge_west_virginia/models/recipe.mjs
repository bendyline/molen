// Locust Creek Covered Bridge: A covered bridge of dark, unpainted vertical boards with a narrow open strip under a silver metal roof. The portals have cut corners, and dry-laid stone carries both ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'locust_creek_covered_bridge_west_virginia',
  title: 'Locust Creek Covered Bridge',
  anchor: [-80.2502258,38.0795617],
  heading: 32.829,
  description: 'A covered bridge of dark, unpainted vertical boards with a narrow open strip under a silver metal roof. The portals have cut corners, and dry-laid stone carries both ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [],
  tone: { wall: '5b4d45', trim: '5b4d45', roof: 'b4bbbd', base: 'a08b6d' },
  mat: { wall: 'wood_vertical', trim: 'wood_vertical', roof: 'metal_corrugated', base: 'stone_drywall' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 37,
      w: 5.4,
      h: 4.5,
      rise: 1.85,
      vent: 0.38,
      truss: 'x',
      bays: 13,
      portal: { shape: 'cant', w: 3.7, h: 4.1, cut: 0.95 },
      drop: 7,
      abut: 3.2,
      stone: 'a08b6d',
      timber: '6f6156',
      over: 0.42,
      gable: 0.42
    },
    {
      t: 'boxes',
      color: '5b4d45',
      slot: 'wall',
      near: 1,
      at: [[0,-0.72,-2.72,36.9,0.95,0.12],[0,-0.72,2.72,36.9,0.95,0.12]]
    },
    {
      t: 'boxes',
      color: 'a08b6d',
      slot: 'base',
      near: 1,
      at: [[-19.6,-7,-3.05,2.2,6.88,0.8],[-19.6,-7,3.05,2.2,6.88,0.8],[19.6,-7,-3.05,2.2,6.88,0.8],[19.6,-7,3.05,2.2,6.88,0.8]]
    }
  ],
  bury: 2.5,
  raise: { by: [3.65, 0.024324, 0], foot: -7, top: -1 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Ponn Humpback Covered Bridge: Ponn Humpback Covered Bridge as it stood before the 2013 fire: a long, dark-boarded timber bridge with a Burr arch on two cut-stone piers. The kit cannot raise the middle of a covered bridge, so the hump is missing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ponn_humpback_covered_bridge',
  title: 'Ponn Humpback Covered Bridge',
  anchor: [-82.3764005,39.0478586],
  heading: -82.235,
  description: 'Ponn Humpback Covered Bridge as it stood before the 2013 fire: a long, dark-boarded timber bridge with a Burr arch on two cut-stone piers. The kit cannot raise the middle of a covered bridge, so the hump is missing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  masses: [],
  tone: { base: '8a806c', wall: '5a4a3b', trim: '6b5a48', roof: '5d5f5b' },
  mat: { base: 'stone_sandstone', wall: 'wood_vertical', trim: 'wood_vertical', roof: 'metal_standing_seam' },
  parts: [
    {
      t: 'coveredbridge',
      at: [0,0],
      len: 44,
      w: 5.1,
      h: 4.1,
      y: 0,
      rise: 1.45,
      color: '5a4a3b',
      trimColor: '75624d',
      timber: '7a6650',
      roofColor: '676a66',
      vent: 0.9,
      truss: 'x',
      arch: true,
      portal: { shape: 'cant', w: 3.9, h: 3.5 },
      drop: 5,
      abut: 2.2,
      piers: [[-13,2.4],[13,2.4]],
      stone: '8a806c'
    }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

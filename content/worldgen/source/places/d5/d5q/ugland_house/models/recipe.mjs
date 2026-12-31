// Ugland House: White five-storey office block on a green ground floor, with red lattice balcony rails, a middle bay that steps forward and a wide dark green roof slab.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ugland_house',
  title: 'Ugland House',
  anchor: [-81.38550214,19.29211288],
  heading: 23.962,
  description: 'White five-storey office block on a green ground floor, with red lattice balcony rails, a middle bay that steps forward and a wide dark green roof slab.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[24.59,12.01],[24.56,-12.34],[-24.66,-12.05],[-24.49,11.92]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e8e4d6', wall2: '5f8a78', trim: 'f0ede2', roof: '35605a', base: '4a6c5e', glass: '26333a', door: '24343a' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3.6, w: 1.9, h: 0.55, surround: 'none' },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -1.6,
      y: 4.2,
      h: 10.4,
      floors: 3,
      face: { bay: 3.1, w: 1.7, h: 0.55, lights: [2,1], surround: 'none', frame: '2c4a44' },
      courses: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-23.3,0,2.6,12,0] },
      y: 4.2,
      h: 13.8,
      floors: 4,
      face: { bay: 3.1, w: 1.7, h: 0.55, lights: [2,1], surround: 'none', frame: '2c4a44' },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -3.4,
      y: 14.6,
      h: 3.4,
      floors: 1,
      face: { bay: 3.1, w: 1.7, h: 0.55, lights: [2,1], surround: 'none', frame: '2c4a44' },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -1.8,
      y: 18,
      h: 0.55,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      color: '35605a',
      roof: { type: 'flat', slot: 'roof', color: '35605a' }
    },
    {
      of: { rect: [-23.3,0,4,13.4,0] },
      y: 18.56,
      h: 0.35,
      floors: 1,
      face: 'blank',
      color: '35605a',
      roof: { type: 'flat', color: '35605a' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,1,2,3], y: 4.2, d: -0.15, color: 'a5443a', kind: 'wood' },
    { t: 'bands', mass: 0, edges: [2], ys: [4.5], h: 0.35, out: 0.25, color: 'a5443a' },
    { t: 'balustrade', mass: 2, edges: 'all', y: 13.8, d: -0.15, color: 'a5443a', kind: 'wood' },
    { t: 'box', at: [-23.45,7.45,-8.8], size: [1.2,0.2,4.2], color: 'f0ede2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-23.45,10.9,-8.8], size: [1.2,0.2,4.2], color: 'f0ede2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-23.45,7.45,8.8], size: [1.2,0.2,4.2], color: 'f0ede2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-23.45,10.9,8.8], size: [1.2,0.2,4.2], color: 'f0ede2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-24,7.65,-8.8], size: [0.12,0.95,4.2], color: 'a5443a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-24,11.1,-8.8], size: [0.12,0.95,4.2], color: 'a5443a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-24,7.65,8.8], size: [0.12,0.95,4.2], color: 'a5443a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-24,11.1,8.8], size: [0.12,0.95,4.2], color: 'a5443a', deg: 0, slot: 'trim' },
    { t: 'door', mass: 0, edge: 2, w: 3.4, h: 3.2, color: '24343a', lights: [4,2] }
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

// Peninnis Lighthouse: The Peninnis Head light on St Mary’s, Isles of Scilly: an open black iron frame carrying a white drum, a railed white gallery and a white lantern with a black cap, inside a black railing on the granite headland.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peninnis_lighthouse',
  title: 'Peninnis Lighthouse',
  anchor: [-6.3035,49.9046],
  heading: -33,
  description: 'The Peninnis Head light on St Mary’s, Isles of Scilly: an open black iron frame carrying a white drum, a railed white gallery and a white lantern with a black cap, inside a black railing on the granite headland.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f0efe9', trim: 'e8e6e0', roof: '8d8f8e', base: '9a5a45', glass: '39454d', door: '3c6a48', wall2: '1b1d20' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'membrane', base: 'brick', wall2: 'metal_painted' },
  masses: [
    {
      of: { rect: [-5.3,-13.4,4.1,9.6,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: '3c6a48' },
      base: { h: 0.2 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-5.6,-3.9],
      n: 8,
      deg: 0,
      h: 6.6,
      r: 2.05,
      top: 1.55,
      legs: 8,
      stages: 2,
      leg: 0.11,
      color: '1b1d20',
      tube: 0.35,
      tubeColor: '1b1d20',
      gallery: false,
      lantern: false
    },
    { t: 'turned', at: [-5.6,-3.9], n: 20, slot: 'wall2', layers: [[6.35,1.3],[6.6,1.75]] },
    {
      t: 'beacon',
      at: [-5.6,-3.9],
      y: 6.6,
      h: 3.4,
      r: 1.7,
      top: 1.68,
      color: 'f0efe9',
      door: false,
      windows: { n: 1, from: 1.6, w: 0.35, h: 0.5, deg: [20,140,260], frame: false },
      gallery: { out: 0.55, style: 'brackets', color: 'f0efe9', deck: 'f0efe9' },
      iron: 'e8e6e0',
      watch: false,
      lantern: {
        r: 1.2,
        h: 2.8,
        sill: 1.1,
        n: 10,
        color: 'f0efe9',
        sillColor: 'f0efe9',
        roof: '1b1d20',
        top: 'dome',
        rise: 0.8,
        vane: true
      }
    },
    { t: 'turned', at: [-5.6,-3.9], n: 16, slot: 'base', layers: [[-0.8,3.6],[0.3,3.6],[0.31,2.4]] },
    {
      t: 'rods',
      slot: 'wall2',
      color: '1b1d20',
      near: 1,
      lines: [
        [[-5.6,1.5,-0.5],[-4.72,1.5,-0.62],0.05],
        [[-5.6,0.3,-0.5],[-5.6,1.5,-0.5],0.045],
        [[-4.72,1.5,-0.62],[-3.9,1.5,-0.96],0.05],
        [[-4.72,0.3,-0.62],[-4.72,1.5,-0.62],0.045],
        [[-3.9,1.5,-0.96],[-3.2,1.5,-1.5],0.05],
        [[-3.9,0.3,-0.96],[-3.9,1.5,-0.96],0.045],
        [[-3.2,1.5,-1.5],[-2.66,1.5,-2.2],0.05],
        [[-3.2,0.3,-1.5],[-3.2,1.5,-1.5],0.045],
        [[-2.66,1.5,-2.2],[-2.32,1.5,-3.02],0.05],
        [[-2.66,0.3,-2.2],[-2.66,1.5,-2.2],0.045],
        [[-2.32,1.5,-3.02],[-2.2,1.5,-3.9],0.05],
        [[-2.32,0.3,-3.02],[-2.32,1.5,-3.02],0.045],
        [[-2.2,1.5,-3.9],[-2.32,1.5,-4.78],0.05],
        [[-2.2,0.3,-3.9],[-2.2,1.5,-3.9],0.045],
        [[-2.32,1.5,-4.78],[-2.66,1.5,-5.6],0.05],
        [[-2.32,0.3,-4.78],[-2.32,1.5,-4.78],0.045],
        [[-2.66,1.5,-5.6],[-3.2,1.5,-6.3],0.05],
        [[-2.66,0.3,-5.6],[-2.66,1.5,-5.6],0.045],
        [[-3.2,1.5,-6.3],[-3.9,1.5,-6.84],0.05],
        [[-3.2,0.3,-6.3],[-3.2,1.5,-6.3],0.045],
        [[-3.9,1.5,-6.84],[-4.72,1.5,-7.18],0.05],
        [[-3.9,0.3,-6.84],[-3.9,1.5,-6.84],0.045],
        [[-4.72,1.5,-7.18],[-5.6,1.5,-7.3],0.05],
        [[-4.72,0.3,-7.18],[-4.72,1.5,-7.18],0.045],
        [[-5.6,1.5,-7.3],[-6.48,1.5,-7.18],0.05],
        [[-5.6,0.3,-7.3],[-5.6,1.5,-7.3],0.045],
        [[-6.48,1.5,-7.18],[-7.3,1.5,-6.84],0.05],
        [[-6.48,0.3,-7.18],[-6.48,1.5,-7.18],0.045],
        [[-7.3,1.5,-6.84],[-8,1.5,-6.3],0.05],
        [[-7.3,0.3,-6.84],[-7.3,1.5,-6.84],0.045],
        [[-8,1.5,-6.3],[-8.54,1.5,-5.6],0.05],
        [[-8,0.3,-6.3],[-8,1.5,-6.3],0.045],
        [[-8.54,1.5,-5.6],[-8.88,1.5,-4.78],0.05],
        [[-8.54,0.3,-5.6],[-8.54,1.5,-5.6],0.045],
        [[-8.88,1.5,-4.78],[-9,1.5,-3.9],0.05],
        [[-8.88,0.3,-4.78],[-8.88,1.5,-4.78],0.045],
        [[-9,1.5,-3.9],[-8.88,1.5,-3.02],0.05],
        [[-9,0.3,-3.9],[-9,1.5,-3.9],0.045],
        [[-8.88,1.5,-3.02],[-8.54,1.5,-2.2],0.05],
        [[-8.88,0.3,-3.02],[-8.88,1.5,-3.02],0.045],
        [[-8.54,1.5,-2.2],[-8,1.5,-1.5],0.05],
        [[-8.54,0.3,-2.2],[-8.54,1.5,-2.2],0.045],
        [[-8,1.5,-1.5],[-7.3,1.5,-0.96],0.05],
        [[-8,0.3,-1.5],[-8,1.5,-1.5],0.045],
        [[-7.3,1.5,-0.96],[-6.48,1.5,-0.62],0.05],
        [[-7.3,0.3,-0.96],[-7.3,1.5,-0.96],0.045],
        [[-6.48,1.5,-0.62],[-5.6,1.5,-0.5],0.05],
        [[-6.48,0.3,-0.62],[-6.48,1.5,-0.62],0.045]
      ]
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

// Bellingrath Gardens and Home: An old-brick garden house with two-storey cast-iron lace galleries, steep gables, tall chimneys and a little copper-green porch roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bellingrath_gardens_and_home',
  title: 'Bellingrath Gardens and Home',
  anchor: [-88.14010236,30.43035863],
  heading: -90,
  description: 'An old-brick garden house with two-storey cast-iron lace galleries, steep gables, tall chimneys and a little copper-green porch roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.73,3.84],[-6.69,3.84],[-6.69,5.38],[6.69,5.38],[6.69,3.84],[16.99,3.84],[16.99,-4.4],[6.44,-4.4],[6.44,-5.69],[-6.69,-5.69],[-6.69,-4.4],[-16.73,-4.66]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  tone: {
    wall: '9c735c',
    trim: 'e6dccb',
    roof: '5a524c',
    base: '7a5a48',
    glass: '35404a',
    door: '4a3428',
    metal: '2f3330',
    roof2: '6faca0'
  },
  mat: { wall: 'brick', roof: 'slate', roof2: 'metal_copper' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 2,
      face: { style: 'arched', bay: 2.9, w: 1.2, h: 0.6 },
      base: { h: 0.5, out: 0.08 },
      courses: [1],
      roof: { type: 'hip', pitch: 33, over: 0.4 }
    },
    {
      of: { rect: [-12.2,-0.3,6.4,9.6,0] },
      y: 0.02,
      h: 7.1,
      floors: 2,
      face: { style: 'arched', bay: 2.4, w: 1.1, h: 0.6 },
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped', over: 0.3, gableColor: '9c735c' }
    },
    {
      of: { rect: [10.6,-0.3,6.8,9.8,0] },
      y: 0.02,
      h: 7.1,
      floors: 2,
      face: { style: 'arched', bay: 2.4, w: 1.1, h: 0.6 },
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped', over: 0.3, gableColor: '9c735c' }
    }
  ],
  parts: [
    {
      t: 'veranda',
      at: [0,0],
      mass: 0,
      edges: [2],
      depth: 2.3,
      h: 3,
      bay: 2.2,
      r: 0.07,
      order: 'square',
      rise: 0.12,
      color: '2f3330',
      roofColor: '7a6a5e'
    },
    {
      t: 'colonnade',
      mass: 0,
      edges: [2],
      depth: 2.2,
      h: 2.6,
      bay: 2.2,
      r: 0.06,
      order: 'square',
      rise: 0.3,
      y: 3.35,
      open: true,
      color: '2f3330',
      roofColor: '5a524c'
    },
    { t: 'balustrade', mass: 0, edges: [2], kind: 'iron', y: 3.35, h: 0.95, d: 2.15, color: '2f3330' },
    { t: 'bay', mass: 2, edge: 0, u: 0.5, w: 3.4, depth: 1.6, y: 3.4, h: 2.7, shape: 'cant', roof: 'none' },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '6faca0',
      faces: [
        [[8.4,6.2,6.9],[12.8,6.2,6.9],[10.6,7.9,4.6]],
        [[8.4,6.2,4.6],[8.4,6.2,6.9],[10.6,7.9,4.6]],
        [[12.8,6.2,6.9],[12.8,6.2,4.6],[10.6,7.9,4.6]]
      ]
    },
    { t: 'door', mass: 0, edge: 2, y: 0.3, w: 1.8, h: 2.6, head: 'round' },
    { t: 'chimneys', at: [[-15.6,-1,12,1,1],[-4,-2.4,11.6,0.9,0.9],[15.8,-1,12,1,1]] }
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

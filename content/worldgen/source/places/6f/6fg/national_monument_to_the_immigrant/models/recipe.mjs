// National Monument to the Immigrant: Monument to the Immigrant at Caxias do Sul: a tapering granite obelisk with three square reliefs, and a bronze family group on a high stone block between flights of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_monument_to_the_immigrant',
  title: 'National Monument to the Immigrant',
  anchor: [-51.15815259,-29.16740898],
  heading: -25,
  description: 'Monument to the Immigrant at Caxias do Sul: a tapering granite obelisk with three square reliefs, and a bronze family group on a high stone block between flights of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a8a498',
    trim: '55605a',
    roof: '55605a',
    base: '8a867c',
    glass: '2e3840',
    door: '3a2c24',
    metal: '55605a',
    gold: 'b8913c'
  },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-4.2,0.8],[-0.8,0.8],[-0.8,-2.2],[-4.2,-2.2]] },
      y: 0,
      h: 21,
      color: 'b3ab9c',
      slot: 'wall',
      inset: 0.28
    },
    {
      t: 'prism',
      of: { ring: [[-3.9,0.5],[-1.1,0.5],[-1.1,-1.9],[-3.9,-1.9]] },
      y: 21,
      h: 0.5,
      color: '9c9484',
      slot: 'wall',
      inset: 0.5
    },
    { t: 'box', at: [-2.5,8.6,0.7106666666666668], size: [1.9,2.1,0.14], color: 'c6bfae', slot: 'wall', deg: 0 },
    {
      t: 'turned',
      at: [-2.75,0.8306666666666668],
      layers: [[9.7,0.0875],[9.774999999999999,0.1875],[9.95,0.25],[10.125,0.1875],[10.2,0.05]],
      color: '9c9484',
      slot: 'trim',
      n: 6,
      near: 2
    },
    {
      t: 'box',
      at: [-2.7,8.95,0.8106666666666668],
      size: [0.5,0.8,0.12],
      color: '9c9484',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-2.05,9.049999999999999,0.8106666666666668],
      size: [0.45,1.1,0.1],
      color: '9c9484',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-2.5,11.6,0.6706666666666667], size: [1.9,2.1,0.14], color: 'c6bfae', slot: 'wall', deg: 0 },
    {
      t: 'turned',
      at: [-2.75,0.7906666666666667],
      layers: [[12.7,0.0875],[12.774999999999999,0.1875],[12.95,0.25],[13.125,0.1875],[13.2,0.05]],
      color: '9c9484',
      slot: 'trim',
      n: 6,
      near: 2
    },
    {
      t: 'box',
      at: [-2.7,11.95,0.7706666666666667],
      size: [0.5,0.8,0.12],
      color: '9c9484',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-2.05,12.049999999999999,0.7706666666666667],
      size: [0.45,1.1,0.1],
      color: '9c9484',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-2.5,14.6,0.6306666666666667], size: [1.9,2.1,0.14], color: 'c6bfae', slot: 'wall', deg: 0 },
    {
      t: 'turned',
      at: [-2.75,0.7506666666666667],
      layers: [[15.7,0.0875],[15.774999999999999,0.1875],[15.95,0.25],[16.125,0.1875],[16.2,0.05]],
      color: '9c9484',
      slot: 'trim',
      n: 6,
      near: 2
    },
    {
      t: 'box',
      at: [-2.7,14.95,0.7306666666666667],
      size: [0.5,0.8,0.12],
      color: '9c9484',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-2.05,15.049999999999999,0.7306666666666667],
      size: [0.45,1.1,0.1],
      color: '9c9484',
      slot: 'wall',
      deg: 0,
      near: 1
    },
    {
      t: 'prism',
      of: { ring: [[-0.9,4.6],[4.1,4.6],[4.1,0.2],[-0.9,0.2]] },
      y: 0,
      h: 7.4,
      color: 'b3ab9c',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-1.05,4.75],[4.25,4.75],[4.25,0.05],[-1.05,0.05]] },
      y: 7.4,
      h: 0.55,
      color: '9c9484',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-0.3,4.1],[3.5,4.1],[3.5,1.2],[-0.3,1.2]] },
      y: 7.95,
      h: 1.05,
      color: 'b3ab9c',
      slot: 'wall'
    },
    { t: 'box', at: [1.6,0,4.62], size: [1.5,3.6,0.08], color: '33302b', slot: 'wall', deg: 0 },
    { t: 'box', at: [1.6,3.6,4.66], size: [2.1,0.35,0.14], color: '9c9484', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [1.6,6.2,4.64], size: [3.6,0.6,0.1], color: '9c9484', slot: 'wall', deg: 0, near: 1 },
    {
      t: 'statue',
      at: [0.35,2.75],
      y: 9,
      h: 4,
      pedestal: [0,0],
      deg: -10,
      color: '46534b',
      wear: 'dress',
      hat: 'veil',
      arms: 'chest',
      hold: ["child"],
      detail: 1.3
    },
    {
      t: 'statue',
      at: [1.55,2.45],
      y: 9,
      h: 4.15,
      pedestal: [0,0],
      deg: 0,
      color: '46534b',
      wear: 'coat',
      hair: 'short',
      pose: 'walk',
      detail: 1.3,
      arms: [
        [[0.16,0.66,0.02],[0.08,0.7,0.12],[0.04,0.71,0.14]],
        [[0.18000000000000002,0.7,0.04],[0.14,0.78,0.12],[0.13,0.81,0.13]]
      ],
      add: [
        { limb: [[-0.04,0.55,0.15,0.014],[-0.17,1.02,0.08,0.014]], k: 0.004 },
        { limb: [[-0.17,1.02,0.08,0.02],[-0.27,0.99,0.09,0.03]], k: 0.01 }
      ]
    },
    {
      t: 'statue',
      at: [2.75,2.65],
      y: 9,
      h: 4.3,
      pedestal: [0,0],
      deg: 14,
      color: '46534b',
      wear: 'coat',
      pose: 'walk',
      detail: 1.3,
      arms: [[[0.24,0.85,0.05],[0.15,0.955,0.11],[0.09,0.97,0.11]],"down"]
    },
    { t: 'box', at: [-4.25,0,3.9], size: [6.699999999999999,0.45,0.55], color: '97917f', slot: 'wall', deg: 0 },
    {
      t: 'box',
      at: [-4.25,0,3.3499999999999996],
      size: [6.699999999999999,0.9,0.55],
      color: '8d877b',
      slot: 'wall',
      deg: 0
    },
    { t: 'box', at: [-4.25,0,2.8], size: [6.699999999999999,1.35,0.55], color: '97917f', slot: 'wall', deg: 0 },
    { t: 'box', at: [-4.25,0,2.25], size: [6.699999999999999,1.8,0.55], color: '8d877b', slot: 'wall', deg: 0 },
    {
      t: 'box',
      at: [-4.25,0,1.6999999999999997],
      size: [6.699999999999999,2.25,0.55],
      color: '97917f',
      slot: 'wall',
      deg: 0
    },
    { t: 'box', at: [-4.25,0,1.15], size: [6.699999999999999,2.7,0.55], color: '8d877b', slot: 'wall', deg: 0 },
    {
      t: 'box',
      at: [-4.25,0,0.5999999999999996],
      size: [6.699999999999999,3.15,0.55],
      color: '97917f',
      slot: 'wall',
      deg: 0
    },
    {
      t: 'box',
      at: [-4.25,0,0.04999999999999938],
      size: [6.699999999999999,3.6,0.55],
      color: '8d877b',
      slot: 'wall',
      deg: 0
    },
    {
      t: 'box',
      at: [-4.25,0,-0.5000000000000004],
      size: [6.699999999999999,4.05,0.55],
      color: '97917f',
      slot: 'wall',
      deg: 0
    },
    { t: 'box', at: [5.949999999999999,0,3.9], size: [3.7,0.45,0.55], color: '97917f', slot: 'wall', deg: 0 },
    {
      t: 'box',
      at: [5.949999999999999,0,3.3499999999999996],
      size: [3.7,0.9,0.55],
      color: '8d877b',
      slot: 'wall',
      deg: 0
    },
    { t: 'box', at: [5.949999999999999,0,2.8], size: [3.7,1.35,0.55], color: '97917f', slot: 'wall', deg: 0 },
    { t: 'box', at: [5.949999999999999,0,2.25], size: [3.7,1.8,0.55], color: '8d877b', slot: 'wall', deg: 0 },
    {
      t: 'box',
      at: [5.949999999999999,0,1.6999999999999997],
      size: [3.7,2.25,0.55],
      color: '97917f',
      slot: 'wall',
      deg: 0
    },
    { t: 'box', at: [5.949999999999999,0,1.15], size: [3.7,2.7,0.55], color: '8d877b', slot: 'wall', deg: 0 },
    {
      t: 'box',
      at: [5.949999999999999,0,0.5999999999999996],
      size: [3.7,3.15,0.55],
      color: '97917f',
      slot: 'wall',
      deg: 0
    },
    {
      t: 'box',
      at: [5.949999999999999,0,0.04999999999999938],
      size: [3.7,3.6,0.55],
      color: '8d877b',
      slot: 'wall',
      deg: 0
    },
    {
      t: 'box',
      at: [5.949999999999999,0,-0.5000000000000004],
      size: [3.7,4.05,0.55],
      color: '97917f',
      slot: 'wall',
      deg: 0
    },
    {
      t: 'prism',
      of: { ring: [[-7.6,-1.05],[-4.2,-1.05],[-4.2,-2.4],[-7.6,-2.4]] },
      y: 0,
      h: 4.05,
      color: '9c9484',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[4.1,-1.05],[7.8,-1.05],[7.8,-2.4],[4.1,-2.4]] },
      y: 0,
      h: 4.05,
      color: '9c9484',
      slot: 'wall'
    },
    { t: 'flag', at: [-2.5,-0.7], y: 21.4, h: 3.6, color: '2f7a46', near: 1 }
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

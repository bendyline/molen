// Cardigan Castle: Cardigan Castle above the River Teifi: a high crenellated wall of grey stone round a green mound, facing the bridge and the river with round towers and a bastion, and the cream Georgian Castle Green House with slate roofs inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cardigan_castle',
  title: 'Cardigan Castle',
  anchor: [-4.66061771,52.08158085],
  heading: 24,
  description: 'Cardigan Castle above the River Teifi: a high crenellated wall of grey stone round a green mound, facing the bridge and the river with round towers and a bastion, and the cream Georgian Castle Green House with slate roofs inside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9a948a', trim: 'e8e2d0', wall2: 'd9cfae', roof: '5d646c', base: '827c72', glass: '313a44', door: '4a3424' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', roof: 'slate', wall2: 'plaster_lime', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-3,-39],[-4,-31],[-12,-31],[-16,-28],[-8,-20],[-6,-21],[-1,-14],[12,-23],[7,-31],[5,-30]] },
      h: 9.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, w: 1.15, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 0.4 }
    },
    {
      of: { ring: [[-22,6],[-20,0],[-17,-4],[-24,-8],[-26,-4],[-33,-5],[-31,6]] },
      h: 5.6,
      floors: 2,
      face: 'cottage',
      roof: { type: 'hip', pitch: 34, over: 0.3 }
    }
  ],
  parts: [
    { t: 'wall', path: [[-15,27],[8,36.5],[24.8,36]], h: 9.4, thick: 2 },
    { t: 'wall', path: [[24.8,36],[30,12],[26,-13.6],[24,-34],[13,-41]], h: 8.6, thick: 2 },
    { t: 'box', at: [-13.85,9.4,27.48], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [-11.55,9.4,28.43], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [-9.25,9.4,29.38], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [-6.95,9.4,30.32], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [-4.65,9.4,31.27], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [-2.35,9.4,32.23], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [-0.05,9.4,33.17], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [2.25,9.4,34.13], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [4.55,9.4,35.08], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [6.85,9.4,36.02], size: [1.3,0.9,1.5], color: '9a948a', deg: 22.4, near: 1 },
    { t: 'box', at: [9.2,9.4,36.46], size: [1.3,0.9,1.5], color: '9a948a', deg: -1.7, near: 1 },
    { t: 'box', at: [11.6,9.4,36.39], size: [1.3,0.9,1.5], color: '9a948a', deg: -1.7, near: 1 },
    { t: 'box', at: [14,9.4,36.32], size: [1.3,0.9,1.5], color: '9a948a', deg: -1.7, near: 1 },
    { t: 'box', at: [16.4,9.4,36.25], size: [1.3,0.9,1.5], color: '9a948a', deg: -1.7, near: 1 },
    { t: 'box', at: [18.8,9.4,36.18], size: [1.3,0.9,1.5], color: '9a948a', deg: -1.7, near: 1 },
    { t: 'box', at: [21.2,9.4,36.11], size: [1.3,0.9,1.5], color: '9a948a', deg: -1.7, near: 1 },
    { t: 'box', at: [23.6,9.4,36.04], size: [1.3,0.9,1.5], color: '9a948a', deg: -1.7, near: 1 },
    { t: 'box', at: [25.06,8.6,34.8], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [25.58,8.6,32.4], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [26.1,8.6,30], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [26.62,8.6,27.6], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [27.14,8.6,25.2], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [27.66,8.6,22.8], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [28.18,8.6,20.4], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [28.7,8.6,18], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [29.22,8.6,15.6], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [29.74,8.6,13.2], size: [1.3,0.9,1.5], color: '9a948a', deg: -77.8, near: 1 },
    { t: 'box', at: [29.8,8.6,10.72], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [29.4,8.6,8.16], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [29,8.6,5.6], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [28.6,8.6,3.04], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [28.2,8.6,0.48], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [27.8,8.6,-2.08], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [27.4,8.6,-4.64], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [27,8.6,-7.2], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [26.6,8.6,-9.76], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [26.2,8.6,-12.32], size: [1.3,0.9,1.5], color: '9a948a', deg: -98.9, near: 1 },
    { t: 'box', at: [25.88,8.6,-14.88], size: [1.3,0.9,1.5], color: '9a948a', deg: -95.6, near: 1 },
    { t: 'box', at: [25.63,8.6,-17.43], size: [1.3,0.9,1.5], color: '9a948a', deg: -95.6, near: 1 },
    { t: 'box', at: [25.38,8.6,-19.98], size: [1.3,0.9,1.5], color: '9a948a', deg: -95.6, near: 1 },
    { t: 'box', at: [25.13,8.6,-22.52], size: [1.3,0.9,1.5], color: '9a948a', deg: -95.6, near: 1 },
    { t: 'box', at: [24.88,8.6,-25.07], size: [1.3,0.9,1.5], color: '9a948a', deg: -95.6, near: 1 },
    { t: 'box', at: [24.63,8.6,-27.63], size: [1.3,0.9,1.5], color: '9a948a', deg: -95.6, near: 1 },
    { t: 'box', at: [24.38,8.6,-30.17], size: [1.3,0.9,1.5], color: '9a948a', deg: -95.6, near: 1 },
    { t: 'box', at: [24.13,8.6,-32.73], size: [1.3,0.9,1.5], color: '9a948a', deg: -95.6, near: 1 },
    { t: 'box', at: [22.9,8.6,-34.7], size: [1.3,0.9,1.5], color: '9a948a', deg: -147.5, near: 1 },
    { t: 'box', at: [20.7,8.6,-36.1], size: [1.3,0.9,1.5], color: '9a948a', deg: -147.5, near: 1 },
    { t: 'box', at: [18.5,8.6,-37.5], size: [1.3,0.9,1.5], color: '9a948a', deg: -147.5, near: 1 },
    { t: 'box', at: [16.3,8.6,-38.9], size: [1.3,0.9,1.5], color: '9a948a', deg: -147.5, near: 1 },
    { t: 'box', at: [14.1,8.6,-40.3], size: [1.3,0.9,1.5], color: '9a948a', deg: -147.5, near: 1 },
    { t: 'wall', path: [[-15,27],[-17,8]], h: 4.2, thick: 1.2 },
    { t: 'wall', path: [[13,-41],[-3,-39]], h: 5, thick: 1.2 },
    {
      t: 'tower',
      at: [25.5,35],
      r: 5,
      n: 'round',
      h: 11.4,
      stages: [1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.3, surround: 'none' },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [27.5,-13.6],
      r: 5.2,
      n: 'round',
      h: 10.6,
      stages: [1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.3, surround: 'none' },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [23.5,-32.5],
      r: 6,
      n: 12,
      h: 8.6,
      stages: [1,1],
      shrink: 1,
      belfry: false,
      top: 'crenel',
      y: 0.02
    },
    { t: 'chimneys', at: [[-6,-26,14.2,1.6,0.8],[6,-27,14.2,1.6,0.8]], color: 'c9bfa0', pots: true },
    { t: 'door', mass: 0, edge: 6, w: 1.5, h: 2.8, hood: 'pediment' }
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

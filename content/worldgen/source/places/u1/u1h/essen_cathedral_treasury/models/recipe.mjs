// Essen Cathedral Treasury: The cathedral treasury: old buff sandstone wings with small slit windows under slate roofs, and in front the flat grey concrete entrance with a tall block, a glass hall and gold lettering.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'essen_cathedral_treasury',
  title: 'Essen Cathedral Treasury',
  anchor: [7.01424819,51.45572955],
  heading: 85.60129465,
  description: 'The cathedral treasury: old buff sandstone wings with small slit windows under slate roofs, and in front the flat grey concrete entrance with a tall block, a glass hall and gold lettering.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'c2a472', trim: 'd8c49c', roof: '6a6e74', base: '9a8660', glass: '2c3238', door: '2c3238' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [13.6,-3.6,12.2,39.8,0] },
      h: 7.2,
      floors: 1,
      face: { style: 'slits', bay: 4.2, w: 0.35, h: 0.2, sillAt: 0.68, surround: 'flat', trim: '8a764e' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, over: 0.35, dir: 90 }
    },
    {
      of: { rect: [-5.7,12.9,26.4,8.6,0] },
      y: 0.02,
      h: 6.6,
      floors: 2,
      face: { style: 'romanesque', bay: 4, w: 0.8, h: 0.4 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, over: 0.35, dir: 0 }
    },
    {
      of: { rect: [1.9,20.2,10.6,6.2,0] },
      y: 0.04,
      h: 4.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3.4, w: 1, h: 0.45 },
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [21.7,0,9.6], size: [3.9,8.4,4.6], color: '76777a', deg: 0 },
    { t: 'box', at: [23.72,5.2,9.6], size: [0.08,0.55,2.6], color: 'c8a24a', deg: 0 },
    { t: 'box', at: [23.72,4.3,9.9], size: [0.08,0.55,2], color: 'c8a24a', deg: 0 },
    { t: 'box', at: [21.2,3.5,0.6], size: [3.6,0.9,13.4], color: '6e6f72', deg: 0 },
    { t: 'box', at: [20.35,0,0.6], size: [1.1,3.5,13.2], color: '2a3238', deg: 0 },
    { t: 'box', at: [20.95,0,-5.8], size: [0.1,3.5,0.12], color: '8a8d90', deg: 0 },
    { t: 'box', at: [20.95,0,-3.67], size: [0.1,3.5,0.12], color: '8a8d90', deg: 0 },
    { t: 'box', at: [20.95,0,-1.54], size: [0.1,3.5,0.12], color: '8a8d90', deg: 0 },
    { t: 'box', at: [20.95,0,0.5899999999999999], size: [0.1,3.5,0.12], color: '8a8d90', deg: 0 },
    { t: 'box', at: [20.95,0,2.7199999999999998], size: [0.1,3.5,0.12], color: '8a8d90', deg: 0 },
    { t: 'box', at: [20.95,0,4.849999999999999], size: [0.1,3.5,0.12], color: '8a8d90', deg: 0 },
    { t: 'box', at: [20.95,0,6.9799999999999995], size: [0.1,3.5,0.12], color: '8a8d90', deg: 0 },
    { t: 'box', at: [21.6,0,-11.5], size: [4,4.4,10.8], color: '7c7d80', deg: 0 },
    { t: 'box', at: [21.2,0,-18.4], size: [3.4,0.6,3], color: '8c8a84', deg: 0 },
    { t: 'statue', at: [24,15], h: 1.9, pedestal: [1.2,1.1], color: '4a5a50' }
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

// Sod House (Cleo Springs, Oklahoma): Long low museum shed of brown vertical boards built over the sod house: a raised middle part with a gable and name board, and a porch at the right end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sod_house_cleo_springs_oklahoma',
  title: 'Sod House (Cleo Springs, Oklahoma)',
  anchor: [-98.423056,36.471389],
  heading: 0,
  description: 'Long low museum shed of brown vertical boards built over the sod house: a raised middle part with a gable and name board, and a porch at the right end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8a5f43', trim: '4a372a', roof: '5e5048', base: '8c8276', glass: '39444c', door: '4a3426' },
  mat: { wall: 'wood_vertical', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-0.8,0,15.6,11,0] },
      h: 3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16, over: 0.6 }
    },
    {
      of: { rect: [-1.4,-0.4,9.6,10,0] },
      y: 3.2,
      h: 2,
      floors: 1,
      face: 'blank',
      courses: false,
      roof: { type: 'gable', pitch: 19, dir: 90, over: 0.45, verge: 'board', trim: '4a372a', gableColor: '8a5f43' }
    }
  ],
  parts: [
    { t: 'window', edge: 0, u: 0.72, y: 0.9, w: 0.8, h: 1.4 },
    { t: 'door', edge: 1, u: 0.3, w: 1.1, h: 2.2 },
    { t: 'sheet', slot: 'roof', color: '5e5048', faces: [[[7,3.05,-2],[7,3.05,6.6],[10.4,2.6,6.6],[10.4,2.6,-2]]] },
    { t: 'box', at: [10.2,0,6.4], size: [0.18,2.62,0.18], color: '4a372a', deg: 0 },
    { t: 'box', at: [10.2,0,2.2], size: [0.18,2.62,0.18], color: '4a372a', deg: 0 },
    { t: 'box', at: [10.2,0,-1.8], size: [0.18,2.62,0.18], color: '4a372a', deg: 0 },
    { t: 'box', at: [7.4,0,6.4], size: [0.18,2.62,0.18], color: '4a372a', deg: 0 },
    { t: 'box', at: [-1.4,4,4.72], size: [4.2,0.85,0.08], color: 'eeeae0', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.9,4.28,4.78], size: [2.4,0.28,0.06], color: '3a302a', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.5,0,9.5], size: [1.3,2.8,0.55], color: '7c7e80', deg: 0, slot: 'trim' },
    { t: 'box', at: [-8.4,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-7.9,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-7.4,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-6.9,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-6.4,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-5.9,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-5.4,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-4.9,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-4.4,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-3.9000000000000004,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-3.4000000000000004,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-2.9000000000000004,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-2.4000000000000004,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-1.9000000000000004,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-1.4000000000000004,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-0.9000000000000004,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [-0.40000000000000036,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [0.09999999999999964,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [0.5999999999999996,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [1.0999999999999996,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [1.5999999999999996,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [2.0999999999999996,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [2.5999999999999996,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [3.0999999999999996,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [3.5999999999999996,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [4.1,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [4.6,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [5.1,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [5.6,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [6.1,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 },
    { t: 'box', at: [6.6,0,5.54], size: [0.07,2.9,0.05], color: '6e4a34', deg: 0, near: 2 }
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

// Rapidan Camp: Rapidan Camp, President Hoover's summer retreat in the Blue Ridge: low dark brown board cabins with shallow dark green roofs, long porches on log posts and tall chimneys of rough fieldstone among the trees.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rapidan_camp',
  title: 'Rapidan Camp',
  anchor: [-78.41957839,38.490736],
  heading: -59.036,
  description: 'Rapidan Camp, President Hoover\'s summer retreat in the Blue Ridge: low dark brown board cabins with shallow dark green roofs, long porches on log posts and tall chimneys of rough fieldstone among the trees.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -62.3,
    z: -21,
    step: 6,
    nx: 14,
    h: [2.7,2.8,3,3.2,3.4,3,2.7,2.5,2.8,3.3,3.8,3.4,2.9,2.1,1.8,1.8,1.8,1.9,2,2,1.7,1.8,2,2.5,3,2.9,2,1.2,1.1,1.2,0.9,0.7,0.8,0.7,0.6,0.8,1.2,1.6,1.8,1.8,1.1,0.3,1.1,0.8,0.4,-0.1,-0.1,-0.3,-0.7,-0.4,0.1,0.5,0.6,0.5,0.1,-0.3,1.7,0.8,0.4,-0.2,-0.8,-1.1,-1.4,-1.4,-1,-0.6,-0.5,-0.6,-0.7,-0.8,2.4,1.4,0.8,0,-1,-1.4,-1.7,-2.1,-1.9,-1.6,-1.5,-1.6,-1.6,-1.6]
  }
};

const design = {
  front: 0,
  tone: { wall: '5a4535', roof: '46564a', trim: '6e5a46', base: '5d5346', glass: '343c40', door: '3c2c20' },
  mat: { wall: 'wood_vertical', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-2.16,-5.43,17.8,8,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1.2, h: 0.45, frame: 'b9b09c', lights: [3,2], sillAt: 0.3 },
      base: { h: 0.45, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.6, gableColor: '5a4535' }
    },
    {
      of: { rect: [-4.71,-1.23,8.8,6.8,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1.2, h: 0.45, frame: 'b9b09c', lights: [3,2], sillAt: 0.3 },
      base: { h: 0.45, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.6, gableColor: '5a4535' }
    },
    {
      of: { ring: [[-56,-16.3],[-48.3,-14.4],[-50.2,-7],[-58,-8.6]] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1.2, h: 0.45, frame: 'b9b09c', lights: [3,2], sillAt: 0.3 },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 14, over: 0.6, gableColor: '5a4535' }
    }
  ],
  parts: [
    { t: 'box', at: [3.41,0.23,-0.18], size: [6.85,0.22,2.4], color: '6b5844', deg: -0.82 },
    { t: 'turned', at: [0.17,0.93], layers: [[0.45,0.12],[2.75,0.102]], color: '6e5a46', n: 6 },
    { t: 'turned', at: [2.37,0.89], layers: [[0.45,0.12],[2.75,0.102]], color: '6e5a46', n: 6 },
    { t: 'turned', at: [4.67,0.86], layers: [[0.45,0.12],[2.75,0.102]], color: '6e5a46', n: 6 },
    { t: 'turned', at: [6.67,0.83], layers: [[0.45,0.12],[2.75,0.102]], color: '6e5a46', n: 6 },
    {
      t: 'rods',
      color: '6e5a46',
      lines: [
        [[0.17,1.4,0.93],[2.37,1.4,0.89],0.06],
        [[0.17,0.5900000000000001,0.93],[2.37,0.5900000000000001,0.89],0.04],
        [[4.67,1.4,0.86],[6.67,1.4,0.83],0.06],
        [[4.67,0.5900000000000001,0.86],[6.67,0.5900000000000001,0.83],0.04],
        [[0.14,1.4,-1.28],[0.17,1.4,0.93],0.06],
        [[0.14,0.5900000000000001,-1.28],[0.17,0.5900000000000001,0.93],0.04],
        [[6.67,1.4,0.83],[6.64,1.4,-1.38],0.06],
        [[6.67,0.5900000000000001,0.83],[6.64,0.5900000000000001,-1.38],0.04]
      ],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6e5a46',
      at: [[0.48,0.5900000000000001,0.92,0.05,0.82,0.05,-0.82],[0.8,0.5900000000000001,0.92,0.05,0.82,0.05,-0.82],[1.11,0.5900000000000001,0.91,0.05,0.82,0.05,-0.82],[1.43,0.5900000000000001,0.91,0.05,0.82,0.05,-0.82],[1.74,0.5900000000000001,0.9,0.05,0.82,0.05,-0.82],[2.06,0.5900000000000001,0.9,0.05,0.82,0.05,-0.82],[4.96,0.5900000000000001,0.86,0.05,0.82,0.05,-0.82],[5.24,0.5900000000000001,0.85,0.05,0.82,0.05,-0.82],[5.53,0.5900000000000001,0.85,0.05,0.82,0.05,-0.82],[5.81,0.5900000000000001,0.84,0.05,0.82,0.05,-0.82],[6.1,0.5900000000000001,0.84,0.05,0.82,0.05,-0.82],[6.38,0.5900000000000001,0.83,0.05,0.82,0.05,-0.82],[0.14,0.5900000000000001,-0.96,0.05,0.82,0.05,-0.82],[0.15,0.5900000000000001,-0.65,0.05,0.82,0.05,-0.82],[0.15,0.5900000000000001,-0.33,0.05,0.82,0.05,-0.82],[0.16,0.5900000000000001,-0.02,0.05,0.82,0.05,-0.82],[0.16,0.5900000000000001,0.3,0.05,0.82,0.05,-0.82],[0.17,0.5900000000000001,0.61,0.05,0.82,0.05,-0.82],[6.67,0.5900000000000001,0.51,0.05,0.82,0.05,-0.82],[6.66,0.5900000000000001,0.2,0.05,0.82,0.05,-0.82],[6.66,0.5900000000000001,-0.12,0.05,0.82,0.05,-0.82],[6.65,0.5900000000000001,-0.43,0.05,0.82,0.05,-0.82],[6.65,0.5900000000000001,-0.75,0.05,0.82,0.05,-0.82],[6.64,0.5900000000000001,-1.06,0.05,0.82,0.05,-0.82]],
      near: 2
    },
    { t: 'box', at: [3.41,2.75,-0.18], size: [6.85,0.2,2.4], color: '6e5a46', deg: -0.82 },
    { t: 'box', at: [3.41,2.95,-0.08], size: [7.25,0.14,2.6], color: '46564a', deg: -0.82 },
    { t: 'door', at: [3.44,-1.34], deg: -0.82, y: 0.45, w: 1.1, h: 2.1, color: '3c2c20' },
    { t: 'door', at: [-4.76,2.36], deg: -0.64, y: 0.4, w: 1.2, h: 2.2, color: '3c2c20' },
    { t: 'steps', at: [-4.75,2.92], deg: -0.64, w: 1.8, n: 2, h: 0.4, out: 0.4, color: '8c8272' },
    { t: 'box', at: [-11.36,0,-5.43], size: [1,3.2,1.9], color: '8c8272', deg: 0 },
    { t: 'box', at: [-11.36,3.2,-5.43], size: [0.85,2.8,1.1], color: '968c7b', deg: 0 },
    { t: 'box', at: [7.04,0,-5.43], size: [1,3.2,1.9], color: '8c8272', deg: 0 },
    { t: 'box', at: [7.04,3.2,-5.43], size: [0.85,2.8,1.1], color: '968c7b', deg: 0 },
    { t: 'box', at: [-57.6,0,-13], size: [1,3.2,1.9], color: '8c8272', deg: 12 },
    { t: 'box', at: [-57.6,3.2,-13], size: [0.85,2,1.1], color: '968c7b', deg: 12 }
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

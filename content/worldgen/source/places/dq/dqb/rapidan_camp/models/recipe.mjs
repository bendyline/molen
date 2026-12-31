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
    h: [2.7,2.8,3,3.2,3.4,3,2.7,2.5,2.8,3.3,3.8,3.4,2.9,2.1,1.8,1.8,1.8,1.9,2,2,1.7,1.8,2,2.5,3,2.9,2,1.2,1.1,1.2,0.9,0.7,0.8,0.7,0.6,0.8,1.2,1.6,1.8,1.8,1.1,0.3,1.1,0.8,0.4,-0.1,-0.1,-0.3,-0.7,-0.4,0.1,0.5,0.6,0.5,0.1,-0.3,1.7,0.8,0.4,-0.2,-0.8,-1.1,-1.4,-1.4,-1,-0.6,-0.5,-0.6,-0.7,-0.8,2.4,1.4,0.8,0,-1,-1.4,-1.7,-2.1,-1.9,-1.6,-1.5,-1.6,-1.6,-1.6,3.1,2.2,1.4,0.4,-0.6,-1.4,-1.8,-2.3,-2.8,-2.7,-2.6,-2.7,-2.5,-1.8]
  }
};

const design = {
  front: 0,
  tone: { wall: '5a4535', roof: '46564a', trim: '6e5a46', base: '5d5346', glass: '343c40', door: '3c2c20' },
  mat: { wall: 'wood_vertical', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-0.1,-2,17.8,8,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1.2, h: 0.45, frame: 'b9b09c', lights: [3,2], sillAt: 0.3 },
      base: { h: 0.45, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.6, gableColor: '5a4535' }
    },
    {
      of: { rect: [-2.65,2.2,8.8,6.8,0] },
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
    { t: 'box', at: [5.47,0.23,3.25], size: [6.85,0.22,2.4], color: '6b5844', deg: -0.82 },
    { t: 'turned', at: [2.23,4.36], layers: [[0.45,0.12],[2.75,0.102]], color: '6e5a46', n: 6 },
    { t: 'turned', at: [4.43,4.32], layers: [[0.45,0.12],[2.75,0.102]], color: '6e5a46', n: 6 },
    { t: 'turned', at: [6.73,4.29], layers: [[0.45,0.12],[2.75,0.102]], color: '6e5a46', n: 6 },
    { t: 'turned', at: [8.73,4.26], layers: [[0.45,0.12],[2.75,0.102]], color: '6e5a46', n: 6 },
    {
      t: 'rods',
      color: '6e5a46',
      lines: [
        [[2.23,1.4,4.36],[4.43,1.4,4.32],0.06],
        [[2.23,0.5900000000000001,4.36],[4.43,0.5900000000000001,4.32],0.04],
        [[6.73,1.4,4.29],[8.73,1.4,4.26],0.06],
        [[6.73,0.5900000000000001,4.29],[8.73,0.5900000000000001,4.26],0.04],
        [[2.2,1.4,2.15],[2.23,1.4,4.36],0.06],
        [[2.2,0.5900000000000001,2.15],[2.23,0.5900000000000001,4.36],0.04],
        [[8.73,1.4,4.26],[8.7,1.4,2.05],0.06],
        [[8.73,0.5900000000000001,4.26],[8.7,0.5900000000000001,2.05],0.04]
      ],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6e5a46',
      at: [[2.54,0.5900000000000001,4.35,0.05,0.82,0.05,-0.82],[2.86,0.5900000000000001,4.35,0.05,0.82,0.05,-0.82],[3.17,0.5900000000000001,4.34,0.05,0.82,0.05,-0.82],[3.49,0.5900000000000001,4.34,0.05,0.82,0.05,-0.82],[3.8,0.5900000000000001,4.33,0.05,0.82,0.05,-0.82],[4.12,0.5900000000000001,4.33,0.05,0.82,0.05,-0.82],[7.02,0.5900000000000001,4.29,0.05,0.82,0.05,-0.82],[7.3,0.5900000000000001,4.28,0.05,0.82,0.05,-0.82],[7.59,0.5900000000000001,4.28,0.05,0.82,0.05,-0.82],[7.87,0.5900000000000001,4.27,0.05,0.82,0.05,-0.82],[8.16,0.5900000000000001,4.27,0.05,0.82,0.05,-0.82],[8.44,0.5900000000000001,4.26,0.05,0.82,0.05,-0.82],[2.2,0.5900000000000001,2.47,0.05,0.82,0.05,-0.82],[2.21,0.5900000000000001,2.78,0.05,0.82,0.05,-0.82],[2.21,0.5900000000000001,3.1,0.05,0.82,0.05,-0.82],[2.22,0.5900000000000001,3.41,0.05,0.82,0.05,-0.82],[2.22,0.5900000000000001,3.73,0.05,0.82,0.05,-0.82],[2.23,0.5900000000000001,4.04,0.05,0.82,0.05,-0.82],[8.73,0.5900000000000001,3.94,0.05,0.82,0.05,-0.82],[8.72,0.5900000000000001,3.63,0.05,0.82,0.05,-0.82],[8.72,0.5900000000000001,3.31,0.05,0.82,0.05,-0.82],[8.71,0.5900000000000001,3,0.05,0.82,0.05,-0.82],[8.71,0.5900000000000001,2.68,0.05,0.82,0.05,-0.82],[8.7,0.5900000000000001,2.37,0.05,0.82,0.05,-0.82]],
      near: 2
    },
    { t: 'box', at: [5.47,2.75,3.25], size: [6.85,0.2,2.4], color: '6e5a46', deg: -0.82 },
    { t: 'box', at: [5.47,2.95,3.35], size: [7.25,0.14,2.6], color: '46564a', deg: -0.82 },
    { t: 'door', at: [5.5,2.09], deg: -0.82, y: 0.45, w: 1.1, h: 2.1, color: '3c2c20' },
    { t: 'door', at: [-2.7,5.79], deg: -0.64, y: 0.4, w: 1.2, h: 2.2, color: '3c2c20' },
    { t: 'steps', at: [-2.69,6.35], deg: -0.64, w: 1.8, n: 2, h: 0.4, out: 0.4, color: '8c8272' },
    { t: 'box', at: [-9.3,0,-2], size: [1,3.2,1.9], color: '8c8272', deg: 0 },
    { t: 'box', at: [-9.3,3.2,-2], size: [0.85,2.8,1.1], color: '968c7b', deg: 0 },
    { t: 'box', at: [9.1,0,-2], size: [1,3.2,1.9], color: '8c8272', deg: 0 },
    { t: 'box', at: [9.1,3.2,-2], size: [0.85,2.8,1.1], color: '968c7b', deg: 0 },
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

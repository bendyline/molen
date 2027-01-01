// Clynelish Distillery: Clynelish distillery at Brora: the glass-fronted still house with the name in gold, a pyramid roof behind it, a dark glazed box on legs beside it, white buildings and a tall slender chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clynelish_distillery',
  title: 'Clynelish Distillery',
  anchor: [-3.8681182,58.0235269],
  heading: 0.478924,
  description: 'Clynelish distillery at Brora: the glass-fronted still house with the name in gold, a pyramid roof behind it, a dark glazed box on legs beside it, white buildings and a tall slender chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e4de', wall2: '343a40', trim: 'd8d6d0', roof: '62686e', base: '8a7a6a', glass: '32444e', door: '2c3034' },
  mat: { wall: 'stucco', wall2: 'metal_painted', roof: 'slate', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[0.6,-6],[-25.4,-6],[-25.4,9.1],[0.6,9.1]] },
      h: 9.4,
      floors: 1,
      faces: { "2": { style: 'curtain', bay: 3.2, h: 0.68, sillAt: 0.04, frame: 'd8d6d0' } },
      face: { style: 'modern', bay: 5, w: 1.6 },
      cornice: 'band',
      corniceScale: 2,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[1.9,-34.3],[-16.9,-34.3],[-16.9,-6],[1.9,-6]] },
      h: 8.4,
      floors: 2,
      face: { style: 'mill', bay: 4, w: 1.4 },
      roof: { type: 'gable', pitch: 24, dir: 90, maxGable: 22 }
    },
    {
      of: { ring: [[16.3,-6],[0.6,-6],[0.6,9.1],[16.3,9.1]] },
      h: 7.6,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 1.4, h: 0.45 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[16.2,9.1],[0.7,9.1],[0.7,35.7],[16.2,35.7]] },
      y: 4.2,
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.6, h: 0.72, frame: '2c3034' },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[14,9.1],[3,9.1],[3,22],[14,22]] },
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 3.6 },
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-1,-19],[-13,-19],[-13,-7],[-1,-7]] },
      y: 8.4,
      h: 2.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'pyramid', rise: 6.4, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [1.4,0,24], size: [0.5,4.2,0.5], color: '2c3034', deg: 0 },
    { t: 'box', at: [1.4,0,34.8], size: [0.5,4.2,0.5], color: '2c3034', deg: 0 },
    { t: 'box', at: [15.5,0,24], size: [0.5,4.2,0.5], color: '2c3034', deg: 0 },
    { t: 'box', at: [15.5,0,34.8], size: [0.5,4.2,0.5], color: '2c3034', deg: 0 },
    { t: 'steps', mass: 2, edge: 2, x: 0, n: 2, w: 0.1, h: 0.1, out: 0.2 },
    { t: 'box', at: [-0.6,0,27], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,0.35,26.38], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,0.7,25.76], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,1.0499999999999998,25.14], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,1.4,24.52], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,1.75,23.9], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,2.0999999999999996,23.28], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,2.4499999999999997,22.66], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,2.8,22.04], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,3.15,21.42], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,3.5,20.8], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.6,3.8499999999999996,20.18], size: [2,0.35,0.62], color: '55585c', deg: 0, slot: 'trim' },
    { t: 'turned', at: [-21,-18], layers: [[0,1.15],[31,0.75],[31.5,0.95],[32,0.95]], color: '4a4c50', near: 1, n: 12 },
    { t: 'turned', at: [20,-24], layers: [[0,2.2],[9,2.2],[11,0.5]], color: 'b9bfc2', near: 1, n: 14 },
    { t: 'sign', at: [-12.4,9.17], deg: 0, y: 7.1, h: 1.1, text: 'CLYNELISH', color: 'c9a046', w: 9.3, weight: 0.17 }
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

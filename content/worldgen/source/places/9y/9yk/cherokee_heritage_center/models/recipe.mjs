// Cherokee Heritage Center: The Cherokee Heritage Center museum: a long low stone building with a dark wide-eaved roof and glazed fronts, with the three brick columns that survive from the Cherokee Female Seminary standing before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cherokee_heritage_center',
  title: 'Cherokee Heritage Center',
  anchor: [-94.95546133,35.86715036],
  heading: -84.976,
  description: 'The Cherokee Heritage Center museum: a long low stone building with a dark wide-eaved roof and glazed fronts, with the three brick columns that survive from the Cherokee Female Seminary standing before it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-45.92,6.2],[45.92,6.38],[45.75,-6.48],[-45.82,-6.44]]}],
  parts: [],
  ground: {
    x: -51.7,
    z: -28.9,
    step: 6,
    nx: 19,
    h: [-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.7,0.8,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.3,0.4,0.5,0.6,0.7,0.8,0.8,-0.8,-0.7,-0.6,-0.5,-0.3,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.3,0.4,0.5,0.6,0.7,0.8,0.8,-0.8,-0.7,-0.6,-0.5,-0.3,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.8,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.5,0.6,0.7,0.7,0.8,-0.9,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.7,0.8,-0.9,-0.8,-0.6,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0,0,0.2,0.3,0.4,0.5,0.6,0.7,0.7,0.8,-1,-0.8,-0.6,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.7]
  }
};

const design = {
  front: 2,
  tone: { wall: '9c8268', trim: '4a4038', roof: '48423c', base: '7a6a58', glass: '232c30', door: '3a2e24' },
  mat: { wall: 'stone_drywall', roof: 'shingle_asphalt', trim: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 6, w: 0.9, h: 0.4 },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, over: 1.8 }
    },
    {
      of: { rect: [-8,0,24,13.6,0] },
      h: 5,
      floors: 1,
      face: { style: 'curtain', bay: 2.4 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 2.2 }
    }
  ],
  parts: [
    { t: 'box', at: [-36,0.6,-6.62], size: [5.4,2.4,0.14], color: '2a3438', deg: 0 },
    { t: 'box', at: [-26,0.6,-6.62], size: [5.4,2.4,0.14], color: '2a3438', deg: 0 },
    { t: 'box', at: [18,0.6,-6.62], size: [5.4,2.4,0.14], color: '2a3438', deg: 0 },
    { t: 'box', at: [30,0.6,-6.62], size: [5.4,2.4,0.14], color: '2a3438', deg: 0 },
    { t: 'box', at: [40,0.6,-6.62], size: [5.4,2.4,0.14], color: '2a3438', deg: 0 },
    { t: 'wall', path: [[-9,-24],[9,-24]], h: 0.8, thick: 1.4, color: '8a5a46' },
    {
      t: 'turned',
      at: [-6,-24],
      n: 12,
      color: '9a5a46',
      layers: [[0.8,0.95],[1.2,0.95],[1.2,0.7],[10.6,0.62],[10.6,0.85],[11,0.85],[11,0.05]]
    },
    {
      t: 'turned',
      at: [0,-24],
      n: 12,
      color: '9a5a46',
      layers: [[0.8,0.95],[1.2,0.95],[1.2,0.7],[10.6,0.62],[10.6,0.85],[11,0.85],[11,0.05]]
    },
    {
      t: 'turned',
      at: [6,-24],
      n: 12,
      color: '9a5a46',
      layers: [[0.8,0.95],[1.2,0.95],[1.2,0.7],[10.6,0.62],[10.6,0.85],[11,0.85],[11,0.05]]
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

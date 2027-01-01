// Tallinn Museum of Orders of Knighthood: The old merchant house of the Tallinn Museum of Orders of Knighthood: a pink ground storey, a peach upper storey with stone-white surrounds and ornament bands, and a shaped gable with a toothed pediment to the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tallinn_museum_of_orders_of_knighthood',
  title: 'Tallinn Museum of Orders of Knighthood',
  anchor: [24.74549797,59.4363286],
  heading: -68.199,
  description: 'The old merchant house of the Tallinn Museum of Orders of Knighthood: a pink ground storey, a peach upper storey with stone-white surrounds and ornament bands, and a shaped gable with a toothed pediment to the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-11.19,5.24],[11.64,6.74],[7.92,-5.02],[7.08,-6.32],[-4.28,-4.06],[-3.95,-3.21],[-11.5,-3.31]]}],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'ffb08a', wall2: 'da958a', trim: 'efe8da', roof: '7a4c40', base: 'aaa294', glass: '55606a', door: '8a5a30' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 1.3, out: 0.1 },
      cornice: 'band',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 5.4,
      h: 4.4,
      floors: 1,
      face: {
        bay: 2.1,
        w: 1.2,
        h: 0.66,
        sillAt: 0.2,
        surround: 'flat',
        lights: [2,4],
        frame: 'd8d4c8',
        glass: '55606a',
        edge: 0.4,
        head: 'flat'
      },
      cornice: 'classical',
      corniceScale: 0.9,
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { ring: [[10.99,4.75],[8.51,-3.1],[3.74,-1.6],[6.22,6.25]] },
      y: 9.8,
      h: 3.3,
      floors: 1,
      face: {
        bay: 2.35,
        w: 1.15,
        h: 0.7,
        sillAt: 0.2,
        surround: 'flat',
        lights: [2,4],
        frame: 'd8d4c8',
        glass: '55606a',
        edge: 0.4,
        head: 'flat'
      },
      faces: { "2": 'blank' },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'gable', pitch: 33, gables: [0,2], over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 1.35,
      y: 1.7,
      w: 1.2,
      h: 2.8,
      lights: [2,4],
      surround: 'flat',
      frame: 'd8d4c8',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 3.45,
      y: 1.7,
      w: 1.2,
      h: 2.8,
      lights: [2,4],
      surround: 'flat',
      frame: 'd8d4c8',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 5.55,
      y: 1.7,
      w: 1.2,
      h: 2.8,
      lights: [2,4],
      surround: 'flat',
      frame: 'd8d4c8',
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 7.65,
      y: 1.7,
      w: 1.2,
      h: 2.8,
      lights: [2,4],
      surround: 'flat',
      frame: 'd8d4c8',
      head: 'flat'
    },
    { t: 'door', mass: 0, edge: 1, x: 10.5, y: 0.7, w: 1.35, h: 3, lights: [2,3], steps: 3, color: '8a5a30' },
    { t: 'canopy', mass: 0, edge: 1, x: 10.5, y: 4, w: 2.2, depth: 1, color: '3a3432' },
    { t: 'relief', mass: 0, edge: 1, x: 2, y: 0.2, w: 1, h: 0.8, d: 0.14, color: '2a2624' },
    { t: 'relief', mass: 0, edge: 1, x: 4.1, y: 0.2, w: 1, h: 0.8, d: 0.14, color: '2a2624' },
    { t: 'relief', mass: 0, edge: 1, x: 6.2, y: 0.2, w: 1, h: 0.8, d: 0.14, color: '2a2624' },
    { t: 'bands', mass: 1, ys: [0.04999999999999982], h: 0.5, d: 0.08, edges: [1], color: 'efe8da' },
    { t: 'bands', mass: 1, ys: [3.549999999999999], h: 0.5, d: 0.08, edges: [1], color: 'efe8da' },
    {
      t: 'rods',
      color: '2e2c2a',
      near: 2,
      lines: [
        [[12.33755,1.1,6.04725],[10.22705,1.1,-0.6272500000000001],0.04],
        [[12.33755,0.25,6.04725],[10.22705,0.25,-0.6272500000000001],0.03],
        [[12.33755,0,6.04725],[12.33755,1.1,6.04725],0.025],
        [[12.232025,0,5.713525000000001],[12.232025,1.1,5.713525000000001],0.025],
        [[12.1265,0,5.3798],[12.1265,1.1,5.3798],0.025],
        [[12.020975,0,5.046075],[12.020975,1.1,5.046075],0.025],
        [[11.91545,0,4.71235],[11.91545,1.1,4.71235],0.025],
        [[11.809925,0,4.3786249999999995],[11.809925,1.1,4.3786249999999995],0.025],
        [[11.7044,0,4.0449],[11.7044,1.1,4.0449],0.025],
        [[11.598875,0,3.7111749999999994],[11.598875,1.1,3.7111749999999994],0.025],
        [[11.49335,0,3.3774499999999996],[11.49335,1.1,3.3774499999999996],0.025],
        [[11.387825,0,3.0437249999999993],[11.387825,1.1,3.0437249999999993],0.025],
        [[11.2823,0,2.7099999999999995],[11.2823,1.1,2.7099999999999995],0.025],
        [[11.176775,0,2.3762749999999997],[11.176775,1.1,2.3762749999999997],0.025],
        [[11.07125,0,2.0425499999999994],[11.07125,1.1,2.0425499999999994],0.025],
        [[10.965724999999999,0,1.708825],[10.965724999999999,1.1,1.708825],0.025],
        [[10.8602,0,1.3751000000000007],[10.8602,1.1,1.3751000000000007],0.025],
        [[10.754675,0,1.0413750000000004],[10.754675,1.1,1.0413750000000004],0.025],
        [[10.64915,0,0.707650000000001],[10.64915,1.1,0.707650000000001],0.025],
        [[10.543625,0,0.3739250000000016],[10.543625,1.1,0.3739250000000016],0.025],
        [[10.4381,0,0.040200000000001346],[10.4381,1.1,0.040200000000001346],0.025],
        [[10.332575,0,-0.29352499999999804],[10.332575,1.1,-0.29352499999999804],0.025],
        [[10.22705,0,-0.6272499999999974],[10.22705,1.1,-0.6272499999999974],0.025]
      ]
    },
    {
      t: 'sheet',
      color: 'ffb08a',
      slot: 'wall',
      faces: [
        [[11.619069999999999,9.8,6.69397],[10.95577,9.8,4.59627],[11.28742,10.5,5.64512]],
        [[11.28742,10.5,5.64512],[10.95577,9.8,4.59627],[10.95577,12.6,4.59627]]
      ]
    },
    {
      t: 'sheet',
      color: 'ffb08a',
      slot: 'wall',
      faces: [
        [[8.57392,9.8,-2.9363799999999998],[7.919665,9.8,-5.005474999999999],[8.2467925,10.5,-3.9709274999999984]],
        [[8.57392,9.8,-2.9363799999999998],[8.2467925,10.5,-3.9709274999999984],[8.57392,12.6,-2.9363799999999998]]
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

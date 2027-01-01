// Zuiderkerk: Amsterdam’s Zuiderkerk, a brick Renaissance church with a row of cross gables over each aisle and a tall tower in brick and white stone ending in open octagons and a lead crown.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zuiderkerk',
  title: 'Zuiderkerk',
  anchor: [4.89977477,52.37027882],
  heading: 29,
  description: 'Amsterdam’s Zuiderkerk, a brick Renaissance church with a row of cross gables over each aisle and a tall tower in brick and white stone ending in open octagons and a lead crown.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.1,
    z: -26.3,
    step: 6,
    nx: 8,
    h: [1.1,1.1,0.9,0.8,0.7,0.6,0.4,0.3,1,0.9,0.8,0.6,0.5,0.4,0.3,0.2,0.9,0.8,0.6,0.5,0.4,0.2,0.1,0,0.7,0.6,0.5,0.3,0.2,0.1,0,-0.1,0.6,0.5,0.3,0.1,0,-0.1,-0.2,-0.3,0.4,0.3,0.1,0,-0.2,-0.2,-0.3,-0.5,0.3,0.1,0,-0.2,-0.3,-0.4,-0.4,-0.6,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.6,-0.7,0.1,-0.1,-0.2,-0.3,-0.5,-0.6,-0.7,-0.8,0,-0.1,-0.2,-0.3,-0.5,-0.7,-0.8,-0.9]
  }
};

const design = {
  front: 53,
  tone: { wall: '8c5848', trim: 'd9d3c4', roof: '4a505a', base: 'a89e8e', glass: '37424c', door: '4a3426', gold: 'c9a23c' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-1,-1.3,13,40.8,0] },
      h: 15.5,
      floors: [9.5,6],
      face: { style: 'arched', bay: 6.8, w: 2.6, h: 0.75, lights: [3,4], frame: 'd9d3c4', rows: { "0": 'blank' } },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 54, dir: 90, over: 0.4, verge: 'coped' }
    },
    {
      of: { rect: [-11.5,-18.5,8.2,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [8.9,-18.5,7,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [-11.5,-11.65,8.2,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [8.9,-11.65,7,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [-11.5,-4.800000000000001,8.2,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [8.9,-4.800000000000001,7,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [-11.5,2.049999999999997,8.2,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [8.9,2.049999999999997,7,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [-11.5,8.899999999999999,8.2,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [8.9,8.899999999999999,7,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [-11.5,15.75,8.2,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [8.9,15.75,7,6.85,0] },
      h: 9.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.15, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [-11.5,16.6,9.6,9.6,0] },
      y: 0.02,
      h: 31,
      floors: [9.5,8,7,6.5],
      quoins: 'd9d3c4',
      courses: [1,2,3],
      cornice: 'classical',
      corniceScale: 1.4,
      face: {
        style: 'arched',
        bay: 4,
        w: 1.4,
        h: 0.55,
        n: 1,
        lights: [2,3],
        trim: 'd9d3c4',
        surround: 'arch',
        rows: { "0": 'blank' }
      },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-11.5,16.6,7.6,7.6,0] },
      y: 31,
      h: 8,
      floors: 1,
      color: 'd9d3c4',
      quoins: 'd9d3c4',
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-11.5,16.6,2.9,8,22.5] },
      y: 39,
      h: 9.5,
      floors: 1,
      color: 'd9d3c4',
      slot: 'wall',
      cornice: 'classical',
      roof: { type: 'flat' },
      face: { style: 'arched', bay: 2, w: 1.1, h: 0.7, n: 1, edge: 0.1, glass: '14100e' }
    },
    {
      of: { circle: [-11.5,16.6,2.3,8,22.5] },
      y: 48.5,
      h: 6,
      floors: 1,
      color: 'd9d3c4',
      slot: 'wall',
      cornice: 'classical',
      roof: { type: 'flat' },
      face: { style: 'arched', bay: 1.6, w: 0.8, h: 0.65, n: 1, edge: 0.1, glass: '14100e' }
    },
    {
      of: { circle: [-11.5,16.6,1.6,8,22.5] },
      y: 54.5,
      h: 4,
      floors: 1,
      color: 'd9d3c4',
      slot: 'wall',
      cornice: 'classical',
      roof: { type: 'flat' },
      face: { style: 'arched', bay: 1.2, w: 0.55, h: 0.7, n: 1, edge: 0.05, glass: '14100e' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 1,
      edge: 3,
      w: 3.4,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      frame: 'd9d3c4',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      w: 3.2,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      surround: 'arch',
      frame: 'd9d3c4'
    },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      w: 3.4,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      frame: 'd9d3c4',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      w: 3.2,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      surround: 'arch',
      frame: 'd9d3c4'
    },
    {
      t: 'window',
      mass: 5,
      edge: 3,
      w: 3.4,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      frame: 'd9d3c4',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 6,
      edge: 1,
      w: 3.2,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      surround: 'arch',
      frame: 'd9d3c4'
    },
    {
      t: 'window',
      mass: 7,
      edge: 3,
      w: 3.4,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      frame: 'd9d3c4',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 8,
      edge: 1,
      w: 3.2,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      surround: 'arch',
      frame: 'd9d3c4'
    },
    {
      t: 'window',
      mass: 9,
      edge: 3,
      w: 3.4,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      frame: 'd9d3c4',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 10,
      edge: 1,
      w: 3.2,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      surround: 'arch',
      frame: 'd9d3c4'
    },
    {
      t: 'window',
      mass: 11,
      edge: 3,
      w: 3.4,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      frame: 'd9d3c4',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 12,
      edge: 1,
      w: 3.2,
      y: 2,
      h: 6.6,
      head: 'round',
      lights: [4,6],
      surround: 'arch',
      frame: 'd9d3c4'
    },
    { t: 'clock', mass: 14, edge: 0, y: 4, r: 1.7, face: '8c3b2e', color: '8c3b2e' },
    { t: 'clock', mass: 14, edge: 1, y: 4, r: 1.7, face: '8c3b2e', color: '8c3b2e' },
    { t: 'clock', mass: 14, edge: 2, y: 4, r: 1.7, face: '8c3b2e', color: '8c3b2e' },
    { t: 'clock', mass: 14, edge: 3, y: 4, r: 1.7, face: '8c3b2e', color: '8c3b2e' },
    { t: 'front', mass: 14, edge: 0, shape: 'arch', w: 4.2, h: 1.4, thick: 0.3 },
    { t: 'front', mass: 14, edge: 1, shape: 'arch', w: 4.2, h: 1.4, thick: 0.3 },
    { t: 'front', mass: 14, edge: 2, shape: 'arch', w: 4.2, h: 1.4, thick: 0.3 },
    { t: 'front', mass: 14, edge: 3, shape: 'arch', w: 4.2, h: 1.4, thick: 0.3 },
    { t: 'balustrade', mass: 13, edges: 'all', y: 31 },
    { t: 'balustrade', mass: 14, edges: 'all', y: 8 },
    { t: 'obelisk', at: [-15.9,12.200000000000001], y: 31.2, h: 3.4, color: 'd9d3c4' },
    { t: 'obelisk', at: [-14.9,13.200000000000001], y: 39.2, h: 2.8, color: 'd9d3c4' },
    { t: 'obelisk', at: [-7.1,12.200000000000001], y: 31.2, h: 3.4, color: 'd9d3c4' },
    { t: 'obelisk', at: [-8.1,13.200000000000001], y: 39.2, h: 2.8, color: 'd9d3c4' },
    { t: 'obelisk', at: [-15.9,21], y: 31.2, h: 3.4, color: 'd9d3c4' },
    { t: 'obelisk', at: [-14.9,20], y: 39.2, h: 2.8, color: 'd9d3c4' },
    { t: 'obelisk', at: [-7.1,21], y: 31.2, h: 3.4, color: 'd9d3c4' },
    { t: 'obelisk', at: [-8.1,20], y: 39.2, h: 2.8, color: 'd9d3c4' },
    { t: 'column', at: [-8.405003566087188,17.881989498423053], y: 39, h: 8.6, r: 0.24, order: 'doric', color: 'd9d3c4' },
    {
      t: 'column',
      at: [-10.218010501576948,19.694996433912813],
      y: 39,
      h: 8.6,
      r: 0.24,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-12.781989498423052,19.694996433912813],
      y: 39,
      h: 8.6,
      r: 0.24,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-14.594996433912812,17.881989498423053],
      y: 39,
      h: 8.6,
      r: 0.24,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-14.594996433912812,15.318010501576952],
      y: 39,
      h: 8.6,
      r: 0.24,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-12.781989498423053,13.505003566087192],
      y: 39,
      h: 8.6,
      r: 0.24,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-10.218010501576948,13.505003566087192],
      y: 39,
      h: 8.6,
      r: 0.24,
      order: 'doric',
      color: 'd9d3c4'
    },
    { t: 'column', at: [-8.40500356608719,15.318010501576948], y: 39, h: 8.6, r: 0.24, order: 'doric', color: 'd9d3c4' },
    { t: 'column', at: [-9.05171923884509,17.61411109576749], y: 48.5, h: 5.3, r: 0.17, order: 'doric', color: 'd9d3c4' },
    {
      t: 'column',
      at: [-10.485888904232512,19.04828076115491],
      y: 48.5,
      h: 5.3,
      r: 0.17,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-12.514111095767488,19.04828076115491],
      y: 48.5,
      h: 5.3,
      r: 0.17,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-13.94828076115491,17.61411109576749],
      y: 48.5,
      h: 5.3,
      r: 0.17,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-13.94828076115491,15.585888904232513],
      y: 48.5,
      h: 5.3,
      r: 0.17,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-12.51411109576749,14.151719238845093],
      y: 48.5,
      h: 5.3,
      r: 0.17,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-10.485888904232512,14.151719238845093],
      y: 48.5,
      h: 5.3,
      r: 0.17,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'column',
      at: [-9.051719238845092,15.585888904232512],
      y: 48.5,
      h: 5.3,
      r: 0.17,
      order: 'doric',
      color: 'd9d3c4'
    },
    {
      t: 'turned',
      at: [-11.5,16.6],
      color: '5d6670',
      slot: 'metal',
      layers: [[58.5,1.9],[59.6,2.05],[61,1.5],[62,0.7],[62.6,0.55]]
    },
    { t: 'turned', at: [-11.5,16.6], color: 'd9d3c4', layers: [[62.6,0.75],[64.4,0.75],[64.7,0.95]] },
    {
      t: 'turned',
      at: [-11.5,16.6],
      color: '5d6670',
      slot: 'metal',
      layers: [[64.7,0.9],[65.8,0.6],[66.4,0.2],[67.5,0.12],[68,0.02]]
    },
    { t: 'finial', at: [-11.5,16.6], y: 67.8, kind: 'vane', h: 2, color: 'c9a23c' }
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

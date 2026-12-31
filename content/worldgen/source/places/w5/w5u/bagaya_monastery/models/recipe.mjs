// Bagaya Monastery: Teak monastery on tall posts: a wide hall under four receding red roofs at one end and, at the other, a shrine under a seven-tiered spire. Curved whitewashed brick stairs lead up to the open platform.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bagaya_monastery',
  title: 'Bagaya Monastery',
  anchor: [95.96831401,21.84822344],
  heading: -7.12501635,
  description: 'Teak monastery on tall posts: a wide hall under four receding red roofs at one end and, at the other, a shrine under a seven-tiered spire. Curved whitewashed brick stairs lead up to the open platform.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[11.74,-1.79],[11.65,-3.19],[4.94,-3.19],[4.94,-12.13],[-26.06,-12.1],[-25.76,12.24],[6.1,12.03],[6.25,8.7],[12.39,8.63],[12.47,5.84],[25.87,5.84],[25.7,-1.72]]
    }
  ],
  parts: [],
  ground: {
    x: -32.9,
    z: -23.7,
    step: 6,
    nx: 12,
    h: [-2.7,-2.4,-2.1,-1.8,-1.6,-1.4,-1.2,-1.2,-1.3,-1.4,-1.7,-2.1,-2,-1.7,-1.4,-1.1,-1,-0.9,-0.7,-0.9,-1,-1.1,-1.4,-1.7,-1.2,-1,-0.7,-0.5,-0.4,-0.4,-0.4,-0.7,-0.9,-1.1,-1.4,-1.7,-1,-0.6,-0.3,0,0,0,-0.1,-0.5,-0.8,-1.2,-1.5,-1.8,-0.9,-0.6,-0.2,0,0,0,-0.1,-0.5,-0.9,-1.2,-1.5,-1.8,-0.9,-0.5,-0.2,0,0,0,-0.2,-0.5,-0.9,-1.2,-1.5,-1.8,-1.3,-0.8,-0.3,-0.1,-0.1,0,-0.2,-0.6,-0.9,-1.3,-1.6,-1.9,-1.8,-1.2,-0.7,-0.5,-0.4,-0.4,-0.5,-0.8,-1,-1.3,-1.6,-1.9,-2.3,-1.6,-1,-0.8,-0.8,-0.7,-0.8,-0.9,-1.1,-1.3,-1.7,-2]
  }
};

const design = {
  front: 5,
  tone: {
    wall: '3f2f27',
    wall2: '54402f',
    roof: '8f4337',
    trim: '3a2b23',
    base: 'a89f8f',
    glass: '1f1815',
    door: '2a1f19',
    gold: '9a9488'
  },
  mat: { wall: 'wood_vertical', wall2: 'wood_vertical', roof: 'metal_painted', trim: 'wood_plain', base: 'stone_ashlar' },
  masses: [
    { of: 'plan', grow: 2.2, h: 2.9, hidden: true },
    { of: 'plan', grow: -1.4, h: 2.3, floors: 1, color: '2a201a', face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: 'plan',
      grow: 2.2,
      y: 2.3,
      h: 0.6,
      floors: 1,
      color: '4a382d',
      face: 'blank',
      roof: { type: 'flat', slot: 'wall', color: '6b5545' }
    },
    {
      of: { rect: [-10.6,0,28.6,21,0] },
      y: 2.9,
      h: 3.5,
      floors: 1,
      face: { style: 'shoji', bay: 2.9, w: 1.5, h: 0.62, lights: [2,1], glass: '1f1815', frame: '54402f' },
      pilasters: { bay: 2.9, w: 0.4, d: 0.22, caps: false, color: '33261f' },
      roof: { type: 'hip', pitch: 24, top: 2.1, over: 1.5 }
    },
    {
      of: { rect: [-10.6,0,21.6,14.2,0] },
      y: 7.4,
      h: 1.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.1, h: 0.5, lights: [2,1], glass: '1f1815' },
      roof: { type: 'hip', pitch: 28, top: 1.7, over: 1.3 }
    },
    {
      of: { rect: [-10.6,0,16,9,0] },
      y: 10.4,
      h: 1.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.1, h: 0.5, lights: [2,1], glass: '1f1815' },
      roof: { type: 'hip', pitch: 32, top: 1.5, over: 1.2 }
    },
    {
      of: { rect: [-10.6,0,11.4,4.8,0] },
      y: 13.1,
      h: 2,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.1, h: 0.5, lights: [2,1], glass: '1f1815' },
      roof: { type: 'gable', pitch: 38, over: 1.1, vergeOut: 0.8, dir: 0 }
    },
    {
      of: { rect: [7.6,2,9.4,9.2,0] },
      y: 2.9,
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.2, h: 0.6, lights: [2,1], glass: '1f1815' },
      roof: { type: 'gable', pitch: 26, over: 1, dir: 0 }
    },
    {
      of: { rect: [18.8,2,8.6,8.6,0] },
      y: 2.9,
      h: 3.3,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1, h: 0.55, lights: [2,1], glass: '1f1815' },
      roof: { type: 'flared', rise: 2.7, top: 2.2, over: 1.5, lift: 0.9, color: '974638', thick: 0.24 }
    },
    {
      of: { rect: [18.8,2,7,7,0] },
      y: 7.1,
      h: 1.7,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1, h: 0.55, lights: [2,1], glass: '1f1815' },
      roof: { type: 'flared', rise: 2.6, top: 2.1, over: 1.5, lift: 0.95, color: '974638', thick: 0.24 }
    },
    {
      of: { rect: [18.8,2,4.7,4.7,0] },
      y: 10.3,
      h: 1.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 2.2, top: 1.7, over: 1.05, lift: 0.75, color: '974638', thick: 0.24 }
    },
    {
      of: { rect: [18.8,2,3.8,3.8,0] },
      y: 12.8,
      h: 1.1,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 2, top: 1.5, over: 0.9, lift: 0.65, color: '974638', thick: 0.24 }
    },
    {
      of: { rect: [18.8,2,3,3,0] },
      y: 14.9,
      h: 1,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 1.8, top: 1.3, over: 0.8, lift: 0.55, color: '974638', thick: 0.24 }
    },
    {
      of: { rect: [18.8,2,2.3,2.3,0] },
      y: 16.7,
      h: 0.9,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 1.6, top: 1.1, over: 0.65, lift: 0.45, color: '974638', thick: 0.24 }
    },
    {
      of: { rect: [18.8,2,1.7,1.7,0] },
      y: 18.3,
      h: 0.8,
      floors: 1,
      face: 'blank',
      roof: { type: 'flared', rise: 1.8, over: 0.5, lift: 0.35, color: '974638', thick: 0.24 }
    },
    {
      of: { rect: [18.8,2,11.6,4,0] },
      y: 2.9,
      h: 3.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 40, over: 0.6, dir: 0, color: '974638', vergeOut: 0.5 }
    },
    {
      of: { rect: [18.8,2,11.6,4,90] },
      y: 2.9,
      h: 3.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 40, over: 0.6, dir: 90, color: '974638', vergeOut: 0.5 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [2,3,4,5,8,9,10,11],
      y: 0,
      h: 2.05,
      depth: 0.6,
      inset: 0.6,
      bay: 2.7,
      r: 0.26,
      order: 'doric',
      beam: 0.3,
      color: '4b3a30',
      roof: 0
    },
    {
      t: 'turned',
      at: [18.8,2],
      slot: 'trim',
      color: '8f8a80',
      layers: [[19.8,0.5],[20.6,0.55],[21,0.3],[21.6,0.42],[22,0.22],[22.8,0.3],[23.2,0.14],[25.6,0.03]]
    },
    {
      t: 'turned',
      at: [-24,14.6],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [-17.5,14.6],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [-5,14.6],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [1.5,14.6],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [-24,-14.4],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [-17.5,-14.4],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [-5,-14.4],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [1.5,-14.4],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [-28.2,-7],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [-28.2,0],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [-28.2,7],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [28,-3.8],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [28,8],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [20,8.2],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [20,-4],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [8,-13.9],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    {
      t: 'turned',
      at: [8,14],
      near: 1,
      slot: 'trim',
      color: 'b7ae9e',
      layers: [[2.8,0.3],[4,0.3],[4.05,0.42],[4.4,0.44],[4.7,0.2],[5.1,0.03]]
    },
    { t: 'balustrade', mass: 0, edges: [3,4,5], y: 2.95, d: -0.35, kind: 1, color: '4b382d', near: 2 },
    {
      t: 'boxes',
      near: 2,
      slot: 'base',
      color: 'a89f8f',
      at: [[-11.2,0,14.6,4,2.9,0.43,0],[-11.2,0,15.02,4,2.58,0.43,0],[-11.2,0,15.44,4,2.26,0.43,0],[-11.2,0,15.86,4,1.94,0.43,0],[-11.2,0,16.28,4,1.6199999999999999,0.43,0],[-11.2,0,16.7,4,1.2999999999999998,0.43,0],[-11.2,0,17.12,4,0.98,0.43,0],[-11.2,0,17.54,4,0.6599999999999997,0.43,0],[-11.2,0,17.96,4,0.33999999999999986,0.43,0]]
    },
    { t: 'boxes', slot: 'base', color: 'b8b0a0', at: [[-13.7,0,15.4,0.9,3.9,2.4,0],[-13.7,0,17.4,0.9,2.7,1.7,0]] },
    {
      t: 'turned',
      at: [-13.7,18.9],
      near: 1,
      slot: 'base',
      color: 'b8b0a0',
      layers: [[-0.5,0.85],[1.5,0.85],[2,0.6],[2.2,0.1]]
    },
    { t: 'boxes', slot: 'base', color: 'b8b0a0', at: [[-8.7,0,15.4,0.9,3.9,2.4,0],[-8.7,0,17.4,0.9,2.7,1.7,0]] },
    {
      t: 'turned',
      at: [-8.7,18.9],
      near: 1,
      slot: 'base',
      color: 'b8b0a0',
      layers: [[-0.5,0.85],[1.5,0.85],[2,0.6],[2.2,0.1]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'base',
      color: 'a89f8f',
      at: [[-11.2,0,-14.6,4,2.9,0.43,0],[-11.2,0,-15.02,4,2.58,0.43,0],[-11.2,0,-15.44,4,2.26,0.43,0],[-11.2,0,-15.86,4,1.94,0.43,0],[-11.2,0,-16.28,4,1.6199999999999999,0.43,0],[-11.2,0,-16.7,4,1.2999999999999998,0.43,0],[-11.2,0,-17.12,4,0.98,0.43,0],[-11.2,0,-17.54,4,0.6599999999999997,0.43,0],[-11.2,0,-17.96,4,0.33999999999999986,0.43,0]]
    },
    { t: 'boxes', slot: 'base', color: 'b8b0a0', at: [[-13.7,0,-15.4,0.9,3.9,2.4,0],[-13.7,0,-17.4,0.9,2.7,1.7,0]] },
    {
      t: 'turned',
      at: [-13.7,-18.9],
      near: 1,
      slot: 'base',
      color: 'b8b0a0',
      layers: [[-0.5,0.85],[1.5,0.85],[2,0.6],[2.2,0.1]]
    },
    { t: 'boxes', slot: 'base', color: 'b8b0a0', at: [[-8.7,0,-15.4,0.9,3.9,2.4,0],[-8.7,0,-17.4,0.9,2.7,1.7,0]] },
    {
      t: 'turned',
      at: [-8.7,-18.9],
      near: 1,
      slot: 'base',
      color: 'b8b0a0',
      layers: [[-0.5,0.85],[1.5,0.85],[2,0.6],[2.2,0.1]]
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

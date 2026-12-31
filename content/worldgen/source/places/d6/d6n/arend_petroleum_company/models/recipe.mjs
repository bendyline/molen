// Arend Petroleum Company: The Eagle refinery of the Arend Petroleum Company on the west shore of Aruba, gone since the 1950s: long sheds, a block of stills and tanks and a handful of thin smokestacks beside the beach, drawn after an air photograph.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arend_petroleum_company',
  title: 'Arend Petroleum Company',
  anchor: [-70.0533889,12.5336944],
  heading: 0,
  description: 'The Eagle refinery of the Arend Petroleum Company on the west shore of Aruba, gone since the 1950s: long sheds, a block of stills and tanks and a handful of thin smokestacks beside the beach, drawn after an air photograph.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -99,
    z: -151.6,
    step: 11,
    nx: 20,
    h: [2.3,2.6,3.2,4,5,5.8,6,5.9,5.4,5.1,4.8,4.2,3.6,3,2.4,1.9,2.2,2.7,3.9,4.7,2.2,2.2,2.8,4,4.7,5.3,5.9,5.9,5.4,4.8,4.2,3.6,3.1,2.4,1.9,1.3,1.3,1.6,2.8,3.9,2.2,2.2,2.6,3.5,4.1,4.7,5.3,5.4,4.8,4.4,4.2,3.6,3.1,2.4,1.9,1.3,1.3,1.6,2.8,3.9,2.2,2.3,2.7,3.2,3.7,4.3,4.8,4.9,4.5,4.3,4.2,3.6,3.1,2.4,1.9,1.5,1.6,1.9,3,4,2.3,2.8,3.1,3.2,3.7,4.2,4.3,4.6,4.9,4.7,4.2,3.6,3.1,2.4,2.1,2,2.5,3,3.7,4.1,2.7,3.1,3.3,3.3,3.6,3.9,4.1,4.5,5.1,5,4.6,4,3.5,3.1,2.9,2.9,3.3,3.7,4,4.2,3.2,3.3,3.3,3.3,3.3,3.4,3.9,4.5,5.1,5.2,5.2,4.6,4.1,4.1,4.1,4.1,4.1,4.2,4.2,4.2,3.3,3.6,3.8,3.8,3.8,3.8,4,4.3,4.6,4.7,4.7,4.4,4.2,4.2,4.2,4.2,4.2,4.1,3.8,3.7,3.6,4.1,4.3,4.3,4.3,4.3,4.3,4.3,4.2,4.1,4.1,4.1,4.1,4.1,4.1,4.1,4.1,3.9,3.5,3.3,4.7,4.9,5,5,5,5,5,4.8,4.3,3.9,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.3,3.3,5.5,5.5,5.5,5.5,5.5,5.5,5.4,4.9,4.1,3.5,2.9,2.8,2.6,2.6,2.8,2.9,2.9,2.9,2.9,3,6.1,6.1,6.1,6.1,6.1,6,5.5,4.8,3.7,2.9,2.3,1.8,1.5,1.5,1.8,2.3,2.3,2.3,2.3,2.6,5.8,6,6.2,6.2,5.7,5.1,4.6,3.8,2.6,1.8,1.2,0.9,0.9,1.2,1.5,1.7,2,2.1,1.9,2.1,5.3,5.8,6.1,6,5,3.9,3.4,2.5,1.4,0.7,0.1,0.2,0.4,1.1,1.3,1.4,1.8,2.1,1.5,1.6,4.7,5.3,5.3,4.9,3.9,2.7,1.8,0.9,0.2,-0.2,-0.4,0,0.4,1.1,1.5,1.9,2.1,2.1,1.5,1.4,4,4.5,4.4,3.8,2.8,1.8,0.6,-0.2,-0.6,-0.6,-0.4,0.1,0.7,1.3,1.8,2.2,2.2,2.1,1.7,1.5,3.4,3.5,3.2,2.6,2,1.3,0.1,-0.6,-0.7,-0.4,0.1,0.7,1.3,1.9,2.1,2.2,2.2,2.2,2.1,2.1,2.8,2.8,2.6,2.3,1.8,1.2,0.2,-0.3,-0.3,0.1,0.7,1.3,1.8,2.1,2.2,2.2,2.2,2.2,2.2,2.2,2.2,2.2,2.2,2.2,1.8,1.2,0.6,0.3,0.3,0.7,1.3,1.9,2.2,2.2,2.2,2.2,2.2,2.2,2.2,2.2,2.2,2.2,2.2,2.2,2,1.8,1.6,1.5,1.5,1.6,1.9,2.1,2.2,2.2,2.2,2.2,2.2,2.1,1.8,1.6,2.2,2.2,2.3,2.4,2.5,2.6,2.6,2.6,2.5,2.4,2.4,2.4,2.4,2.4,2.3,2.2,2.1,1.9,1.5,1.4,2.2,2.2,2.5,3,3.4,3.8,3.8,3.6,3.2,3.1,3.1,3.1,3.1,3.1,2.7,2.2,1.8,1.4,1.3,1.5,2.3,2.5,2.9,3.5,3.9,4.2,4,3.7,3.4,3.4,3.6,3.9,4,3.7,3.2,2.7,1.9,1.3,1.6,1.8,2.3,3,3.5,4.1,4.2,4.1,3.6,3.3,3.3,3.7,4.2,4.8,5,4.4,3.8,3.3,2.2,1.4,2,2.2,3,4,4.7,5.2,4.8,4.1,3.6,3.3,3.3,3.9,4.8,5.4,5.7,5.4,5,4.4,3.6,2.9,2.9,2.8]
  }
};

const design = {
  tone: {
    wall: 'cfcabd',
    wall2: '5a5752',
    trim: 'b9b4a8',
    roof: 'd9d6cc',
    roof2: '4b4947',
    base: '9a9384',
    glass: '2f3336',
    door: '4a443c',
    metal: '5b5a57'
  },
  mat: {
    wall: 'stucco',
    wall2: 'metal_painted',
    trim: 'metal_painted',
    roof: 'metal_standing_seam',
    roof2: 'metal_painted',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { rect: [6,62,92,10,0] },
      h: 6,
      floors: 1,
      face: { bay: 6.4, w: 3, h: 0.6, lights: [2,2], surround: 'none', sill: false },
      roof: { type: 'gable', pitch: 16, over: 0.5 }
    },
    {
      of: { rect: [66,18,13,34,-24] },
      h: 5.4,
      floors: 1,
      face: { style: 'mill', bay: 5 },
      roof: { type: 'gable', pitch: 20, over: 0.5 }
    },
    {
      of: { rect: [54,8,12,38,-24] },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 6 },
      roof: { type: 'gable', pitch: 20, slot: 'roof2', over: 0.5 }
    },
    {
      of: { rect: [93,14,11,26,-24] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 6 },
      roof: { type: 'gable', pitch: 20, over: 0.5, color: 'd3d0c6' }
    },
    {
      of: { rect: [48,-48,20,13,-10] },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 6 },
      roof: { type: 'hip', pitch: 26, slot: 'roof2', over: 0.5 }
    },
    {
      of: { rect: [34,-26,22,9,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'mill', bay: 6 },
      roof: { type: 'gable', pitch: 18 }
    },
    {
      of: { rect: [24,22,18,11,0] },
      h: 5,
      floors: 1,
      face: { style: 'mill', bay: 6 },
      roof: { type: 'gable', pitch: 18 }
    },
    {
      of: { rect: [8,-10,26,13,-24] },
      h: 8.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 6 },
      roof: { type: 'gable', pitch: 18, slot: 'roof2' }
    },
    {
      of: { rect: [-10,-38,24,9,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'mill', bay: 6 },
      roof: { type: 'gable', pitch: 18 }
    },
    {
      of: { rect: [-66,-4,26,8,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'mill', bay: 6 },
      roof: { type: 'gable', pitch: 18 }
    }
  ],
  parts: [
    { t: 'turned', at: [3,-12], slot: 'wall2', color: '514e4a', n: 6, layers: [[-0.5,1.7999999999999998],[34,1.275]] },
    { t: 'turned', at: [-15,-42], slot: 'wall2', color: '514e4a', n: 6, layers: [[-0.5,1.32],[20,0.935]] },
    { t: 'turned', at: [13,-44], slot: 'wall2', color: '514e4a', n: 6, layers: [[-0.5,1.32],[23,0.935]] },
    { t: 'turned', at: [-6,-44], slot: 'wall2', color: '514e4a', n: 6, layers: [[-0.5,1.08],[12,0.765]] },
    { t: 'turned', at: [-1,-43], slot: 'wall2', color: '514e4a', n: 6, layers: [[-0.5,1.08],[12,0.765]] },
    { t: 'turned', at: [4,-42], slot: 'wall2', color: '514e4a', n: 6, layers: [[-0.5,1.08],[11,0.765]] },
    { t: 'turned', at: [36,-16], slot: 'wall2', color: '514e4a', n: 6, layers: [[-0.5,1.2],[16,0.85]] },
    { t: 'turned', at: [-48,18], slot: 'wall2', color: '6b6863', n: 9, layers: [[-0.5,7],[6,7]] },
    { t: 'turned', at: [-66,18], slot: 'wall2', color: '6b6863', n: 9, layers: [[-0.5,5],[7,5]] },
    { t: 'turned', at: [-78,16], slot: 'wall2', color: '6b6863', n: 9, layers: [[-0.5,4.4],[7,4.4]] },
    { t: 'turned', at: [-88,22], slot: 'wall2', color: '6b6863', n: 9, layers: [[-0.5,4.4],[6,4.4]] },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '45433f',
      at: [[-34,-0.5,8,4,8.5,9,0],[-26.4,-0.5,8,4,11.5,9,0],[-18.8,-0.5,8,4,10.5,9,0],[-11.200000000000003,-0.5,8,4,9.5,9,0],[-34,-0.5,21,4,8.5,9,0],[-26.4,-0.5,21,4,11.5,9,0],[-18.8,-0.5,21,4,10.5,9,0],[-11.200000000000003,-0.5,21,4,9.5,9,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8b867b',
      at: [[-40,4.4,-12,110,0.7,1.6,0],[24,3.8,40,1.4,0.7,42,-24],[-20,3.8,34,1.4,0.7,40,-12]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'a59d8c',
      at: [[0,-0.5,80,130,2.2,3,0],[-4,-0.5,90,120,2.2,3,1],[4,-0.5,100,110,2.2,3,0]]
    },
    { t: 'boxes', slot: 'base', color: '8f887a', at: [[16,-0.5,-88,2,2.2,96,-24],[66,-0.5,-96,2,2.2,112,-24]] },
    { t: 'turned', at: [26,-62], slot: 'roof', color: 'dedbd1', n: 7, layers: [[-0.5,5.4],[3.6,5.4]] },
    { t: 'turned', at: [43,-57], slot: 'roof', color: 'dedbd1', n: 7, layers: [[-0.5,5.4],[3.6,5.4]] },
    { t: 'turned', at: [18.6,-79], slot: 'roof', color: 'dedbd1', n: 7, layers: [[-0.5,5.4],[3.6,5.4]] },
    { t: 'turned', at: [35.6,-74], slot: 'roof', color: 'dedbd1', n: 7, layers: [[-0.5,5.4],[3.6,5.4]] },
    { t: 'turned', at: [11.2,-96], slot: 'roof', color: 'dedbd1', n: 7, layers: [[-0.5,5.4],[3.6,5.4]] },
    { t: 'turned', at: [28.2,-91], slot: 'roof', color: 'dedbd1', n: 7, layers: [[-0.5,5.4],[3.6,5.4]] },
    { t: 'turned', at: [3.799999999999997,-113], slot: 'roof', color: 'dedbd1', n: 7, layers: [[-0.5,5.4],[3.6,5.4]] },
    { t: 'turned', at: [20.799999999999997,-108], slot: 'roof', color: 'dedbd1', n: 7, layers: [[-0.5,5.4],[3.6,5.4]] }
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

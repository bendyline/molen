// Newbattle Abbey: Newbattle Abbey: a country house built over the remains of a Cistercian abbey, now a college. The three-storey entrance front of rubble stone has battlements, a round bow in the middle over a wide porch with columns; behind it stand gabled ranges with many chimneys, a slender slate-capped turret, a taller block to the north and a plain long wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'newbattle_abbey',
  title: 'Newbattle Abbey',
  anchor: [-3.0671623,55.8827396],
  heading: 0.499945,
  description: 'Newbattle Abbey: a country house built over the remains of a Cistercian abbey, now a college. The three-storey entrance front of rubble stone has battlements, a round bow in the middle over a wide porch with columns; behind it stand gabled ranges with many chimneys, a slender slate-capped turret, a taller block to the north and a plain long wing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.8,
    z: -43.3,
    step: 6,
    nx: 12,
    h: [-0.6,-0.6,-0.6,-0.7,-0.7,-0.8,-0.8,-0.9,-0.9,-0.9,-1,-0.9,-0.5,-0.5,-0.6,-0.6,-0.7,-0.7,-0.7,-0.8,-0.8,-0.8,-0.8,-0.8,-0.5,-0.5,-0.5,-0.5,-0.6,-0.6,-0.7,-0.7,-0.7,-0.6,-0.6,-0.6,-0.5,-0.5,-0.4,-0.5,-0.5,-0.5,-0.6,-0.6,-0.5,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,-0.3,-0.3,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,0,0.1,0.2,-0.2,-0.2,-0.1,-0.1,-0.1,0,0,0.1,0.1,0.2,0.3,0.5,-0.1,0,0,0,0.1,0.1,0.2,0.2,0.3,0.5,0.6,0.7,0,0.1,0.1,0.1,0.2,0.2,0.3,0.5,0.6,0.7,0.9,1,0.2,0.2,0.2,0.3,0.3,0.4,0.6,0.7,0.9,1.1,1.2,1.4,0.3,0.4,0.4,0.5,0.6,0.7,0.9,1.1,1.3,1.4,1.6,1.8,0.5,0.6,0.7,0.7,0.9,1,1.2,1.4,1.6,1.8,2,2.3,0.8,0.8,0.9,1,1.2,1.4,1.5,1.7,2,2.2,2.5,2.7,1.1,1.1,1.2,1.4,1.5,1.7,1.9,2.2,2.5,2.7,2.9,3.1,1.4,1.5,1.6,1.7,1.8,2.1,2.3,2.7,3,3.2,3.4,3.6,1.7,1.8,2,2.1,2.3,2.5,2.8,3.1,3.4,3.7,3.9,4.1,2.1,2.2,2.4,2.6,2.8,3.1,3.3,3.6,3.9,4.2,4.4,4.6,2.5,2.6,2.8,3.1,3.3,3.6,3.9,4.2,4.5,4.7,4.9,5.1]
  }
};

const design = {
  tone: {
    wall: 'b3a48b',
    wall2: 'aca08c',
    trim: 'c8b79c',
    base: 'a08f74',
    roof: '737a80',
    roof2: 'a9aca9',
    glass: '47525a',
    door: '5a3a2a'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stucco',
    trim: 'stone_ashlar',
    base: 'stone_sandstone',
    roof: 'slate',
    roof2: 'metal_standing_seam'
  },
  masses: [
    {
      of: { rect: [5.45,10.6,19.9,26.8,0] },
      h: 11.7,
      floors: [3.4,4.3,4],
      face: {
        style: 'georgian',
        bay: 2.62,
        w: 1.2,
        h: 0.56,
        sillAt: 0.24,
        lights: [3,4],
        surround: 'flat',
        frame: 'f2f0ea',
        rows: { "0": { h: 0.36, sillAt: 0.36, lights: [3,2] } }
      },
      base: { h: 0.6 },
      courses: [2],
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.95, gap: 0.65, h: 0.7 }, slot: 'roof2' }
    },
    {
      of: { rect: [20.799999999999997,9.25,11.2,42.5,0] },
      h: 11.4,
      floors: [3.4,4.2,3.8],
      face: { style: 'georgian', bay: 2.62, w: 1.2, h: 0.56, sillAt: 0.24, lights: [3,4], surround: 'flat', frame: 'f2f0ea' },
      base: { h: 0.6 },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.95, gap: 0.65, h: 0.7 }, slot: 'roof2' }
    },
    {
      of: { rect: [9,27.05,13.2,6.899999999999999,0] },
      h: 11.2,
      floors: [3.4,4,3.8],
      face: { style: 'georgian', bay: 2.62, w: 1.2, h: 0.56, sillAt: 0.24, lights: [3,4], surround: 'flat', frame: 'f2f0ea' },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, rise: 4.6, over: 0, verge: 'stepped' }
    },
    {
      of: { rect: [20.55,-19.05,11.9,14.9,0] },
      h: 13.6,
      floors: [3.4,4,3.4,2.8],
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.56, sillAt: 0.24, lights: [3,4], surround: 'flat', frame: 'f2f0ea' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.95, gap: 0.65, h: 0.7 }, slot: 'roof2' }
    },
    {
      of: { circle: [-3.4,10.6,3.7,12,15] },
      h: 13.6,
      floors: [3.4,4.3,5.9],
      face: {
        style: 'georgian',
        bay: 2.62,
        w: 1.15,
        h: 0.46,
        sillAt: 0.12,
        lights: [3,4],
        surround: 'flat',
        frame: 'f2f0ea',
        n: 1,
        head: 'round',
        edge: 0.2
      },
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.6, h: 0.7 }, slot: 'roof2' }
    },
    {
      of: { rect: [-9.350000000000001,15.4,9.9,10.8,0] },
      h: 4.7,
      floors: 1,
      color: 'c8b79c',
      face: { style: 'georgian', bay: 4, w: 1.6, h: 0.6, sillAt: 0.14, lights: [3,4], surround: 'flat', frame: 'f2f0ea' },
      base: { h: 0.4 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.35, slot: 'roof2' }
    },
    {
      of: { rect: [0.7999999999999998,10.700000000000001,7.6,24.2,0] },
      y: 11.7,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', dir: 90, rise: 2.9, over: 0.1 }
    },
    {
      of: { rect: [10.600000000000001,10.5,8.4,24.200000000000003,0] },
      y: 11.7,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', dir: 90, rise: 3.3, over: 0.1, near: 0 }
    },
    {
      of: { rect: [20.9,9.3,8.2,39.4,0] },
      y: 11.4,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', dir: 90, rise: 3.6, over: 0.1 }
    },
    {
      of: { rect: [21.71,3.5999999999999996,9.420000000000002,6,0] },
      near: 1,
      y: 11.2,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 3.2, over: 0, verge: 'stepped' }
    },
    {
      of: { rect: [21.71,14.399999999999999,9.420000000000002,5.999999999999998,0] },
      near: 1,
      y: 11.2,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 3.2, over: 0, verge: 'stepped' }
    },
    {
      of: { rect: [-2,-30.799999999999997,36,9.2,0] },
      h: 9.8,
      floors: 3,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.2, w: 1.05, h: 0.46, lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', rise: 3.8, over: 0.35 }
    },
    {
      of: { rect: [-8.8,-36.2,4.6,4.399999999999999,0] },
      h: 9.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'cottage', n: 1, w: 1, h: 0.46, lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', dir: 90, rise: 2, over: 0.3 }
    },
    {
      of: { rect: [4.85,-36.2,5.1000000000000005,4.399999999999999,0] },
      h: 9.6,
      floors: 3,
      slot: 'wall2',
      face: { style: 'cottage', n: 1, w: 1, h: 0.46, lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', dir: 90, rise: 2, over: 0.3 }
    },
    {
      of: { rect: [-22.55,-20.25,5.100000000000001,25.5,0] },
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.4 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.25, slot: 'roof2', color: 'c9cbc7' }
    },
    {
      of: { rect: [-15.025,-9.375,10.150000000000002,9.95,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1.1, h: 0.42 },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'hip', rise: 3, over: 0.35 }
    },
    {
      of: { rect: [-1.0250000000000001,31.6,6.85,21.8,0] },
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.6, sillAt: 0.16 },
      base: { h: 0.4 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, rise: 1.3, over: 0.1, slot: 'roof2', color: 'c9cbc7' }
    },
    {
      of: { rect: [-2.6,52.55,3.8,6.100000000000001,0] },
      h: 6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    }
  ],
  parts: [
    { t: 'portico', near: 1, mass: 5, edge: 3, w: 4.6, depth: 1.2, h: 4.2, n: 4, r: 0.24, order: 'doric', ped: 0 },
    { t: 'door', mass: 5, edge: 3, w: 1.7, h: 3, lights: [2,2], steps: 1 },
    { t: 'turned', at: [9.4,-3.4], n: 10, slot: 'wall', color: 'b3a48b', layers: [[0,1.9],[14.4,1.9]] },
    { t: 'turned', at: [9.4,-3.4], n: 10, slot: 'roof', color: '6b7278', layers: [[14.3,2.3],[16,1.35],[19.8,0.04]] },
    {
      t: 'chimneys',
      at: [[4.4,2.4,16.8,2.2,1],[5.4,18.4,16.8,1,2.4],[15.6,6.6,17,1,2.6],[15.6,20,17,1,2.4],[25.4,9,17.2,1,2.4],[15.6,-13,17.2,1.1,2.4],[25.8,-25.4,17,1.1,1.1]]
    },
    {
      t: 'chimneys',
      near: 1,
      at: [[25.4,-4.8,16.8,1,2.2],[9,30,17.4,2,0.9],[15.4,-25.4,17,1.1,1.1],[-10,-30.8,14.8,0.9,1.8],[5,-30.8,14.8,0.9,1.8]]
    },
    { t: 'wall', path: [[-4,42.4],[-4,49.6]], thick: 0.9, h: 4.2, ragged: 0.35, slot: 'wall', color: 'b3a48b' },
    { t: 'flag', near: 1, at: [-2,14,10.6], h: 5, color: '2f5fa8' }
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

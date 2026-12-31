// Mamhead House: Mamhead House near Dawlish: a Tudor Gothic mansion of pale yellow stone with steep slate gables, mullioned windows, pinnacles and clusters of tall chimneys, with a lower service wing to one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mamhead_house',
  title: 'Mamhead House',
  anchor: [-3.51337483,50.61961265],
  heading: -86.379,
  description: 'Mamhead House near Dawlish: a Tudor Gothic mansion of pale yellow stone with steep slate gables, mullioned windows, pinnacles and clusters of tall chimneys, with a lower service wing to one side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -43.3,
    z: -24.3,
    step: 6,
    nx: 16,
    h: [5.2,5.1,5,4.8,4.7,4.6,4.4,4.3,4.1,4,3.8,3.7,3.5,3.2,3,2.8,4.1,4,3.9,3.7,3.6,3.5,3.4,3.2,3,2.9,2.7,2.5,2.3,2.1,1.9,1.7,3,2.9,2.7,2.6,2.5,2.4,2.3,2.2,2,1.8,1.6,1.5,1.3,1,0.8,0.6,2,1.9,1.7,1.6,1.5,1.4,1.3,1.1,1,0.8,0.6,0.4,0.2,0,-0.2,-0.4,1,0.9,0.8,0.6,0.5,0.4,0.2,0.1,-0.1,-0.2,-0.4,-0.6,-0.8,-1,-1.2,-1.4,0.1,0,-0.1,-0.3,-0.4,-0.5,-0.7,-0.9,-1,-1.2,-1.3,-1.5,-1.8,-2,-2.2,-2.4,-0.8,-0.9,-1,-1.2,-1.3,-1.4,-1.6,-1.8,-2,-2.1,-2.3,-2.5,-2.7,-2.9,-3.1,-3.3,-1.6,-1.8,-1.9,-2,-2.1,-2.3,-2.4,-2.6,-2.8,-2.9,-3.1,-3.3,-3.5,-3.7,-3.9,-4.2,-2.4,-2.6,-2.7,-2.8,-3,-3.1,-3.2,-3.4,-3.6,-3.7,-3.9,-4.1,-4.3,-4.5,-4.7,-5,-3.2,-3.3,-3.5,-3.6,-3.7,-3.9,-4,-4.2,-4.4,-4.5,-4.7,-4.9,-5.1,-5.3,-5.5,-5.7]
  }
};

const design = {
  tone: { wall: 'd3bd8c', trim: 'e2d2a6', roof: '6c727a', base: 'b5a07a', glass: '3a4048', door: '5a4028' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [10.5,3,39,30,0] },
      h: 10,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, gableColor: 'd3bd8c', verge: 'coped', over: 0.2, maxGable: 20, dir: 0 }
    },
    {
      of: { rect: [15.5,-16,49,8,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, gableColor: 'd3bd8c', verge: 'coped', over: 0.2, maxGable: 20, dir: 0 }
    },
    {
      of: { rect: [34.5,-11,9,6,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, gableColor: 'd3bd8c', verge: 'coped', over: 0.2, maxGable: 20, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [-24,-15.7,30,7,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, gableColor: 'd3bd8c', verge: 'coped', over: 0.2, maxGable: 20, dir: 0 },
      y: 0.02
    },
    {
      of: { rect: [-5.8,14,6.4,10.399999999999999,0] },
      h: 10.6,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, gableColor: 'd3bd8c', verge: 'coped', over: 0.2, maxGable: 20, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [10.2,14.5,6.3999999999999995,12,0] },
      h: 10.6,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, gableColor: 'd3bd8c', verge: 'coped', over: 0.2, maxGable: 20, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [26.3,14,6.600000000000001,11.600000000000001,0] },
      h: 10.6,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, gableColor: 'd3bd8c', verge: 'coped', over: 0.2, maxGable: 20, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [-30,-15.600000000000001,6,8.000000000000002,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.56, lights: [3,2], head: 'flat', surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, gableColor: 'd3bd8c', verge: 'coped', over: 0.2, maxGable: 20, dir: 90 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'portal', mass: 5, edge: 0, w: 3.4, h: 4.4, d: 0.8, doorW: 1.8, doorH: 3, rise: 0.8 },
    { t: 'bay', mass: 4, edge: 0, w: 3.6, depth: 1.1, h: 7, floors: 2, shape: 'cant', roof: 'flat' },
    { t: 'bay', mass: 6, edge: 0, w: 3.6, depth: 1.1, h: 7, floors: 2, shape: 'cant', roof: 'flat' },
    { t: 'turned', at: [-9,19.2], n: 8, slot: 'trim', layers: [[0,0.45],[11.6,0.42],[11.8,0.6],[12,0.3],[13.8,0.04]] },
    { t: 'turned', at: [-2.6,19.2], n: 8, slot: 'trim', layers: [[0,0.45],[11.6,0.42],[11.8,0.6],[12,0.3],[13.8,0.04]] },
    { t: 'turned', at: [7,20.6], n: 8, slot: 'trim', layers: [[0,0.45],[11.6,0.42],[11.8,0.6],[12,0.3],[13.8,0.04]] },
    { t: 'turned', at: [13.4,20.6], n: 8, slot: 'trim', layers: [[0,0.45],[11.6,0.42],[11.8,0.6],[12,0.3],[13.8,0.04]] },
    { t: 'turned', at: [23,19.9], n: 8, slot: 'trim', layers: [[0,0.45],[11.6,0.42],[11.8,0.6],[12,0.3],[13.8,0.04]] },
    { t: 'turned', at: [29.6,19.9], n: 8, slot: 'trim', layers: [[0,0.45],[11.6,0.42],[11.8,0.6],[12,0.3],[13.8,0.04]] },
    { t: 'turned', at: [-9,-12], n: 8, slot: 'trim', layers: [[0,0.45],[11.6,0.42],[11.8,0.6],[12,0.3],[13.8,0.04]] },
    { t: 'turned', at: [30,-8], n: 8, slot: 'trim', layers: [[0,0.45],[11.6,0.42],[11.8,0.6],[12,0.3],[13.8,0.04]] },
    {
      t: 'chimneys',
      at: [[-4.7,2,20.5,0.95,0.95,45],[-3.3,2,20.5,0.95,0.95,45],[2.3,2,20.5,0.95,0.95,45],[3.7,2,20.5,0.95,0.95,45],[15.3,2,20.5,0.95,0.95,45],[16.7,2,20.5,0.95,0.95,45],[22.3,2,20.5,0.95,0.95,45],[23.7,2,20.5,0.95,0.95,45],[-0.7,-16,15.5,0.95,0.95,45],[0.7,-16,15.5,0.95,0.95,45],[13.3,-16,15.5,0.95,0.95,45],[14.7,-16,15.5,0.95,0.95,45],[33.3,-16,15.5,0.95,0.95,45],[34.7,-16,15.5,0.95,0.95,45],[-22.7,-15.6,12.5,0.95,0.95,45],[-21.3,-15.6,12.5,0.95,0.95,45]]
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

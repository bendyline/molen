// Münster Cathedral: Münster Cathedral (St Paulus): two square Romanesque west towers with pyramid caps, two transepts and green copper roofs, the richly gabled porch and south transept front toward the Domplatz, and a ring of chapels round the choir.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'munster_cathedral',
  title: 'Münster Cathedral',
  anchor: [7.6257872,51.9630363],
  heading: 84,
  description: 'Münster Cathedral (St Paulus): two square Romanesque west towers with pyramid caps, two transepts and green copper roofs, the richly gabled porch and south transept front toward the Domplatz, and a ring of chapels round the choir.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -51.3,
    z: -56.3,
    step: 6,
    nx: 16,
    h: [-1,-0.7,-0.4,-0.2,0,0.2,0.4,0.6,0.7,0.7,0.8,0.8,0.8,0.8,0.8,0.8,-0.9,-0.7,-0.4,-0.2,-0.1,0.2,0.4,0.5,0.6,0.7,0.7,0.7,0.7,0.7,0.7,0.6,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.5,0.6,0.6,0.6,0.6,0.6,0.5,0.5,-1,-0.8,-0.5,-0.3,-0.1,0.1,0.3,0.4,0.5,0.5,0.5,0.5,0.5,0.5,0.4,0.4,-1,-0.8,-0.6,-0.3,-0.1,0.1,0.2,0.3,0.4,0.4,0.4,0.4,0.4,0.4,0.3,0.3,-1.1,-0.9,-0.6,-0.4,-0.1,0,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.1,-1.1,-0.9,-0.6,-0.4,-0.2,0,0.1,0.2,0.3,0.3,0.3,0.2,0.2,0.2,0.1,0.1,-1.1,-0.9,-0.6,-0.5,-0.3,-0.1,0,0.1,0.2,0.2,0.2,0.1,0.1,0.1,0,0,-1.1,-0.8,-0.6,-0.5,-0.3,-0.2,0,0,0.1,0.1,0.1,0,0,0,0,-0.1,-1,-0.8,-0.6,-0.5,-0.3,-0.1,0,0,0,0,0,-0.1,-0.1,-0.1,-0.1,-0.2,-1,-0.8,-0.6,-0.4,-0.3,-0.1,-0.1,-0.1,-0.1,0,-0.1,-0.2,-0.2,-0.2,-0.2,-0.3,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.3,-0.4,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.5,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.2,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.5,-0.5,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.5,-0.6,-0.6,-1,-0.8,-0.6,-0.5,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.5,-0.6,-0.6,-0.7,-1.1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-1.1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.8,-0.8,-0.9,-1.2,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.6,-0.6,-0.7,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-0.7,-0.7,-0.8,-0.8,-0.8,-0.9,-1,-1.1,-1.1,-1.2]
  }
};

const design = {
  tone: { wall: 'c2a577', wall2: 'b59a70', trim: 'cdb589', roof: '93a79c', base: '9c8663', glass: '38393c', door: '3c2b20' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'metal_copper', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,8,15,36,0] },
      h: 22,
      floors: [12,10],
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.55, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 90, color: '93a79c', over: 0.4, gableColor: 'c2a577', maxGable: 26 }
    },
    {
      of: { rect: [-11.7,8,9.4,30,0] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.2, h: 0.6, surround: 'hood' },
      base: { h: 1 },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 24, color: '93a79c' },
      y: 0.02
    },
    {
      of: { rect: [11,8,9.4,30,0] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.2, h: 0.6, surround: 'hood' },
      base: { h: 1 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 24, color: '93a79c' },
      y: 0.02
    },
    {
      of: { rect: [-1.5,29,39,15,0] },
      h: 22,
      floors: [11,11],
      face: { style: 'gothic', bay: 6.4, w: 2.6, h: 0.62, surround: 'hood', rows: { "0": { h: 0.45, w: 1.4 } } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 0, color: '93a79c', over: 0.4, gableColor: 'c2a577', maxGable: 26 },
      y: 0.02
    },
    {
      of: { rect: [0,45,14.8,16,0] },
      h: 22,
      floors: [10,12],
      face: { style: 'arched', bay: 4, w: 1.3, h: 0.55, rows: { "0": 'blank' } },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90, color: '93a79c', over: 0.4, gableColor: 'c2a577', maxGable: 26 },
      y: 0.02
    },
    {
      of: { rect: [-13,43,11,11.4,0] },
      h: 44,
      floors: [11,7,7,7,6,6],
      slot: 'wall2',
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.25,
        h: 0.62,
        lights: [2,1],
        edge: 0.8,
        rows: { "0": 'blank', "1": { style: 'arched', w: 0.7, h: 0.4, n: 1 }, "2": { n: 2 } }
      },
      courses: [1,2,3,4,5],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 14, over: 0.5, color: '93a79c', finial: 'cross' },
      y: 0.02
    },
    {
      of: { rect: [12.6,43,11,11.4,0] },
      h: 44,
      floors: [11,7,7,7,6,6],
      slot: 'wall2',
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.25,
        h: 0.62,
        lights: [2,1],
        edge: 0.8,
        rows: { "0": 'blank', "1": { style: 'arched', w: 0.7, h: 0.4, n: 1 }, "2": { n: 2 } }
      },
      courses: [1,2,3,4,5],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 14, over: 0.5, color: '93a79c', finial: 'cross' },
      y: 0.02
    },
    {
      of: { rect: [0,-16,45,19,0] },
      h: 24,
      floors: [11,13],
      face: { style: 'gothic', bay: 6, w: 2.8, h: 0.62, surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 0, color: '93a79c', over: 0.4, gableColor: 'c2a577', maxGable: 26 },
      y: 0.02
    },
    {
      of: { ring: [[-8,-24],[8,-24],[8,-36],[4,-41],[-4,-41],[-8,-36]] },
      h: 22,
      floors: [10,12],
      face: { style: 'gothic', bay: 5, w: 2.2, h: 0.6, surround: 'hood', rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 42, color: '93a79c' },
      y: 0.02
    },
    {
      of: { ring: [[-19,-24],[19,-24],[17,-37],[9,-46],[-9,-46],[-17,-37]] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.2, h: 0.6, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, color: '93a79c' },
      y: 0.02
    },
    {
      of: { circle: [0,-48,4,8,22.5] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 2.6, w: 1.2, h: 0.66 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 4.4, color: '93a79c' },
      y: 0.02
    },
    {
      of: { circle: [8.6,-45,4,8,22.5] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 2.6, w: 1.2, h: 0.66 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 4.4, color: '93a79c' },
      y: 0.02
    },
    {
      of: { circle: [-8.6,-45,4,8,22.5] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 2.6, w: 1.2, h: 0.66 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 4.4, color: '93a79c' },
      y: 0.02
    },
    {
      of: { circle: [14.5,-38.5,4,8,22.5] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 2.6, w: 1.2, h: 0.66 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 4.4, color: '93a79c' },
      y: 0.02
    },
    {
      of: { circle: [-14,-37.5,4,8,22.5] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 2.6, w: 1.2, h: 0.66 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 4.4, color: '93a79c' },
      y: 0.02
    },
    {
      of: { rect: [25.8,29,13.4,17,0] },
      h: 15,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 2.4, h: 0.66, surround: 'hood' },
      faces: { "3": 'blank' },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 48, dir: 0, color: '93a79c', over: 0.4, gableColor: 'c2a577', maxGable: 26 },
      y: 0.02
    },
    {
      of: { rect: [-44,7,6,52,0] },
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 3.2, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 35, color: '8d5a48' },
      y: 0.02
    },
    {
      of: { rect: [-33,-14.5,24,5.5,0] },
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 3.2, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 35, color: '8d5a48' },
      y: 0.02
    },
    {
      of: { rect: [-33,29,24,5.5,0] },
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 3.2, w: 1.6, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 35, color: '8d5a48' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'rose', mass: 3, edge: 1, y: 14, r: 3.4, petals: 12 },
    { t: 'rose', mass: 4, edge: 0, y: 17, r: 2.6, petals: 12 },
    {
      t: 'front',
      mass: 10,
      edge: 1,
      y: 0,
      shape: 'triangle',
      w: 17.4,
      h: 10.6,
      thick: 0.5,
      out: 0.3,
      holes: [{"x":0,"y":2.6,"w":3.4,"h":3.4,"head":"round"}],
      finial: 'cross'
    },
    {
      t: 'front',
      mass: 7,
      edge: 1,
      shape: 'triangle',
      w: 19.4,
      h: 9,
      thick: 0.5,
      out: 0.2,
      holes: [{"x":0,"y":2,"w":3.6,"h":3.6,"head":"round"}]
    },
    { t: 'window', mass: 7, edge: 1, y: 11, w: 7, h: 11, head: 'pointed' },
    { t: 'turned', at: [32.9,20.6], n: 4, slot: 'trim', layers: [[15,0.45],[17.1,0.4],[19.6,0.04]] },
    { t: 'turned', at: [32.9,24.8], n: 4, slot: 'trim', layers: [[15,0.45],[21.3,0.4],[23.8,0.04]] },
    { t: 'turned', at: [32.9,29], n: 4, slot: 'trim', layers: [[15,0.45],[25.5,0.4],[28,0.04]] },
    { t: 'turned', at: [32.9,33.2], n: 4, slot: 'trim', layers: [[15,0.45],[21.3,0.4],[23.8,0.04]] },
    { t: 'turned', at: [32.9,37.4], n: 4, slot: 'trim', layers: [[15,0.45],[17.1,0.4],[19.6,0.04]] },
    { t: 'door', mass: 10, edge: 1, w: 3.6, h: 5.4, head: 'pointed', surround: 'arch' },
    { t: 'buttresses', mass: 10, edges: [0,2], bay: 4.2, w: 1, d: 1, h: 13, pinnacle: 2 },
    { t: 'buttresses', mass: 7, edges: [1,3], bay: 6, w: 1.4, d: 1.4, h: 18 },
    { t: 'turned', at: [0,-16], n: 8, slot: 'roof', color: '5e7a72', layers: [[31,1.5],[35,1.5],[35.4,1.9],[44,0.05]] },
    { t: 'finial', at: [0,44,-16], h: 2, kind: 'cross' }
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

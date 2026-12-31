// Affligem Abbey: Affligem Abbey: brick wings with steep slate roofs and rows of white dormers, a sandstone gatehouse block with a red door and a small green cupola, and the free-standing brick bell tower with its pointed slate spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'affligem_abbey',
  title: 'Affligem Abbey',
  anchor: [4.1140315,50.9243632],
  heading: 4,
  description: 'Affligem Abbey: brick wings with steep slate roofs and rows of white dormers, a sandstone gatehouse block with a red door and a small green cupola, and the free-standing brick bell tower with its pointed slate spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8a4a38', wall2: '9b8f74', trim: 'cfc6b0', roof: '55585e', base: '6a5a50', glass: '333c46', door: '8a2a22' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [6,14.3,53,16.4,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.3, h: 0.6, lights: [2,3], surround: 'lintel', frame: 'e8e4da', trim: 'cfc6b0' },
      base: { h: 1, out: 0.1, color: '6a5a50' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cfc6b0',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.3, gableColor: '8a4a38', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [39.3,14.2,13,16.8,0] },
      h: 12,
      floors: [4.2,4,3.6],
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.66, lights: [2,4], surround: 'flat', frame: 'e8e4da', trim: 'cfc6b0' },
      base: { h: 1, out: 0.14 },
      courses: [1,2],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'hip', pitch: 34, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [39.3,-8.4,12.6,28,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.3, h: 0.6, lights: [2,3], surround: 'lintel', frame: 'e8e4da', trim: 'cfc6b0' },
      base: { h: 1, out: 0.1, color: '6a5a50' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cfc6b0',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.3, gableColor: '8a4a38', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-6.6,-7,17.6,28,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.3, h: 0.6, lights: [2,3], surround: 'lintel', frame: 'e8e4da', trim: 'cfc6b0' },
      base: { h: 1, out: 0.1, color: '6a5a50' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cfc6b0',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.3, gableColor: '8a4a38', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-28,14.4,15,16,0] },
      h: 9.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.3, w: 1.3, h: 0.6, lights: [2,3], surround: 'lintel', frame: 'e8e4da', trim: 'cfc6b0' },
      base: { h: 1, out: 0.1, color: '6a5a50' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cfc6b0',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.3, gableColor: '8a4a38', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-39,4,11.6,36.6,0] },
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 3.3, w: 1.3, h: 0.6, lights: [2,3], surround: 'lintel', frame: 'e8e4da', trim: 'cfc6b0' },
      base: { h: 1, out: 0.1, color: '6a5a50' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'cfc6b0',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.3, gableColor: '8a4a38', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-55.4,-10.7,5.4,5.4,0] },
      h: 26,
      floors: [5,6,6,9],
      face: {
        style: 'slits',
        bay: 2.6,
        w: 0.6,
        h: 0.45,
        rows: { "3": { style: 'arched', w: 1.1, h: 0.6, bay: 2, surround: 'arch', glass: 'b8b4a8' } }
      },
      base: { h: 1.2 },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'pyramid', rise: 8.5, over: 0.35, color: '55585e', finial: 'cross' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, n: 11, w: 1.3, h: 1.5, in: 1, roof: 'gable', color: 'e8e6e0' },
    { t: 'dormers', mass: 0, edge: 2, n: 11, w: 1.3, h: 1.5, in: 1, roof: 'gable', color: 'e8e6e0' },
    { t: 'dormers', mass: 3, edge: 1, n: 4, w: 1.3, h: 1.5, in: 1, roof: 'gable', color: 'e8e6e0' },
    { t: 'door', mass: 1, edge: 0, w: 1.8, h: 3.2, head: 'segment', surround: 'arch', steps: 2 },
    { t: 'rose', mass: 1, edge: 0, y: 9.6, r: 0.7, petals: 8 },
    {
      t: 'turned',
      near: 1,
      at: [33.099999999999994,22.3],
      n: 8,
      slot: 'trim',
      layers: [[12.2,0.3],[12.8,0.55],[13.6,0.3],[14,0.5],[14.4,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [45.5,22.3],
      n: 8,
      slot: 'trim',
      layers: [[12.2,0.3],[12.8,0.55],[13.6,0.3],[14,0.5],[14.4,0.1]]
    },
    {
      t: 'cupola',
      near: 1,
      at: [39.3,14.2],
      y: 15.6,
      r: 1.2,
      drum: 1.8,
      rise: 1.6,
      n: 8,
      columns: 8,
      dome: '6f9c8a',
      finial: 'spire'
    },
    { t: 'chimneys', near: 1, at: [[-19,14.3,20.5,1,1,0],[31,14.3,20.5,1,1,0]] },
    { t: 'door', mass: 6, edge: 0, w: 1.3, h: 2.6, head: 'round', color: '8a2a22' }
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

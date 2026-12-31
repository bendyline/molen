// Marmoutier Abbey: Marmoutier abbey church: a tall Romanesque westwork of red sandstone with a square central tower, two octagonal towers and a three-arched porch, before a long Gothic nave, transept and choir.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'marmoutier_abbey_alsace',
  title: 'Marmoutier Abbey',
  anchor: [7.3824745,48.6906853],
  heading: 114,
  description: 'Marmoutier abbey church: a tall Romanesque westwork of red sandstone with a square central tower, two octagonal towers and a three-arched porch, before a long Gothic nave, transept and choir.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ab7458', trim: 'bd8a6c', roof: '8c4f3c', base: '8e6450', glass: '34302e', door: '3c2a22', wall2: 'a26c52' },
  mat: { wall: 'stone_sandstone', roof: 'tile_flat', trim: 'stone_sandstone', wall2: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [2.4,31,21,14,0] },
      h: 19,
      floors: [7,5,6],
      face: { style: 'romanesque', bay: 3, w: 0.9, h: 0.45 },
      faces: { "0": 'blank' },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [2.7,32.6,9.6,11,0] },
      h: 29.4,
      floors: [9,5,6,3,6],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.4,
        h: 0.66,
        rows: { "0": 'blank', "1": { w: 0.7, h: 0.45 }, "2": { w: 0.7, h: 0.45 }, "3": 'blank' }
      },
      courses: [2,4],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 7.4, over: 0.5 },
      y: 0.02
    },
    {
      of: { circle: [-5.2,35.2,3.3,8,22.5] },
      h: 25,
      floors: [7,5,6,3,4],
      face: { style: 'arched', bay: 2.4, w: 0.8, h: 0.6, rows: { "0": 'blank', "3": 'blank' } },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 5.4, over: 0.35, finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [10.4,35.2,3.3,8,22.5] },
      h: 25,
      floors: [7,5,6,3,4],
      face: { style: 'arched', bay: 2.4, w: 0.8, h: 0.6, rows: { "0": 'blank', "3": 'blank' } },
      courses: [1,2,3,4],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 5.4, over: 0.35, finial: 'ball' },
      y: 0.02
    },
    {
      of: { rect: [2.2,11,21,28,0] },
      h: 13.5,
      floors: 1,
      face: { style: 'gothic', bay: 5.6, w: 2.4, h: 0.62, sillAt: 0.28 },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [1.5,-7.5,33,11,0] },
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 8, w: 2.6, h: 0.62 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.3, verge: 'coped' },
      y: 0.02
    },
    {
      of: { ring: [[-7,-12],[10,-12],[10,-32],[5,-37],[-2.6,-37],[-7,-32]] },
      h: 16,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 1.8, h: 0.64 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 46 },
      y: 0.02
    },
    {
      of: { rect: [-13.5,-8,13,9,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 40 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, y: -10.4, shape: 'triangle', w: 9, h: 5, thick: 0.6, holes: [] },
    { t: 'clock', mass: 1, edge: 0, y: 20.7, r: 1.1 },
    { t: 'door', mass: 1, edge: 0, x: 1.7999999999999998, w: 2.6, h: 5, head: 'round', surround: 'arch' },
    { t: 'door', mass: 1, edge: 0, x: 4.8, w: 3.4, h: 6.4, head: 'round', surround: 'arch' },
    { t: 'door', mass: 1, edge: 0, x: 7.8, w: 2.6, h: 5, head: 'round', surround: 'arch' },
    { t: 'bands', mass: 0, edge: 0, ys: [18.4], h: 0.35, d: 0.25 },
    { t: 'buttresses', mass: 4, edges: [1,3], bay: 5.6, w: 1, d: 1.2, h: 11 },
    { t: 'buttresses', mass: 6, edges: 'all', bay: 5, w: 0.9, d: 1.2, h: 13 }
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

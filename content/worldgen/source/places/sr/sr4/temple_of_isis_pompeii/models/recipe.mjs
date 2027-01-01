// Temple of Isis (Pompeii): The Temple of Isis at Pompeii: a small roofless temple on a high podium with a front stair, standing cella walls with niches and column stumps, in a walled court ringed by stuccoed columns, with the little pedimented purification shrine in one corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_isis_pompeii',
  title: 'Temple of Isis (Pompeii)',
  anchor: [14.48826443,40.74919102],
  heading: 55,
  description: 'The Temple of Isis at Pompeii: a small roofless temple on a high podium with a front stair, standing cella walls with niches and column stumps, in a walled court ringed by stuccoed columns, with the little pedimented purification shrine in one corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'c4b297', wall2: '9c6a50', trim: 'c4b297', base: 'a8987c', door: '3a2a20', glass: '2a2620', roof: '9a5a44' },
  mat: { wall: 'plaster_lime', wall2: 'brick', base: 'stone_sandstone', trim: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,2.2,7.6,8.4,0] },
      h: 1.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.3,-7.4,3,2.7,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      base: false,
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.25, gableColor: 'c4b297' }
    }
  ],
  parts: [
    { t: 'steps', mass: 0, edge: 2, w: 3.2, h: 1.9, n: 7, out: 0.3, color: 'a8987c' },
    { t: 'box', at: [-2.6,1.9,3.6], size: [0.55,3.6,4.6], color: 'c4b297' },
    { t: 'box', at: [2.6,1.9,3.9], size: [0.55,2.9,4], color: 'c4b297' },
    { t: 'box', at: [0,1.9,5.8], size: [4.65,4.2,0.55], color: 'c4b297' },
    { t: 'box', at: [-1.65,1.9,1.5], size: [1.35,3.9,0.5], color: 'c4b297' },
    { t: 'box', at: [1.65,1.9,1.5], size: [1.35,3.3,0.5], color: 'c4b297' },
    { t: 'box', at: [0,4.9,1.5], size: [1.95,0.5,0.45], color: 'a8987c' },
    { t: 'box', at: [-4.4,0,2.4], size: [1.3,3.6,0.9], color: 'c4b297' },
    { t: 'box', at: [-4.4,1.7,1.93], size: [0.6,1.2,0.05], color: '8e5444', near: 1 },
    { t: 'sheet', faces: [[[-5.2,3.6,1.92],[-4.4,4.3,1.92],[-3.6000000000000005,3.6,1.92]]], color: 'c4b297' },
    { t: 'box', at: [4.4,0,2.4], size: [1.3,3.6,0.9], color: 'c4b297' },
    { t: 'box', at: [4.4,1.7,1.93], size: [0.6,1.2,0.05], color: '8e5444', near: 1 },
    { t: 'sheet', faces: [[[3.6000000000000005,3.6,1.92],[4.4,4.3,1.92],[5.2,3.6,1.92]]], color: 'c4b297' },
    {
      t: 'turned',
      n: 8,
      near: 0,
      at: [-2.9,-1.4],
      layers: [[1.5999999999999999,0.3105],[3.056,0.3105]],
      color: '8e5444'
    },
    { t: 'turned', n: 8, near: 0, at: [-2.9,-1.4], layers: [[3.066,0.27],[5.3,0.23220000000000002]], color: 'c4b297' },
    {
      t: 'turned',
      n: 8,
      near: 0,
      at: [-1.1,-1.4],
      layers: [[1.5999999999999999,0.3105],[2.614,0.3105]],
      color: '8e5444'
    },
    {
      t: 'turned',
      n: 8,
      near: 0,
      at: [-1.1,-1.4],
      layers: [[2.6239999999999997,0.27],[4,0.23220000000000002]],
      color: 'c4b297'
    },
    { t: 'turned', n: 8, near: 0, at: [1.1,-1.4], layers: [[1.5999999999999999,0.3105],[3.056,0.3105]], color: '8e5444' },
    { t: 'turned', n: 8, near: 0, at: [1.1,-1.4], layers: [[3.066,0.27],[5.3,0.23220000000000002]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 0, at: [2.9,-1.4], layers: [[1.5999999999999999,0.3105],[2.376,0.3105]], color: '8e5444' },
    {
      t: 'turned',
      n: 8,
      near: 0,
      at: [2.9,-1.4],
      layers: [[2.3859999999999997,0.27],[3.3,0.23220000000000002]],
      color: 'c4b297'
    },
    { t: 'turned', n: 8, near: 1, at: [-2.9,0.2], layers: [[1.5999999999999999,0.3105],[2.716,0.3105]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [-2.9,0.2], layers: [[2.726,0.27],[4.3,0.23220000000000002]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [2.9,0.2], layers: [[1.5999999999999999,0.3105],[3.056,0.3105]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [2.9,0.2], layers: [[3.066,0.27],[5.3,0.23220000000000002]], color: 'c4b297' },
    { t: 'box', at: [-2.9,5.3,-1.4], size: [0.8,0.28,0.8], color: 'c4b297', near: 1 },
    { t: 'box', at: [1.1,5.3,-1.4], size: [0.8,0.28,0.8], color: 'c4b297', near: 1 },
    { t: 'turned', n: 8, near: 0, at: [-9,-12.6], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 0, at: [-9,-12.6], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [-6,-12.6], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [-6,-12.6], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [-3,-12.6], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [-3,-12.6], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 0, at: [0,-12.6], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 0, at: [0,-12.6], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [3,-12.6], layers: [[-0.3,0.345],[0.8160000000000001,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [3,-12.6], layers: [[0.8260000000000001,0.3],[2.4,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [6,-12.6], layers: [[-0.3,0.345],[0.44200000000000006,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [6,-12.6], layers: [[0.45200000000000007,0.3],[1.3,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 0, at: [-9,-9.2], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 0, at: [-9,-9.2], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [9,-9.2], layers: [[-0.3,0.345],[0.7480000000000001,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [9,-9.2], layers: [[0.7580000000000001,0.3],[2.2,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [-9,-5.8], layers: [[-0.3,0.345],[0.6120000000000001,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [-9,-5.8], layers: [[0.6220000000000001,0.3],[1.8,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 0, at: [9,-5.8], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 0, at: [9,-5.8], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [-9,-2.4], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [-9,-2.4], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [9,-2.4], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [9,-2.4], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 0, at: [-9,1], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 0, at: [-9,1], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [9,1], layers: [[-0.3,0.345],[0.37400000000000005,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [9,1], layers: [[0.38400000000000006,0.3],[1.1,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [-9,4.4], layers: [[-0.3,0.345],[0.8840000000000001,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [-9,4.4], layers: [[0.8940000000000001,0.3],[2.6,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 0, at: [9,4.4], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 0, at: [9,4.4], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [-9,7.8], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [-9,7.8], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [9,7.8], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [9,7.8], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 0, at: [-5.4,9.6], layers: [[-0.3,0.345],[0.544,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 0, at: [-5.4,9.6], layers: [[0.554,0.3],[1.6,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [-1.8,9.6], layers: [[-0.3,0.345],[1.2580000000000002,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [-1.8,9.6], layers: [[1.2680000000000002,0.3],[3.7,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 1, at: [1.8,9.6], layers: [[-0.3,0.345],[1.054,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 1, at: [1.8,9.6], layers: [[1.064,0.3],[3.1,0.258]], color: 'c4b297' },
    { t: 'turned', n: 8, near: 0, at: [5.4,9.6], layers: [[-0.3,0.345],[0.30600000000000005,0.345]], color: '8e5444' },
    { t: 'turned', n: 8, near: 0, at: [5.4,9.6], layers: [[0.31600000000000006,0.3],[0.9,0.258]], color: 'c4b297' },
    { t: 'box', at: [-9,3.7,-12.6], size: [0.8,0.28,0.8], color: 'c4b297', near: 1 },
    { t: 'box', at: [-3,3.7,-12.6], size: [0.8,0.28,0.8], color: 'c4b297', near: 1 },
    { t: 'box', at: [-9,3.7,-9.2], size: [0.8,0.28,0.8], color: 'c4b297', near: 1 },
    { t: 'box', at: [-9,3.7,-2.4], size: [0.8,0.28,0.8], color: 'c4b297', near: 1 },
    { t: 'box', at: [-9,3.7,1], size: [0.8,0.28,0.8], color: 'c4b297', near: 1 },
    { t: 'box', at: [-9,3.7,7.8], size: [0.8,0.28,0.8], color: 'c4b297', near: 1 },
    { t: 'box', at: [-1.8,3.7,9.6], size: [0.8,0.28,0.8], color: 'c4b297', near: 1 },
    { t: 'box', at: [-4.6,0,-5.2], size: [1.5,1.2,1.5], color: 'a8987c' },
    {
      t: 'wall',
      path: [[-12.4,-15],[-12.4,12.4],[12.4,12.4],[12.4,-15],[2.2,-15]],
      thick: 0.6,
      h: [3.4,4.2,3,3.6,2.8],
      ragged: 0.25,
      step: 3,
      color: '9c6a50'
    },
    { t: 'wall', path: [[-12.4,-15],[-1,-15]], thick: 0.6, h: [3.6,3], ragged: 0.2, step: 3, color: '9c6a50' },
    { t: 'box', at: [0.6,2.8,-15], size: [3.5,0.8,0.7], color: 'd4ccbc' },
    { t: 'door', mass: 1, edge: 2, w: 0.9, h: 2.1 }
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

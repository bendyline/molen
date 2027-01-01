// Aarhus Cathedral: Aarhus Cathedral, a long red brick Gothic church with a tall square west tower, white-faced roundels and clocks, a slender green copper spire, green roofs and stepped transept gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aarhus_cathedral',
  title: 'Aarhus Cathedral',
  anchor: [10.2106156,56.156897],
  heading: 104,
  description: 'Aarhus Cathedral, a long red brick Gothic church with a tall square west tower, white-faced roundels and clocks, a slender green copper spire, green roofs and stepped transept gables.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '99503c', trim: 'e3dccb', roof: '6d9785', base: '6f463a', glass: '343c44', door: '3d2c22' },
  mat: { wall: 'brick', roof: 'metal_copper', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0.3,15.5,13.4,35,0] },
      h: 20,
      floors: [11,9],
      face: { style: 'lancet', bay: 5, w: 2, h: 0.72, sillAt: 0.16, lights: [2,4], rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 54, dir: 90 }
    },
    {
      of: { rect: [10.9,15.5,7.8,35,0] },
      h: 9.6,
      floors: 1,
      face: { style: 'lancet', bay: 5.8, w: 2.6, h: 0.72, sillAt: 0.16, lights: [2,4] },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 34 }
    },
    {
      of: { rect: [-9.5,15.5,6.2,35,0] },
      h: 9.6,
      floors: 1,
      face: { style: 'lancet', bay: 5.8, w: 2.6, h: 0.72, sillAt: 0.16, lights: [2,4] },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 36 }
    },
    {
      of: { rect: [0.5,-9,53,14,0] },
      h: 19,
      floors: 1,
      face: { style: 'lancet', bay: 6.5, w: 2.4, h: 0.62, sillAt: 0.16, lights: [2,4] },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 55, dir: 0, verge: 'none' }
    },
    {
      of: { rect: [0.8,-29,27.4,27,0] },
      h: 17,
      floors: 1,
      face: { style: 'lancet', bay: 5.2, w: 2.6, h: 0.72, sillAt: 0.16, lights: [2,4] },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 42 }
    },
    {
      of: { rect: [1.2,-27,10.4,23,0] },
      y: 17,
      h: 8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [1.2,-43.6,9.4,6,0] },
      h: 13,
      floors: 1,
      face: { style: 'lancet', bay: 3, w: 1.4, h: 0.72, sillAt: 0.16, lights: [2,4] },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 45 }
    },
    {
      of: { rect: [-11,39.5,7,13,0] },
      h: 9,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.8, h: 0.72, sillAt: 0.16, lights: [2,4] },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 36 }
    },
    {
      of: { rect: [11,39.5,8,13,0] },
      h: 9,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.8, h: 0.72, sillAt: 0.16, lights: [2,4] },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 34 }
    },
    {
      of: { rect: [-0.7,39.6,14.6,13,0] },
      y: 0.02,
      h: 54,
      floors: [12,11,11,10,10],
      courses: [2,3,4],
      cornice: 'corbel',
      face: {
        style: 'lancet',
        bay: 3,
        n: 2,
        w: 1.2,
        h: 0.66,
        sillAt: 0.14,
        rows: { "0": 'blank', "1": { n: 1, w: 2.8 }, "4": { n: 3, w: 1 } }
      },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'front', shape: 'stepped', thick: 0.6, mass: 3, edge: 1, w: 14, h: 13 },
    { t: 'front', shape: 'stepped', thick: 0.6, mass: 3, edge: 3, w: 14, h: 13 },
    { t: 'window', mass: 3, edge: 1, w: 5, y: 3, h: 18, head: 'pointed', lights: [4,7], surround: 'hood' },
    { t: 'window', mass: 3, edge: 3, w: 5, y: 3, h: 18, head: 'pointed', lights: [4,7], surround: 'hood' },
    { t: 'relief', mass: 3, edge: 1, x: 2.2, w: 0.8, y: 17, h: 5.4, d: 0.08, color: 'e3dccb' },
    { t: 'relief', mass: 3, edge: 1, x: 3.6, w: 0.8, y: 17, h: 5.4, d: 0.08, color: 'e3dccb' },
    { t: 'relief', mass: 3, edge: 1, x: 10.4, w: 0.8, y: 17, h: 5.4, d: 0.08, color: 'e3dccb' },
    { t: 'relief', mass: 3, edge: 1, x: 11.8, w: 0.8, y: 17, h: 5.4, d: 0.08, color: 'e3dccb' },
    { t: 'relief', mass: 3, edge: 3, x: 2.2, w: 0.8, y: 17, h: 5.4, d: 0.08, color: 'e3dccb' },
    { t: 'relief', mass: 3, edge: 3, x: 3.6, w: 0.8, y: 17, h: 5.4, d: 0.08, color: 'e3dccb' },
    { t: 'relief', mass: 3, edge: 3, x: 10.4, w: 0.8, y: 17, h: 5.4, d: 0.08, color: 'e3dccb' },
    { t: 'relief', mass: 3, edge: 3, x: 11.8, w: 0.8, y: 17, h: 5.4, d: 0.08, color: 'e3dccb' },
    { t: 'window', mass: 9, edge: 0, w: 4.4, y: 12.5, h: 9, head: 'pointed', lights: [4,5], surround: 'hood' },
    { t: 'door', mass: 9, edge: 0, w: 3.4, h: 5.4, head: 'pointed', surround: 'arch' },
    { t: 'clock', mass: 9, edge: 0, y: 47, r: 1.6 },
    { t: 'front', mass: 9, edge: 0, shape: 'triangle', w: 11, h: 5.4, thick: 0.4 },
    { t: 'clock', mass: 9, edge: 1, y: 47, r: 1.6 },
    { t: 'front', mass: 9, edge: 1, shape: 'triangle', w: 11, h: 5.4, thick: 0.4 },
    { t: 'clock', mass: 9, edge: 2, y: 47, r: 1.6 },
    { t: 'front', mass: 9, edge: 2, shape: 'triangle', w: 11, h: 5.4, thick: 0.4 },
    { t: 'clock', mass: 9, edge: 3, y: 47, r: 1.6 },
    { t: 'front', mass: 9, edge: 3, shape: 'triangle', w: 11, h: 5.4, thick: 0.4 },
    {
      t: 'sheet',
      near: 1,
      color: 'e6e0d0',
      slot: 'trim',
      faces: [
        [[-4.05,47.2,46.16],[-4.231,47.758,46.16],[-4.706,48.104,46.16],[-5.294,48.104,46.16],[-5.769,47.758,46.16],[-5.95,47.2,46.16],[-5.769,46.642,46.16],[-5.294,46.296,46.16],[-4.706,46.296,46.16],[-4.231,46.642,46.16]],
        [[-4.05,47.2,33.04],[-4.231,47.758,33.04],[-4.706,48.104,33.04],[-5.294,48.104,33.04],[-5.769,47.758,33.04],[-5.95,47.2,33.04],[-5.769,46.642,33.04],[-5.294,46.296,33.04],[-4.706,46.296,33.04],[-4.231,46.642,33.04]],
        [[6.66,47.2,36.25],[6.66,47.758,36.069],[6.66,48.104,35.594],[6.66,48.104,35.006],[6.66,47.758,34.531],[6.66,47.2,34.35],[6.66,46.642,34.531],[6.66,46.296,35.006],[6.66,46.296,35.594],[6.66,46.642,36.069]],
        [[-8.06,47.2,36.25],[-8.06,47.758,36.069],[-8.06,48.104,35.594],[-8.06,48.104,35.006],[-8.06,47.758,34.531],[-8.06,47.2,34.35],[-8.06,46.642,34.531],[-8.06,46.296,35.006],[-8.06,46.296,35.594],[-8.06,46.642,36.069]],
        [[4.55,47.2,46.16],[4.369,47.758,46.16],[3.894,48.104,46.16],[3.306,48.104,46.16],[2.831,47.758,46.16],[2.65,47.2,46.16],[2.831,46.642,46.16],[3.306,46.296,46.16],[3.894,46.296,46.16],[4.369,46.642,46.16]],
        [[4.55,47.2,33.04],[4.369,47.758,33.04],[3.894,48.104,33.04],[3.306,48.104,33.04],[2.831,47.758,33.04],[2.65,47.2,33.04],[2.831,46.642,33.04],[3.306,46.296,33.04],[3.894,46.296,33.04],[4.369,46.642,33.04]],
        [[6.66,47.2,44.85],[6.66,47.758,44.669],[6.66,48.104,44.194],[6.66,48.104,43.606],[6.66,47.758,43.131],[6.66,47.2,42.95],[6.66,46.642,43.131],[6.66,46.296,43.606],[6.66,46.296,44.194],[6.66,46.642,44.669]],
        [[-8.06,47.2,44.85],[-8.06,47.758,44.669],[-8.06,48.104,44.194],[-8.06,48.104,43.606],[-8.06,47.758,43.131],[-8.06,47.2,42.95],[-8.06,46.642,43.131],[-8.06,46.296,43.606],[-8.06,46.296,44.194],[-8.06,46.642,44.669]],
        [[-3.35,40.6,46.16],[-3.493,41.041,46.16],[-3.868,41.313,46.16],[-4.332,41.313,46.16],[-4.707,41.041,46.16],[-4.85,40.6,46.16],[-4.707,40.159,46.16],[-4.332,39.887,46.16],[-3.868,39.887,46.16],[-3.493,40.159,46.16]],
        [[-3.35,40.6,33.04],[-3.493,41.041,33.04],[-3.868,41.313,33.04],[-4.332,41.313,33.04],[-4.707,41.041,33.04],[-4.85,40.6,33.04],[-4.707,40.159,33.04],[-4.332,39.887,33.04],[-3.868,39.887,33.04],[-3.493,40.159,33.04]],
        [[6.66,40.6,36.95],[6.66,41.041,36.807],[6.66,41.313,36.432],[6.66,41.313,35.968],[6.66,41.041,35.593],[6.66,40.6,35.45],[6.66,40.159,35.593],[6.66,39.887,35.968],[6.66,39.887,36.432],[6.66,40.159,36.807]],
        [[-8.06,40.6,36.95],[-8.06,41.041,36.807],[-8.06,41.313,36.432],[-8.06,41.313,35.968],[-8.06,41.041,35.593],[-8.06,40.6,35.45],[-8.06,40.159,35.593],[-8.06,39.887,35.968],[-8.06,39.887,36.432],[-8.06,40.159,36.807]],
        [[0.05,40.6,46.16],[-0.093,41.041,46.16],[-0.468,41.313,46.16],[-0.932,41.313,46.16],[-1.307,41.041,46.16],[-1.45,40.6,46.16],[-1.307,40.159,46.16],[-0.932,39.887,46.16],[-0.468,39.887,46.16],[-0.093,40.159,46.16]],
        [[0.05,40.6,33.04],[-0.093,41.041,33.04],[-0.468,41.313,33.04],[-0.932,41.313,33.04],[-1.307,41.041,33.04],[-1.45,40.6,33.04],[-1.307,40.159,33.04],[-0.932,39.887,33.04],[-0.468,39.887,33.04],[-0.093,40.159,33.04]],
        [[6.66,40.6,40.35],[6.66,41.041,40.207],[6.66,41.313,39.832],[6.66,41.313,39.368],[6.66,41.041,38.993],[6.66,40.6,38.85],[6.66,40.159,38.993],[6.66,39.887,39.368],[6.66,39.887,39.832],[6.66,40.159,40.207]],
        [[-8.06,40.6,40.35],[-8.06,41.041,40.207],[-8.06,41.313,39.832],[-8.06,41.313,39.368],[-8.06,41.041,38.993],[-8.06,40.6,38.85],[-8.06,40.159,38.993],[-8.06,39.887,39.368],[-8.06,39.887,39.832],[-8.06,40.159,40.207]],
        [[3.45,40.6,46.16],[3.307,41.041,46.16],[2.932,41.313,46.16],[2.468,41.313,46.16],[2.093,41.041,46.16],[1.95,40.6,46.16],[2.093,40.159,46.16],[2.468,39.887,46.16],[2.932,39.887,46.16],[3.307,40.159,46.16]],
        [[3.45,40.6,33.04],[3.307,41.041,33.04],[2.932,41.313,33.04],[2.468,41.313,33.04],[2.093,41.041,33.04],[1.95,40.6,33.04],[2.093,40.159,33.04],[2.468,39.887,33.04],[2.932,39.887,33.04],[3.307,40.159,33.04]],
        [[6.66,40.6,43.75],[6.66,41.041,43.607],[6.66,41.313,43.232],[6.66,41.313,42.768],[6.66,41.041,42.393],[6.66,40.6,42.25],[6.66,40.159,42.393],[6.66,39.887,42.768],[6.66,39.887,43.232],[6.66,40.159,43.607]],
        [[-8.06,40.6,43.75],[-8.06,41.041,43.607],[-8.06,41.313,43.232],[-8.06,41.313,42.768],[-8.06,41.041,42.393],[-8.06,40.6,42.25],[-8.06,40.159,42.393],[-8.06,39.887,42.768],[-8.06,39.887,43.232],[-8.06,40.159,43.607]]
      ]
    },
    {
      t: 'turned',
      at: [-0.7,39.6],
      slot: 'roof',
      color: '6d9785',
      layers: [[54,6.6],[60,4.6],[67,3.6],[95,0.3],[96.5,0.15]]
    },
    { t: 'finial', at: [-0.7,39.6], y: 96, kind: 'vane', h: 3, color: 'c9a23c' },
    { t: 'tower', at: [-6,-43], r: 1.9, n: 8, h: 24, belfry: false, top: 'cone', topH: 9, topColor: '6d9785' },
    { t: 'tower', at: [7.4,-43], r: 1.9, n: 8, h: 24, belfry: false, top: 'cone', topH: 9, topColor: '6d9785' },
    { t: 'buttresses', mass: 4, edges: [1,3], bay: 5.2, w: 1, d: 1.2, h: 15 },
    { t: 'buttresses', mass: 1, edges: [1], bay: 5.8, w: 0.9, d: 1, h: 8 },
    { t: 'buttresses', mass: 2, edges: [3], bay: 5.8, w: 0.9, d: 1, h: 8 },
    { t: 'buttresses', mass: 9, edges: [0], n: 2, w: 1.3, d: 0.9, h: 38 }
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

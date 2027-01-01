// New Cathedral of Lleida: The New Cathedral of Lleida: a warm sandstone neoclassical cathedral whose front has three tall arched doors between pilasters and two square bell towers with arched openings and domed caps, above a raised stepped terrace, with a tall nave and a transept with a round window behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_cathedral_of_lleida',
  title: 'New Cathedral of Lleida',
  anchor: [0.6229703,41.6132089],
  heading: 149,
  description: 'The New Cathedral of Lleida: a warm sandstone neoclassical cathedral whose front has three tall arched doors between pilasters and two square bell towers with arched openings and domed caps, above a raised stepped terrace, with a tall nave and a transept with a round window behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cdb593', trim: 'dcc7a4', roof: '9a7258', base: 'b29c7e', glass: '2f3032', door: '4a3424' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.4,-39,43,10,0] },
      h: 20,
      floors: [11,9],
      face: {
        style: 'classical',
        bay: 6.6,
        w: 2,
        h: 0.4,
        sillAt: 0.3,
        surround: 'pediment',
        trim: 'dcc7a4',
        rows: { "0": 'blank' }
      },
      base: { h: 3, out: 0.3 },
      courses: [1],
      pilasters: { bay: 6.6, w: 1.2, d: 0.35 },
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0.4,-11.4,42,45,0] },
      h: 13.4,
      floors: 1,
      face: { style: 'arched', bay: 8, w: 2, h: 0.4, sillAt: 0.4, lights: [2,4], surround: 'arch', trim: 'dcc7a4' },
      base: { h: 2, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 14, over: 0.35 }
    },
    {
      of: { rect: [0.4,2.5,20,73,0] },
      h: 22,
      floors: 1,
      face: { style: 'arched', bay: 7.4, w: 2.4, h: 0.2, sillAt: 0.72, lights: [2,4], surround: 'arch', trim: 'dcc7a4' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 27, over: 0.35, dir: 90, maxGable: 24, gableColor: 'cdb593' }
    },
    {
      of: { rect: [0,19.5,61,16,0] },
      h: 22,
      floors: 1,
      face: { style: 'arched', bay: 9, w: 2.4, h: 0.3, sillAt: 0.4, lights: [2,4], surround: 'arch', trim: 'dcc7a4' },
      base: { h: 2, out: 0.2 },
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'gable', pitch: 27, over: 0.35, dir: 0, maxGable: 24, gableColor: 'cdb593' }
    },
    {
      of: { rect: [0,35.8,61,16.6,0] },
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 5.4, w: 1.3, h: 0.5, sillAt: 0.25, lights: [2,4], surround: 'arch', trim: 'dcc7a4' },
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.35 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 20.4, h: 1.2, kind: 'stone' },
    { t: 'window', mass: 0, edge: 2, x: 14.1, y: 8.2, w: 4, h: 4.6, head: 'round' },
    { t: 'door', mass: 0, edge: 2, x: 14.1, y: 3, w: 3.6, h: 5.2, head: 'flat', surround: 'flat' },
    { t: 'window', mass: 0, edge: 2, x: 21.5, y: 8.2, w: 4, h: 4.6, head: 'round' },
    { t: 'door', mass: 0, edge: 2, x: 21.5, y: 3, w: 3.6, h: 5.2, head: 'flat', surround: 'flat' },
    { t: 'window', mass: 0, edge: 2, x: 28.9, y: 8.2, w: 4, h: 4.6, head: 'round' },
    { t: 'door', mass: 0, edge: 2, x: 28.9, y: 3, w: 3.6, h: 5.2, head: 'flat', surround: 'flat' },
    { t: 'steps', mass: 0, edge: 2, n: 14, w: 30, h: 3, out: 4.4 },
    { t: 'front', mass: 0, edge: 2, shape: 'triangle', w: 11, h: 3.4, thick: 0.8 },
    {
      t: 'rods',
      color: '45413c',
      lines: [
        [[0.4,23.6,-43.7],[0.4,26.6,-43.7],0.12],
        [[-0.44000000000000006,25.64,-43.7],[1.2400000000000002,25.64,-43.7],0.11]
      ]
    },
    { t: 'rose', mass: 3, edge: 1, y: 13, r: 3.2, petals: 12 },
    { t: 'rose', mass: 3, edge: 3, y: 13, r: 3.2, petals: 12 },
    {
      t: 'tower',
      at: [-16.2,-39],
      w: 9.4,
      d: 9.4,
      y: 20,
      h: 13.6,
      stages: [1],
      belfry: { n: 1, w: 3, h: 0.68, head: 'round' },
      quoins: 'dcc7a4',
      top: 'flat'
    },
    { t: 'box', at: [-16.2,33.6,-39], size: [10.8,0.8,10.8], color: 'dcc7a4', deg: 0 },
    {
      t: 'tower',
      at: [-16.2,-39],
      n: 8,
      r: 3.6,
      y: 34.4,
      h: 3.6,
      stages: [1],
      belfry: false,
      top: 'dome',
      topH: 3.6,
      topColor: 'b59c7c'
    },
    {
      t: 'rods',
      color: '45413c',
      lines: [
        [[-16.2,41.4,-39],[-16.2,43.4,-39],0.12],
        [[-16.759999999999998,42.76,-39],[-15.639999999999999,42.76,-39],0.11]
      ]
    },
    {
      t: 'turned',
      at: [-20.5,-43.3],
      layers: [[34.4,0.55],[35.6,0.35],[36,0.6],[36.8,0.08]],
      n: 6,
      color: 'dcc7a4',
      near: 1
    },
    {
      t: 'turned',
      at: [-11.899999999999999,-43.3],
      layers: [[34.4,0.55],[35.6,0.35],[36,0.6],[36.8,0.08]],
      n: 6,
      color: 'dcc7a4',
      near: 1
    },
    {
      t: 'turned',
      at: [-11.899999999999999,-34.7],
      layers: [[34.4,0.55],[35.6,0.35],[36,0.6],[36.8,0.08]],
      n: 6,
      color: 'dcc7a4',
      near: 1
    },
    {
      t: 'turned',
      at: [-20.5,-34.7],
      layers: [[34.4,0.55],[35.6,0.35],[36,0.6],[36.8,0.08]],
      n: 6,
      color: 'dcc7a4',
      near: 1
    },
    {
      t: 'tower',
      at: [17,-39],
      w: 9.4,
      d: 9.4,
      y: 20,
      h: 13.6,
      stages: [1],
      belfry: { n: 1, w: 3, h: 0.68, head: 'round' },
      quoins: 'dcc7a4',
      top: 'flat'
    },
    { t: 'box', at: [17,33.6,-39], size: [10.8,0.8,10.8], color: 'dcc7a4', deg: 0 },
    {
      t: 'tower',
      at: [17,-39],
      n: 8,
      r: 3.6,
      y: 34.4,
      h: 3.6,
      stages: [1],
      belfry: false,
      top: 'dome',
      topH: 3.6,
      topColor: 'b59c7c'
    },
    {
      t: 'rods',
      color: '45413c',
      lines: [[[17,41.4,-39],[17,43.4,-39],0.12],[[16.44,42.76,-39],[17.56,42.76,-39],0.11]]
    },
    {
      t: 'turned',
      at: [12.7,-43.3],
      layers: [[34.4,0.55],[35.6,0.35],[36,0.6],[36.8,0.08]],
      n: 6,
      color: 'dcc7a4',
      near: 1
    },
    {
      t: 'turned',
      at: [21.3,-43.3],
      layers: [[34.4,0.55],[35.6,0.35],[36,0.6],[36.8,0.08]],
      n: 6,
      color: 'dcc7a4',
      near: 1
    },
    {
      t: 'turned',
      at: [21.3,-34.7],
      layers: [[34.4,0.55],[35.6,0.35],[36,0.6],[36.8,0.08]],
      n: 6,
      color: 'dcc7a4',
      near: 1
    },
    {
      t: 'turned',
      at: [12.7,-34.7],
      layers: [[34.4,0.55],[35.6,0.35],[36,0.6],[36.8,0.08]],
      n: 6,
      color: 'dcc7a4',
      near: 1
    },
    { t: 'buttresses', mass: 2, edges: [1,3], n: 6, w: 1.4, d: 3.2, h: 18 }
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

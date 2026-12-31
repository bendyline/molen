// Holy Blood of Wilsnack: The Wunderblutkirche St. Nikolai in Bad Wilsnack: a great red-brick hall church with very tall pointed windows, a high red tile roof, a stepped west gable with pale blind niches and pinnacles, a dark ridge turret above it, high transept gables and a polygonal choir.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_blood_of_wilsnack',
  title: 'Holy Blood of Wilsnack',
  anchor: [11.94593084,52.95588744],
  heading: 96.34019175,
  description: 'The Wunderblutkirche St. Nikolai in Bad Wilsnack: a great red-brick hall church with very tall pointed windows, a high red tile roof, a stepped west gable with pale blind niches and pinnacles, a dark ridge turret above it, high transept gables and a polygonal choir.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9b543c', trim: 'b46a50', roof: 'a4503a', base: '7d5546', glass: '2c3036', door: '3f2a1e' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    {
      of: { rect: [0,8.4,26,37.6,0] },
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 2.4, h: 0.7, sillAt: 0.18, lights: [3,4], frame: 'c9bca8', trim: 'b4664a' },
      faces: { "0": 'blank' },
      base: { h: 1, out: 0.2 },
      roof: { type: 'gable', pitch: 52, over: 0.2, maxGable: 32, verge: 'coped', dir: 90, gableColor: '9b543c' }
    },
    {
      of: { rect: [0,-2.6,41.4,17,0] },
      h: 18,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.6, h: 0.7, sillAt: 0.18, lights: [3,4], frame: 'c9bca8', trim: 'b4664a' },
      base: { h: 1, out: 0.2 },
      roof: { type: 'gable', pitch: 52, over: 0.2, maxGable: 32, verge: 'coped', dir: 0 }
    },
    {
      of: { rect: [0.6,-18,13.6,14,0] },
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.9, h: 0.7, sillAt: 0.18, lights: [3,4], frame: 'c9bca8', trim: 'b4664a' },
      base: { h: 1, out: 0.2 },
      roof: { type: 'gable', pitch: 52, over: 0.2, maxGable: 32, verge: 'coped', dir: 90 }
    },
    {
      of: { apse: [0.6,-25,6.8,270,7,0.5] },
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 3, w: 1.5, h: 0.7, sillAt: 0.18, lights: [3,4], frame: 'c9bca8', trim: 'b4664a' },
      base: { h: 1, out: 0.2 },
      roof: { type: 'hip', pitch: 52, over: 0.2 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 0, edges: [1,3], n: 4, w: 1.2, d: 1.6, h: 15.5 },
    { t: 'buttresses', mass: 1, edges: [0,1,2,3], n: 2, w: 1.2, d: 1.2, h: 16.5 },
    { t: 'door', mass: 0, edge: 0, w: 3, h: 5, head: 'pointed', hood: true },
    { t: 'window', mass: 0, edge: 0, y: 7.4, w: 2.2, h: 5.4, head: 'pointed' },
    { t: 'front', mass: 0, edge: 0, shape: 'stepped', w: 26.4, h: 17.6, thick: 0.9, color: '9b543c' },
    { t: 'box', at: [-8.4,18.2,28.06], size: [0.9,2.6,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [-6.300000000000001,18.2,28.06], size: [0.9,2.6,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [-4.2,18.2,28.06], size: [0.9,2.6,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [-2.1,18.2,28.06], size: [0.9,2.6,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [0,18.2,28.06], size: [0.9,2.6,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [2.1,18.2,28.06], size: [0.9,2.6,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [4.2,18.2,28.06], size: [0.9,2.6,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [6.300000000000001,18.2,28.06], size: [0.9,2.6,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [8.4,18.2,28.06], size: [0.9,2.6,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [-6.300000000000001,22.4,28.06], size: [0.9,2.4,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [-4.2,22.4,28.06], size: [0.9,2.4,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [-2.1,22.4,28.06], size: [0.9,2.4,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [0,22.4,28.06], size: [0.9,2.4,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [2.1,22.4,28.06], size: [0.9,2.4,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [4.2,22.4,28.06], size: [0.9,2.4,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [6.300000000000001,22.4,28.06], size: [0.9,2.4,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [-4.2,26.4,28.06], size: [0.9,2.2,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [-2.1,26.4,28.06], size: [0.9,2.2,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [0,26.4,28.06], size: [0.9,2.2,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [2.1,26.4,28.06], size: [0.9,2.2,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [4.2,26.4,28.06], size: [0.9,2.2,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [-1.05,30.2,28.06], size: [0.9,2,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [1.05,30.2,28.06], size: [0.9,2,0.14], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [0,17.6,28.099999999999998], size: [19,0.3,0.2], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [0,21.6,28.099999999999998], size: [14,0.3,0.2], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [0,25.6,28.099999999999998], size: [9,0.3,0.2], color: 'd6cbb8', deg: 0, near: 1 },
    { t: 'box', at: [0,29.6,28.099999999999998], size: [4,0.3,0.2], color: 'd6cbb8', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-12.6,27.65],
      layers: [[17,0.55],[22,0.55],[22.1,0.66],[22.5,0.66]],
      n: 4,
      color: '9b543c',
      near: 1
    },
    { t: 'turned', at: [-12.6,27.65], layers: [[22.5,0.55],[23.8,0.05]], n: 4, color: '9b543c', near: 1 },
    {
      t: 'turned',
      at: [12.6,27.65],
      layers: [[17,0.55],[22,0.55],[22.1,0.66],[22.5,0.66]],
      n: 4,
      color: '9b543c',
      near: 1
    },
    { t: 'turned', at: [12.6,27.65], layers: [[22.5,0.55],[23.8,0.05]], n: 4, color: '9b543c', near: 1 },
    {
      t: 'turned',
      at: [-9,27.65],
      layers: [[22,0.55],[26.6,0.55],[26.700000000000003,0.66],[27.1,0.66]],
      n: 4,
      color: '9b543c',
      near: 1
    },
    { t: 'turned', at: [-9,27.65], layers: [[27.1,0.55],[28.400000000000002,0.05]], n: 4, color: '9b543c', near: 1 },
    {
      t: 'turned',
      at: [9,27.65],
      layers: [[22,0.55],[26.6,0.55],[26.700000000000003,0.66],[27.1,0.66]],
      n: 4,
      color: '9b543c',
      near: 1
    },
    { t: 'turned', at: [9,27.65], layers: [[27.1,0.55],[28.400000000000002,0.05]], n: 4, color: '9b543c', near: 1 },
    {
      t: 'turned',
      at: [-5.4,27.65],
      layers: [[27,0.55],[31.4,0.55],[31.5,0.66],[31.9,0.66]],
      n: 4,
      color: '9b543c',
      near: 1
    },
    { t: 'turned', at: [-5.4,27.65], layers: [[31.9,0.55],[33.199999999999996,0.05]], n: 4, color: '9b543c', near: 1 },
    {
      t: 'turned',
      at: [5.4,27.65],
      layers: [[27,0.55],[31.4,0.55],[31.5,0.66],[31.9,0.66]],
      n: 4,
      color: '9b543c',
      near: 1
    },
    { t: 'turned', at: [5.4,27.65], layers: [[31.9,0.55],[33.199999999999996,0.05]], n: 4, color: '9b543c', near: 1 },
    { t: 'window', mass: 1, edge: 1, y: 3, w: 6, h: 13.6, head: 'pointed' },
    { t: 'window', mass: 1, edge: 3, y: 3, w: 6, h: 13.6, head: 'pointed' },
    {
      t: 'tower',
      at: [0,24],
      n: 8,
      r: 2.1,
      y: 30,
      h: 7.4,
      stages: [1],
      belfry: { n: 1, w: 0.7, h: 0.5 },
      clock: { r: 0.8 },
      color: '3f4a45',
      top: 'flat'
    },
    {
      t: 'turned',
      at: [0,24],
      layers: [[37.4,2.4],[38.6,1.5],[39.8,1],[41.4,1],[42.6,1.3],[46.5,0.1]],
      n: 8,
      color: '39433f'
    },
    {
      t: 'rods',
      color: 'b09a5a',
      lines: [
        [[0,46.2,24],[0,47.800000000000004,24],0.12],
        [[-0.44800000000000006,47.288000000000004,24],[0.44800000000000006,47.288000000000004,24],0.11]
      ]
    }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

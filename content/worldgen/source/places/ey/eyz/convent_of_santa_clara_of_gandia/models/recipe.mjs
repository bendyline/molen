// Convent of Santa Clara of Gandia: The Convent of Santa Clara in Gandia: a church with a plain white stepped gable that ends in a small bell opening and an iron cross, a round window, a tall round-headed window and a doorway in a broad arch of stone wedges, with cream convent ranges on both sides and roof terraces around small courts behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'convent_of_santa_clara_of_gandia',
  title: 'Convent of Santa Clara of Gandia',
  anchor: [-0.1777028,38.9672295],
  heading: 128,
  description: 'The Convent of Santa Clara in Gandia: a church with a plain white stepped gable that ends in a small bell opening and an iron cross, a round window, a tall round-headed window and a doorway in a broad arch of stone wedges, with cream convent ranges on both sides and roof terraces around small courts behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e9e4d6', roof: 'a98a6c', trim: 'a89c8a', base: '9d9076', glass: '39404a', door: '5a3d28' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-9.4,41.2],[1.8,41.2],[1.8,14.6],[-9.4,14.6]] },
      h: 11.4,
      floors: 1,
      color: 'e9e4d6',
      face: { style: 'arched', bay: 8, w: 1, h: 0.3, sillAt: 0.56, frame: 'd8d0bc' },
      faces: { "0": 'blank' },
      base: { h: 0.9, out: 0.15 },
      cornice: 'none',
      corniceColor: 'bba98a',
      roof: { type: 'gable', pitch: 18, dir: 90, gableColor: 'e9e4d6', over: 0, verge: 'none' }
    },
    {
      of: { ring: [[1.8,29.6],[8.4,29.6],[8.4,14.8],[1.8,14.8]] },
      h: 9,
      floors: 2,
      color: 'd9c39a',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'shed', down: -90, pitch: 14, over: 0.3 }
    },
    {
      of: { ring: [[1.8,41],[18.6,41],[18.6,29.6],[1.8,29.6]] },
      h: 10.4,
      floors: [3.2,4.2,3],
      color: 'e6dcc3',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, lights: [2,2], surround: 'none', frame: '4a4a48' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35, color: 'b8705a' },
      faces: {
        "0": {
          style: 'georgian',
          bay: 1.5,
          w: 0.55,
          h: 0.6,
          sillAt: 0.18,
          lights: [1,2],
          frame: '3b3b3b',
          surround: 'none',
          rows: { "0": 'blank', "2": { style: 'ribbon', h: 0.46, bay: 1.4, edge: 1 } }
        }
      }
    },
    {
      of: { ring: [[14.6,29.6],[18.8,29.6],[18.8,13],[14.6,13]] },
      h: 7.8,
      floors: 2,
      color: 'd9c39a',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b8705a' }
    },
    {
      of: { ring: [[8.4,17.4],[14.6,17.4],[14.6,14.6],[8.4,14.6]] },
      h: 7.6,
      floors: 2,
      color: 'd9c39a',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b8705a' }
    },
    {
      of: { ring: [[-21,41],[-9.4,41],[-9.4,19.4],[-21,19.4]] },
      h: 7.6,
      floors: [4,3.6],
      color: 'e6dcc3',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 16, over: 0.4 },
      faces: {
        "0": {
          style: 'georgian',
          bay: 1.35,
          w: 0.55,
          h: 0.6,
          sillAt: 0.18,
          lights: [1,2],
          frame: '3b3b3b',
          surround: 'none',
          rows: { "0": 'blank' }
        }
      }
    },
    {
      of: { ring: [[-18.6,6.4],[13.6,6.4],[13.6,-2.8],[-18.6,-2.8]] },
      h: 9.2,
      floors: 2,
      color: 'd9c39a',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.35, gableColor: 'd9c39a' }
    },
    {
      of: { ring: [[-19.6,12.6],[17.4,12.6],[17.4,6.4],[-19.6,6.4]] },
      h: 7.2,
      floors: 2,
      color: 'd9c39a',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b8705a' }
    },
    {
      of: { ring: [[13.6,6.4],[21.4,6.4],[21.4,-4.4],[13.6,-4.4]] },
      h: 7.2,
      floors: 2,
      color: 'd9c39a',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b8705a' }
    },
    {
      of: { ring: [[-23.2,-2.8],[-16.4,-2.8],[-16.4,-8],[-23.2,-8]] },
      h: 7.2,
      floors: 2,
      color: 'd9c39a',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b8705a' }
    },
    {
      of: { ring: [[-21.6,-8],[-16,-8],[-16,-33.6],[-21.6,-33.6]] },
      h: 6.6,
      floors: 2,
      color: 'd9c39a',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b8705a' }
    },
    {
      of: { ring: [[-23.6,-33.6],[-17,-33.6],[-17,-42],[-23.6,-42]] },
      h: 6.8,
      floors: 2,
      color: 'd9c39a',
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.46, sillAt: 0.3, lights: [2,3], frame: '6b4a34', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b8705a' }
    },
    {
      of: { ring: [[-21,19.4],[-19.4,19.4],[-19.4,12.6],[-21,12.6]] },
      h: 3.4,
      floors: 1,
      color: 'd9c39a',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: 'b8705a' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.09,0.98],[0.17,0.91],[0.22,0.8],[0.24,0.72],[0.62,0.43],[0.62,0.3],[1,0.02]],
      w: 11.2,
      h: 5.4,
      thick: 0.6,
      color: 'e9e4d6',
      holes: [{"x":0,"y":3.2,"w":0.95,"h":1.5,"head":"round"}]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: '35332f',
      near: 1,
      lines: [
        [[-3.8,16.8,41.2],[-3.8,18.5,41.2],0.07],
        [[-4.1499999999999995,17.9,41.2],[-3.4499999999999997,17.9,41.2],0.06]
      ]
    },
    {
      t: 'turned',
      at: [-3.8,41.1],
      near: 2,
      slot: 'metal',
      color: '4a4438',
      layers: [[16.7,0.3],[16.95,0.3],[17.1,0.14],[17.3,0.05]]
    },
    { t: 'window', mass: 0, edge: 0, y: 6.1, w: 1.3, h: 3.9, head: 'round', lights: [3,6], surround: 'none' },
    { t: 'rose', mass: 0, edge: 0, y: 11.1, r: 0.5, petals: 0 },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.2, head: 'round', surround: 'none' },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a89c8a',
      faces: [
        [[-4.9,2.11,41.32],[-4.87,2.35,41.32],[-6.19,2.66,41.32],[-6.25,2.13,41.32]],
        [[-4.86,2.38,41.32],[-4.78,2.6,41.32],[-5.98,3.21,41.32],[-6.17,2.72,41.32]],
        [[-4.77,2.62,41.32],[-4.63,2.82,41.32],[-5.65,3.7,41.32],[-5.95,3.27,41.32]],
        [[-4.61,2.84,41.32],[-4.44,3,41.32],[-5.22,4.1,41.32],[-5.61,3.75,41.32]],
        [[-4.41,3.01,41.32],[-4.2,3.12,41.32],[-4.7,4.38,41.32],[-5.17,4.13,41.32]],
        [[-4.18,3.13,41.32],[-3.95,3.19,41.32],[-4.13,4.53,41.32],[-4.64,4.4,41.32]],
        [[-3.92,3.19,41.32],[-3.68,3.19,41.32],[-3.54,4.54,41.32],[-4.06,4.54,41.32]],
        [[-3.65,3.19,41.32],[-3.42,3.13,41.32],[-2.96,4.4,41.32],[-3.47,4.53,41.32]],
        [[-3.4,3.12,41.32],[-3.19,3.01,41.32],[-2.43,4.13,41.32],[-2.9,4.38,41.32]],
        [[-3.16,3,41.32],[-2.99,2.84,41.32],[-1.99,3.75,41.32],[-2.38,4.1,41.32]],
        [[-2.97,2.82,41.32],[-2.83,2.62,41.32],[-1.65,3.27,41.32],[-1.95,3.7,41.32]],
        [[-2.82,2.6,41.32],[-2.74,2.38,41.32],[-1.43,2.72,41.32],[-1.62,3.21,41.32]],
        [[-2.73,2.35,41.32],[-2.7,2.11,41.32],[-1.35,2.13,41.32],[-1.41,2.66,41.32]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a89c8a',
      at: [[-5.57,0,41.260000000000005,1.35,2.1,0.14,0],[-2.02,0,41.260000000000005,1.35,2.1,0.14,0]]
    },
    { t: 'boxes', slot: 'door', color: '6e4128', near: 1, at: [[-14.4,0,41.3,2.6,3.1,0.3,0],[-10.8,0,41.3,1.4,3,0.3,0]] },
    { t: 'boxes', slot: 'base', color: '8f8a80', near: 1, at: [[10.2,0,41.14,16.6,2.4,0.14,0]] },
    { t: 'boxes', slot: 'glass', color: '2f3338', near: 1, at: [[10.2,2.4,41.06,16.4,0.55,0.1,0]] },
    { t: 'boxes', slot: 'wall', color: 'd8c9a8', at: [[-0.6,0,-34.2,32,3.4,0.5,-10]] },
    {
      t: 'chimneys',
      at: [[14.6,9.6,10.4,0.9,0.7,0],[-19.4,3.6,9.8,0.9,1.4,0],[16.4,36,10.2,0.8,0.8,0]],
      pots: 0,
      color: 'e8e0cd'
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

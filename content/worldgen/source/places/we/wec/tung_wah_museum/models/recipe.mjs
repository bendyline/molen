// Tung Wah Museum: The Tung Wah Museum in Kwong Wah Hospital, Hong Kong: the old 1911 hall, one storey of grey brick under a broad Chinese tiled roof with a decorated ridge, its open entrance porch framed by red columns with name boards above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tung_wah_museum',
  title: 'Tung Wah Museum',
  anchor: [114.1718421,22.31500447],
  heading: -55.713,
  description: 'The Tung Wah Museum in Kwong Wah Hospital, Hong Kong: the old 1911 hall, one storey of grey brick under a broad Chinese tiled roof with a decorated ridge, its open entrance porch framed by red columns with name boards above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '87807a', trim: 'b8b2a6', roof: '7f939a', base: '9a948a', glass: '2b2624', door: '7a2620' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-8.6,1.5,8.6,15.2,0] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.6,
        h: 2.4,
        sillAt: 0.2,
        lights: [3,4],
        frame: '8c2a22',
        surround: 'flat',
        trim: 'b8b2a6'
      },
      base: { h: 0.8, out: 0.1 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [9.3,1.5,8.6,15.2,0] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.6,
        h: 2.4,
        sillAt: 0.2,
        lights: [3,4],
        frame: '8c2a22',
        surround: 'flat',
        trim: 'b8b2a6'
      },
      base: { h: 0.8, out: 0.1 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0.35,-0.5,9.3,11.4,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'georgian', n: 4, w: 1.1, h: 3.4, sillAt: 0.14, lights: [2,6], frame: '9a3024' } },
      color: '7c2a22',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0.3,-7.4,7.8,3,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [0.35,1.5,26.5,15.2,0] },
      y: 5.6,
      h: 0.25,
      face: 'blank',
      color: '6b2620',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.7, maxGable: 18, gableColor: '87807a', verge: 'coped', cap: '4f8a72' }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 0, w: 2.6, h: 3.8, color: '1d1714' },
    { t: 'box', at: [0.35,0.06,7.2], size: [9.3,0.12,4], color: '8a2e26' },
    { t: 'turned', at: [-4.3,8.7], layers: [[0,0.46],[0.3,0.46],[0.45,0.34],[0.9,0.3]], color: 'b8b2a6' },
    { t: 'turned', at: [-4.3,8.7], layers: [[0.9,0.27],[5.6,0.24]], color: 'a3251d' },
    { t: 'box', at: [-4.3,2.7,8.99], size: [0.2,2.8,0.06], color: 'c9a44a' },
    { t: 'turned', at: [-1.9,8.7], layers: [[0,0.46],[0.3,0.46],[0.45,0.34],[0.9,0.3]], color: 'b8b2a6' },
    { t: 'turned', at: [-1.9,8.7], layers: [[0.9,0.27],[5.6,0.24]], color: 'a3251d' },
    { t: 'box', at: [-1.9,2.7,8.99], size: [0.2,2.8,0.06], color: 'c9a44a' },
    { t: 'turned', at: [2.6,8.7], layers: [[0,0.46],[0.3,0.46],[0.45,0.34],[0.9,0.3]], color: 'b8b2a6' },
    { t: 'turned', at: [2.6,8.7], layers: [[0.9,0.27],[5.6,0.24]], color: 'a3251d' },
    { t: 'box', at: [2.6,2.7,8.99], size: [0.2,2.8,0.06], color: 'c9a44a' },
    { t: 'turned', at: [5,8.7], layers: [[0,0.46],[0.3,0.46],[0.45,0.34],[0.9,0.3]], color: 'b8b2a6' },
    { t: 'turned', at: [5,8.7], layers: [[0.9,0.27],[5.6,0.24]], color: 'a3251d' },
    { t: 'box', at: [5,2.7,8.99], size: [0.2,2.8,0.06], color: 'c9a44a' },
    { t: 'box', at: [0.35,4.2,9.06], size: [6.2,1.15,0.14], color: 'c9a44a' },
    { t: 'box', at: [0.35,4.2,9.15], size: [5.9,0.92,0.06], color: 'ded0a6' },
    { t: 'box', at: [0.35,5.33,9.12], size: [4.6,0.85,0.14], color: 'b9963f' },
    { t: 'box', at: [0.35,5.33,9.2], size: [4.4,0.68,0.06], color: '1f1c1c' },
    { t: 'box', at: [-1.2999999999999998,4.2,9.2], size: [0.62,0.62,0.04], color: '24262c' },
    { t: 'box', at: [-0.19999999999999996,4.2,9.2], size: [0.62,0.62,0.04], color: '24262c' },
    { t: 'box', at: [0.9,4.2,9.2], size: [0.62,0.62,0.04], color: '24262c' },
    { t: 'box', at: [2,4.2,9.2], size: [0.62,0.62,0.04], color: '24262c' },
    { t: 'box', at: [-1.45,5.33,9.25], size: [0.34,0.38,0.03], color: 'd9b85a' },
    { t: 'box', at: [-0.85,5.33,9.25], size: [0.34,0.38,0.03], color: 'd9b85a' },
    { t: 'box', at: [-0.25,5.33,9.25], size: [0.34,0.38,0.03], color: 'd9b85a' },
    { t: 'box', at: [0.34999999999999987,5.33,9.25], size: [0.34,0.38,0.03], color: 'd9b85a' },
    { t: 'box', at: [0.95,5.33,9.25], size: [0.34,0.38,0.03], color: 'd9b85a' },
    { t: 'box', at: [1.55,5.33,9.25], size: [0.34,0.38,0.03], color: 'd9b85a' },
    { t: 'box', at: [2.1499999999999995,5.33,9.25], size: [0.34,0.38,0.03], color: 'd9b85a' },
    { t: 'ridge', at: [0.35,1.5], w: 27.4, y: 8.45, h: 0.8, tail: 1.1, color: '3f7d68' },
    { t: 'box', at: [-9.65,9.2,1.5], size: [0.42,0.34,0.3], color: 'b0453a' },
    { t: 'box', at: [-8.99,9.26,1.5], size: [0.42,0.5,0.3], color: '3f7d68' },
    { t: 'box', at: [-8.33,9.319999999999999,1.5], size: [0.42,0.34,0.3], color: 'd3a94e' },
    { t: 'box', at: [-7.67,9.2,1.5], size: [0.42,0.5,0.3], color: '4a6a94' },
    { t: 'box', at: [-7.01,9.26,1.5], size: [0.42,0.34,0.3], color: 'd8d2c4' },
    { t: 'box', at: [-6.35,9.319999999999999,1.5], size: [0.42,0.5,0.3], color: 'b0453a' },
    { t: 'box', at: [-5.69,9.2,1.5], size: [0.42,0.34,0.3], color: '3f7d68' },
    { t: 'box', at: [-5.03,9.26,1.5], size: [0.42,0.5,0.3], color: 'd3a94e' },
    { t: 'box', at: [-4.37,9.319999999999999,1.5], size: [0.42,0.34,0.3], color: '4a6a94' },
    { t: 'box', at: [-3.71,9.2,1.5], size: [0.42,0.5,0.3], color: 'd8d2c4' },
    { t: 'box', at: [-3.05,9.26,1.5], size: [0.42,0.34,0.3], color: 'b0453a' },
    { t: 'box', at: [-2.3899999999999997,9.319999999999999,1.5], size: [0.42,0.5,0.3], color: '3f7d68' },
    { t: 'box', at: [-1.7300000000000004,9.2,1.5], size: [0.42,0.34,0.3], color: 'd3a94e' },
    { t: 'box', at: [-1.0700000000000003,9.26,1.5], size: [0.42,0.5,0.3], color: '4a6a94' },
    { t: 'box', at: [-0.41000000000000014,9.319999999999999,1.5], size: [0.42,0.34,0.3], color: 'd8d2c4' },
    { t: 'box', at: [0.25,9.2,1.5], size: [0.42,0.5,0.3], color: 'b0453a' },
    { t: 'box', at: [0.9100000000000001,9.26,1.5], size: [0.42,0.34,0.3], color: '3f7d68' },
    { t: 'box', at: [1.5700000000000003,9.319999999999999,1.5], size: [0.42,0.5,0.3], color: 'd3a94e' },
    { t: 'box', at: [2.2300000000000004,9.2,1.5], size: [0.42,0.34,0.3], color: '4a6a94' },
    { t: 'box', at: [2.8900000000000006,9.26,1.5], size: [0.42,0.5,0.3], color: 'd8d2c4' },
    { t: 'box', at: [3.5500000000000007,9.319999999999999,1.5], size: [0.42,0.34,0.3], color: 'b0453a' },
    { t: 'box', at: [4.210000000000001,9.2,1.5], size: [0.42,0.5,0.3], color: '3f7d68' },
    { t: 'box', at: [4.870000000000001,9.26,1.5], size: [0.42,0.34,0.3], color: 'd3a94e' },
    { t: 'box', at: [5.530000000000001,9.319999999999999,1.5], size: [0.42,0.5,0.3], color: '4a6a94' },
    { t: 'box', at: [6.1899999999999995,9.2,1.5], size: [0.42,0.34,0.3], color: 'd8d2c4' },
    { t: 'box', at: [6.85,9.26,1.5], size: [0.42,0.5,0.3], color: 'b0453a' },
    { t: 'box', at: [7.51,9.319999999999999,1.5], size: [0.42,0.34,0.3], color: '3f7d68' },
    { t: 'box', at: [8.17,9.2,1.5], size: [0.42,0.5,0.3], color: 'd3a94e' },
    { t: 'box', at: [8.83,9.26,1.5], size: [0.42,0.34,0.3], color: '4a6a94' },
    { t: 'box', at: [9.49,9.319999999999999,1.5], size: [0.42,0.5,0.3], color: 'd8d2c4' },
    { t: 'box', at: [10.15,9.2,1.5], size: [0.42,0.34,0.3], color: 'b0453a' },
    { t: 'bands', mass: 4, edges: [0,2], ys: [0], h: 0.18, out: 0.72, color: '4f8a72' }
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

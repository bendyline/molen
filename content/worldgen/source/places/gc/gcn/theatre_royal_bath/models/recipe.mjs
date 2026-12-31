// Theatre Royal, Bath: The Theatre Royal in Bath, the Sawclose front: a honey-colored Bath stone house of four storeys with a balustraded parapet, before it a pale porch of three round arches under a balcony and the royal arms in a round-headed panel lettered New Theatre Royal.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'theatre_royal_bath',
  title: 'Theatre Royal, Bath',
  anchor: [-2.3630425,51.3820434],
  heading: 71.565,
  description: 'The Theatre Royal in Bath, the Sawclose front: a honey-colored Bath stone house of four storeys with a balustraded parapet, before it a pale porch of three round arches under a balcony and the royal arms in a round-headed panel lettered New Theatre Royal.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'c6ac7e', trim: 'ddd0ae', roof: '5c5e62', base: 'a89470', glass: '2b343c', door: '6a2c1e', gold: 'c9a23e' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [10.899999999999999,-24.3,14.999999999999998,12.600000000000001,0] },
      h: 16,
      floors: [4.6,4,3.8,3.6],
      face: {
        style: 'georgian',
        bay: 2.15,
        w: 1.15,
        h: 0.66,
        lights: [3,4],
        surround: 'lintel',
        frame: 'eeeae0',
        rows: { "0": 'blank', "3": { h: 0.55, lights: [3,2] } }
      },
      faces: { "0": 'blank' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [10.9,-32.400000000000006,13.400000000000002,3.6000000000000014,0] },
      y: 0.02,
      h: 5.2,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'arched', bay: 3.9, w: 2.6, h: 0.84, n: 3, sillAt: 0.02, frame: '6a2c1e' } },
      color: 'ddd0ae',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-3.4000000000000004,-2.5,24.8,27,0] },
      y: 0.04,
      h: 12.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, lights: [3,4] },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.2 }
    },
    {
      of: { rect: [13.25,-4.5,8.5,27,0] },
      y: 0.06,
      h: 10.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, lights: [3,4] },
      faces: { "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-4.25,15,26.5,8,0] },
      y: 0.08,
      h: 14.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, lights: [3,4] },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-9.6,19],[-9.6,33],[-8.2,34.8],[-0.3,31.7],[-9,20]] },
      y: 0.1,
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55, lights: [3,4] },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0.19999999999999996,-23,6.4,14,0] },
      y: 0.12,
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 2.4, w: 1.1, h: 0.55, lights: [3,4] },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [1,2,3], kind: 'stone', y: 16.3, d: -0.2 },
    { t: 'balustrade', mass: 1, edges: [1,2,3], kind: 'stone', y: 5.3, d: -0.2 },
    { t: 'box', at: [10.9,4.35,-34.7], size: [11.6,0.4,1.4], color: '8a7a54' },
    { t: 'box', at: [10.9,4.28,-35.4], size: [11.8,0.2,0.15], color: 'c9a23e' },
    {
      t: 'turned',
      near: 1,
      at: [4.8,-34.4],
      color: 'ddd0ae',
      layers: [[0,0.2375],[0.171,0.20900000000000002],[0.19,0.19],[3.02,0.1615]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.8,-34.4],
      color: 'ddd0ae',
      layers: [[3.02,0.1615],[3.286,0.2565],[3.4,0.27549999999999997]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.3999999999999995,-34.4],
      color: 'ddd0ae',
      layers: [[0,0.2375],[0.171,0.20900000000000002],[0.19,0.19],[3.02,0.1615]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.3999999999999995,-34.4],
      color: 'ddd0ae',
      layers: [[3.02,0.1615],[3.286,0.2565],[3.4,0.27549999999999997]]
    },
    {
      t: 'turned',
      near: 1,
      at: [8.7,-34.4],
      color: 'ddd0ae',
      layers: [[0,0.2375],[0.171,0.20900000000000002],[0.19,0.19],[3.02,0.1615]]
    },
    {
      t: 'turned',
      near: 1,
      at: [8.7,-34.4],
      color: 'ddd0ae',
      layers: [[3.02,0.1615],[3.286,0.2565],[3.4,0.27549999999999997]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.3,-34.4],
      color: 'ddd0ae',
      layers: [[0,0.2375],[0.171,0.20900000000000002],[0.19,0.19],[3.02,0.1615]]
    },
    {
      t: 'turned',
      near: 1,
      at: [9.3,-34.4],
      color: 'ddd0ae',
      layers: [[3.02,0.1615],[3.286,0.2565],[3.4,0.27549999999999997]]
    },
    {
      t: 'turned',
      near: 1,
      at: [12.6,-34.4],
      color: 'ddd0ae',
      layers: [[0,0.2375],[0.171,0.20900000000000002],[0.19,0.19],[3.02,0.1615]]
    },
    {
      t: 'turned',
      near: 1,
      at: [12.6,-34.4],
      color: 'ddd0ae',
      layers: [[3.02,0.1615],[3.286,0.2565],[3.4,0.27549999999999997]]
    },
    {
      t: 'turned',
      near: 1,
      at: [13.200000000000001,-34.4],
      color: 'ddd0ae',
      layers: [[0,0.2375],[0.171,0.20900000000000002],[0.19,0.19],[3.02,0.1615]]
    },
    {
      t: 'turned',
      near: 1,
      at: [13.200000000000001,-34.4],
      color: 'ddd0ae',
      layers: [[3.02,0.1615],[3.286,0.2565],[3.4,0.27549999999999997]]
    },
    {
      t: 'turned',
      near: 1,
      at: [16.5,-34.4],
      color: 'ddd0ae',
      layers: [[0,0.2375],[0.171,0.20900000000000002],[0.19,0.19],[3.02,0.1615]]
    },
    {
      t: 'turned',
      near: 1,
      at: [16.5,-34.4],
      color: 'ddd0ae',
      layers: [[3.02,0.1615],[3.286,0.2565],[3.4,0.27549999999999997]]
    },
    {
      t: 'turned',
      near: 1,
      at: [17.1,-34.4],
      color: 'ddd0ae',
      layers: [[0,0.2375],[0.171,0.20900000000000002],[0.19,0.19],[3.02,0.1615]]
    },
    {
      t: 'turned',
      near: 1,
      at: [17.1,-34.4],
      color: 'ddd0ae',
      layers: [[3.02,0.1615],[3.286,0.2565],[3.4,0.27549999999999997]]
    },
    { t: 'box', at: [10.9,5.2,-34.1], size: [3.3,2.1,0.5], color: 'ddd0ae' },
    { t: 'turned', at: [10.9,-34.1], color: 'ddd0ae', layers: [[7.3,0.1],[7.3,0.1]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'ddd0ae',
      faces: [
        [[12.55,7.3,-34.36],[12.424401228643623,7.759220118838107,-34.36],[12.066726188957803,8.148528137423856,-34.36],[11.531427663402399,8.408655439013543,-34.36],[10.9,8.5,-34.36],[10.268572336597602,8.408655439013543,-34.36],[9.733273811042197,8.148528137423856,-34.36],[9.375598771356378,7.759220118838107,-34.36],[9.25,7.3,-34.36]]
      ]
    },
    { t: 'sign', at: [10.9,-34.42], deg: 180, y: 7.5, h: 0.32, text: 'NEW THEATRE\nROYAL', color: '6a5020', w: 2.8 },
    { t: 'box', at: [10.9,5.6,-34.42], size: [1.4,1.4,0.14], color: '8a3a2a' },
    { t: 'box', at: [10.9,5.9,-34.52], size: [0.6,0.8,0.1], color: 'c9a23e' },
    { t: 'box', at: [9.950000000000001,5.6,-34.45], size: [0.4,1.3,0.1], color: 'd8cfa8' },
    { t: 'box', at: [11.85,5.6,-34.45], size: [0.4,1.3,0.1], color: 'd8cfa8' },
    { t: 'sign', at: [10.9,-34.35], deg: 180, y: 3.9, h: 0.36, text: 'THEATRE ROYAL', color: '6a2c1e' }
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

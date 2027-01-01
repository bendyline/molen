// Tron Theatre: The Tron Theatre on Trongate, Glasgow, with the Tron Steeple: a salmon-orange square tower with open arches over the pavement, blue clock faces and a dark stone spire with pinnacles, beside the theatre's brown stone front with a carved arched window and a balustraded parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tron_theatre',
  title: 'Tron Theatre',
  anchor: [-4.245516,55.856918],
  heading: -164,
  description: 'The Tron Theatre on Trongate, Glasgow, with the Tron Steeple: a salmon-orange square tower with open arches over the pavement, blue clock faces and a dark stone spire with pinnacles, beside the theatre\'s brown stone front with a carved arched window and a balustraded parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8d7a62', trim: 'a8977c', roof: '56585c', base: '6e6458', glass: '2c3238', door: '3a2c24' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-7.25,-8.8,11.5,12.4,0] },
      h: 9.4,
      floors: [5,4.4],
      face: 'blank',
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { ring: [[-1.5,-3.4],[19,-4],[18,-14],[-1.5,-14]] },
      y: 0.02,
      h: 8.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.2,
        h: 0.58,
        lights: [2,3],
        surround: 'flat',
        frame: 'e4ded0',
        rows: { "0": { style: 'shop', w: 2.4 } }
      },
      faces: { "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-7,-15],[15,-15],[18,-17],[18,-30],[15,-30],[14,-41],[-7,-41],[-7,-25],[-11,-25],[-11,-17]] },
      y: 0.04,
      h: 14.5,
      floors: 4,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.58, lights: [2,3], surround: 'flat', frame: 'e4ded0' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-2.65,0,-2.65], size: [1.7,5.4,1.7], color: 'b9724e' },
    { t: 'box', at: [2.65,0,-2.65], size: [1.7,5.4,1.7], color: 'b9724e' },
    { t: 'box', at: [-2.65,0,2.65], size: [1.7,5.4,1.7], color: 'b9724e' },
    { t: 'box', at: [2.65,0,2.65], size: [1.7,5.4,1.7], color: 'b9724e' },
    { t: 'box', at: [0,4.9,2.95], size: [7,1,1.1], color: 'b9724e' },
    { t: 'box', at: [0,4.9,-2.95], size: [7,1,1.1], color: 'b9724e' },
    { t: 'box', at: [2.95,4.9,0], size: [1.1,1,4.8], color: 'b9724e' },
    { t: 'box', at: [-2.95,4.9,0], size: [1.1,1,4.8], color: 'b9724e' },
    { t: 'box', at: [-1.55,4.2,2.95], size: [0.8,0.7,1], color: 'b9724e', near: 1 },
    { t: 'box', at: [-1.55,4.2,-2.95], size: [0.8,0.7,1], color: 'b9724e', near: 1 },
    { t: 'box', at: [1.55,4.2,2.95], size: [0.8,0.7,1], color: 'b9724e', near: 1 },
    { t: 'box', at: [1.55,4.2,-2.95], size: [0.8,0.7,1], color: 'b9724e', near: 1 },
    { t: 'box', at: [0,5.9,0], size: [7,15.6,7], color: 'b9724e' },
    { t: 'box', at: [0,5.9,0], size: [7.3,0.35,7.3], color: 'a8977c' },
    { t: 'box', at: [0,14.9,0], size: [7.3,0.3,7.3], color: 'a8977c' },
    { t: 'box', at: [0,21.5,0], size: [7.8,0.6,7.8], color: '55504a' },
    { t: 'box', near: 1, at: [0,8.95,3.57], size: [1.1,2.3,0.12], slot: 'glass', deg: 0 },
    { t: 'box', near: 1, at: [0,12.05,3.57], size: [1.1,1.9,0.12], slot: 'glass', deg: 0 },
    { t: 'box', at: [0,16.75,3.5999999999999996], size: [3.1,3.1,0.18], color: '3f78b8', deg: 0 },
    { t: 'clock', near: 1, at: [0,3.79], deg: 0, y: 18.3, r: 1.35 },
    { t: 'box', near: 1, at: [3.57,8.95,0], size: [1.1,2.3,0.12], slot: 'glass', deg: -90 },
    { t: 'box', near: 1, at: [3.57,12.05,0], size: [1.1,1.9,0.12], slot: 'glass', deg: -90 },
    { t: 'box', at: [3.5999999999999996,16.75,0], size: [3.1,3.1,0.18], color: '3f78b8', deg: -90 },
    { t: 'clock', near: 1, at: [3.79,0], deg: -90, y: 18.3, r: 1.35 },
    { t: 'box', near: 1, at: [0,8.95,-3.57], size: [1.1,2.3,0.12], slot: 'glass', deg: 180 },
    { t: 'box', near: 1, at: [0,12.05,-3.57], size: [1.1,1.9,0.12], slot: 'glass', deg: 180 },
    { t: 'box', at: [0,16.75,-3.5999999999999996], size: [3.1,3.1,0.18], color: '3f78b8', deg: 180 },
    { t: 'clock', near: 1, at: [0,-3.79], deg: 180, y: 18.3, r: 1.35 },
    { t: 'box', near: 1, at: [-3.57,8.95,0], size: [1.1,2.3,0.12], slot: 'glass', deg: 90 },
    { t: 'box', near: 1, at: [-3.57,12.05,0], size: [1.1,1.9,0.12], slot: 'glass', deg: 90 },
    { t: 'box', at: [-3.5999999999999996,16.75,0], size: [3.1,3.1,0.18], color: '3f78b8', deg: 90 },
    { t: 'clock', near: 1, at: [-3.79,0], deg: 90, y: 18.3, r: 1.35 },
    {
      t: 'rods',
      near: 1,
      color: '55504a',
      lines: [
        [[-3.7,23.1,-3.7],[3.7,23.1,-3.7],0.1],
        [[-3.7,22,-3.7],[-3.7,23.1,-3.7],0.08],
        [[-2.466666666666667,22,-3.7],[-2.466666666666667,23.1,-3.7],0.08],
        [[-1.2333333333333334,22,-3.7],[-1.2333333333333334,23.1,-3.7],0.08],
        [[4.440892098500626e-16,22,-3.7],[4.440892098500626e-16,23.1,-3.7],0.08],
        [[1.2333333333333334,22,-3.7],[1.2333333333333334,23.1,-3.7],0.08],
        [[2.466666666666667,22,-3.7],[2.466666666666667,23.1,-3.7],0.08],
        [[3.7,23.1,-3.7],[3.7,23.1,3.7],0.1],
        [[3.7,22,-3.7],[3.7,23.1,-3.7],0.08],
        [[3.7,22,-2.466666666666667],[3.7,23.1,-2.466666666666667],0.08],
        [[3.7,22,-1.2333333333333334],[3.7,23.1,-1.2333333333333334],0.08],
        [[3.7,22,4.440892098500626e-16],[3.7,23.1,4.440892098500626e-16],0.08],
        [[3.7,22,1.2333333333333334],[3.7,23.1,1.2333333333333334],0.08],
        [[3.7,22,2.466666666666667],[3.7,23.1,2.466666666666667],0.08],
        [[3.7,23.1,3.7],[-3.7,23.1,3.7],0.1],
        [[3.7,22,3.7],[3.7,23.1,3.7],0.08],
        [[2.466666666666667,22,3.7],[2.466666666666667,23.1,3.7],0.08],
        [[1.2333333333333334,22,3.7],[1.2333333333333334,23.1,3.7],0.08],
        [[-4.440892098500626e-16,22,3.7],[-4.440892098500626e-16,23.1,3.7],0.08],
        [[-1.2333333333333334,22,3.7],[-1.2333333333333334,23.1,3.7],0.08],
        [[-2.466666666666667,22,3.7],[-2.466666666666667,23.1,3.7],0.08],
        [[-3.7,23.1,3.7],[-3.7,23.1,-3.7],0.1],
        [[-3.7,22,3.7],[-3.7,23.1,3.7],0.08],
        [[-3.7,22,2.466666666666667],[-3.7,23.1,2.466666666666667],0.08],
        [[-3.7,22,1.2333333333333334],[-3.7,23.1,1.2333333333333334],0.08],
        [[-3.7,22,-4.440892098500626e-16],[-3.7,23.1,-4.440892098500626e-16],0.08],
        [[-3.7,22,-1.2333333333333334],[-3.7,23.1,-1.2333333333333334],0.08],
        [[-3.7,22,-2.466666666666667],[-3.7,23.1,-2.466666666666667],0.08]
      ]
    },
    { t: 'turned', near: 1, at: [-3.4,-3.4], color: '55504a', layers: [[22,0.5],[24,0.4],[24,0.6],[26.6,0.05]] },
    { t: 'turned', near: 1, at: [3.4,-3.4], color: '55504a', layers: [[22,0.5],[24,0.4],[24,0.6],[26.6,0.05]] },
    { t: 'turned', near: 1, at: [3.4,3.4], color: '55504a', layers: [[22,0.5],[24,0.4],[24,0.6],[26.6,0.05]] },
    { t: 'turned', near: 1, at: [-3.4,3.4], color: '55504a', layers: [[22,0.5],[24,0.4],[24,0.6],[26.6,0.05]] },
    {
      t: 'turned',
      at: [0,0],
      color: '55504a',
      layers: [[22,2.9],[25,2.6],[25.3,3],[26,2.2],[28.4,1.7],[28.8,2.1],[29.4,1.3],[33,0.8],[33.3,1.1],[33.8,0.6],[37,0.2],[38.5,0.05]]
    },
    { t: 'box', near: 1, at: [0,22.5,2.698], size: [1.2,2.4,0.9], color: '55504a', deg: 0 },
    { t: 'box', near: 1, at: [2.698,22.5,0], size: [1.2,2.4,0.9], color: '55504a', deg: -90 },
    { t: 'box', near: 1, at: [0,22.5,-2.698], size: [1.2,2.4,0.9], color: '55504a', deg: 180 },
    { t: 'box', near: 1, at: [-2.698,22.5,0], size: [1.2,2.4,0.9], color: '55504a', deg: 90 },
    { t: 'finial', at: [0,0], y: 38.3, h: 1.4, kind: 'vane' },
    { t: 'door', mass: 0, edge: 0, x: 4.8, w: 2.4, h: 3.6, head: 'round', color: '2f2a26' },
    { t: 'window', mass: 0, edge: 0, x: 4.8, y: 4.2, w: 3.4, h: 3.4, head: 'round', surround: 'arch', trim: 'b3a186' },
    { t: 'front', mass: 0, edge: 0, x: 9, shape: 'baroque', w: 4.4, h: 2.6, thick: 0.6, urns: true },
    { t: 'balustrade', near: 1, mass: 0, edges: [0,3], kind: 'stone', y: 9.6, d: -0.2 },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 1.6,
      y: 1.3,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'hood',
      lights: [2,3],
      frame: 'eeeae0',
      trim: 'b3a186',
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.4,
      y: 1.3,
      w: 1.1,
      h: 2,
      head: 'flat',
      surround: 'hood',
      lights: [2,3],
      frame: 'eeeae0',
      trim: 'b3a186',
      near: 1
    },
    { t: 'sign', at: [-8.2,-2.55], y: 3.9, h: 0.6, text: 'TRON THEATRE', color: 'e8e0cc' }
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

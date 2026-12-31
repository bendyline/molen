// McLean Museum: The McLean Museum and Watt buildings in Greenock: grey stone Tudor Gothic ranges with battlements, mullioned windows, octagonal turrets with pointed stone caps and a balustraded wall to the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mclean_museum',
  title: 'McLean Museum',
  anchor: [-4.76609624,55.95080075],
  heading: 47.816,
  description: 'The McLean Museum and Watt buildings in Greenock: grey stone Tudor Gothic ranges with battlements, mullioned windows, octagonal turrets with pointed stone caps and a balustraded wall to the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  tone: { wall: '9f998c', trim: 'cbc4b2', roof: '5b6068', base: '807a6e', glass: '303a44', door: '2f5a44' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.1,8.9,43,11.8,0] },
      h: 10.2,
      floors: [5,5.2],
      face: { style: 'tudor', bay: 3.4, w: 1.6, h: 0.56, head: 'flat', surround: 'hood', lights: [3,2], trim: 'cfc8b6' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.65 } }
    },
    {
      of: { rect: [-4,-5.9,19.6,17.8,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.6, h: 0.56, head: 'flat', surround: 'hood', lights: [3,2], trim: 'cfc8b6' },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [15,-0.4,12.4,6.8,0] },
      h: 10.2,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.6, h: 0.56, head: 'flat', surround: 'hood', lights: [3,2], trim: 'cfc8b6' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.65 } }
    },
    {
      of: { rect: [-15.4,9.45,9,12.3,0] },
      y: 0.02,
      h: 11.6,
      floors: 2,
      face: { style: 'tudor', bay: 2.8, w: 2.2, h: 0.56, head: 'flat', surround: 'hood', lights: [3,3], trim: 'cfc8b6' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.6, h: 0.65 } }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-20.9,14.8],
      n: 8,
      color: 'a29d90',
      layers: [[0,1.35],[14,1.35],[14.3,1.7000000000000002],[15.2,1.7000000000000002],[15.2,0.05]]
    },
    { t: 'turned', at: [-20.9,14.8], n: 8, color: '8f8a7e', layers: [[15.2,1.35],[16.4,0.945],[19,0.12],[19,0.05]] },
    { t: 'finial', at: [-20.9,14.8], y: 19, h: 1 },
    {
      t: 'turned',
      at: [5,14.9],
      n: 8,
      color: 'a29d90',
      layers: [[0,1.9],[16.4,1.9],[16.7,2.25],[17.599999999999998,2.25],[17.599999999999998,0.05]]
    },
    {
      t: 'turned',
      at: [5,14.9],
      n: 8,
      color: '8f8a7e',
      layers: [[17.599999999999998,1.9],[18.799999999999997,1.3299999999999998],[21.4,0.12],[21.4,0.05]]
    },
    { t: 'finial', at: [5,14.9], y: 21.4, h: 1 },
    {
      t: 'turned',
      at: [21,14.6],
      n: 8,
      color: 'a29d90',
      layers: [[0,0.9],[11.4,0.9],[11.700000000000001,1.25],[12.6,1.25],[12.6,0.05]]
    },
    { t: 'turned', at: [21,14.6], n: 8, color: '8f8a7e', layers: [[12.6,0.9],[13.8,0.63],[16.4,0.12],[16.4,0.05]] },
    { t: 'finial', at: [21,14.6], y: 16.4, h: 1 },
    {
      t: 'turned',
      at: [-10.6,15.2],
      n: 8,
      color: 'a29d90',
      layers: [[0,0.7],[11.8,0.7],[12.100000000000001,1.0499999999999998],[13,1.0499999999999998],[13,0.05]]
    },
    {
      t: 'turned',
      at: [-10.6,15.2],
      n: 8,
      color: '8f8a7e',
      layers: [[13,0.7],[14.200000000000001,0.48999999999999994],[16.8,0.12],[16.8,0.05]]
    },
    { t: 'finial', at: [-10.6,15.2], y: 16.8, h: 1 },
    {
      t: 'turned',
      at: [14,15],
      n: 8,
      color: 'a29d90',
      layers: [[0,0.6],[10.6,0.6],[10.9,0.95],[11.799999999999999,0.95],[11.799999999999999,0.05]]
    },
    {
      t: 'turned',
      at: [14,15],
      n: 8,
      color: '8f8a7e',
      layers: [[11.799999999999999,0.6],[13,0.42],[15.6,0.12],[15.6,0.05]]
    },
    { t: 'finial', at: [14,15], y: 15.6, h: 1 },
    { t: 'door', mass: 0, edge: 0, x: 26.6, w: 2, h: 3.2, head: 'pointed' },
    { t: 'bay', mass: 0, edge: 0, x: 37, w: 4.4, depth: 1.2, h: 9.4, shape: 'cant', floors: 2, roof: 'flat' },
    { t: 'wall', path: [[-23,19.4],[4,19.6]], h: 1.9, thick: 0.4 },
    { t: 'wall', path: [[9,19.6],[23,19.4]], h: 1.9, thick: 0.4 },
    { t: 'chimneys', at: [[-8,9,14,1.6,0.8],[13,9,14,1.6,0.8]], color: '9f998c' }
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

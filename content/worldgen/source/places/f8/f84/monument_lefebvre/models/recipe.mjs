// Monument Lefebvre: The Monument Lefebvre at Memramcook: a brown sandstone hall of tall windows under a steep dark roof, its east front with a central stepped gable and corner bays with pointed caps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monument_lefebvre',
  title: 'Monument Lefebvre',
  anchor: [-64.5667626,45.9791407],
  heading: -20.225,
  description: 'The Monument Lefebvre at Memramcook: a brown sandstone hall of tall windows under a steep dark roof, its east front with a central stepped gable and corner bays with pointed caps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-12.38,11.9],[11.76,12.4],[11.76,8.2],[10.45,8.15],[10.66,3.37],[11.98,3.41],[12.04,-2.76],[10.73,-2.79],[10.75,-7.66],[11.86,-7.68],[11.91,-11.43],[-5.99,-12.05],[-6.24,4.22],[-12.13,4.03]]
    }
  ],
  parts: []
};

const design = {
  front: 5,
  tone: { wall: '8a7a62', trim: 'b0a488', base: '6f6354', roof: '4a4f58', glass: '343b42', door: '4a3526' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: [3,4,3.6],
      face: {
        style: 'victorian',
        bay: 3,
        w: 1.1,
        h: 0.6,
        surround: 'lintel',
        trim: 'b0a488',
        frame: 'e8e4da',
        rows: { "0": { h: 0.55 }, "2": { head: 'round', surround: 'arch' } }
      },
      base: { h: 1.4, out: 0.15 },
      courses: [1,2],
      cornice: 'corbel',
      quoins: 'b0a488',
      roof: { type: 'hip', pitch: 46, over: 0.35, top: 16.2 }
    },
    {
      of: { rect: [9.8,10.399999999999999,4.799999999999999,4.4,0] },
      y: 0.05,
      h: 11.6,
      floors: [3,4,3.6],
      face: {
        style: 'victorian',
        bay: 3,
        w: 1.1,
        h: 0.6,
        surround: 'lintel',
        trim: 'b0a488',
        frame: 'e8e4da',
        rows: { "0": { h: 0.55 }, "2": { head: 'round', surround: 'arch' } },
        n: 1
      },
      courses: [1,2],
      cornice: 'corbel',
      quoins: 'b0a488',
      roof: { type: 'pyramid', rise: 5.2, over: 0.25 }
    },
    {
      of: { rect: [9.65,-9.75,4.8999999999999995,4.1000000000000005,0] },
      y: 0.05,
      h: 11.6,
      floors: [3,4,3.6],
      face: {
        style: 'victorian',
        bay: 3,
        w: 1.1,
        h: 0.6,
        surround: 'lintel',
        trim: 'b0a488',
        frame: 'e8e4da',
        rows: { "0": { h: 0.55 }, "2": { head: 'round', surround: 'arch' } },
        n: 1
      },
      courses: [1,2],
      cornice: 'corbel',
      quoins: 'b0a488',
      roof: { type: 'pyramid', rise: 5.2, over: 0.25 }
    },
    {
      of: { rect: [10.225,0.30000000000000004,4.449999999999999,6.4,0] },
      y: 0.05,
      h: 12.4,
      floors: [3,4,3.6],
      face: {
        style: 'victorian',
        bay: 2.4,
        w: 1.1,
        h: 0.6,
        surround: 'lintel',
        trim: 'b0a488',
        frame: 'e8e4da',
        rows: { "0": { h: 0.55 }, "2": { head: 'round', surround: 'arch' } }
      },
      courses: [1,2],
      cornice: 'simple',
      quoins: 'b0a488',
      roof: { type: 'gable', dir: 0, pitch: 50, verge: 'coped', gableColor: '8a7a62' }
    }
  ],
  parts: [
    { t: 'front', mass: 3, edge: 1, shape: 'stepped', h: 4.6, w: 6.4, thick: 0.5, finial: true },
    { t: 'window', mass: 3, edge: 1, y: 13.2, w: 1, h: 1.5, head: 'round' },
    { t: 'door', mass: 3, edge: 1, w: 1.9, h: 3, head: 'round', steps: 5, surround: 'arch' },
    { t: 'finial', at: [9.8,10.4], y: 16.7, kind: 'spire' },
    { t: 'finial', at: [9.65,-9.75], y: 16.7, kind: 'spire' },
    { t: 'chimneys', at: [[-2,8,17.6,1.1,0.8,0],[2,-7,17.6,1.1,0.8,0],[-10,8,14.5,0.9,0.9,0]] },
    { t: 'dormers', mass: 0, edge: 10, n: 2, w: 1.3, h: 1.4, roof: 'gable' },
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.3, h: 1.4, roof: 'gable' }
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

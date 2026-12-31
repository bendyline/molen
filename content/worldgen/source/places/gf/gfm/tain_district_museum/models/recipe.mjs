// Tain & District Museum: Tain and District Museum: a small dressed sandstone lodge with a steep gable carrying a carved cross, a polygonal bay window with a leaded cap, a pointed door beside it and clustered chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tain_district_museum',
  title: 'Tain & District Museum',
  anchor: [-4.0545961,57.8121054],
  heading: -0.529134,
  description: 'Tain and District Museum: a small dressed sandstone lodge with a steep gable carrying a carved cross, a polygonal bay window with a leaded cap, a pointed door beside it and clustered chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a08a6c', trim: 'c0aa88', roof: '565b63', base: '877358', glass: '343c44', door: '4a3424' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.45,1.4,8.5,5.2,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'tudor', bay: 2.6, w: 1, h: 0.52, head: 'flat', surround: 'hood', trim: 'c0aa88' },
      base: { h: 0.6 },
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.15, verge: 'coped', gableColor: 'a08a6c' }
    },
    {
      of: { rect: [0.25,-1.4,5.7,4,0] },
      h: 4.1,
      floors: 1,
      y: 0.02,
      face: { style: 'tudor', bay: 2.6, w: 1, h: 0.52, head: 'flat', surround: 'hood', trim: 'c0aa88' },
      faces: { "2": 'blank' },
      base: { h: 0.6 },
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.15, verge: 'coped', gableColor: 'a08a6c' }
    },
    {
      of: { ring: [[-2,-3.36],[-1.9,-5.4],[-0.6,-6.42],[1.5,-6.5],[2.8,-5.6],[3.05,-3.36]] },
      h: 3,
      floors: 1,
      y: 0.01,
      face: {
        style: 'tudor',
        bay: 1.4,
        w: 0.85,
        h: 0.62,
        sillAt: 0.24,
        head: 'flat',
        surround: 'flat',
        trim: 'c0aa88',
        frame: 'e4ded0',
        lights: [2,3],
        edge: 0.15
      },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 1.5, over: 0.12, color: '8d9498', finial: 'ball' }
    }
  ],
  parts: [
    {
      t: 'door',
      at: [3.9,-1.27],
      deg: 180,
      w: 1,
      h: 2.5,
      head: 'pointed',
      surround: 'arch',
      trim: 'c0aa88',
      color: '4a3424'
    },
    { t: 'finial', at: [0.25,-3.35], y: 7.4, h: 1.2, kind: 'cross' },
    { t: 'window', at: [0.25,-3.46], deg: 180, y: 4.6, w: 0.5, h: 0.8, head: 'pointed', lights: [1,1], trim: 'c0aa88' },
    { t: 'chimneys', at: [[4.1,1.4,6.4,1.2,0.8]], color: '9a8466', pots: 0 },
    {
      t: 'turned',
      at: [3.75,1.4],
      n: 8,
      slot: 'trim',
      color: '9a8466',
      near: 1,
      layers: [[5.8,0.34],[6,0.26],[8.6,0.25],[8.75,0.36],[8.95,0.36],[9.3,0.16]]
    },
    {
      t: 'turned',
      at: [4.45,1.4],
      n: 8,
      slot: 'trim',
      color: '9a8466',
      near: 1,
      layers: [[5.8,0.34],[6,0.26],[8.6,0.25],[8.75,0.36],[8.95,0.36],[9.3,0.16]]
    },
    { t: 'chimneys', at: [[-3,1.4,8,1.2,0.7]], color: '9a8466', pots: 2 },
    { t: 'rods', color: '22262a', near: 1, lines: [[[5.4,0,-3.6],[5.4,2.5,-3.6],0.06]] },
    {
      t: 'turned',
      at: [5.4,-3.6],
      n: 6,
      slot: 'trim',
      color: '2a2e30',
      near: 1,
      layers: [[2.5,0.12],[2.65,0.25],[3.1,0.3],[3.35,0.05]]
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

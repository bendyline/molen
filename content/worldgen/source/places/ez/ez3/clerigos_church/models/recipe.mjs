// Clérigos Church: Clérigos Church and Tower in Porto by Nicolau Nasoni: an oval baroque church with a richly carved granite front at one end, a narrow white range under red tiles behind it, and the 75 m granite bell tower at the far end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clerigos_church',
  title: 'Clérigos Church',
  anchor: [-8.61426051,41.1457632],
  heading: -108.43494882,
  description: 'Clérigos Church and Tower in Porto by Nicolau Nasoni: an oval baroque church with a richly carved granite front at one end, a narrow white range under red tiles behind it, and the 75 m granite bell tower at the far end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dcd8cc', wall2: 'a09380', roof: 'a25f45', trim: 'a09380', base: '807566', glass: '343a44', door: '4a362a' },
  mat: { wall: 'plaster_lime', wall2: 'stone_granite', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-8.6,-20],[-7.4,-28.8],[3.8,-28.8],[6.3,-19],[6.6,9],[-8.4,10.5]] },
      h: 15,
      floors: 3,
      face: {
        style: 'arched',
        bay: 4.4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.26,
        frame: 'a09380',
        surround: 'arch',
        trim: 'a09380',
        rows: { "0": { style: 'georgian', bay: 4.4, w: 1.2, h: 0.45, frame: 'a09380', surround: 'lintel', trim: 'a09380' } }
      },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'a09380',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: {
        ring: [[-10,16],[-8,12.5],[-4,9.6],[4.5,9.6],[8,12.5],[9.5,16.5],[9.7,23.5],[8,28],[5,31],[-5,31],[-8.8,28],[-10.2,23.5]]
      },
      y: 0.02,
      h: 19,
      floors: [1,1.2],
      slot: 'wall2',
      face: { style: 'arched', bay: 5, w: 1.5, h: 0.5, sillAt: 0.24, frame: 'bcae97', rows: { "0": 'blank' } },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'bcae97',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [0.1,33.6,14.6,6,0] },
      y: 0.04,
      h: 22,
      floors: [1.2,1,1],
      slot: 'wall2',
      face: 'blank',
      faces: {
        "1": { style: 'arched', bay: 3, w: 1, h: 0.45, frame: 'bcae97' },
        "3": { style: 'arched', bay: 3, w: 1, h: 0.45, frame: 'bcae97' }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'bcae97',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 0, w: 2.6, h: 4.6, y: 2.4, hood: 'pediment' },
    { t: 'window', mass: 2, edge: 0, y: 9, w: 4.6, h: 6, head: 'round', frame: 'bcae97' },
    { t: 'window', mass: 2, edge: 0, x: 2.3999999999999995, y: 9.4, w: 1.4, h: 4, head: 'round', frame: 'bcae97' },
    { t: 'window', mass: 2, edge: 0, x: 12.2, y: 9.4, w: 1.4, h: 4, head: 'round', frame: 'bcae97' },
    { t: 'window', mass: 2, edge: 0, y: 17, w: 2.4, h: 3.4, head: 'round', frame: 'bcae97' },
    { t: 'box', at: [-6.8,1.2,36.8], size: [0.8,20.4,0.5], color: 'bcae97', near: 1 },
    { t: 'box', at: [-3.1,1.2,36.8], size: [0.8,20.4,0.5], color: 'bcae97', near: 1 },
    { t: 'box', at: [3.3,1.2,36.8], size: [0.8,20.4,0.5], color: 'bcae97', near: 1 },
    { t: 'box', at: [7,1.2,36.8], size: [0.8,20.4,0.5], color: 'bcae97', near: 1 },
    { t: 'box', at: [0.1,15.6,36.8], size: [15.4,0.7,1], color: 'bcae97' },
    { t: 'box', at: [0.1,8,36.8], size: [15.4,0.7,1], color: 'bcae97' },
    {
      t: 'front',
      mass: 2,
      edge: 0,
      shape: [[0,1],[0.12,0.98],[0.2,0.72],[0.45,0.66],[0.52,0.42],[0.82,0.36],[0.88,0.14],[1,0.12]],
      w: 14.6,
      h: 8.6,
      thick: 1,
      finial: 'cross',
      color: 'a09380'
    },
    {
      t: 'turned',
      at: [-6.8,36.3],
      layers: [[22.2,0.45],[23.4,0.2],[23.9,0.45],[25.2,0.04]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.6,36.3],
      layers: [[26,0.45],[27.2,0.2],[27.7,0.45],[29,0.04]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    { t: 'turned', at: [3.8,36.3], layers: [[26,0.45],[27.2,0.2],[27.7,0.45],[29,0.04]], color: 'bcae97', n: 6, near: 1 },
    {
      t: 'turned',
      at: [7,36.3],
      layers: [[22.2,0.45],[23.4,0.2],[23.9,0.45],[25.2,0.04]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'statue',
      at: [-4.9,37.1],
      y: 16.3,
      h: 2.2,
      pose: 'stand',
      wear: 'robe',
      pedestal: [0,0],
      color: 'bcae97',
      near: 2
    },
    {
      t: 'statue',
      at: [4.9,37.1],
      y: 16.3,
      h: 2.2,
      pose: 'stand',
      wear: 'robe',
      pedestal: [0,0],
      color: 'bcae97',
      near: 2
    },
    { t: 'box', at: [0.1,0,38], size: [7,2.4,2.6], color: '8d8172' },
    { t: 'box', at: [-3.9,0,38], size: [0.9,2.06,2.6], color: '8d8172', near: 0 },
    { t: 'box', at: [-4.800000000000001,0,38], size: [0.9,1.7199999999999998,2.6], color: '8d8172', near: 1 },
    { t: 'box', at: [-5.7,0,38], size: [0.9,1.38,2.6], color: '8d8172', near: 0 },
    { t: 'box', at: [-6.6000000000000005,0,38], size: [0.9,1.0399999999999998,2.6], color: '8d8172', near: 1 },
    { t: 'box', at: [-7.5,0,38], size: [0.9,0.6999999999999997,2.6], color: '8d8172', near: 0 },
    { t: 'box', at: [-8.4,0,38], size: [0.9,0.3599999999999999,2.6], color: '8d8172', near: 1 },
    { t: 'box', at: [4.1,0,38], size: [0.9,2.06,2.6], color: '8d8172', near: 0 },
    { t: 'box', at: [5,0,38], size: [0.9,1.7199999999999998,2.6], color: '8d8172', near: 1 },
    { t: 'box', at: [5.8999999999999995,0,38], size: [0.9,1.38,2.6], color: '8d8172', near: 0 },
    { t: 'box', at: [6.8,0,38], size: [0.9,1.0399999999999998,2.6], color: '8d8172', near: 1 },
    { t: 'box', at: [7.699999999999999,0,38], size: [0.9,0.6999999999999997,2.6], color: '8d8172', near: 0 },
    { t: 'box', at: [8.6,0,38], size: [0.9,0.3599999999999999,2.6], color: '8d8172', near: 1 },
    { t: 'box', at: [0.1,2.4,39.2], size: [7,0.9,0.25], color: 'bcae97', near: 1 },
    {
      t: 'prism',
      of: { rect: [-1,-32.6,8.6,8.6,0] },
      y: 0,
      h: 31,
      inset: 0.02,
      color: 'a09380',
      top: 'bcae97',
      rows: [
        { y: 10, h: 3, w: 1.4, bay: 6, frame: 'bcae97', hood: 'bcae97', color: '2e2c2c' },
        { y: 19, h: 3, w: 1.4, bay: 6, frame: 'bcae97', hood: 'bcae97', color: '2e2c2c' },
        { y: 25.6, h: 3.2, w: 1.7, bay: 6, frame: 'bcae97', hood: 'bcae97', color: '2e2c2c' }
      ]
    },
    { t: 'box', at: [-1,8,-32.6], size: [9.4,0.7,9.4], color: 'bcae97' },
    { t: 'box', at: [-1,17,-32.6], size: [9.6,0.7,9.6], color: 'bcae97' },
    { t: 'box', at: [-1,23.6,-32.6], size: [9.4,0.5,9.4], color: 'bcae97', near: 1 },
    { t: 'box', at: [-1,31,-32.6], size: [10.6,1,10.6], color: 'bcae97' },
    {
      t: 'prism',
      of: { rect: [-1,-32.6,7.8,7.8,0] },
      y: 32,
      h: 11,
      inset: 0.02,
      color: 'a09380',
      top: 'bcae97',
      rows: [{"y":1.2,"h":5.2,"w":2.4,"bay":6,"frame":"bcae97","hood":"bcae97","color":"2e2c2c"}]
    },
    { t: 'box', at: [-1,43,-32.6], size: [9.4,0.9,9.4], color: 'bcae97' },
    {
      t: 'prism',
      of: { rect: [-1,-32.6,6.6,6.6,0] },
      y: 43.9,
      h: 9,
      inset: 0.02,
      color: 'a09380',
      top: 'bcae97',
      rows: [{"y":0.8,"h":3,"w":1.3,"bay":5,"frame":"bcae97","hood":"bcae97","color":"2e2c2c"}]
    },
    { t: 'clock', at: [-1,-29.200000000000003], deg: 0, y: 48.4, r: 1.35 },
    { t: 'clock', at: [-4.4,-32.6], deg: 90, y: 48.4, r: 1.35 },
    { t: 'clock', at: [-1,-36], deg: 180, y: 48.4, r: 1.35 },
    { t: 'clock', at: [2.4,-32.6], deg: -90, y: 48.4, r: 1.35 },
    { t: 'box', at: [-1,52.9,-32.6], size: [8,0.9,8], color: 'bcae97' },
    {
      t: 'prism',
      of: { circle: [-1,-32.6,2.9,8,22.5] },
      y: 53.8,
      h: 8.4,
      inset: 0.02,
      color: 'a09380',
      top: 'bcae97',
      rows: [{"y":1.6,"h":4,"w":1,"bay":2.2,"frame":"bcae97","hood":"bcae97","color":"2e2c2c"}]
    },
    { t: 'prism', of: { circle: [-1,-32.6,3.6,8,22.5] }, y: 62.2, h: 0.7, inset: 0, color: 'bcae97', top: 'bcae97' },
    {
      t: 'prism',
      of: { circle: [-1,-32.6,1.9,8,22.5] },
      y: 62.9,
      h: 4,
      inset: 0.02,
      color: 'a09380',
      top: 'bcae97',
      rows: [{"y":0.8,"h":2.2,"w":0.7,"bay":1.45,"frame":"bcae97","hood":"bcae97","color":"2e2c2c"}]
    },
    {
      t: 'turned',
      at: [-1,-32.6],
      layers: [[66.9,2.4],[67.6,2.3],[69,1.8],[70.2,0.7],[71.4,0.55],[72,0.95],[72.8,0.25],[73.4,0.1]],
      color: 'bcae97',
      n: 8
    },
    { t: 'finial', at: [-1,-32.6], y: 73.2, kind: 'cross', h: 2.4 },
    {
      t: 'turned',
      at: [-5.3,-36.9],
      layers: [[32,0.45],[32.9,0.2],[33.4,0.5],[34.6,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.3,-28.3],
      layers: [[32,0.45],[32.9,0.2],[33.4,0.5],[34.6,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [3.3,-36.9],
      layers: [[32,0.45],[32.9,0.2],[33.4,0.5],[34.6,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [3.3,-28.3],
      layers: [[32,0.45],[32.9,0.2],[33.4,0.5],[34.6,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-5,-36.6],
      layers: [[43.9,0.45],[44.8,0.2],[45.3,0.5],[46.5,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-5,-28.6],
      layers: [[43.9,0.45],[44.8,0.2],[45.3,0.5],[46.5,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [3,-36.6],
      layers: [[43.9,0.45],[44.8,0.2],[45.3,0.5],[46.5,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [3,-28.6],
      layers: [[43.9,0.45],[44.8,0.2],[45.3,0.5],[46.5,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.1,-35.7],
      layers: [[53.8,0.45],[54.699999999999996,0.2],[55.199999999999996,0.5],[56.4,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.1,-29.5],
      layers: [[53.8,0.45],[54.699999999999996,0.2],[55.199999999999996,0.5],[56.4,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [2.1,-35.7],
      layers: [[53.8,0.45],[54.699999999999996,0.2],[55.199999999999996,0.5],[56.4,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [2.1,-29.5],
      layers: [[53.8,0.45],[54.699999999999996,0.2],[55.199999999999996,0.5],[56.4,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.2,-34.800000000000004],
      layers: [[62.9,0.45],[63.8,0.2],[64.3,0.5],[65.5,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.2,-30.400000000000002],
      layers: [[62.9,0.45],[63.8,0.2],[64.3,0.5],[65.5,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [1.2000000000000002,-34.800000000000004],
      layers: [[62.9,0.45],[63.8,0.2],[64.3,0.5],[65.5,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [1.2000000000000002,-30.400000000000002],
      layers: [[62.9,0.45],[63.8,0.2],[64.3,0.5],[65.5,0.05]],
      color: 'bcae97',
      n: 6,
      near: 1
    }
  ],
  bury: 0.95
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

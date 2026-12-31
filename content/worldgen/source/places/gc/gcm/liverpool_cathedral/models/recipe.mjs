// Liverpool Cathedral: Liverpool Cathedral: an immense red sandstone Gothic church with a massive square central tower crowned by corner turrets and pinnacles, twin gabled transepts on each side with a great arched porch between them, very tall narrow windows, and the Lady Chapel standing forward at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'liverpool_cathedral',
  title: 'Liverpool Cathedral',
  anchor: [-2.9731856,53.397519],
  heading: 179,
  description: 'Liverpool Cathedral: an immense red sandstone Gothic church with a massive square central tower crowned by corner turrets and pinnacles, twin gabled transepts on each side with a great arched porch between them, very tall narrow windows, and the Lady Chapel standing forward at one end.',
  estimates: ["Outline and wall positions follow the mapped building and 11 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[14.12,-73.75],[-14.72,-73.9],[-14.64,74.61],[14.2,74.75]] },
    { ring: [[30.79,32.13],[30.75,13.97],[14.37,13.85],[14.23,32.01]] },
    { ring: [[30.83,-31.09],[14.27,-31.2],[14.32,-13.56],[30.87,-13.45]] },
    { ring: [[-14.65,13.89],[-30.33,13.79],[-30.46,31.95],[-14.61,32.05]] },
    { ring: [[-14.76,-31.34],[-30.25,-31.43],[-30.38,-13.63],[-14.71,-13.54]] },
    {
      ring: [[-7.15,12.42],[6.2,12.47],[12,7.05],[12.05,-6.48],[6.63,-12.1],[-7.26,-12.16],[-12.69,-6.73],[-12.76,7.15]]
    },
    {
      ring: [[-24.16,-74.24],[-22.72,-74.75],[-21.46,-75.62],[-20.36,-77.38],[-20.15,-79.15],[-20.48,-80.77],[-21.17,-82.2],[-22.75,-83.48],[-24.88,-84.05],[-26.3,-83.89],[-28.46,-82.87],[-29.55,-81.46],[-29.92,-80.22],[-29.96,-78.08],[-29.28,-76.29],[-28.05,-75.02],[-26.47,-74.28]]
    },
    { ring: [[-26.03,-89.06],[-26.11,-84.25],[-14.72,-84.23],[-14.63,-79.06],[14.21,-78.91],[14.2,-88.89]] },
    { ring: [[14.27,-31.2],[30.83,-31.09],[30.75,-36.78],[18.11,-36.83],[18.02,-42.17],[14.28,-42.24]] },
    { ring: [[17.43,42.4],[17.52,37.24],[30.7,37.29],[30.79,32.13],[14.23,32.01],[14.23,42.52]] },
    { ring: [[-14.79,42.02],[-14.61,32.05],[-30.46,31.95],[-30.37,36.76],[-18.08,36.79],[-18.18,41.96]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  bury: 6,
  tone: { wall: '96685a', trim: 'a87a66', roof: '66605e', base: '7e564a', glass: '2b2528', door: '3a2a22' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'part:0',
      h: 35,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 10,
        w: 3.2,
        h: 0.46,
        sillAt: 0.46,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 3, out: 0.5 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      of: { rect: [-0.2,-0.5,13,146,0] },
      y: 0.02,
      h: 39,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3, gableColor: '96685a', color: '66605e' }
    },
    {
      of: 'part:1',
      y: 0.03,
      h: 40,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 7.4,
        w: 2.4,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      base: { h: 3, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      of: 'part:2',
      y: 0.04,
      h: 40,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 7.4,
        w: 2.4,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      base: { h: 3, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      of: 'part:3',
      y: 0.05,
      h: 40,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 7.4,
        w: 2.4,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      base: { h: 3, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      of: 'part:4',
      y: 0.06,
      h: 40,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 7.4,
        w: 2.4,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      base: { h: 3, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      of: { rect: [21,0.2,13.6,27,0] },
      y: 0.1,
      h: 26,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      of: { rect: [-21.4,0.2,13.6,27,0] },
      y: 0.11,
      h: 26,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    { of: 'part:5', y: 0.12, h: 62, floors: 1, face: 'blank', faces: {  }, cornice: 'corbel', roof: { type: 'flat' } },
    {
      of: { rect: [-0.2,0.2,22.6,22.6,0] },
      y: 62,
      h: 28,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.2,
        w: 2.3,
        h: 0.78,
        sillAt: 0.1,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '1d1716',
        edge: 2.6,
        frame: '1d1716'
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      of: { rect: [20.9,-87.5,13,37,0] },
      y: 0.13,
      h: 19,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5.4,
        w: 2.4,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      base: { h: 4, out: 0.4 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.3, gableColor: '96685a', color: '74706a', verge: 'coped' }
    },
    {
      near: 1,
      of: 'part:6',
      y: 0.14,
      h: 19,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.2,
        h: 0.5,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      cornice: 'corbel',
      roof: { type: 'dome', rise: 6, color: '6f9c8e' }
    },
    {
      near: 1,
      of: 'part:7',
      y: 0.15,
      h: 7.5,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4,
        w: 1.6,
        h: 0.6,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      near: 1,
      of: 'part:8',
      y: 0.16,
      h: 12,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.6,
        h: 0.6,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      near: 1,
      of: 'part:9',
      y: 0.17,
      h: 12,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.6,
        h: 0.6,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    },
    {
      near: 1,
      of: 'part:10',
      y: 0.18,
      h: 12,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.6,
        h: 0.6,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'arch',
        trim: 'a87a66',
        glass: '2a2426',
        frame: '8a6a5c'
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.9, h: 0.8 }, color: '66605e' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-11,-10.600000000000001],
      layers: [[60,2.6],[92,2.3],[93,2.6],[95,1.6],[101,0.1]],
      color: '96685a',
      n: 8
    },
    { t: 'turned', at: [-11,11], layers: [[60,2.6],[92,2.3],[93,2.6],[95,1.6],[101,0.1]], color: '96685a', n: 8 },
    {
      t: 'turned',
      at: [10.600000000000001,-10.600000000000001],
      layers: [[60,2.6],[92,2.3],[93,2.6],[95,1.6],[101,0.1]],
      color: '96685a',
      n: 8
    },
    {
      t: 'turned',
      at: [10.600000000000001,11],
      layers: [[60,2.6],[92,2.3],[93,2.6],[95,1.6],[101,0.1]],
      color: '96685a',
      n: 8
    },
    {
      t: 'turned',
      at: [-11.2,3.8000000000000003],
      layers: [[90,0.7],[94,0.6],[94.3,0.8],[97.5,0.05]],
      color: 'a87a66',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [-11.2,-3.4], layers: [[90,0.7],[94,0.6],[94.3,0.8],[97.5,0.05]], color: 'a87a66', n: 4, near: 1 },
    { t: 'turned', at: [10.8,-3.4], layers: [[90,0.7],[94,0.6],[94.3,0.8],[97.5,0.05]], color: 'a87a66', n: 4, near: 1 },
    {
      t: 'turned',
      at: [10.8,3.8000000000000003],
      layers: [[90,0.7],[94,0.6],[94.3,0.8],[97.5,0.05]],
      color: 'a87a66',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [3.4,-10.8], layers: [[90,0.7],[94,0.6],[94.3,0.8],[97.5,0.05]], color: 'a87a66', n: 4, near: 1 },
    {
      t: 'turned',
      at: [-3.8000000000000003,-10.8],
      layers: [[90,0.7],[94,0.6],[94.3,0.8],[97.5,0.05]],
      color: 'a87a66',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.8000000000000003,11.2],
      layers: [[90,0.7],[94,0.6],[94.3,0.8],[97.5,0.05]],
      color: 'a87a66',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [3.4,11.2], layers: [[90,0.7],[94,0.6],[94.3,0.8],[97.5,0.05]], color: 'a87a66', n: 4, near: 1 },
    { t: 'box', at: [-0.2,89.2,0.2], size: [23.6,0.8,23.6], color: 'a87a66' },
    { t: 'turned', at: [-29.6,-30.6], layers: [[0,1.6],[42,1.4],[43,1.7],[49,0.1]], color: '96685a', n: 4, near: 1 },
    { t: 'turned', at: [-29.6,-14.2], layers: [[0,1.6],[42,1.4],[43,1.7],[49,0.1]], color: '96685a', n: 4, near: 1 },
    { t: 'turned', at: [-29.6,14.6], layers: [[0,1.6],[42,1.4],[43,1.7],[49,0.1]], color: '96685a', n: 4, near: 1 },
    { t: 'turned', at: [-29.6,31.2], layers: [[0,1.6],[42,1.4],[43,1.7],[49,0.1]], color: '96685a', n: 4, near: 1 },
    { t: 'turned', at: [29.8,-30.6], layers: [[0,1.6],[42,1.4],[43,1.7],[49,0.1]], color: '96685a', n: 4, near: 1 },
    { t: 'turned', at: [29.8,-14.2], layers: [[0,1.6],[42,1.4],[43,1.7],[49,0.1]], color: '96685a', n: 4, near: 1 },
    { t: 'turned', at: [29.8,14.6], layers: [[0,1.6],[42,1.4],[43,1.7],[49,0.1]], color: '96685a', n: 4, near: 1 },
    { t: 'turned', at: [29.8,31.2], layers: [[0,1.6],[42,1.4],[43,1.7],[49,0.1]], color: '96685a', n: 4, near: 1 },
    {
      near: 1,
      t: 'tower',
      at: [-11,70.6],
      n: 8,
      r: 3.4,
      h: 43,
      stages: [3,1.2],
      belfry: { n: 1, w: 1.36, h: 0.6 },
      top: 'spire',
      topH: 7,
      topColor: '96685a',
      color: '96685a',
      quoins: false
    },
    {
      near: 1,
      t: 'tower',
      at: [-11,-70],
      n: 8,
      r: 3.2,
      h: 43,
      stages: [3,1.2],
      belfry: { n: 1, w: 1.2800000000000002, h: 0.6 },
      top: 'spire',
      topH: 7,
      topColor: '96685a',
      color: '96685a',
      quoins: false
    },
    {
      near: 1,
      t: 'tower',
      at: [10.6,70.6],
      n: 8,
      r: 3.4,
      h: 43,
      stages: [3,1.2],
      belfry: { n: 1, w: 1.36, h: 0.6 },
      top: 'spire',
      topH: 7,
      topColor: '96685a',
      color: '96685a',
      quoins: false
    },
    {
      near: 1,
      t: 'tower',
      at: [10.6,-70],
      n: 8,
      r: 3.2,
      h: 43,
      stages: [3,1.2],
      belfry: { n: 1, w: 1.2800000000000002, h: 0.6 },
      top: 'spire',
      topH: 7,
      topColor: '96685a',
      color: '96685a',
      quoins: false
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 7,
      w: 15,
      h: 24,
      head: 'pointed',
      lights: [5,6],
      surround: 'arch',
      trim: 'a87a66',
      frame: '8a6a5c'
    },
    { t: 'portal', mass: 0, edge: 0, w: 13, h: 13, d: 2.2, rise: 2, doorW: 8, doorH: 9 },
    { t: 'steps', mass: 0, edge: 0, w: 16, h: 3, out: 4, n: 10 },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      y: 9,
      w: 13,
      h: 23,
      head: 'pointed',
      lights: [5,6],
      surround: 'arch',
      trim: 'a87a66',
      frame: '8a6a5c'
    },
    {
      t: 'window',
      mass: 6,
      edge: 1,
      u: 0.5,
      y: 4,
      w: 10,
      h: 18,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'a87a66'
    },
    {
      t: 'window',
      mass: 7,
      edge: 3,
      u: 0.5,
      y: 4,
      w: 10,
      h: 18,
      head: 'pointed',
      lights: [3,5],
      surround: 'arch',
      trim: 'a87a66'
    },
    { t: 'rose', mass: 2, edge: 1, y: 33.5, r: 2, petals: 8 },
    { t: 'rose', mass: 3, edge: 1, y: 33.5, r: 2, petals: 8 },
    { t: 'rose', mass: 4, edge: 3, y: 33.5, r: 2, petals: 8 },
    { t: 'rose', mass: 5, edge: 3, y: 33.5, r: 2, petals: 8 },
    { t: 'clock', mass: 8, edge: 2, y: 52, r: 2.8 },
    { t: 'rose', mass: 10, edge: 0, y: 14, r: 4.4, petals: 12 },
    { t: 'rose', mass: 10, edge: 2, y: 14, r: 4.4, petals: 12 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

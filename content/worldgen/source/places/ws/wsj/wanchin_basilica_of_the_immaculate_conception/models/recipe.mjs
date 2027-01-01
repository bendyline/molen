// Wanchin Basilica of the Immaculate Conception: The Wanchin Basilica in Pingtung: a small whitewashed Spanish church with two square flat-topped towers with balustrades, pointed windows framed in brick red, a small bell gable on the right tower and a gable with a cross between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wanchin_basilica_of_the_immaculate_conception',
  title: 'Wanchin Basilica of the Immaculate Conception',
  anchor: [120.61126668,22.59507636],
  heading: 90,
  description: 'The Wanchin Basilica in Pingtung: a small whitewashed Spanish church with two square flat-topped towers with balustrades, pointed windows framed in brick red, a small bell gable on the right tower and a gable with a cross between them.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-3.51,11.96],[-3.51,15],[3.11,15],[3.38,11.96],[7.8,11.69],[7.8,-19.46],[-5.99,-19.46],[-6.26,11.96]] }
  ]
};

const design = {
  ground: false,
  tone: { wall: 'f1eee6', trim: 'faf7f0', roof: 'a4553c', base: '8a4634', glass: '34282a', door: '2a1a14', gold: 'c9a24a' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: 'part:0',
      h: 7,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 1.2, h: 0.5, surround: 'hood', frame: '8a4634', trim: '8a4634' },
      faces: { "0": 'blank' },
      base: { h: 0.6, color: '8a4634' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [-6.5,15.6,6.3,6.6,0] },
      h: 10.6,
      floors: [5.2,5],
      face: {
        style: 'lancet',
        bay: 6,
        w: 1.3,
        h: 0.6,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'hood',
        frame: '8a4634',
        trim: '8a4634',
        n: 1
      },
      faces: { "2": 'blank' },
      base: { h: 0.6, out: 0.1, color: '8a4634' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [6.4,15.5,6.3,6.8,0] },
      h: 10.6,
      floors: [5.2,5],
      face: {
        style: 'lancet',
        bay: 6,
        w: 1.3,
        h: 0.6,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'hood',
        frame: '8a4634',
        trim: '8a4634',
        n: 1
      },
      faces: { "2": 'blank' },
      base: { h: 0.6, out: 0.1, color: '8a4634' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [0,14.6,7.2,2.4,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-6.5,11.55,18.7], size: [6.3,0.22,0.3], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-6.5,11.55,12.5], size: [6.3,0.22,0.3], color: 'f1eee6', slot: 'trim', deg: 0 },
    {
      t: 'box',
      at: [-9.450000000000001,11.55,15.6],
      size: [0.3,0.22,5.8999999999999995],
      color: 'f1eee6',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [-3.5500000000000003,11.55,15.6],
      size: [0.3,0.22,5.8999999999999995],
      color: 'f1eee6',
      slot: 'trim',
      deg: 0
    },
    { t: 'box', at: [-9.4,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-8.675,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-7.95,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-7.2250000000000005,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-6.5,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-5.775,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-5.050000000000001,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.325,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.6000000000000005,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9.45,10.8,12.9], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9.45,10.8,13.8], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9.45,10.8,14.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9.45,10.8,15.6], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9.45,10.8,16.5], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9.45,10.8,17.4], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-9.45,10.8,18.3], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.5500000000000003,10.8,12.9], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.5500000000000003,10.8,13.8], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.5500000000000003,10.8,14.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.5500000000000003,10.8,15.6], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.5500000000000003,10.8,16.5], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.5500000000000003,10.8,17.4], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.5500000000000003,10.8,18.3], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [6.4,11.55,18.7], size: [6.3,0.22,0.3], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [6.4,11.55,12.299999999999999], size: [6.3,0.22,0.3], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [3.4500000000000006,11.55,15.5], size: [0.3,0.22,6.1], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9.350000000000001,11.55,15.5], size: [0.3,0.22,6.1], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [3.5000000000000004,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.2250000000000005,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.95,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [5.675000000000001,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [6.4,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [7.125,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [7.85,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [8.575000000000001,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9.3,10.8,18.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [3.4500000000000006,10.8,12.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    {
      t: 'box',
      at: [3.4500000000000006,10.8,13.633333333333333],
      size: [0.2,0.75,0.2],
      color: 'f1eee6',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [3.4500000000000006,10.8,14.566666666666666],
      size: [0.2,0.75,0.2],
      color: 'f1eee6',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [3.4500000000000006,10.8,15.499999999999998],
      size: [0.2,0.75,0.2],
      color: 'f1eee6',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [3.4500000000000006,10.8,16.433333333333334],
      size: [0.2,0.75,0.2],
      color: 'f1eee6',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [3.4500000000000006,10.8,17.366666666666667],
      size: [0.2,0.75,0.2],
      color: 'f1eee6',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [3.4500000000000006,10.8,18.299999999999997],
      size: [0.2,0.75,0.2],
      color: 'f1eee6',
      slot: 'trim',
      deg: 0
    },
    { t: 'box', at: [9.35,10.8,12.7], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9.35,10.8,13.633333333333333], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9.35,10.8,14.566666666666666], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9.35,10.8,15.499999999999998], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9.35,10.8,16.433333333333334], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9.35,10.8,17.366666666666667], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [9.35,10.8,18.299999999999997], size: [0.2,0.75,0.2], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'front', mass: 3, edge: 0, shape: 'triangle', w: 7.2, h: 2.6, thick: 0.5 },
    { t: 'finial', at: [0,12.1,15.7], h: 1.8, kind: 'cross' },
    { t: 'door', mass: 3, edge: 0, w: 2.6, h: 3.9, head: 'round', surround: 'arch', color: '2a1a14' },
    { t: 'box', at: [0,0,15.86], size: [3.8,4.6,0.08], color: '8a4634', slot: 'wall', deg: 0 },
    { t: 'window', mass: 3, edge: 0, y: 5.4, w: 1.6, h: 1.9, head: 'round', color: '8a4634' },
    { t: 'box', at: [0,8.2,15.86], size: [5.4,0.7,0.06], color: 'c9a24a', slot: 'trim', deg: 0 },
    { t: 'box', at: [5.4,10.8,17.6], size: [0.7,3,0.6], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [7.4,10.8,17.6], size: [0.7,3,0.6], color: 'f1eee6', slot: 'trim', deg: 0 },
    { t: 'box', at: [6.4,13.8,17.6], size: [2.9,0.5,0.7], color: 'f1eee6', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      at: [6.4,17.6],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'f1eee6',
      layers: [[14.3,1],[14.8,0.9],[15.3,0.4],[15.5,0.05]]
    },
    {
      t: 'turned',
      at: [6.4,17.6],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: '3a3430',
      layers: [[12.2,0.55],[12.5,0.45],[13.1,0.3],[13.3,0.1]]
    },
    { t: 'finial', at: [6.4,15.4,17.6], h: 0.9, kind: 'cross' }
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

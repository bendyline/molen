// Bailiffgate Museum: Local history museum in a former Roman Catholic church of the 1830s on Bailiffgate in Alnwick: a tall sandstone gable with three lancets between stepped octagonal pinnacles, a lower aisle front beside it and blue banners by the pointed door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bailiffgate_museum',
  title: 'Bailiffgate Museum',
  anchor: [-1.7091317,55.4162757],
  heading: -0.25489,
  description: 'Local history museum in a former Roman Catholic church of the 1830s on Bailiffgate in Alnwick: a tall sandstone gable with three lancets between stepped octagonal pinnacles, a lower aisle front beside it and blue banners by the pointed door.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -10.8,
    z: -18,
    step: 6,
    nx: 5,
    h: [-1.3,-1.3,-1.3,-1.3,-1.3,-0.8,-0.8,-0.8,-0.8,-0.8,-0.4,-0.4,-0.4,-0.4,-0.3,0,-0.1,0,0.1,0.1,0.3,0.3,0.3,0.4,0.4,0.5,0.5,0.6,0.6,0.6,0.8,0.7,0.7,0.7,0.7,1,0.9,0.9,0.9,0.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b8a789', wall2: 'ab9a7d', roof: '5b6066', trim: 'cabb9d', base: '9c8d73', glass: '35424a', door: '5a3d2b' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-0.6,13.7],[7.16,13.7],[7.16,-9.7],[-0.6,-9.7]] },
      h: 8.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1, h: 0.5, sillAt: 0.34 },
      faces: { "0": 'blank', "2": 'blank', "3": 'blank' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 45, over: 0.1, verge: 'none' }
    },
    {
      of: { ring: [[-6.16,13.66],[-0.55,13.66],[-0.55,-14],[-6.16,-14]] },
      y: 0.01,
      h: 7,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1, h: 0.5, sillAt: 0.34 },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 40, over: 0.1, verge: 'none' }
    },
    {
      of: { ring: [[-0.6,-9.65],[5.7,-9.65],[5.7,-13.9],[-0.6,-13.9]] },
      y: 0.02,
      h: 6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 40, over: 0.1, verge: 'none' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      w: 7.8,
      h: 6.2,
      thick: 0.7,
      out: 0.1,
      shape: 'triangle',
      finial: 'cross',
      finialH: 1
    },
    { t: 'front', mass: 1, edge: 0, w: 5.6, h: 4.6, thick: 0.6, out: 0.08, shape: 'triangle' },
    {
      t: 'turned',
      at: [-0.6,13.82],
      n: 8,
      slot: 'wall',
      color: 'b9a684',
      layers: [[0,0.62],[1,0.56],[5.4,0.54],[5.55,0.66],[5.8,0.52],[10.100000000000001,0.48],[10.3,0.62],[10.600000000000001,0.44],[13.700000000000001,0.4],[13.9,0.52],[14.200000000000001,0.32],[16.3,0.03]]
    },
    {
      t: 'turned',
      at: [7.16,13.82],
      n: 8,
      slot: 'wall',
      color: 'b9a684',
      layers: [[0,0.62],[1,0.56],[5.4,0.54],[5.55,0.66],[5.8,0.52],[10.100000000000001,0.48],[10.3,0.62],[10.600000000000001,0.44],[13.700000000000001,0.4],[13.9,0.52],[14.200000000000001,0.32],[16.3,0.03]]
    },
    {
      t: 'turned',
      at: [-6.1,13.82],
      n: 8,
      slot: 'wall',
      color: 'b9a684',
      layers: [[0,0.62],[1,0.56],[5.4,0.54],[5.55,0.66],[5.8,0.52],[6.999999999999999,0.48],[7.199999999999999,0.62],[7.499999999999999,0.44],[10.6,0.4],[10.799999999999999,0.52],[11.1,0.32],[13.2,0.03]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cabb9d',
      at: [[3.28,5.3,13.860000000000001,7.7,0.18,0.16],[3.28,10.5,13.84,4.3,0.16,0.14],[-3.35,5.3,13.8,5.3,0.18,0.16]]
    },
    {
      t: 'window',
      at: [2.18,13.82],
      deg: 0,
      y: 5.75,
      w: 0.85,
      h: 3.6,
      head: 'pointed',
      lights: [1,5],
      surround: 'none',
      frame: '4a4640'
    },
    {
      t: 'window',
      at: [3.28,13.82],
      deg: 0,
      y: 5.75,
      w: 0.85,
      h: 4.35,
      head: 'pointed',
      lights: [1,5],
      surround: 'none',
      frame: '4a4640'
    },
    {
      t: 'window',
      at: [4.38,13.82],
      deg: 0,
      y: 5.75,
      w: 0.85,
      h: 3.6,
      head: 'pointed',
      lights: [1,5],
      surround: 'none',
      frame: '4a4640'
    },
    {
      t: 'window',
      at: [-3.35,13.780000000000001],
      deg: 0,
      y: 5.75,
      w: 1.1,
      h: 3,
      head: 'pointed',
      lights: [2,4],
      surround: 'none',
      frame: '4a4640'
    },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 2.9,
      h: 3.3,
      d: 0.5,
      rise: 1.5,
      doorW: 1.6,
      doorH: 3,
      head: 'pointed',
      slot: 'wall'
    },
    { t: 'rose', at: [0.7,13.82], deg: 0, y: 4.35, r: 0.42, petals: 4 },
    { t: 'rose', at: [5.9,13.82], deg: 0, y: 4.35, r: 0.42, petals: 4 },
    { t: 'door', at: [-3.35,13.76], deg: 0, w: 1.3, h: 2.8, head: 'pointed', surround: 'none' },
    { t: 'boxes', slot: 'paint', color: '2c4f8f', at: [[1,1.5,13.940000000000001,0.72,4,0.05]] },
    {
      t: 'sign',
      text: 'M\nU\nS\nE\nU\nM',
      at: [1,13.98],
      deg: 0,
      y: 1.72,
      h: 0.4166666666666667,
      w: 0.5,
      color: 'f3f4f6'
    },
    { t: 'boxes', slot: 'paint', color: '2c4f8f', at: [[5.6,1.5,13.940000000000001,0.72,4,0.05]] },
    {
      t: 'sign',
      text: 'G\nA\nL\nL\nE\nR\nY',
      at: [5.6,13.98],
      deg: 0,
      y: 1.72,
      h: 0.35714285714285715,
      w: 0.5,
      color: 'f3f4f6'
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

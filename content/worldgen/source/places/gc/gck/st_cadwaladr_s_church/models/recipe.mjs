// St Cadwaladr's Church: St Cadwaladr’s Church at Llangadwaladr on Anglesey: a long low medieval church of gray rubble stone under slate, with a bellcote of three openings on the west gable, a gabled south porch and the Bodowen chapel with its large traceried window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_cadwaladr_s_church',
  title: 'St Cadwaladr\'s Church',
  anchor: [-4.42096,53.19590898],
  heading: 63.43494882,
  description: 'St Cadwaladr’s Church at Llangadwaladr on Anglesey: a long low medieval church of gray rubble stone under slate, with a bellcote of three openings on the west gable, a gabled south porch and the Bodowen chapel with its large traceried window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  stack: false,
  tone: { wall: '908d7d', trim: 'b4ae9b', roof: '6a6672', base: '7a776a', glass: '2b343c', door: 'd8d8d0' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-3.35,10.65],[3.6,10.5],[3.6,-3.3],[-3.35,-3.3]] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 41, over: 0.2, verge: 'coped', cap: '57545e' }
    },
    {
      of: { ring: [[-3.35,-3.2],[3.55,-3.2],[3.55,-11.1],[-3.35,-11.1]] },
      h: 3.75,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 41, over: 0.2, verge: 'coped', cap: '57545e' },
      y: 0.02
    },
    {
      of: { ring: [[3.45,-3.6],[8.2,-3.6],[8.15,-11],[3.45,-11]] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 41, over: 0.2, verge: 'coped', cap: '57545e' },
      y: 0.02
    },
    {
      of: { ring: [[-8.1,-2.9],[-3.3,-2.9],[-3.3,-11.15],[-8.1,-11.1]] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 41, over: 0.2, verge: 'coped', cap: '57545e' },
      y: 0.02
    },
    {
      of: { ring: [[3.5,7.15],[6.3,7.1],[6.2,3.2],[3.5,3.15]] },
      h: 2.45,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 41, over: 0.2, verge: 'coped', cap: '57545e' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [0.12,5.9,10.45], size: [2.4,1.1,0.75], color: '908d7d', deg: 0 },
    { t: 'box', at: [-0.88,7,10.45], size: [0.34,1.35,0.7], color: '908d7d', deg: 0 },
    { t: 'box', at: [0.12,7,10.45], size: [0.34,1.35,0.7], color: '908d7d', deg: 0 },
    { t: 'box', at: [1.12,7,10.45], size: [0.34,1.35,0.7], color: '908d7d', deg: 0 },
    { t: 'box', at: [0.12,8.3,10.45], size: [2.34,0.36,0.72], color: 'b4ae9b', deg: 0, slot: 'trim' },
    { t: 'box', at: [-0.38,8.66,10.45], size: [0.32,1.15,0.66], color: '908d7d', deg: 0 },
    { t: 'box', at: [0.62,8.66,10.45], size: [0.32,1.15,0.66], color: '908d7d', deg: 0 },
    { t: 'box', at: [0.12,9.75,10.45], size: [1.4,0.3,0.7], color: '908d7d', deg: 0 },
    {
      t: 'sheet',
      slot: 'wall',
      color: '908d7d',
      faces: [[[-0.73,10.05,10.069999999999999],[0.97,10.05,10.069999999999999],[0.12,10.95,10.069999999999999]]]
    },
    { t: 'sheet', slot: 'wall', color: '908d7d', faces: [[[-0.73,10.05,10.83],[0.97,10.05,10.83],[0.12,10.95,10.83]]] },
    {
      t: 'rods',
      lines: [[[-0.86,10,10.45],[0.12,11.05,10.45],0.13],[[1.1,10,10.45],[0.12,11.05,10.45],0.13]],
      color: 'b4ae9b',
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [[[0.12,11,10.45],[0.12,11.9,10.45],0.035],[[-0.22999999999999998,11.6,10.45],[0.47,11.6,10.45],0.03]],
      color: '2c2a26',
      slot: 'trim'
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8a5a2a',
      faces: [[[0.06999999999999999,11.75,10.45],[0.52,11.9,10.45],[0.32,12.15,10.45],[0.01999999999999999,11.95,10.45]]],
      near: 2
    },
    {
      t: 'turned',
      at: [-0.38,10.45],
      layers: [[7.55,0.27],[7.67,0.21],[7.95,0.14],[8.01,0.05]],
      color: '3b3a30',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.62,10.45],
      layers: [[7.55,0.27],[7.67,0.21],[7.95,0.14],[8.01,0.05]],
      color: '3b3a30',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.12,10.45],
      layers: [[8.95,0.27],[9.069999999999999,0.21],[9.35,0.14],[9.41,0.05]],
      color: '3b3a30',
      n: 8,
      near: 1
    },
    {
      t: 'door',
      at: [6.32,5.15],
      deg: -90,
      w: 1.35,
      h: 2.55,
      head: 'pointed',
      surround: 'arch',
      lights: [2,3],
      color: 'd8d8d0'
    },
    {
      t: 'window',
      at: [8.22,-7.3],
      deg: -90,
      head: 'pointed',
      surround: 'hood',
      trim: 'b4ae9b',
      frame: 'b4ae9b',
      y: 1.25,
      w: 2.7,
      h: 3.6,
      lights: [5,4]
    },
    {
      t: 'window',
      at: [0.1,-11.14],
      deg: 180,
      head: 'pointed',
      surround: 'hood',
      trim: 'b4ae9b',
      frame: 'b4ae9b',
      y: 1.3,
      w: 2.6,
      h: 3.5,
      lights: [4,4]
    },
    {
      t: 'window',
      at: [-8.14,-7],
      deg: 90,
      head: 'pointed',
      surround: 'hood',
      trim: 'b4ae9b',
      frame: 'b4ae9b',
      y: 1.3,
      w: 1.7,
      h: 2.5,
      lights: [3,3]
    },
    {
      t: 'window',
      at: [0.1,10.66],
      deg: 0,
      head: 'pointed',
      surround: 'hood',
      trim: 'b4ae9b',
      frame: 'b4ae9b',
      y: 1.3,
      w: 1.7,
      h: 2.7,
      lights: [3,3]
    },
    {
      t: 'window',
      at: [3.62,8.9],
      deg: -90,
      y: 1.35,
      w: 1.3,
      h: 1.15,
      head: 'flat',
      surround: 'hood',
      lights: [3,2],
      trim: 'b4ae9b',
      frame: 'b4ae9b'
    },
    {
      t: 'window',
      at: [3.64,1],
      deg: -90,
      y: 1.35,
      w: 1.6,
      h: 1.15,
      head: 'flat',
      surround: 'hood',
      lights: [3,2],
      trim: 'b4ae9b',
      frame: 'b4ae9b'
    },
    {
      t: 'window',
      at: [3.64,-1.9],
      deg: -90,
      y: 1.35,
      w: 1.3,
      h: 1.15,
      head: 'flat',
      surround: 'hood',
      lights: [3,2],
      trim: 'b4ae9b',
      frame: 'b4ae9b'
    },
    {
      t: 'window',
      at: [5.8,-11.04],
      deg: 180,
      y: 1.35,
      w: 1.3,
      h: 1.15,
      head: 'flat',
      surround: 'hood',
      lights: [3,2],
      trim: 'b4ae9b',
      frame: 'b4ae9b'
    },
    {
      t: 'window',
      at: [-3.38,7],
      deg: 90,
      head: 'pointed',
      surround: 'hood',
      trim: 'b4ae9b',
      frame: 'b4ae9b',
      y: 1.2,
      w: 0.9,
      h: 1.7,
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-3.38,2.5],
      deg: 90,
      head: 'pointed',
      surround: 'hood',
      trim: 'b4ae9b',
      frame: 'b4ae9b',
      y: 1.2,
      w: 0.9,
      h: 1.7,
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-3.38,-0.8],
      deg: 90,
      head: 'pointed',
      surround: 'hood',
      trim: 'b4ae9b',
      frame: 'b4ae9b',
      y: 1.2,
      w: 0.9,
      h: 1.7,
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-5.7,-11.17],
      deg: 180,
      head: 'pointed',
      surround: 'hood',
      trim: 'b4ae9b',
      frame: 'b4ae9b',
      y: 1.2,
      w: 1.2,
      h: 2,
      lights: [2,3]
    },
    { t: 'box', at: [8.45,0,-3.85], size: [0.6,3.2,0.55], color: '908d7d', deg: 0 },
    { t: 'box', at: [8.45,3.2,-3.85], size: [0.48,0.45,0.44000000000000006], color: 'b4ae9b', deg: 0, slot: 'trim' },
    {
      t: 'turned',
      at: [8.45,-3.85],
      layers: [[3.6500000000000004,0.17],[4.15,0.12],[4.25,0.22],[4.5,0.03]],
      color: 'b4ae9b',
      n: 6,
      near: 2
    },
    { t: 'box', at: [8.4,0,-10.75], size: [0.6,3.2,0.55], color: '908d7d', deg: 0 },
    { t: 'box', at: [8.4,3.2,-10.75], size: [0.48,0.45,0.44000000000000006], color: 'b4ae9b', deg: 0, slot: 'trim' },
    {
      t: 'turned',
      at: [8.4,-10.75],
      layers: [[3.6500000000000004,0.17],[4.15,0.12],[4.25,0.22],[4.5,0.03]],
      color: 'b4ae9b',
      n: 6,
      near: 2
    },
    { t: 'box', at: [3.6,0,-11.35], size: [0.55,3.2,0.6], color: '908d7d', deg: 0 },
    { t: 'box', at: [3.6,3.2,-11.35], size: [0.44000000000000006,0.45,0.48], color: 'b4ae9b', deg: 0, slot: 'trim' },
    {
      t: 'turned',
      at: [3.6,-11.35],
      layers: [[3.6500000000000004,0.17],[4.15,0.12],[4.25,0.22],[4.5,0.03]],
      color: 'b4ae9b',
      n: 6,
      near: 2
    },
    { t: 'box', at: [-3.4,0,-11.4], size: [0.55,3.2,0.6], color: '908d7d', deg: 0 },
    { t: 'box', at: [-3.4,3.2,-11.4], size: [0.44000000000000006,0.45,0.48], color: 'b4ae9b', deg: 0, slot: 'trim' },
    {
      t: 'turned',
      at: [-3.4,-11.4],
      layers: [[3.6500000000000004,0.17],[4.15,0.12],[4.25,0.22],[4.5,0.03]],
      color: 'b4ae9b',
      n: 6,
      near: 2
    },
    { t: 'box', at: [-8.35,0,-11], size: [0.55,2.7,0.55], color: '908d7d', deg: 0 },
    {
      t: 'box',
      at: [-8.35,2.7,-11],
      size: [0.44000000000000006,0.45,0.44000000000000006],
      color: 'b4ae9b',
      deg: 0,
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [-8.35,-11],
      layers: [[3.1500000000000004,0.17],[3.6500000000000004,0.12],[3.75,0.22],[4,0.03]],
      color: 'b4ae9b',
      n: 6,
      near: 2
    },
    {
      t: 'rods',
      lines: [[[8.15,7.15,-7.3],[8.15,7.9,-7.3],0.08],[[8.15,7.65,-7.55],[8.15,7.65,-7.05],0.07]],
      color: 'b4ae9b',
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [[[0.1,6.65,-11.05],[0.1,7.4,-11.05],0.08],[[-0.15,7.15,-11.05],[0.35,7.15,-11.05],0.07]],
      color: 'b4ae9b',
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [[[6.3,3.6,5.15],[6.3,4.35,5.15],0.08],[[6.3,4.1,4.9],[6.3,4.1,5.4],0.07]],
      color: 'b4ae9b',
      slot: 'trim'
    },
    { t: 'box', at: [12,0,-10.5], size: [1,0.35,1], color: '8a8778', deg: 0 },
    { t: 'box', at: [12,0.35,-10.5], size: [0.2,2.6,0.36], color: '6f6d5e', deg: 0, slot: 'trim' },
    { t: 'box', at: [12,2.35,-10.5], size: [0.2,0.26,0.95], color: '6f6d5e', deg: 0, slot: 'trim' },
    {
      t: 'rods',
      lines: [
        [[12,2.48,-10.16],[12,2.68,-10.22],0.06],
        [[12,2.68,-10.22],[12,2.8,-10.39],0.06],
        [[12,2.8,-10.39],[12,2.8,-10.61],0.06],
        [[12,2.8,-10.61],[12,2.68,-10.78],0.06],
        [[12,2.68,-10.78],[12,2.48,-10.84],0.06],
        [[12,2.48,-10.84],[12,2.28,-10.78],0.06],
        [[12,2.28,-10.78],[12,2.16,-10.61],0.06],
        [[12,2.16,-10.61],[12,2.16,-10.39],0.06],
        [[12,2.16,-10.39],[12,2.28,-10.22],0.06],
        [[12,2.28,-10.22],[12,2.48,-10.16],0.06]
      ],
      color: '6f6d5e',
      slot: 'trim',
      near: 1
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

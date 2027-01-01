// Gordon Highlanders Museum: The Gordon Highlanders Museum in Aberdeen, once the home and studio of the painter Sir George Reid: white harled walls with black timber, slate roofs and tall white chimneys, a slim round turret with a conical cap and a gallery wing with two huge black-framed studio windows under half-timbered gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gordon_highlanders_museum',
  title: 'Gordon Highlanders Museum',
  anchor: [-2.14639117,57.13753654],
  heading: -9.866,
  description: 'The Gordon Highlanders Museum in Aberdeen, once the home and studio of the painter Sir George Reid: white harled walls with black timber, slate roofs and tall white chimneys, a slim round turret with a conical cap and a gallery wing with two huge black-framed studio windows under half-timbered gables.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.6,
    z: -19,
    step: 6,
    nx: 11,
    h: [1.1,1,0.9,0.9,0.8,0.7,0.6,0.6,0.5,0.5,0.4,0.9,0.7,0.7,0.6,0.6,0.5,0.4,0.4,0.3,0.3,0.2,0.6,0.5,0.4,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0,0.4,0.3,0.2,0.1,0,0,0.1,0,0,-0.1,-0.2,0.1,0,0,-0.1,-0.2,-0.1,-0.1,-0.2,-0.2,-0.3,-0.3,-0.1,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.3,-0.4,-0.4,-0.5,-0.5,-0.5,-0.5,-0.6,-0.6,-0.5,-0.6,-0.5,-0.6,-0.6,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.8]
  }
};

const design = {
  front: 2,
  tone: { wall: 'e8e5dc', trim: '242322', roof: '5b5a56', base: 'b9b5aa', glass: '30363c', door: '2a2624', wall2: '6b5344' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'wood_vertical', wall2: 'wood_vertical' },
  masses: [
    {
      of: { rect: [15.75,8.549999999999999,9.899999999999999,11.299999999999999,0] },
      h: 5.8,
      floors: 2,
      face: 'blank',
      faces: {
        "0": { style: 'cottage', bay: 3.4, w: 1.2, h: 0.45, frame: '242322', trim: '242322', glass: '30363c', surround: 'flat' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 36, over: 0.45 }
    },
    {
      of: { rect: [22.95,9.775,4.5,8.95,0] },
      h: 2.9,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'cottage', n: 1, w: 1.2, frame: '242322', trim: '242322', glass: '30363c', surround: 'flat' } },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 46, over: 0.35 }
    },
    {
      of: { rect: [5.9,10.175,9.8,7.95,0] },
      h: 5.9,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1.1, h: 0.42, frame: '242322', trim: '242322', glass: '30363c', surround: 'flat' },
      base: false,
      cornice: 'band',
      corniceColor: 'e8e5dc',
      roof: { type: 'hip', pitch: 34, over: 0.3 }
    },
    {
      of: { rect: [6.1000000000000005,4.575,9.4,3.25,0] },
      h: 2.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 32, down: -90, over: 0.35 }
    },
    {
      of: { rect: [-4.6,-4.25,8.8,14.100000000000001,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'cottage', bay: 4, w: 1.2, frame: '242322', trim: '242322', glass: '30363c', surround: 'flat' } },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.4, verge: 'board', trim: '242322', gableColor: '6b5344' }
    },
    {
      of: { rect: [-10.25,8.45,22.5,11.3,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 1.3, h: 0.4, frame: '242322', trim: '242322', glass: '30363c', surround: 'flat' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.4, verge: 'board', trim: '242322', gableColor: 'e8e5dc' }
    },
    {
      of: { rect: [-15.225,-4.050000000000001,12.45,13.7,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 1.3, h: 0.4, frame: '242322', trim: '242322', glass: '30363c', surround: 'flat' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [-19.549999999999997,-12.575,10.7,3.450000000000001,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.4, h: 0.5, frame: '242322', trim: '242322', glass: '30363c', surround: 'flat' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [17.5,3.9,2.82], size: [1.5,2.1,0.16], color: '242322', deg: 0 },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 3.2,
      y: 4,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '242322',
      trim: '242322',
      glass: '30363c',
      d: 0.16
    },
    { t: 'gable', mass: 0, edge: 2, x: 3.2, w: 1.9, h: 0.25, rise: 1, out: 0.3, color: '242322', slot: 'trim' },
    { t: 'box', at: [13.1,2.9,2.55], size: [2.3,3.1,0.8], color: '242322', deg: 0 },
    { t: 'box', at: [13.1,3.75,2.11], size: [1.95,2.1,0.1], color: '30363c', deg: 0, slot: 'glass', bars: false },
    {
      t: 'box',
      at: [11.969999999999999,3.75,2.55],
      size: [0.1,2.1,0.5],
      color: '30363c',
      deg: 0,
      slot: 'glass',
      bars: false
    },
    { t: 'box', at: [14.23,3.75,2.55], size: [0.1,2.1,0.5], color: '30363c', deg: 0, slot: 'glass', bars: false },
    {
      t: 'rods',
      color: 'd8d4ca',
      lines: [
        [[12.77,3.75,2.03],[12.77,5.85,2.03],0.035],
        [[13.43,3.75,2.03],[13.43,5.85,2.03],0.035],
        [[12.149999999999999,4.45,2.03],[14.049999999999999,4.45,2.03],0.035],
        [[12.149999999999999,5.15,2.03],[14.049999999999999,5.15,2.03],0.035]
      ],
      near: 2
    },
    { t: 'gable', mass: 0, edge: 2, x: 7.6, w: 2.7, h: 0.22, rise: 1.35, out: 0.85, color: 'e8e5dc' },
    {
      t: 'rods',
      color: '242322',
      lines: [
        [[11.7,6.05,2.02],[13.1,7.45,2.02],0.09],
        [[14.5,6.05,2.02],[13.1,7.45,2.02],0.09],
        [[11.899999999999999,6.1,2.02],[14.299999999999999,6.1,2.02],0.08],
        [[13.1,6.1,2.02],[13.1,7.4,2.02],0.06],
        [[12.5,6.1,2.02],[12.5,6.8,2.02],0.05],
        [[13.7,6.1,2.02],[13.7,6.8,2.02],0.05]
      ],
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 1.9,
      y: 1.2,
      w: 0.85,
      h: 1.35,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: '242322',
      trim: '242322',
      glass: '30363c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4.7,
      y: 1.2,
      w: 0.85,
      h: 1.35,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: '242322',
      trim: '242322',
      glass: '30363c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 8.7,
      y: 1.2,
      w: 0.85,
      h: 1.35,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: '242322',
      trim: '242322',
      glass: '30363c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 2,
      y: 3.9,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: '242322',
      trim: '242322',
      glass: '30363c'
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 7.6,
      y: 3.9,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: '242322',
      trim: '242322',
      glass: '30363c'
    },
    {
      t: 'window',
      mass: 3,
      edge: 2,
      x: 2.2,
      y: 1,
      w: 0.8,
      h: 0.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,1],
      frame: '242322',
      trim: '242322',
      glass: '30363c'
    },
    {
      t: 'window',
      mass: 3,
      edge: 2,
      x: 6.9,
      y: 1,
      w: 0.8,
      h: 0.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,1],
      frame: '242322',
      trim: '242322',
      glass: '30363c'
    },
    {
      t: 'rods',
      color: '1b1b1b',
      lines: [
        [[20.55,0,2.8],[20.55,5.7,2.8],0.06],
        [[15.2,1,2.8],[15.2,5.7,2.8],0.06],
        [[11.1,0,2.8],[11.1,5.7,2.8],0.06],
        [[8.6,3.8,6.08],[8.6,5.8,6.08],0.06],
        [[-0.05,0,-4.1],[-0.05,4,-4.1],0.06],
        [[-0.05,0,-11.1],[-0.05,4,-11.1],0.06]
      ],
      near: 1
    },
    {
      t: 'window',
      mass: 1,
      edge: 2,
      x: 2.6,
      y: 1,
      w: 1.2,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: '242322',
      trim: '242322',
      glass: '30363c'
    },
    { t: 'relief', mass: 1, edge: 2, x: 1.1, w: 1.5, y: 1.3, h: 1.3, d: 0.08, slot: 'wall', color: 'e8e5dc' },
    {
      t: 'sheet',
      color: '4f6f96',
      slot: 'trim',
      near: 1,
      faces: [
        [[24.05,1.95,5.16],[24.00980762113533,2.1,5.16],[23.9,2.2098076211353317,5.16],[23.75,2.25,5.16],[23.6,2.2098076211353317,5.16],[23.49019237886467,2.1,5.16],[23.45,1.95,5.16],[23.49019237886467,1.7999999999999998,5.16],[23.6,1.6901923788646684,5.16],[23.75,1.65,5.16],[23.9,1.6901923788646684,5.16],[24.00980762113533,1.7999999999999998,5.16]]
      ]
    },
    { t: 'box', at: [21.3,0,4.75], size: [1.3,2.3,1.1], color: '242322', deg: 0 },
    { t: 'box', at: [21.3,1,4.17], size: [1.05,1.1,0.08], color: 'dfe3e2', deg: 0, slot: 'glass' },
    {
      t: 'chimneys',
      at: [[24.6,9.8,7.2,0.9,1.3],[20,5.2,9.6,0.9,1.2],[10.7,8.4,9.2,1.1,0.9],[-1.4,8.5,8,1,1.5],[-15,8.4,7.9,1,1.5],[-4.6,-3,7.1,1,0.8]],
      color: 'e8e5dc',
      trim: 'cfcac0',
      pots: 2
    },
    { t: 'chimneys', from: 0, at: [[5.3,6.25,9.4,1.5,0.95]], color: 'e8e5dc', trim: 'cfcac0', pots: 3 },
    { t: 'box', at: [-4.6,0,-11.36], size: [8.7,3.95,0.16], color: '6b5344', deg: 0, slot: 'wall2' },
    { t: 'box', at: [-3.4,0.1,-11.5], size: [1.4,2.3,0.16], color: '2a2624', deg: 0 },
    { t: 'turned', at: [0.75,2.35], color: 'e8e5dc', layers: [[0,1.12],[6.1,1.08]] },
    {
      t: 'turned',
      at: [0.75,2.35],
      color: '3b3a38',
      slot: 'trim',
      layers: [[5.45,1.1],[5.45,1.13],[5.8,1.13],[5.8,1.1]],
      near: 1
    },
    { t: 'turned', at: [0.75,2.35], slot: 'roof', color: '5b5a56', layers: [[6.08,1.42],[7.75,0.05]] },
    { t: 'finial', at: [0.75,2.35], y: 7.7, h: 0.6, kind: 'ball', color: '6f6d68' },
    { t: 'box', at: [1.52,1.2,1.56], size: [0.32,0.85,0.08], color: '30363c', deg: 135, slot: 'glass', bars: false },
    { t: 'box', at: [1.52,3.4,1.56], size: [0.32,0.85,0.08], color: '30363c', deg: 135, slot: 'glass', bars: false },
    { t: 'box', at: [0.05,0,1.15], size: [0.8,4.1,2.8], color: 'e8e5dc', deg: 0, slot: 'wall' },
    { t: 'box', at: [0.47,0.8,1.15], size: [0.06,3.2,2.3], color: '30363c', deg: 0, slot: 'glass', bars: false },
    {
      t: 'rods',
      color: '242322',
      lines: [
        [[0.54,0.8,0],[0.54,4,0],0.09],
        [[0.54,0.8,0.575],[0.54,4,0.575],0.045],
        [[0.54,0.8,1.15],[0.54,4,1.15],0.045],
        [[0.54,0.8,1.7249999999999999],[0.54,4,1.7249999999999999],0.045],
        [[0.54,0.8,2.3],[0.54,4,2.3],0.09],
        [[0.54,0.8,0],[0.54,0.8,2.3],0.09],
        [[0.54,1.6,0],[0.54,1.6,2.3],0.04],
        [[0.54,2.4000000000000004,0],[0.54,2.4000000000000004,2.3],0.04],
        [[0.54,3.2,0],[0.54,3.2,2.3],0.04],
        [[0.54,4,0],[0.54,4,2.3],0.09]
      ]
    },
    { t: 'sheet', color: 'e8e5dc', slot: 'wall', faces: [[[0.44,4,-0.25],[0.44,4,2.55],[0.44,5.35,1.15]]] },
    {
      t: 'rods',
      color: '242322',
      lines: [
        [[0.52,4.02,-0.5],[0.52,5.47,1.15],0.11],
        [[0.52,4.02,2.8],[0.52,5.47,1.15],0.11],
        [[0.52,4.05,-0.3],[0.52,4.05,2.5999999999999996],0.09],
        [[0.52,4,1.15],[0.52,5.35,1.15],0.07],
        [[0.52,4,0.575],[0.52,4.675,0.575],0.06],
        [[0.52,4,1.7249999999999999],[0.52,4.675,1.7249999999999999],0.06]
      ]
    },
    {
      t: 'sheet',
      color: '5b5a56',
      faces: [
        [[0.72,3.85,-0.6],[0.72,5.51,1.15],[-4.4,5.51,1.15],[-1.1,3.85,-0.6]],
        [[0.72,5.51,1.15],[0.72,3.85,2.9],[-1.1,3.85,2.9],[-4.4,5.51,1.15]]
      ]
    },
    { t: 'box', at: [0.05,0,-6.3], size: [0.8,4.35,4], color: 'e8e5dc', deg: 0, slot: 'wall' },
    { t: 'box', at: [0.47,0.8,-6.3], size: [0.06,3.45,3.5], color: '30363c', deg: 0, slot: 'glass', bars: false },
    {
      t: 'rods',
      color: '242322',
      lines: [
        [[0.54,0.8,-8.05],[0.54,4.25,-8.05],0.09],
        [[0.54,0.8,-7.175000000000001],[0.54,4.25,-7.175000000000001],0.045],
        [[0.54,0.8,-6.300000000000001],[0.54,4.25,-6.300000000000001],0.045],
        [[0.54,0.8,-5.425000000000001],[0.54,4.25,-5.425000000000001],0.045],
        [[0.54,0.8,-4.550000000000001],[0.54,4.25,-4.550000000000001],0.09],
        [[0.54,0.8,-8.05],[0.54,0.8,-4.55],0.09],
        [[0.54,1.6625,-8.05],[0.54,1.6625,-4.55],0.04],
        [[0.54,2.5250000000000004,-8.05],[0.54,2.5250000000000004,-4.55],0.04],
        [[0.54,3.3875,-8.05],[0.54,3.3875,-4.55],0.04],
        [[0.54,4.25,-8.05],[0.54,4.25,-4.55],0.09]
      ]
    },
    { t: 'sheet', color: 'e8e5dc', slot: 'wall', faces: [[[0.44,4.25,-8.3],[0.44,4.25,-4.3],[0.44,6.05,-6.3]]] },
    {
      t: 'rods',
      color: '242322',
      lines: [
        [[0.52,4.27,-8.55],[0.52,6.17,-6.3],0.11],
        [[0.52,4.27,-4.05],[0.52,6.17,-6.3],0.11],
        [[0.52,4.3,-8.350000000000001],[0.52,4.3,-4.25],0.09],
        [[0.52,4.25,-6.3],[0.52,6.05,-6.3],0.07],
        [[0.52,4.25,-7.175],[0.52,5.15,-7.175],0.06],
        [[0.52,4.25,-5.425],[0.52,5.15,-5.425],0.06]
      ]
    },
    {
      t: 'sheet',
      color: '5b5a56',
      faces: [
        [[0.72,4.1,-8.65],[0.72,6.21,-6.3],[-4.4,6.21,-6.3],[-1.1,4.1,-8.65]],
        [[0.72,6.21,-6.3],[0.72,4.1,-3.9499999999999997],[-1.1,4.1,-3.9499999999999997],[-4.4,6.21,-6.3]]
      ]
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

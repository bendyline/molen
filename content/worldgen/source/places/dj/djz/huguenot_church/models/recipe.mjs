// Huguenot Church: Huguenot Church on Church Street in Charleston: a Gothic Revival church in pale pink stucco, the gabled front divided by buttresses with tall white pinnacles, three tall pointed windows with dark hood moulds over a pointed doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'huguenot_church',
  title: 'Huguenot Church',
  anchor: [-79.92911488,32.77820305],
  heading: 87.3974378,
  description: 'Huguenot Church on Church Street in Charleston: a Gothic Revival church in pale pink stucco, the gabled front divided by buttresses with tall white pinnacles, three tall pointed windows with dark hood moulds over a pointed doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cdb0a4', roof: '514b4a', trim: 'ddd4cc', base: '9a8a80', glass: '6a7268', door: '4a2a24' },
  mat: { wall: 'stucco', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,2,12.8,21.4,0] },
      h: 10,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 1.7, h: 6, sillAt: 0.2, frame: 'd9d6cc', lights: [3,6] },
      faces: { "0": 'blank' },
      base: { h: 0.6, out: 0.12 },
      cornice: 'simple',
      corniceColor: 'ddd4cc',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.25, gableColor: 'cdb0a4', verge: 'coped' }
    },
    {
      of: { rect: [-0.6,-10.8,6.5,4.3,0] },
      y: 0.02,
      h: 7.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.4, gableColor: 'cdb0a4' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.4, head: 'pointed', surround: 'arch', steps: 3 },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.5,
      y: 5.6,
      w: 2.6,
      h: 5.6,
      head: 'pointed',
      frame: 'd9d6cc',
      lights: [3,5],
      surround: 'hood'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.16,
      y: 1.6,
      w: 1.8,
      h: 6.4,
      head: 'pointed',
      frame: 'd9d6cc',
      lights: [2,6],
      surround: 'hood'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.84,
      y: 1.6,
      w: 1.8,
      h: 6.4,
      head: 'pointed',
      frame: 'd9d6cc',
      lights: [2,6],
      surround: 'hood'
    },
    {
      t: 'rods',
      lines: [
        [[-1.5,9.4,12.819999999999999],[0,11.649999999999999,12.819999999999999],0.09],
        [[0,11.649999999999999,12.819999999999999],[1.5,9.4,12.819999999999999],0.09],
        [[0,11.649999999999999,12.819999999999999],[0,12.299999999999999,12.819999999999999],0.07]
      ],
      color: '33323a'
    },
    {
      t: 'turned',
      at: [0,12.819999999999999],
      layers: [[12.149999999999999,0.06],[12.399999999999999,0.24],[12.649999999999999,0.04]],
      color: '33323a',
      n: 4,
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[-5.449999999999999,6.6,12.819999999999999],[-4.35,8.45,12.819999999999999],0.09],
        [[-4.35,8.45,12.819999999999999],[-3.2499999999999996,6.6,12.819999999999999],0.09],
        [[-4.35,8.45,12.819999999999999],[-4.35,9.1,12.819999999999999],0.07]
      ],
      color: '33323a'
    },
    {
      t: 'turned',
      at: [-4.35,12.819999999999999],
      layers: [[8.95,0.06],[9.2,0.24],[9.45,0.04]],
      color: '33323a',
      n: 4,
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[3.2499999999999996,6.6,12.819999999999999],[4.35,8.45,12.819999999999999],0.09],
        [[4.35,8.45,12.819999999999999],[5.449999999999999,6.6,12.819999999999999],0.09],
        [[4.35,8.45,12.819999999999999],[4.35,9.1,12.819999999999999],0.07]
      ],
      color: '33323a'
    },
    {
      t: 'turned',
      at: [4.35,12.819999999999999],
      layers: [[8.95,0.06],[9.2,0.24],[9.45,0.04]],
      color: '33323a',
      n: 4,
      near: 2
    },
    { t: 'box', at: [-2.3,0,12.95], size: [0.65,12.6,0.65], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [-2.3,12.95,0.52,0.52,0] },
      y: 12.6,
      h: 3.200000000000001,
      inset: 0.24700000000000003,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [-2.3,12.95],
      layers: [[15.600000000000001,0.05],[15.9,0.22],[16.25,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [2.3,0,12.95], size: [0.65,12.6,0.65], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [2.3,12.95,0.52,0.52,0] },
      y: 12.6,
      h: 3.200000000000001,
      inset: 0.24700000000000003,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [2.3,12.95],
      layers: [[15.600000000000001,0.05],[15.9,0.22],[16.25,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-6.3,0,12.85], size: [0.8,10.8,0.8], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [-6.3,12.85,0.6400000000000001,0.6400000000000001,0] },
      y: 10.8,
      h: 3.3999999999999986,
      inset: 0.30400000000000005,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [-6.3,12.85],
      layers: [[14,0.05],[14.299999999999999,0.22],[14.649999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [6.3,0,12.85], size: [0.8,10.8,0.8], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [6.3,12.85,0.6400000000000001,0.6400000000000001,0] },
      y: 10.8,
      h: 3.3999999999999986,
      inset: 0.30400000000000005,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [6.3,12.85],
      layers: [[14,0.05],[14.299999999999999,0.22],[14.649999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-6.45,0,8], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [-6.45,8,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [-6.45,8],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-6.45,0,3.6], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [-6.45,3.6,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [-6.45,3.6],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-6.45,0,-0.8], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [-6.45,-0.8,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [-6.45,-0.8],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-6.45,0,-5.2], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [-6.45,-5.2,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [-6.45,-5.2],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-6.45,0,-8.5], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [-6.45,-8.5,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [-6.45,-8.5],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [6.45,0,8], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [6.45,8,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [6.45,8],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [6.45,0,3.6], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [6.45,3.6,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [6.45,3.6],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [6.45,0,-0.8], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [6.45,-0.8,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [6.45,-0.8],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [6.45,0,-5.2], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [6.45,-5.2,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [6.45,-5.2],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [6.45,0,-8.5], size: [0.6,10.3,0.6], color: 'ddd4cc' },
    {
      t: 'prism',
      of: { rect: [6.45,-8.5,0.48,0.48,0] },
      y: 10.3,
      h: 2.299999999999999,
      inset: 0.22799999999999998,
      color: 'ddd4cc'
    },
    {
      t: 'turned',
      at: [6.45,-8.5],
      layers: [[12.4,0.05],[12.7,0.22],[13.049999999999999,0.03]],
      color: '33323a',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [0,12.7], layers: [[14.2,0.1],[14.8,0.3],[15.5,0.04]], color: '33323a', n: 4 }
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

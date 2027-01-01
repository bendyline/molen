// London Library: The London Library: its narrow Portland stone front of the 1890s on St James's Square with tall gridded windows under a small pediment, the taller red brick book stacks with round windows behind, and the newer brown brick wing with dark-framed windows on Mason's Yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'london_library',
  title: 'London Library',
  anchor: [-0.13703563,51.50737021],
  heading: -27.378,
  description: 'The London Library: its narrow Portland stone front of the 1890s on St James\'s Square with tall gridded windows under a small pediment, the taller red brick book stacks with round windows behind, and the newer brown brick wing with dark-framed windows on Mason\'s Yard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '9a5640', wall2: 'beb4a0', roof: '5e6468', base: '6e625a', trim: 'c8bfac', glass: '2c383e', door: '7a2a22' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [30.65,11.35,2.099999999999998,10.7,0] },
      h: 20,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [20.85,11.35,17.7,10.7,0] },
      h: 18,
      floors: 5,
      face: { style: 'georgian', bay: 3.4, w: 1.4 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, over: 0.1 },
      y: 0.02
    },
    {
      of: { rect: [1.5999999999999996,4.6499999999999995,28,24.5,0] },
      h: 21,
      floors: 7,
      face: { style: 'mill', bay: 2.6, w: 1.4, h: 0.55, lights: [2,3] },
      cornice: 'band',
      corniceColor: 'dcd8cc',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.03
    },
    {
      of: { rect: [-0.10000000000000009,-3.2,15.8,12.4,0] },
      h: 25.5,
      floors: 8,
      face: { style: 'mill', bay: 2.6, w: 1.4, h: 0.55, lights: [2,3], rows: { "7": 'blank' } },
      courses: [7],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.04
    },
    {
      of: { rect: [19.75,0.30000000000000027,8.299999999999999,11.8,0] },
      h: 17,
      floors: 5,
      face: { style: 'georgian', bay: 3, w: 1.3 },
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.05
    },
    {
      of: { rect: [-3.9000000000000004,-13.15,24.2,7.699999999999999,0] },
      h: 13,
      floors: [4,3,3,3],
      face: {
        style: 'modern',
        bay: 3.4,
        w: 1.7,
        h: 0.66,
        lights: [2,2],
        frame: '2a2c2e',
        trim: '2a2c2e',
        rows: { "0": 'blank' }
      },
      color: '72564a',
      roof: { type: 'mansard', lower: 1.4, lowerRise: 3, upper: 8 },
      y: 0.06
    },
    {
      of: { rect: [-21.9,14.75,19.2,4.299999999999999,0] },
      h: 14,
      floors: 4,
      face: { style: 'georgian', bay: 3.2, w: 1.3 },
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.07
    }
  ],
  parts: [
    { t: 'door', at: [31.759999999999998,14.3], deg: -90, w: 1.6, h: 3.4, head: 'round', hood: true, color: '7a2a22' },
    {
      t: 'window',
      at: [31.75,11.3],
      deg: -90,
      y: 1.2,
      w: 2.2,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,8],
      deg: -90,
      y: 1.2,
      w: 1.4,
      h: 2.8,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,11.3],
      deg: -90,
      y: 5.4,
      w: 2.8,
      h: 4,
      head: 'round',
      surround: 'arch',
      lights: [4,5],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,14.6],
      deg: -90,
      y: 5.6,
      w: 1.4,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,8],
      deg: -90,
      y: 5.6,
      w: 1.4,
      h: 2.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,11.3],
      deg: -90,
      y: 10.6,
      w: 3.6,
      h: 3.4,
      head: 'flat',
      surround: 'flat',
      lights: [6,4],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,14.7],
      deg: -90,
      y: 10.6,
      w: 1.2,
      h: 3,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,7.9],
      deg: -90,
      y: 10.6,
      w: 1.2,
      h: 3,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,11.3],
      deg: -90,
      y: 14.6,
      w: 3.6,
      h: 3.4,
      head: 'flat',
      surround: 'flat',
      lights: [6,4],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,14.7],
      deg: -90,
      y: 14.6,
      w: 1.2,
      h: 3,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    {
      t: 'window',
      at: [31.75,7.9],
      deg: -90,
      y: 14.6,
      w: 1.2,
      h: 3,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'dcd8cc',
      trim: 'cfc6b2'
    },
    { t: 'box', at: [31.86,4.7,11.3], size: [0.34,0.35,10.7], color: 'cfc6b2' },
    { t: 'box', at: [31.86,9.9,11.3], size: [0.34,0.35,10.7], color: 'cfc6b2' },
    { t: 'box', at: [31.86,18.6,11.3], size: [0.34,0.35,10.7], color: 'cfc6b2' },
    {
      t: 'sheet',
      color: 'beb4a0',
      faces: [[[31.8,20.7,8.2],[31.8,20.7,14.4],[31.8,22.7,11.3]],[[31.8,22.7,11.3],[31.8,20.7,14.4],[31.8,20.7,8.2]]]
    },
    {
      t: 'rods',
      lines: [[[31.9,20.8,8],[31.9,22.85,11.3],0.18],[[31.9,22.85,11.3],[31.9,20.8,14.6],0.18]],
      color: 'cfc6b2'
    },
    {
      t: 'rods',
      lines: [
        [[32.7,0,6.2],[32.7,1.2,6.2],0.025],
        [[32.7,0,6.6375],[32.7,1.2,6.6375],0.025],
        [[32.7,0,7.075],[32.7,1.2,7.075],0.025],
        [[32.7,0,7.5125],[32.7,1.2,7.5125],0.025],
        [[32.7,0,7.95],[32.7,1.2,7.95],0.025],
        [[32.7,0,8.3875],[32.7,1.2,8.3875],0.025],
        [[32.7,0,8.825],[32.7,1.2,8.825],0.025],
        [[32.7,0,9.2625],[32.7,1.2,9.2625],0.025],
        [[32.7,0,9.7],[32.7,1.2,9.7],0.025],
        [[32.7,0,10.1375],[32.7,1.2,10.1375],0.025],
        [[32.7,0,10.575],[32.7,1.2,10.575],0.025],
        [[32.7,0,11.0125],[32.7,1.2,11.0125],0.025],
        [[32.7,0,11.45],[32.7,1.2,11.45],0.025],
        [[32.7,0,11.8875],[32.7,1.2,11.8875],0.025],
        [[32.7,0,12.325],[32.7,1.2,12.325],0.025],
        [[32.7,0,12.7625],[32.7,1.2,12.7625],0.025],
        [[32.7,0,13.2],[32.7,1.2,13.2],0.025],
        [[32.7,1.2,6.2],[32.7,1.2,13.2],0.05]
      ],
      color: '1e2022',
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[32.7,0,15.4],[32.7,1.2,15.4],0.025],
        [[32.7,0,15.95],[32.7,1.2,15.95],0.025],
        [[32.7,0,16.5],[32.7,1.2,16.5],0.025],
        [[32.7,1.2,15.4],[32.7,1.2,16.5],0.05]
      ],
      color: '1e2022',
      near: 2
    },
    { t: 'rods', lines: [[[31.7,25,11.3],[31.7,31,11.3],0.08]], color: 'dcd8cc' },
    { t: 'rods', lines: [[[-6,23.4,-9.42],[-6,23.4,-9.5],0.85]], color: 'dcd8cc' },
    { t: 'rods', lines: [[[-6,23.4,-9.48],[-6,23.4,-9.56],0.65]], color: '2c383e' },
    { t: 'rods', lines: [[[-3.4,23.4,-9.42],[-3.4,23.4,-9.5],0.85]], color: 'dcd8cc' },
    { t: 'rods', lines: [[[-3.4,23.4,-9.48],[-3.4,23.4,-9.56],0.65]], color: '2c383e' },
    { t: 'rods', lines: [[[-0.8,23.4,-9.42],[-0.8,23.4,-9.5],0.85]], color: 'dcd8cc' },
    { t: 'rods', lines: [[[-0.8,23.4,-9.48],[-0.8,23.4,-9.56],0.65]], color: '2c383e' },
    { t: 'rods', lines: [[[1.8,23.4,-9.42],[1.8,23.4,-9.5],0.85]], color: 'dcd8cc' },
    { t: 'rods', lines: [[[1.8,23.4,-9.48],[1.8,23.4,-9.56],0.65]], color: '2c383e' },
    { t: 'rods', lines: [[[4.4,23.4,-9.42],[4.4,23.4,-9.5],0.85]], color: 'dcd8cc' },
    { t: 'rods', lines: [[[4.4,23.4,-9.48],[4.4,23.4,-9.56],0.65]], color: '2c383e' },
    { t: 'box', at: [-3.9,0,-17.05], size: [24,3.6,0.14], color: '26282a' },
    { t: 'door', at: [-9,-17.14], deg: 180, w: 2.4, h: 2.8, lights: [3,1] }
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

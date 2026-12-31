// Mount Stewart: Mount Stewart near Newtownards: the long two-storey neoclassical house of grey stone, white sash windows, a balustraded roofline with urns, a pediment in the middle of the garden front, two bowed bays and an Ionic porch on the entrance side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_stewart',
  title: 'Mount Stewart',
  anchor: [-5.60181547,54.55155618],
  heading: 28.61,
  description: 'Mount Stewart near Newtownards: the long two-storey neoclassical house of grey stone, white sash windows, a balustraded roofline with urns, a pediment in the middle of the garden front, two bowed bays and an Ionic porch on the entrance side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '9d968a', trim: 'd2ccbd', roof: '5b616b', base: '87807a', glass: '34424c', door: '2c3430' },
  mat: { wall: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: {
        ring: [[10.1,-7.7],[10,-14.3],[-18.2,-14.7],[-31.3,-15.1],[-59.5,-15.5],[-59.8,16.5],[-58.7,17.8],[-56.8,18.8],[-54.2,18.7],[-52.1,18],[-50.4,16.4],[-50.3,14.8],[-31.3,14.9],[-31.3,21],[-18.4,21.1],[-18.4,14.6],[0.9,14.7],[0.8,16.3],[2.2,17.7],[4.3,18.7],[6.9,18.7],[8.9,17.6],[10.2,16.1],[10.2,12.6]]
      },
      h: 10.6,
      floors: [5.4,5.2],
      face: {
        style: 'georgian',
        bay: 3.9,
        w: 1.5,
        h: 0.66,
        sillAt: 0.16,
        lights: [3,5],
        frame: 'f4f2ec',
        surround: 'flat',
        trim: 'cbc4b4'
      },
      base: { h: 0.7, out: 0.12 },
      courses: true,
      quoins: 'cbc4b4',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: {
        ring: [[10.2,-7.7],[11.7,-7.6],[13,-8.8],[32.5,-8.8],[35.1,-6.2],[35.1,3.5],[42.2,3.6],[42.3,-0.2],[59.7,-0.2],[59.6,11.9],[29.4,11.8],[29.4,13.3],[21.8,13.2],[21.9,12.5],[10.2,12.6]]
      },
      y: 0.02,
      h: 9,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.3,
        h: 0.66,
        sillAt: 0.16,
        lights: [3,5],
        frame: 'f4f2ec',
        surround: 'flat',
        trim: 'cbc4b4'
      },
      base: { h: 0.7, out: 0.12 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-25,-1,54,17,0] },
      y: 10.55,
      h: 0.3,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 10.9, d: -0.2 },
    { t: 'box', at: [-24.85,10.55,20.95], size: [13.4,0.5,0.55], color: 'd2ccbd' },
    { t: 'sheet', color: 'bdb6a7', faces: [[[-31.3,11.05,21.15],[-18.4,11.05,21.15],[-24.85,13.9,21.15]]] },
    {
      t: 'rods',
      color: 'd8d2c3',
      lines: [[[-31.4,11.1,21.2],[-24.85,14,21.2],0.2],[[-24.85,14,21.2],[-18.3,11.1,21.2],0.2]]
    },
    {
      t: 'sculpt',
      at: [-24.85,21.2],
      y: 11.4,
      h: 1.5,
      color: 'd8d2c3',
      near: 1,
      shapes: [
        { ball: [0,0.8,0], r: [0.55,0.7,0.12] },
        { ball: [-1.2,0.45,0], r: [0.9,0.25,0.1] },
        { ball: [1.2,0.45,0], r: [0.9,0.25,0.1] }
      ]
    },
    { t: 'box', at: [-30.8,0.7,21.1], size: [0.7,9.9,0.2], color: 'cbc4b4' },
    { t: 'box', at: [-27,0.7,21.1], size: [0.7,9.9,0.2], color: 'cbc4b4' },
    { t: 'box', at: [-22.7,0.7,21.1], size: [0.7,9.9,0.2], color: 'cbc4b4' },
    { t: 'box', at: [-18.9,0.7,21.1], size: [0.7,9.9,0.2], color: 'cbc4b4' },
    { t: 'door', mass: 0, edge: 12, u: 0.5, w: 2, h: 3.4, hood: 'pediment' },
    { t: 'turned', at: [-59,16], layers: [[11.6,0.18],[12,0.45],[12.5,0.1]], color: 'd2ccbd' },
    { t: 'turned', at: [-31.3,21], layers: [[11.6,0.18],[12,0.45],[12.5,0.1]], color: 'd2ccbd' },
    { t: 'turned', at: [-24.85,21], layers: [[14.1,0.18],[14.5,0.45],[15,0.1]], color: 'd2ccbd' },
    { t: 'turned', at: [-18.4,21], layers: [[11.6,0.18],[12,0.45],[12.5,0.1]], color: 'd2ccbd' },
    { t: 'turned', at: [10,12], layers: [[11.6,0.18],[12,0.45],[12.5,0.1]], color: 'd2ccbd' },
    { t: 'portico', mass: 0, edge: 2, w: 13, depth: 5.8, h: 8, n: 4, r: 0.48, order: 'ionic', ped: 0 },
    { t: 'door', mass: 0, edge: 2, w: 2.2, h: 3.8 },
    {
      t: 'chimneys',
      at: [[-52,0,15.5,2.4,1],[-42,-3,15.5,2.4,1],[-31,2,16,2.4,1],[-18,2,16,2.4,1],[-7,-3,15.5,2.4,1],[3,0,15.5,2.4,1],[30,2,12.5,2,1],[50,5,12.5,2,1]],
      pots: true,
      color: 'a29b8e'
    },
    { t: 'ivy', mass: 0, edge: 12, u: 0.3, w: 7, h: 6.5, color: '4f6a3a', seed: 3 },
    { t: 'ivy', mass: 0, edge: 16, u: 0.65, w: 6, h: 5, color: '54703e', seed: 5 }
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

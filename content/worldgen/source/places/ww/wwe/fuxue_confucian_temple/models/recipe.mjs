// Fuxue Confucian Temple: Dacheng Hall of the Jinan Confucian temple: a long hall under one broad yellow glazed hip roof with upturned corners, red columns and lattice doors on a low stone terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fuxue_confucian_temple',
  title: 'Fuxue Confucian Temple',
  anchor: [117.017016,36.67058297],
  heading: -16.14433878,
  description: 'Dacheng Hall of the Jinan Confucian temple: a long hall under one broad yellow glazed hip roof with upturned corners, red columns and lattice doors on a low stone terrace.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-20.07,9.37],[20.09,9.28],[20.09,-9.67],[-20.07,-9.58]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '9a2c20', trim: 'c4bcb0', roof: 'cf8b30', base: 'ada59a', glass: '42140e', door: '7a2016' },
  mat: { wall: 'plaster_lime', trim: 'stone_limestone', roof: 'tile_glazed', base: 'stone_ashlar' },
  eastern: 'cn',
  masses: [
    {
      of: 'plan',
      h: 1.3,
      slot: 'base',
      color: 'ada59a',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-1,36,12.6,0] },
      y: 1.24,
      h: 5.66,
      floors: 1,
      color: '9a2c20',
      face: { style: 'shoji', bay: 3.9, w: 2.8, h: 0.76, sillAt: 0, glass: '42140e', frame: 'b0402a' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.5,37.4,15.6,0] },
      y: 6.9,
      h: 1.2,
      color: '2c5c74',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'flared',
        rise: 6.6,
        over: 2.2,
        lift: 1.3,
        color: 'cf8b30',
        cap: 'b06e22',
        rafters: '2f6a58',
        brackets: '2f5a86',
        trim: '8a3a22'
      }
    }
  ],
  parts: [
    { t: 'turned', at: [-18.4,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [-18.4,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'turned', at: [-14.311,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [-14.311,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'turned', at: [-10.222,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [-10.222,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'turned', at: [-6.133,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [-6.133,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'turned', at: [-2.044,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [-2.044,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'turned', at: [2.044,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [2.044,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'turned', at: [6.133,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [6.133,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'turned', at: [10.222,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [10.222,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'turned', at: [14.311,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [14.311,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'turned', at: [18.4,7.2], layers: [[1.3,0.3],[7,0.27]], n: 10, color: '9a2c20', near: 1 },
    { t: 'turned', at: [18.4,7.2], layers: [[1.3,0.44999999999999996],[1.6,0.375]], n: 10, color: '9a938a', near: 1 },
    { t: 'box', at: [0,6.35,7.2], size: [37.4,0.55,0.42], color: '2f6a6a', near: 1 },
    { t: 'box', near: 1, at: [0,6.93,7.22], size: [37.4,0.16,0.48], color: 'd0a83e' },
    { t: 'box', at: [0,6.3,7.6], size: [3.6,1.3,0.2], color: 'c9a23c' },
    { t: 'box', at: [0,6.45,7.74], size: [3,1,0.1], color: '1f3a72', near: 1 },
    { t: 'box', at: [0,14.45,-0.5], size: [21,0.75,0.6], color: 'c07e28', near: 1 },
    {
      t: 'sculpt',
      near: 1,
      at: [-10.7,-0.5],
      y: 14.6,
      h: 2.2,
      tall: 2,
      color: 'b4721f',
      shapes: [
        { limb: [[0,0.1,0,0.42],[-0.05,0.8,0,0.34],[0.2,1.45,0,0.24],[0.65,1.85,0,0.1]] },
        { ball: [0,0.2,0], r: [0.55,0.35,0.3] }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [10.7,-0.5],
      y: 14.6,
      h: 2.2,
      tall: 2,
      color: 'b4721f',
      shapes: [
        { limb: [[0,0.1,0,0.42],[0.05,0.8,0,0.34],[-0.2,1.45,0,0.24],[-0.65,1.85,0,0.1]] },
        { ball: [0,0.2,0], r: [0.55,0.35,0.3] }
      ]
    },
    { t: 'steps', mass: 0, edge: 0, n: 7, w: 7, h: 1.3, out: 1.4, near: 1 },
    { t: 'wall', path: [[-19.5,8.8],[-4,8.8]], thick: 0.2, h: 2.3, color: 'c4bcb0', near: 1 },
    { t: 'wall', path: [[4,8.8],[19.5,8.8]], thick: 0.2, h: 2.3, color: 'c4bcb0', near: 1 }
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

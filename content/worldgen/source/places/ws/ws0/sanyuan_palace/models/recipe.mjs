// Sanyuan Palace: Main hall of the Taoist Sanyuan Palace in Guangzhou: grey brick under a low green-grey tiled roof, an open front on stone columns hung with red boards, and a granite stair with lions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sanyuan_palace',
  title: 'Sanyuan Palace',
  anchor: [113.25785347,23.13748203],
  heading: -7.76516602,
  description: 'Main hall of the Taoist Sanyuan Palace in Guangzhou: grey brick under a low green-grey tiled roof, an open front on stone columns hung with red boards, and a granite stair with lions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-11.2,8.49],[10.62,8.98],[10.75,-8.19],[4.42,-8.5],[4.4,-8.33],[-11.08,-8.68]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8d8a80', trim: 'bab3a4', roof: '56605a', base: 'a9a294', glass: '241a16', door: '5a1e16' },
  mat: { wall: 'brick', trim: 'stone_granite', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 1.6,
      slot: 'base',
      color: 'a9a294',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.2,-2.1,20.6,11.6,0] },
      y: 1.6,
      h: 4.8,
      floors: 1,
      color: '8d8a80',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.2,-0.6,21,14.8,0] },
      y: 6.4,
      h: 0.5,
      color: '3c3a34',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 25, over: 0.9, color: '56605a', cap: '33423a', verge: 'coped', gableColor: '8d8a80' }
    }
  ],
  parts: [
    { t: 'turned', at: [-7.9,6.3], layers: [[1.6,0.24],[6.4,0.216]], n: 10, color: 'bab3a4', near: 1 },
    { t: 'turned', at: [-7.9,6.3], layers: [[1.6,0.36],[1.9,0.3]], n: 10, color: '9a9486', near: 1 },
    { t: 'turned', at: [-4.05,6.3], layers: [[1.6,0.24],[6.4,0.216]], n: 10, color: 'bab3a4', near: 1 },
    { t: 'turned', at: [-4.05,6.3], layers: [[1.6,0.36],[1.9,0.3]], n: 10, color: '9a9486', near: 1 },
    { t: 'turned', at: [-0.2,6.3], layers: [[1.6,0.24],[6.4,0.216]], n: 10, color: 'bab3a4', near: 1 },
    { t: 'turned', at: [-0.2,6.3], layers: [[1.6,0.36],[1.9,0.3]], n: 10, color: '9a9486', near: 1 },
    { t: 'turned', at: [3.65,6.3], layers: [[1.6,0.24],[6.4,0.216]], n: 10, color: 'bab3a4', near: 1 },
    { t: 'turned', at: [3.65,6.3], layers: [[1.6,0.36],[1.9,0.3]], n: 10, color: '9a9486', near: 1 },
    { t: 'turned', at: [7.5,6.3], layers: [[1.6,0.24],[6.4,0.216]], n: 10, color: 'bab3a4', near: 1 },
    { t: 'turned', at: [7.5,6.3], layers: [[1.6,0.36],[1.9,0.3]], n: 10, color: '9a9486', near: 1 },
    { t: 'box', at: [-10.2,1.6,5], size: [0.65,4.9,3], color: '8d8a80', near: 1 },
    { t: 'box', at: [9.8,1.6,5], size: [0.65,4.9,3], color: '8d8a80', near: 1 },
    { t: 'box', at: [-0.2,5.9,6.3], size: [20.4,0.45,0.35], color: '5a2a20' },
    { t: 'door', at: [-0.2,3.74], w: 3.6, h: 3.7, y: 1.6, head: 'flat', color: '5a1e16', near: 1 },
    { t: 'door', at: [-5.6,3.74], w: 2, h: 3, y: 1.6, head: 'flat', color: '5a1e16', near: 1 },
    { t: 'door', at: [5.2,3.74], w: 2, h: 3, y: 1.6, head: 'flat', color: '5a1e16', near: 1 },
    { t: 'box', near: 1, at: [-2.55,1.9,3.78], size: [0.42,3.2,0.08], color: 'a82a20' },
    { t: 'box', near: 1, at: [2.15,1.9,3.78], size: [0.42,3.2,0.08], color: 'a82a20' },
    { t: 'box', near: 1, at: [-7.1,1.9,3.78], size: [0.42,3.2,0.08], color: 'a82a20' },
    { t: 'box', near: 1, at: [-4.1,1.9,3.78], size: [0.42,3.2,0.08], color: 'a82a20' },
    { t: 'box', near: 1, at: [3.7,1.9,3.78], size: [0.42,3.2,0.08], color: 'a82a20' },
    { t: 'box', near: 1, at: [6.7,1.9,3.78], size: [0.42,3.2,0.08], color: 'a82a20' },
    { t: 'box', at: [-0.2,5.35,6.55], size: [3.6,0.95,0.14], color: 'a82a20', near: 1 },
    { t: 'box', near: 1, at: [-0.2,5.5,6.64], size: [2.952,0.6499999999999999,0.05], color: 'c8a040' },
    { t: 'box', near: 2, at: [-0.2,5.59,6.69], size: [2.664,0.47,0.04], color: 'a82a20' },
    { t: 'box', at: [-5.4,5.35,6.55], size: [3,0.8,0.14], color: 'a82a20', near: 1 },
    { t: 'box', near: 1, at: [-5.4,5.5,6.64], size: [2.46,0.5,0.05], color: 'c8a040' },
    { t: 'box', near: 2, at: [-5.4,5.59,6.69], size: [2.2199999999999998,0.32000000000000006,0.04], color: 'a82a20' },
    { t: 'box', at: [5,5.35,6.55], size: [3,0.8,0.14], color: 'a82a20', near: 1 },
    { t: 'box', near: 1, at: [5,5.5,6.64], size: [2.46,0.5,0.05], color: 'c8a040' },
    { t: 'box', near: 2, at: [5,5.59,6.69], size: [2.2199999999999998,0.32000000000000006,0.04], color: 'a82a20' },
    { t: 'box', at: [-0.2,8.55,-0.6], size: [21,0.5,0.4], color: '6a7a68' },
    {
      t: 'sculpt',
      near: 1,
      at: [-10.4,-0.6],
      y: 8.9,
      h: 1.2,
      tall: 2,
      color: '5d7a66',
      shapes: [
        { limb: [[0,0.1,0,0.42],[-0.05,0.8,0,0.34],[0.2,1.45,0,0.24],[0.65,1.85,0,0.1]] },
        { ball: [0,0.2,0], r: [0.55,0.35,0.3] }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [10.4,-0.6],
      y: 8.9,
      h: 1.2,
      tall: 2,
      color: '5d7a66',
      shapes: [
        { limb: [[0,0.1,0,0.42],[0.05,0.8,0,0.34],[-0.2,1.45,0,0.24],[-0.65,1.85,0,0.1]] },
        { ball: [0,0.2,0], r: [0.55,0.35,0.3] }
      ]
    },
    { t: 'steps', mass: 0, edge: 0, n: 9, w: 6, h: 1.6, out: 1.5 },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [-4.2,9.2], y: 0, h: 1.5, pedestal: [1,1.6], color: 'a8a296', near: 1 },
    { t: 'statue', kind: 'lion', pose: 'sit', at: [3.8,9.2], y: 0, h: 1.5, pedestal: [1,1.6], color: 'a8a296', near: 1 },
    {
      t: 'turned',
      at: [-7.6,11],
      layers: [[0,0.7],[0.4,0.45],[0.9,0.95],[2,0.85],[2.2,0.5],[2.9,0.75],[3.2,0.3],[3.8,0.05]],
      n: 8,
      deg: 22.5,
      color: '2f3330',
      near: 1
    },
    {
      t: 'turned',
      at: [7.2,11],
      layers: [[0,0.7],[0.4,0.45],[0.9,0.95],[2,0.85],[2.2,0.5],[2.9,0.75],[3.2,0.3],[3.8,0.05]],
      n: 8,
      deg: 22.5,
      color: '2f3330',
      near: 1
    },
    { t: 'wall', path: [[-10.9,8.3],[-3.4,8.3]], thick: 0.16, h: 2.5, color: 'c4beb0', near: 1 },
    { t: 'wall', path: [[3.1,8.3],[10.4,8.3]], thick: 0.16, h: 2.5, color: 'c4beb0', near: 1 }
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

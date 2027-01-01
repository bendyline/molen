// Dai Temple: Tiankuang Hall of the Dai Temple: a long red hall with two tiers of yellow glazed hip roofs, a front row of red columns hung with lanterns and a stone terrace with balustrade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dai_temple',
  title: 'Dai Temple',
  anchor: [117.1250891,36.1948742],
  heading: 352,
  description: 'Tiankuang Hall of the Dai Temple: a long red hall with two tiers of yellow glazed hip roofs, a front row of red columns hung with lanterns and a stone terrace with balustrade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8e3226', trim: 'c2baac', roof: 'c4913c', base: 'b6ada0', glass: '3a1c14', door: '5a1e16' },
  mat: { wall: 'plaster_lime', trim: 'stone_limestone', roof: 'tile_glazed', base: 'stone_ashlar' },
  eastern: 'cn',
  masses: [
    {
      of: { rect: [0,0,51,23.5,0] },
      h: 1.5,
      slot: 'base',
      color: 'b6ada0',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-1.6,43,13,0] },
      y: 1.5,
      h: 5.3,
      floors: 1,
      color: '8e3226',
      face: { style: 'shoji', bay: 4.3, w: 3, h: 0.78, sillAt: 0, glass: '3a1c14', frame: 'a2402c' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.3,46,17.4,0] },
      y: 6.8,
      h: 0.9,
      color: '2f5668',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'flared',
        rise: 3.4,
        over: 2.3,
        lift: 1.1,
        color: 'c4913c',
        cap: 'a8742c',
        rafters: '2f6058',
        brackets: '2f5a70',
        trim: '7a3a24'
      }
    },
    {
      of: { rect: [0,-0.7,41,13,0] },
      y: 9.6,
      h: 1.9,
      color: '2f5668',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'flared',
        rise: 5.6,
        over: 2.5,
        lift: 1.3,
        color: 'c4913c',
        cap: 'a8742c',
        rafters: '2f6058',
        brackets: '2f5a70',
        trim: '7a3a24'
      }
    }
  ],
  parts: [
    { t: 'turned', at: [-22.4,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [-22.4,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [-18.327,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [-18.327,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [-14.255,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [-14.255,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [-10.182,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [-10.182,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [-6.109,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [-6.109,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [-2.036,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [-2.036,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [2.036,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [2.036,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [6.109,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [6.109,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [10.182,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [10.182,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [14.255,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [14.255,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [18.327,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [18.327,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'turned', at: [22.4,7.6], layers: [[1.5,0.32],[6.9,0.288]], n: 10, color: '8e3226', near: 1 },
    { t: 'turned', at: [22.4,7.6], layers: [[1.5,0.48],[1.8,0.4]], n: 10, color: 'a89f90', near: 1 },
    { t: 'box', at: [0,6.3,7.6], size: [46,0.55,0.45], color: '2c5a68', near: 1 },
    { t: 'box', near: 1, at: [0,6.86,7.62], size: [46,0.18,0.5], color: 'c9a23c' },
    { t: 'box', near: 1, at: [0,9.9,5.86], size: [41,0.2,0.2], color: 'c9a23c' },
    {
      t: 'turned',
      near: 1,
      at: [-18.3,8.1],
      layers: [[4.6,0.17600000000000002],[4.731999999999999,0.462],[5.095,0.55],[5.458,0.462],[5.59,0.17600000000000002]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[-18.3,5.59,8.1],[-18.3,6.25,8.1],0.02]], color: '8a6a30' },
    {
      t: 'turned',
      near: 1,
      at: [-14.2,8.1],
      layers: [[4.6,0.17600000000000002],[4.731999999999999,0.462],[5.095,0.55],[5.458,0.462],[5.59,0.17600000000000002]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[-14.2,5.59,8.1],[-14.2,6.25,8.1],0.02]], color: '8a6a30' },
    {
      t: 'turned',
      near: 1,
      at: [-10.2,8.1],
      layers: [[4.6,0.17600000000000002],[4.731999999999999,0.462],[5.095,0.55],[5.458,0.462],[5.59,0.17600000000000002]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[-10.2,5.59,8.1],[-10.2,6.25,8.1],0.02]], color: '8a6a30' },
    {
      t: 'turned',
      near: 1,
      at: [-6.1,8.1],
      layers: [[4.6,0.17600000000000002],[4.731999999999999,0.462],[5.095,0.55],[5.458,0.462],[5.59,0.17600000000000002]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[-6.1,5.59,8.1],[-6.1,6.25,8.1],0.02]], color: '8a6a30' },
    {
      t: 'turned',
      near: 1,
      at: [6.1,8.1],
      layers: [[4.6,0.17600000000000002],[4.731999999999999,0.462],[5.095,0.55],[5.458,0.462],[5.59,0.17600000000000002]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[6.1,5.59,8.1],[6.1,6.25,8.1],0.02]], color: '8a6a30' },
    {
      t: 'turned',
      near: 1,
      at: [10.2,8.1],
      layers: [[4.6,0.17600000000000002],[4.731999999999999,0.462],[5.095,0.55],[5.458,0.462],[5.59,0.17600000000000002]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[10.2,5.59,8.1],[10.2,6.25,8.1],0.02]], color: '8a6a30' },
    {
      t: 'turned',
      near: 1,
      at: [14.2,8.1],
      layers: [[4.6,0.17600000000000002],[4.731999999999999,0.462],[5.095,0.55],[5.458,0.462],[5.59,0.17600000000000002]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[14.2,5.59,8.1],[14.2,6.25,8.1],0.02]], color: '8a6a30' },
    {
      t: 'turned',
      near: 1,
      at: [18.3,8.1],
      layers: [[4.6,0.17600000000000002],[4.731999999999999,0.462],[5.095,0.55],[5.458,0.462],[5.59,0.17600000000000002]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[18.3,5.59,8.1],[18.3,6.25,8.1],0.02]], color: '8a6a30' },
    { t: 'box', at: [0,9.7,7.1], size: [2.3,2.9,0.25], color: 'd0a640' },
    { t: 'box', at: [0,9.95,7.27], size: [1.7,2.4,0.14], color: '1f3f7a' },
    { t: 'box', at: [0,16.7,-0.7], size: [29,0.7,0.6], color: 'b07c30', near: 1 },
    {
      t: 'sculpt',
      near: 1,
      at: [-14.6,-0.7],
      y: 16.8,
      h: 2.2,
      tall: 2,
      color: '9a6a28',
      shapes: [
        { limb: [[0,0.1,0,0.42],[-0.05,0.8,0,0.34],[0.2,1.45,0,0.24],[0.65,1.85,0,0.1]] },
        { ball: [0,0.2,0], r: [0.55,0.35,0.3] }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [14.6,-0.7],
      y: 16.8,
      h: 2.2,
      tall: 2,
      color: '9a6a28',
      shapes: [
        { limb: [[0,0.1,0,0.42],[0.05,0.8,0,0.34],[-0.2,1.45,0,0.24],[-0.65,1.85,0,0.1]] },
        { ball: [0,0.2,0], r: [0.55,0.35,0.3] }
      ]
    },
    { t: 'wall', path: [[-25,11.4],[-4.2,11.4]], thick: 0.2, h: 2.5, color: 'c2baac', near: 1 },
    { t: 'wall', path: [[4.2,11.4],[25,11.4]], thick: 0.2, h: 2.5, color: 'c2baac', near: 1 },
    { t: 'wall', path: [[-25.2,11.4],[-25.2,-11.4]], thick: 0.2, h: 2.5, color: 'c2baac', near: 1 },
    { t: 'wall', path: [[25.2,-11.4],[25.2,11.4]], thick: 0.2, h: 2.5, color: 'c2baac', near: 1 },
    { t: 'steps', mass: 0, edge: 2, n: 8, w: 7.4, h: 1.5, out: 2.4, near: 1 },
    {
      t: 'turned',
      at: [0,17],
      layers: [[0,1.3],[0.6,1.1],[0.9,1.6],[2.4,1.5],[2.6,0.8],[3.6,1],[4,1.5],[4.4,0.3]],
      n: 8,
      deg: 22.5,
      color: '2e2c28',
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

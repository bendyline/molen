// Kunci Temple: Low village temple in Luye: a long flat front roof on grey columns with red feet, a white back wall with two round windows, and behind it an orange tiled roof with a carved crest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kunci_temple',
  title: 'Kunci Temple',
  anchor: [121.12031784,22.90449919],
  heading: 4.08561678,
  description: 'Low village temple in Luye: a long flat front roof on grey columns with red feet, a white back wall with two round windows, and behind it an orange tiled roof with a carved crest.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'dcd8cc', trim: 'b02c22', roof: 'b9b4ac', base: '9a9a96', glass: '241a16', door: '5a1c14' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'metal_painted' },
  masses: [
    {
      of: { rect: [-0.2,-2,14.4,6.8,0] },
      h: 3.9,
      floors: 1,
      color: 'dcd8cc',
      face: 'blank',
      base: { h: 0.25, color: '9a9a96' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.2,-2.4,10,5.4,0] },
      y: 3.9,
      h: 0.9,
      color: 'c4622e',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        rise: 2.1,
        over: 1,
        lift: 0.7,
        gablet: 0.55,
        color: 'c8682c',
        cap: 'a83c22',
        mat: 'tile_glazed',
        rafters: '8a2a20',
        brackets: false,
        gableColor: 'b8482a'
      }
    },
    {
      of: { rect: [-0.3,3.4,15.6,5,0] },
      y: 3.75,
      h: 0.22,
      color: '8f2c26',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 6, down: 90, over: 0.5, color: 'b9b4ac', trim: 'a8342a' }
    }
  ],
  parts: [
    { t: 'box', at: [-0.3,3.45,5.9], size: [15.8,0.32,0.2], color: '8a3a32' },
    { t: 'turned', at: [-7.4,5.6], layers: [[0,0.3],[0.75,0.27]], n: 10, deg: 0, color: 'b02c22' },
    { t: 'turned', at: [-7.4,5.6], layers: [[0.75,0.2],[3.75,0.19]], n: 10, deg: 0, color: 'c2c0ba' },
    { t: 'turned', at: [-4.6,5.6], layers: [[0,0.3],[0.75,0.27]], n: 10, deg: 0, color: 'b02c22' },
    { t: 'turned', at: [-4.6,5.6], layers: [[0.75,0.2],[3.75,0.19]], n: 10, deg: 0, color: 'c2c0ba' },
    { t: 'turned', at: [-1.8,5.6], layers: [[0,0.3],[0.75,0.27]], n: 10, deg: 0, color: 'b02c22' },
    { t: 'turned', at: [-1.8,5.6], layers: [[0.75,0.2],[3.75,0.19]], n: 10, deg: 0, color: 'c2c0ba' },
    { t: 'turned', at: [1.4,5.6], layers: [[0,0.3],[0.75,0.27]], n: 10, deg: 0, color: 'b02c22' },
    { t: 'turned', at: [1.4,5.6], layers: [[0.75,0.2],[3.75,0.19]], n: 10, deg: 0, color: 'c2c0ba' },
    { t: 'turned', at: [4.2,5.6], layers: [[0,0.3],[0.75,0.27]], n: 10, deg: 0, color: 'b02c22' },
    { t: 'turned', at: [4.2,5.6], layers: [[0.75,0.2],[3.75,0.19]], n: 10, deg: 0, color: 'c2c0ba' },
    { t: 'turned', at: [7,5.6], layers: [[0,0.3],[0.75,0.27]], n: 10, deg: 0, color: 'b02c22' },
    { t: 'turned', at: [7,5.6], layers: [[0.75,0.2],[3.75,0.19]], n: 10, deg: 0, color: 'c2c0ba' },
    { t: 'turned', at: [-4.4,1.42], layers: [[0,0],[0,0]], n: 8, deg: 22.5, color: 'b02c22' },
    { t: 'rose', at: [-4.4,1.45], y: 1.95, r: 0.95, petals: 4 },
    { t: 'turned', at: [4,1.42], layers: [[0,0],[0,0]], n: 8, deg: 22.5, color: 'b02c22' },
    { t: 'rose', at: [4,1.45], y: 1.95, r: 0.95, petals: 4 },
    { t: 'door', at: [-0.2,1.45], w: 2.2, h: 2.7, head: 'flat', color: '5a1c14' },
    { t: 'door', at: [-6.3,1.45], w: 0.9, h: 2.3, head: 'round', color: '4a2a20' },
    { t: 'door', at: [5.9,1.45], w: 0.9, h: 2.3, head: 'round', color: '4a2a20' },
    { t: 'box', near: 1, at: [-1.55,0.4,1.46], size: [0.34,2.5,0.08], color: 'b02c22' },
    { t: 'box', near: 1, at: [1.15,0.4,1.46], size: [0.34,2.5,0.08], color: 'b02c22' },
    { t: 'box', at: [-0.2,2.95,1.47], size: [2.4,0.55,0.1], color: '8a2018' },
    {
      t: 'turned',
      near: 1,
      at: [-2.9,4.4],
      layers: [[2.6,0.11199999999999999],[2.684,0.294],[2.915,0.35],[3.146,0.294],[3.23,0.11199999999999999]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[-2.9,3.23,4.4],[-2.9,3.65,4.4],0.02]], color: '8a6a30' },
    {
      t: 'turned',
      near: 1,
      at: [2.5,4.4],
      layers: [[2.6,0.11199999999999999],[2.684,0.294],[2.915,0.35],[3.146,0.294],[3.23,0.11199999999999999]],
      n: 10,
      color: 'c22e22'
    },
    { t: 'rods', near: 2, lines: [[[2.5,3.23,4.4],[2.5,3.65,4.4],0.02]], color: '8a6a30' },
    {
      t: 'turned',
      at: [-0.2,8.4],
      layers: [[0,0.45],[0.5,0.25],[0.8,0.55],[1.6,0.5],[1.75,0.2],[2.2,0.4],[2.5,0.05]],
      n: 8,
      deg: 22.5,
      color: 'a8823a'
    },
    { t: 'ridge', at: [-0.2,-2.4], w: 5.6, y: 6.75, h: 0.45, tail: 1, color: 'e0c060' },
    {
      t: 'sculpt',
      near: 1,
      at: [-1.7,-2.4],
      y: 7,
      h: 1,
      tall: 1,
      color: '3f8a78',
      shapes: [{"limb":[[-0.9,0.1,0,0.1],[-0.45,0.55,0,0.17],[0,0.2,0,0.19],[0.45,0.6,0,0.15],[0.7,0.95,0,0.08]]}]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [1.3,-2.4],
      y: 7,
      h: 1,
      tall: 1,
      color: '3f8a78',
      shapes: [{"limb":[[0.9,0.1,0,0.1],[0.45,0.55,0,0.17],[0,0.2,0,0.19],[-0.45,0.6,0,0.15],[-0.7,0.95,0,0.08]]}]
    },
    {
      t: 'turned',
      at: [-0.2,-2.4],
      layers: [[7.05,0.15],[7.45,0.5],[7.9,0.45],[8.2,0.08]],
      n: 10,
      deg: 0,
      color: 'b8c0c4'
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

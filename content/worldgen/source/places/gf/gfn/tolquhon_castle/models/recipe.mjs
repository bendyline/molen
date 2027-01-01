// Tolquhon Castle: Tolquhon Castle: a roofless courtyard castle of grey-brown granite rubble, entered through a low gatehouse with two half-round turrets and small gables, with a tall broken tower at one end of the front and a round tower at the other.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tolquhon_castle',
  title: 'Tolquhon Castle',
  anchor: [-2.21321715,57.34810267],
  heading: 58.39249775,
  description: 'Tolquhon Castle: a roofless courtyard castle of grey-brown granite rubble, entered through a low gatehouse with two half-round turrets and small gables, with a tall broken tower at one end of the front and a round tower at the other.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '857c6c', trim: '9a9281', base: '746d60', door: '2e251c' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-12.5,-13],[-2.2,-13]],
      h: [7.4,7],
      color: '857c6c',
      thick: 1.4,
      ragged: 0.05,
      step: 1.5,
      holes: [
        { edge: 0, at: 3.0900000000000003, sill: 3.8, w: 0.8, h: 1.1, head: 'flat', n: 1 },
        { edge: 0, at: 7.416, sill: 3.8, w: 0.8, h: 1.1, head: 'flat', n: 1 }
      ]
    },
    {
      t: 'wall',
      path: [[2.2,-13],[10,-13]],
      h: [7,7.6],
      color: '857c6c',
      thick: 1.4,
      ragged: 0.05,
      step: 1.5,
      holes: [{"edge":0,"at":4.68,"sill":3.8,"w":0.8,"h":1.1,"head":"flat","n":1}]
    },
    {
      t: 'gate',
      at: [0,-13],
      deg: 180,
      w: 4.6,
      h: 6.6,
      thick: 1.6,
      color: '857c6c',
      arches: [{"w":2,"h":3.1,"head":"round"}]
    },
    { t: 'box', at: [0,4.2,-13.9], size: [1.6,1.7,0.2], color: 'a89f8c', deg: 0 },
    { t: 'turned', at: [-3.9,-13.6], slot: 'wall', color: '9a9281', layers: [[0,2],[5.9,2]] },
    { t: 'turned', at: [-3.9,-13.6], slot: 'trim', color: 'a89f8c', layers: [[3.4,2.18],[3.7,2.18]] },
    { t: 'turned', at: [-3.9,-13.6], slot: 'trim', color: 'a89f8c', layers: [[5.8,2.22],[6.25,2.22]] },
    { t: 'box', at: [-3.9,4.5,-15.62], size: [0.7,0.9,0.3], color: '1f1d1a', deg: -180, slot: 'trim' },
    { t: 'box', at: [-3.9,1.2,-15.62], size: [0.9,0.3,0.3], color: '1f1d1a', deg: -180, slot: 'trim' },
    { t: 'turned', at: [3.9,-13.6], slot: 'wall', color: '9a9281', layers: [[0,2],[5.9,2]] },
    { t: 'turned', at: [3.9,-13.6], slot: 'trim', color: 'a89f8c', layers: [[3.4,2.18],[3.7,2.18]] },
    { t: 'turned', at: [3.9,-13.6], slot: 'trim', color: 'a89f8c', layers: [[5.8,2.22],[6.25,2.22]] },
    { t: 'box', at: [3.9,4.5,-15.62], size: [0.7,0.9,0.3], color: '1f1d1a', deg: -180, slot: 'trim' },
    { t: 'box', at: [3.9,1.2,-15.62], size: [0.9,0.3,0.3], color: '1f1d1a', deg: -180, slot: 'trim' },
    {
      t: 'sheet',
      slot: 'wall',
      color: '857c6c',
      faces: [
        [[-7.949999999999999,10.4,-13.45],[-7.25,10.4,-13.45],[-5.8,7,-13.45],[-9.4,7,-13.45]],
        [[-9.4,7,-12.55],[-5.8,7,-12.55],[-7.25,10.4,-12.55],[-7.949999999999999,10.4,-12.55]],
        [[-9.4,7,-13.45],[-5.8,7,-13.45],[-5.8,7,-12.55],[-9.4,7,-12.55]],
        [[-5.8,7,-13.45],[-7.25,10.4,-13.45],[-7.25,10.4,-12.55],[-5.8,7,-12.55]],
        [[-7.25,10.4,-13.45],[-7.949999999999999,10.4,-13.45],[-7.949999999999999,10.4,-12.55],[-7.25,10.4,-12.55]],
        [[-7.949999999999999,10.4,-13.45],[-9.4,7,-13.45],[-9.4,7,-12.55],[-7.949999999999999,10.4,-12.55]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '857c6c',
      faces: [
        [[-0.35,9,-13.45],[0.35,9,-13.45],[1.5,6.6,-13.45],[-1.5,6.6,-13.45]],
        [[-1.5,6.6,-12.55],[1.5,6.6,-12.55],[0.35,9,-12.55],[-0.35,9,-12.55]],
        [[-1.5,6.6,-13.45],[1.5,6.6,-13.45],[1.5,6.6,-12.55],[-1.5,6.6,-12.55]],
        [[1.5,6.6,-13.45],[0.35,9,-13.45],[0.35,9,-12.55],[1.5,6.6,-12.55]],
        [[0.35,9,-13.45],[-0.35,9,-13.45],[-0.35,9,-12.55],[0.35,9,-12.55]],
        [[-0.35,9,-13.45],[-1.5,6.6,-13.45],[-1.5,6.6,-12.55],[-0.35,9,-12.55]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '857c6c',
      faces: [
        [[6.45,9,-13.45],[7.1499999999999995,9,-13.45],[8.1,7,-13.45],[5.5,7,-13.45]],
        [[5.5,7,-12.55],[8.1,7,-12.55],[7.1499999999999995,9,-12.55],[6.45,9,-12.55]],
        [[5.5,7,-13.45],[8.1,7,-13.45],[8.1,7,-12.55],[5.5,7,-12.55]],
        [[8.1,7,-13.45],[7.1499999999999995,9,-13.45],[7.1499999999999995,9,-12.55],[8.1,7,-12.55]],
        [[7.1499999999999995,9,-13.45],[6.45,9,-13.45],[6.45,9,-12.55],[7.1499999999999995,9,-12.55]],
        [[6.45,9,-13.45],[5.5,7,-13.45],[5.5,7,-12.55],[6.45,9,-12.55]]
      ]
    },
    { t: 'chimneys', at: [[-4,-12,10.6,1.1,0.8],[8.6,-12,10,1.1,0.8]], color: '746d60' },
    {
      t: 'wall',
      path: [[10,-13.2],[13.8,-17.3],[18.2,-17.3],[18.3,-8],[10,-8],[10,-13.2]],
      h: [14,15.6,10,9,12.5,14],
      color: '857c6c',
      thick: 1.3,
      ragged: 0.14,
      step: 1.5,
      holes: [
        { edge: 0, at: 2.7950849718747377, sill: 9, w: 0.8, h: 1.2, head: 'flat', n: 1 },
        { edge: 1, at: 2.1999999999999993, sill: 4, w: 0.5, h: 1.1, head: 'flat', n: 1 }
      ]
    },
    { t: 'box', at: [11.9,5,-15.25], size: [0.9,1.3,1.44], color: '26231e', deg: -47.17, slot: 'trim', near: 1 },
    { t: 'prism', of: { rect: [17,-16.2,2.2,2,0] }, y: 0, h: 18, inset: 0.15, slot: 'wall', color: '746d60' },
    { t: 'turned', at: [-13,-12.2], slot: 'wall', color: '9a9281', layers: [[-1,4.5],[2.5,4.3],[8,4.2]] },
    {
      t: 'wall',
      path: [[-9.35,-12.2],[-9.63,-10.8],[-10.42,-9.62],[-11.6,-8.83],[-13,-8.55],[-14.4,-8.83],[-15.58,-9.62],[-16.37,-10.8],[-16.65,-12.2],[-16.37,-13.6],[-15.58,-14.78],[-14.4,-15.57],[-13,-15.85],[-11.6,-15.57],[-10.42,-14.78],[-9.63,-13.6]],
      h: 9.6,
      color: '9a9281',
      thick: 1.1,
      ragged: 0.1,
      step: 1.2,
      closed: true
    },
    { t: 'turned', at: [-14.2,14], slot: 'wall', color: '857c6c', layers: [[-1,4.1],[2.25,3.9],[7,3.8]] },
    {
      t: 'wall',
      path: [[-10.9,14],[-11.15,15.26],[-11.87,16.33],[-12.94,17.05],[-14.2,17.3],[-15.46,17.05],[-16.53,16.33],[-17.25,15.26],[-17.5,14],[-17.25,12.74],[-16.53,11.67],[-15.46,10.95],[-14.2,10.7],[-12.94,10.95],[-11.87,11.67],[-11.15,12.74]],
      h: 8.6,
      color: '857c6c',
      thick: 1,
      ragged: 0.13333333333333333,
      step: 1.2,
      closed: true
    },
    { t: 'box', at: [-13,5.4,-16.45], size: [0.5,1.2,0.3], color: '1f1d1a', deg: -180, slot: 'trim' },
    { t: 'box', at: [-16.01,2.4,-15.21], size: [0.9,0.35,0.3], color: '1f1d1a', deg: -225, slot: 'trim' },
    {
      t: 'wall',
      path: [[-13.6,-9],[-13.8,11]],
      h: [8,7],
      color: '746d60',
      thick: 1.4,
      ragged: 0.15,
      step: 1.5,
      holes: [
        { edge: 0, at: 4.500499987500625, sill: 3.6, w: 0.8, h: 1.2, head: 'flat', n: 1 },
        { edge: 0, at: 10.000499987500625, sill: 3.6, w: 0.8, h: 1.2, head: 'flat', n: 1 },
        { edge: 0, at: 15.500499987500625, sill: 3.6, w: 0.8, h: 1.2, head: 'flat', n: 1 }
      ]
    },
    {
      t: 'wall',
      path: [[-11,12.6],[18,12.8]],
      h: [8.5,9.5],
      color: '857c6c',
      thick: 1.4,
      ragged: 0.18,
      step: 1.5,
      holes: [
        { edge: 0, at: 4.100344823486095, sill: 4, w: 0.9, h: 1.3, head: 'flat', n: 1 },
        { edge: 0, at: 9.300344823486096, sill: 4, w: 0.9, h: 1.3, head: 'flat', n: 1 },
        { edge: 0, at: 14.500344823486095, sill: 4, w: 0.9, h: 1.3, head: 'flat', n: 1 },
        { edge: 0, at: 19.700344823486095, sill: 4, w: 0.9, h: 1.3, head: 'flat', n: 1 },
        { edge: 0, at: 24.900344823486094, sill: 4, w: 0.9, h: 1.3, head: 'flat', n: 1 }
      ]
    },
    {
      t: 'wall',
      path: [[18.2,12.8],[18.3,-8]],
      h: [9.5,9],
      color: '746d60',
      thick: 1.4,
      ragged: 0.2,
      step: 1.5,
      holes: [
        { edge: 0, at: 4.400120191613171, sill: 3.6, w: 0.8, h: 1.2, head: 'flat', n: 1 },
        { edge: 0, at: 10.400120191613171, sill: 3.6, w: 0.8, h: 1.2, head: 'flat', n: 1 },
        { edge: 0, at: 16.40012019161317, sill: 3.6, w: 0.8, h: 1.2, head: 'flat', n: 1 }
      ]
    },
    {
      t: 'wall',
      path: [[11.5,-8],[11.5,7],[-7,7]],
      h: [6,4,5],
      color: '746d60',
      thick: 0.9,
      ragged: 0.45,
      step: 1.5,
      holes: [
        { edge: 0, at: 4.5, sill: 0, w: 1.2, h: 2.2, head: 'round', n: 1 },
        { edge: 0, at: 10.5, sill: 0, w: 1.2, h: 2.2, head: 'round', n: 1 },
        { edge: 1, at: 4.25, sill: 0, w: 1.2, h: 2.2, head: 'round', n: 1 },
        { edge: 1, at: 9.25, sill: 0, w: 1.2, h: 2.2, head: 'round', n: 1 },
        { edge: 1, at: 14.25, sill: 0, w: 1.2, h: 2.2, head: 'round', n: 1 }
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

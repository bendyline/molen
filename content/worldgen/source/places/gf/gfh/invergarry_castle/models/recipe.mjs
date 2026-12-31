// Invergarry Castle: Invergarry Castle: the tall roofless shell of an L-planned tower house in grey-pink rubble on a rock above Loch Oich, with rows of square windows, a round stair turret rising above the broken wall head and an angle tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'invergarry_castle',
  title: 'Invergarry Castle',
  anchor: [-4.78058549,57.06556384],
  heading: -45,
  description: 'Invergarry Castle: the tall roofless shell of an L-planned tower house in grey-pink rubble on a rock above Loch Oich, with rows of square windows, a round stair turret rising above the broken wall head and an angle tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 9,
  tone: { wall: '8b8073', trim: '9a7a6a', base: '776e64' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-8.6,4.3],[-3,4.5],[2,3.7],[6.4,1],[8.6,-0.8],[6.8,-3.6],[4.2,-3.7],[1.4,-1.9],[-0.9,-3.3],[-7.4,-1.9],[-8.6,4.3]],
      h: [18,19.5,17,15.5,13,14,16.5,17.5,14,13.5,18],
      color: '8b8073',
      thick: 1.5,
      ragged: 0.08,
      step: 1.5,
      holes: [
        { edge: 0, at: 2.8017851452243794, sill: 14.6, w: 0.8, h: 1.2, head: 'flat', n: 1 },
        { edge: 1, at: 2.5317977802344327, sill: 14.4, w: 0.9, h: 1.2, head: 'flat', n: 1 },
        { edge: 2, at: 2.5811818998280613, sill: 11.4, w: 0.9, h: 1.3, head: 'flat', n: 1 },
        { edge: 9, at: 3.1575306807693884, sill: 9.4, w: 1, h: 1.4, head: 'flat', n: 1 },
        { edge: 8, at: 1.9947180251855148, sill: 8, w: 0.9, h: 1.3, head: 'flat', n: 1 },
        { edge: 8, at: 4.654342058766201, sill: 4, w: 0.9, h: 1.3, head: 'flat', n: 1 }
      ]
    },
    { t: 'box', at: [-5.8,11,4.4], size: [1,1.5,1.6400000000000001], color: '26231e', deg: 2.05, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-0.5,10.4,4.1],
      size: [1.1,1.5,1.6400000000000001],
      color: '26231e',
      deg: -9.09,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-5.8,7,4.4], size: [1,1.5,1.6400000000000001], color: '26231e', deg: 2.05, slot: 'trim', near: 1 },
    {
      t: 'box',
      at: [-0.5,6,4.1],
      size: [0.9,1.4,1.6400000000000001],
      color: '26231e',
      deg: -9.09,
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [4.2,5.4,2.35],
      size: [0.9,1.3,1.6400000000000001],
      color: '26231e',
      deg: -31.53,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-5.8,3,4.4], size: [0.9,1.3,1.6400000000000001], color: '26231e', deg: 2.05, slot: 'trim', near: 1 },
    { t: 'box', at: [-0.5,1,4.1], size: [1,2,1.6400000000000001], color: '26231e', deg: -9.09, slot: 'trim', near: 1 },
    {
      t: 'wall',
      path: [[-8.2,1],[-10.4,-4.8],[-9.6,-5.5],[-8.4,-4.6],[-7,-1.4]],
      h: [18.5,20.5,19,17,15],
      color: '776e64',
      thick: 1.1,
      ragged: 0.06,
      step: 1.5
    },
    { t: 'turned', at: [7,1], slot: 'wall', color: '8b8073', layers: [[-1,2.3],[5.75,2.1],[20.6,2]] },
    {
      t: 'wall',
      path: [[8.65,1],[8.33,1.97],[7.51,2.57],[6.49,2.57],[5.67,1.97],[5.35,1],[5.67,0.03],[6.49,-0.57],[7.51,-0.57],[8.33,0.03]],
      h: 22.52,
      color: '8b8073',
      thick: 0.7,
      ragged: 0.07304347826086956,
      step: 1.2,
      closed: true
    },
    { t: 'box', at: [8.03,17.6,2.78], size: [0.5,0.9,0.3], color: '1f1d1a', deg: -30, slot: 'trim' },
    { t: 'box', at: [8.05,12,2.82], size: [0.35,1,0.3], color: '1f1d1a', deg: -30, slot: 'trim' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

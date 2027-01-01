// Middleham Castle: Middleham Castle: a massive roofless rectangular keep with flat strip buttresses and broken turrets, standing inside a close quadrangle of lower ruined curtain ranges with square corner towers and an arched gatehouse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'middleham_castle',
  title: 'Middleham Castle',
  anchor: [-1.8068808,54.284058],
  heading: 90,
  description: 'Middleham Castle: a massive roofless rectangular keep with flat strip buttresses and broken turrets, standing inside a close quadrangle of lower ruined curtain ranges with square corner towers and an arched gatehouse.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -41.4,
    z: -24.1,
    step: 6,
    nx: 14,
    h: [-1.5,-1.2,-1,-0.8,-0.7,-0.6,-0.6,-0.5,-0.5,-0.6,-0.6,-0.7,-0.8,-1,-1.4,-1.1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.6,-0.7,-1.3,-1,-0.7,-0.5,-0.4,-0.4,-0.3,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-1.2,-0.9,-0.6,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-1.2,-0.8,-0.6,-0.3,-0.2,0,0,0,0.1,0.1,0,-0.1,-0.2,-0.2,-1.1,-0.7,-0.5,-0.2,-0.1,0.1,0.1,0.1,0.2,0.2,0.1,0,-0.1,-0.1,-1.1,-0.7,-0.4,-0.2,0,0.2,0.2,0.3,0.3,0.3,0.2,0.1,0,-0.1,-1.1,-0.7,-0.4,-0.1,0.1,0.2,0.3,0.4,0.4,0.3,0.3,0.2,0.1,0,-1.1,-0.7,-0.4,-0.1,0.1,0.3,0.4,0.5,0.5,0.4,0.3,0.3,0.2,0.1,-1.1,-0.7,-0.4,-0.1,0.1,0.3,0.4,0.5,0.5,0.5,0.4,0.3,0.3,0.2,-1.1,-0.7,-0.4,-0.2,0.1,0.3,0.4,0.5,0.5,0.5,0.5,0.4,0.3,0.3,-1.2,-0.7,-0.5,-0.2,0,0.2,0.4,0.5,0.5,0.5,0.5,0.5,0.4,0.3]
  }
};

const design = {
  tone: { wall: '8d8575', trim: '9a9280', base: '7a7366', door: '3a3026' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-15.6,0],[-13.8,13.8],[13.2,13.9],[13.2,-7.6],[7.8,-14.6],[1.3,-14.6],[1.3,-4.9],[-15.6,-4.9],[-15.6,0]],
      h: [17.5,18.5,19.5,18,17,16,15,16,17.5],
      color: '8d8575',
      thick: 2.6,
      ragged: 0.08,
      step: 1.5,
      holes: [
        { edge: 2, at: 6.45, sill: 11.4, w: 1.3, h: 2.4, head: 'round', n: 1 },
        { edge: 2, at: 15.049999999999999, sill: 11.4, w: 1.3, h: 2.4, head: 'round', n: 1 },
        { edge: 0, at: 4.175068861707553, sill: 11, w: 1.2, h: 2.2, head: 'round', n: 1 },
        { edge: 1, at: 6.750046296137531, sill: 11, w: 1.3, h: 2.4, head: 'round', n: 1 },
        { edge: 1, at: 18.900129629185084, sill: 11, w: 1.3, h: 2.4, head: 'round', n: 1 },
        { edge: 6, at: 5.914999999999999, sill: 11, w: 1.2, h: 2.4, head: 'round', n: 1 },
        { edge: 0, at: 9.74182734398429, sill: 6, w: 1.1, h: 2, head: 'round', n: 1 },
        { edge: 2, at: 11.825000000000001, sill: 5.6, w: 0.9, h: 1.5, head: 'flat', n: 1 },
        { edge: 1, at: 13.500092592275061, sill: 5, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 6, at: 11.829999999999998, sill: 5, w: 1.2, h: 2, head: 'round', n: 1 }
      ]
    },
    {
      t: 'wall',
      path: [[0.8,-4],[0.8,12.5]],
      h: [15,14],
      color: '7a7366',
      thick: 1.6,
      ragged: 0.15,
      step: 1.5,
      holes: [{"edge":0,"at":8.25,"sill":8,"w":1.8,"h":2.8,"head":"round","n":1}]
    },
    { t: 'prism', of: { rect: [-13.6,13.6,4,3.4,0] }, y: 0, h: 21.5, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [13.2,13.4,3.4,4,0] }, y: 0, h: 22.5, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [-15.4,-4.4,3,3,0] }, y: 0, h: 19, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [12.6,-9,3.6,3.4,0] }, y: 0, h: 20.5, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [2.6,15.4,5.6,2.6,0] }, y: 0, h: 17, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [15,4.8,2.4,3.2,0] }, y: 0, h: 19, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [4.4,-14.6,3,2,0] }, y: 0, h: 18, inset: 0.15, slot: 'wall', color: '9a9280' },
    {
      t: 'wall',
      path: [[-30.6,-6],[-31.4,30]],
      h: [10.5,10],
      color: '8d8575',
      thick: 2.2,
      ragged: 0.08,
      step: 1.5,
      holes: [
        { edge: 0, at: 5.703999506294732, sill: 7, w: 0.8, h: 1.4, head: 'flat', n: 1 },
        { edge: 0, at: 12.703999506294732, sill: 7, w: 0.8, h: 1.4, head: 'flat', n: 1 },
        { edge: 0, at: 19.703999506294732, sill: 7, w: 0.8, h: 1.4, head: 'flat', n: 1 },
        { edge: 0, at: 26.703999506294732, sill: 7, w: 0.8, h: 1.4, head: 'flat', n: 1 },
        { edge: 0, at: 18.004443895883036, sill: 3.5, w: 0.9, h: 1.7, head: 'round', n: 1 },
        { edge: 0, at: 24.004443895883036, sill: 3.5, w: 0.9, h: 1.7, head: 'round', n: 1 },
        { edge: 0, at: 30.004443895883036, sill: 3.5, w: 0.9, h: 1.7, head: 'round', n: 1 }
      ]
    },
    {
      t: 'box',
      at: [-30.73,3.5,0],
      size: [0.9,1.7,2.3400000000000003],
      color: '26231e',
      deg: 91.27,
      slot: 'trim',
      near: 1
    },
    {
      t: 'box',
      at: [-30.87,3.5,6],
      size: [0.9,1.7,2.3400000000000003],
      color: '26231e',
      deg: 91.27,
      slot: 'trim',
      near: 1
    },
    {
      t: 'wall',
      path: [[-31.4,30.6],[30.4,29]],
      h: [10,9.5],
      color: '8d8575',
      thick: 2.2,
      ragged: 0.08,
      step: 1.5,
      holes: [
        { edge: 0, at: 11.819318827030969, sill: 6.6, w: 0.8, h: 1.3, head: 'flat', n: 1 },
        { edge: 0, at: 19.81931882703097, sill: 6.6, w: 0.8, h: 1.3, head: 'flat', n: 1 },
        { edge: 0, at: 27.81931882703097, sill: 6.6, w: 0.8, h: 1.3, head: 'flat', n: 1 },
        { edge: 0, at: 35.81931882703097, sill: 6.6, w: 0.8, h: 1.3, head: 'flat', n: 1 },
        { edge: 0, at: 43.81931882703097, sill: 6.6, w: 0.8, h: 1.3, head: 'flat', n: 1 },
        { edge: 0, at: 8.110354252256634, sill: 3.2, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 15.710354252256632, sill: 3.2, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 23.31035425225663, sill: 3.2, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 30.91035425225663, sill: 3.2, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 38.51035425225663, sill: 3.2, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 46.11035425225663, sill: 3.2, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 53.71035425225663, sill: 3.2, w: 0.9, h: 1.6, head: 'round', n: 1 }
      ]
    },
    {
      t: 'wall',
      path: [[30.4,29],[30.2,-19]],
      h: [9.5,9],
      color: '8d8575',
      thick: 2.2,
      ragged: 0.08,
      step: 1.5,
      holes: [
        { edge: 0, at: 8.000208332429118, sill: 3.4, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 14.400208332429116, sill: 3.4, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 20.80020833242912, sill: 3.4, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 27.200208332429117, sill: 3.4, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 33.60020833242912, sill: 3.4, w: 0.9, h: 1.6, head: 'round', n: 1 },
        { edge: 0, at: 40.00020833242912, sill: 3.4, w: 0.9, h: 1.6, head: 'round', n: 1 }
      ]
    },
    { t: 'wall', path: [[30.2,-19],[23,-19]], h: [9,8], color: '8d8575', thick: 2.2, ragged: 0.08, step: 1.5 },
    {
      t: 'wall',
      path: [[23,-18],[-27.5,-15]],
      h: [6.5,7.5],
      color: '8d8575',
      thick: 2.2,
      ragged: 0.08,
      step: 1.5,
      holes: [
        { edge: 0, at: 7.176709129452272, sill: 2, w: 1, h: 1.8, head: 'round', n: 1 },
        { edge: 0, at: 15.176709129452272, sill: 2, w: 1, h: 1.8, head: 'round', n: 1 },
        { edge: 0, at: 23.17670912945227, sill: 2, w: 1, h: 1.8, head: 'round', n: 1 }
      ]
    },
    {
      t: 'wall',
      path: [[-23.6,-6],[-23.6,23.2],[23,23.2],[23,-10]],
      h: [6.5,5,6,4],
      color: '7a7366',
      thick: 1,
      ragged: 0.35,
      step: 1.5,
      holes: [
        { edge: 0, at: 6.6, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 },
        { edge: 0, at: 14.6, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 },
        { edge: 0, at: 22.6, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 },
        { edge: 1, at: 8.3, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 },
        { edge: 1, at: 18.3, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 },
        { edge: 1, at: 28.3, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 },
        { edge: 1, at: 38.3, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 },
        { edge: 2, at: 7.600000000000001, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 },
        { edge: 2, at: 16.6, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 },
        { edge: 2, at: 25.6, sill: 0, w: 1.4, h: 2.6, head: 'round', n: 1 }
      ]
    },
    { t: 'prism', of: { rect: [-28,29.6,8.6,5.4,0] }, y: 0, h: 12.5, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [28.4,27.6,5.4,5.4,0] }, y: 0, h: 12, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [27,-17.4,8,5,0] }, y: 0, h: 10.5, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [1.2,30.6,5.6,4,0] }, y: 0, h: 11.5, inset: 0.15, slot: 'wall', color: '9a9280' },
    {
      t: 'gate',
      at: [-30.6,-11],
      deg: -90,
      w: 10.6,
      h: 12,
      thick: 5.6,
      color: '9a9280',
      arches: [{"w":3.4,"h":5.4,"head":"pointed"}]
    },
    { t: 'prism', of: { rect: [-31.5,-16.2,4.4,2.4,0] }, y: 0, h: 14, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'prism', of: { rect: [-31.5,-5.6,4.4,2.2,0] }, y: 0, h: 13.4, inset: 0.15, slot: 'wall', color: '9a9280' },
    { t: 'box', at: [-35.4,0,-11], size: [4,0.35,2.8], color: '6d5a45', deg: 0 },
    { t: 'box', at: [-33.5,6.6,-11], size: [0.2,1.8,1.4], color: '211f1b', deg: 0, slot: 'trim' }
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

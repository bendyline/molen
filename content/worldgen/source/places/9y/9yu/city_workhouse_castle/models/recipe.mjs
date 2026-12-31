// City workhouse castle: The Kansas City workhouse castle: a roofless shell of rough yellow limestone with a tall crenellated round tower, a slimmer second tower, round-headed window openings and an arched gateway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'city_workhouse_castle',
  title: 'City workhouse castle',
  anchor: [-94.5628457,39.08782389],
  heading: 1.19348942,
  description: 'The Kansas City workhouse castle: a roofless shell of rough yellow limestone with a tall crenellated round tower, a slimmer second tower, round-headed window openings and an arched gateway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c2a468', base: '8c7a58', trim: 'cbb078' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_limestone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [-24.2,-7.2],
      slot: 'wall',
      color: 'c2a468',
      layers: [[-1,3.8160000000000003],[1.4,3.6],[14.5,3.42],[14.9,3.9600000000000004],[16,3.9600000000000004]]
    },
    {
      t: 'wall',
      path: [[-20.67,-7.2],[-21.14,-5.44],[-22.44,-4.14],[-24.2,-3.67],[-25.96,-4.14],[-27.26,-5.44],[-27.73,-7.2],[-27.26,-8.96],[-25.96,-10.26],[-24.2,-10.73],[-22.44,-10.26],[-21.14,-8.96]],
      h: 16.1,
      thick: 0.45,
      closed: true,
      color: 'c2a468',
      crenel: { w: 0.7, gap: 0.6, h: 0.8 }
    },
    {
      t: 'box',
      at: [-27.487793948293827,4.2,-8.528354980252825],
      size: [0.75,1.7,0.25],
      deg: -248,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-27.487793948293827,8.2,-8.528354980252825],
      size: [0.75,1.7,0.25],
      deg: -248,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-27.487793948293827,12,-8.528354980252825],
      size: [0.75,1.7,0.25],
      deg: -248,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-27.41376741283196,4.2,-5.70139564386748],
      size: [0.75,1.7,0.25],
      deg: -295,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-27.41376741283196,8.2,-5.70139564386748],
      size: [0.75,1.7,0.25],
      deg: -295,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-27.41376741283196,12,-5.70139564386748],
      size: [0.75,1.7,0.25],
      deg: -295,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [-24.2,6],
      slot: 'wall',
      color: 'c2a468',
      layers: [[-1,2.3320000000000003],[1.4,2.2],[11.9,2.09],[12.3,2.4200000000000004],[13.4,2.4200000000000004]]
    },
    {
      t: 'wall',
      path: [[-22.04,6],[-22.33,7.08],[-23.12,7.87],[-24.2,8.16],[-25.28,7.87],[-26.07,7.08],[-26.36,6],[-26.07,4.92],[-25.28,4.13],[-24.2,3.84],[-23.12,4.13],[-22.33,4.92]],
      h: 13.5,
      thick: 0.45,
      closed: true,
      color: 'c2a468',
      crenel: { w: 0.7, gap: 0.6, h: 0.8 }
    },
    {
      t: 'box',
      at: [-26.209207412846226,4.2,5.1882275120677175],
      size: [0.75,1.7,0.25],
      deg: -248,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-26.209207412846226,8.2,5.1882275120677175],
      size: [0.75,1.7,0.25],
      deg: -248,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-26.209207412846226,9.4,5.1882275120677175],
      size: [0.75,1.7,0.25],
      deg: -248,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-26.16396897450842,4.2,6.915813773192096],
      size: [0.75,1.7,0.25],
      deg: -295,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'box',
      at: [-26.16396897450842,9.4,6.915813773192096],
      size: [0.75,1.7,0.25],
      deg: -295,
      color: '2c251c',
      slot: 'trim'
    },
    {
      t: 'wall',
      path: [[-24,-4.2],[-24,4.4]],
      h: [10.4,10.4],
      thick: 1,
      color: 'c2a468',
      ragged: 0.03,
      step: 1.4,
      holes: [
        { edge: 0, at: 1.2040000000000004, w: 1.1, h: 2.3, sill: 5.6, head: 'round' },
        { edge: 0, at: 1.2040000000000004, w: 1.1, h: 2, sill: 1, head: 'flat' },
        { edge: 0, at: 3.2680000000000007, w: 1.1, h: 2.3, sill: 5.6, head: 'round' },
        { edge: 0, at: 3.2680000000000007, w: 1.1, h: 2, sill: 1, head: 'flat' },
        { edge: 0, at: 5.332000000000001, w: 1.1, h: 2.3, sill: 5.6, head: 'round' },
        { edge: 0, at: 5.332000000000001, w: 1.1, h: 2, sill: 1, head: 'flat' },
        { edge: 0, at: 7.396000000000001, w: 1.1, h: 2.3, sill: 5.6, head: 'round' },
        { edge: 0, at: 7.396000000000001, w: 1.1, h: 2, sill: 1, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-24,-13.8],[-24,-10.2]],
      h: [6.2,6.6],
      thick: 1,
      color: 'c2a468',
      ragged: 0.06,
      step: 1.4,
      holes: [{"edge":0,"at":1.8000000000000007,"w":2.6,"h":4.2,"sill":0,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-24,7.8],[-24,13.1]],
      h: [6.4,6],
      thick: 1,
      color: 'c2a468',
      ragged: 0.06,
      step: 1.4,
      holes: [
        { edge: 0, at: 1.5899999999999999, w: 1.1, h: 2.2, sill: 1.4, head: 'flat' },
        { edge: 0, at: 3.816, w: 1.1, h: 2.2, sill: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-24,13],[-15,13],[-6.8,13],[-6.8,5.3],[-6.8,-3.4]],
      h: [8,8.6,8,7,6.6],
      thick: 1,
      color: 'c2a468',
      ragged: 0.06,
      step: 1.4,
      holes: [
        { edge: 0, at: 2.25, w: 1.1, h: 2.2, sill: 1.2, head: 'round' },
        { edge: 0, at: 2.25, w: 1.1, h: 2.2, sill: 4.6, head: 'round' },
        { edge: 0, at: 6.3, w: 1.1, h: 2.2, sill: 1.2, head: 'round' },
        { edge: 0, at: 6.3, w: 1.1, h: 2.2, sill: 4.6, head: 'round' },
        { edge: 1, at: 2.05, w: 1.1, h: 2.2, sill: 1.2, head: 'round' },
        { edge: 1, at: 2.05, w: 1.1, h: 2.2, sill: 4.6, head: 'round' },
        { edge: 1, at: 5.739999999999999, w: 1.1, h: 2.2, sill: 1.2, head: 'round' },
        { edge: 1, at: 5.739999999999999, w: 1.1, h: 2.2, sill: 4.6, head: 'round' },
        { edge: 2, at: 3.85, w: 1.1, h: 2.2, sill: 1.4, head: 'round' },
        { edge: 3, at: 2.61, w: 1.1, h: 2.2, sill: 1.4, head: 'round' },
        { edge: 3, at: 6.089999999999999, w: 1.1, h: 2.2, sill: 1.4, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-24,-13.7],[-12,-13.7],[0,-13.7],[12,-13.7],[24.3,-13.7],[24.6,-3.4],[12,-3.4],[0,-3.4],[-14.6,-3.4]],
      h: [7,6.2,5.4,5.8,5.2,5.6,5,5.4,6.4],
      thick: 1,
      color: 'c2a468',
      ragged: 0.1,
      step: 1.4,
      holes: [
        { edge: 0, at: 3, w: 1.3, h: 2.6, sill: 1.2, head: 'round' },
        { edge: 0, at: 9, w: 1.3, h: 2.6, sill: 1.2, head: 'round' },
        { edge: 1, at: 3, w: 1.3, h: 2.6, sill: 1.2, head: 'round' },
        { edge: 1, at: 9, w: 1.3, h: 2.6, sill: 1.2, head: 'round' },
        { edge: 2, at: 3, w: 1.3, h: 2.6, sill: 1.2, head: 'round' },
        { edge: 2, at: 9, w: 1.3, h: 2.6, sill: 1.2, head: 'round' },
        { edge: 3, at: 3.075, w: 1.3, h: 2.6, sill: 1.2, head: 'round' },
        { edge: 3, at: 9.225000000000001, w: 1.3, h: 2.6, sill: 1.2, head: 'round' },
        { edge: 5, at: 3.7800000000000002, w: 1.3, h: 2.4, sill: 1.2, head: 'round' },
        { edge: 5, at: 9.072000000000001, w: 1.3, h: 2.4, sill: 1.2, head: 'round' },
        { edge: 6, at: 3.5999999999999996, w: 1.3, h: 2.4, sill: 1.2, head: 'round' },
        { edge: 6, at: 8.64, w: 1.3, h: 2.4, sill: 1.2, head: 'round' },
        { edge: 7, at: 4.38, w: 1.3, h: 2.4, sill: 1.2, head: 'round' },
        { edge: 7, at: 10.511999999999999, w: 1.3, h: 2.4, sill: 1.2, head: 'round' }
      ]
    },
    { t: 'wall', path: [[-15,-13.2],[-15,-4]], h: [8,8], thick: 0.8, color: 'b39660', ragged: 0.2, step: 1.4, holes: [] },
    { t: 'wall', path: [[3,-13.2],[3,-4]], h: [4.6,4], thick: 0.8, color: 'b39660', ragged: 0.25, step: 1.4, holes: [] }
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

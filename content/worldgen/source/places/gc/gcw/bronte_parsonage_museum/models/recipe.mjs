// Bronte Parsonage Museum: Two-storey Georgian parsonage of dark gritstone with a pedimented door, sash windows, end chimneys and a later gabled wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bronte_parsonage_museum',
  title: 'Bronte Parsonage Museum',
  anchor: [-1.95744743,53.83118653],
  heading: 0,
  description: 'Two-storey Georgian parsonage of dark gritstone with a pedimented door, sash windows, end chimneys and a later gabled wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '94866b', trim: 'ab9d80', roof: '5f615f', base: '7f735e', glass: '39434c', door: 'ece9e0' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-6.1,3.4],[6.2,5],[7.4,-4.1],[-4.9,-5.7]] },
      h: 6.2,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.42,
        w: 1.25,
        h: 0.66,
        lights: [3,4],
        surround: 'flat',
        frame: 'f1efe8',
        trim: 'ab9d80',
        n: 5,
        edge: 0.35
      },
      faces: { "1": 'blank' },
      quoins: true,
      base: { h: 0.4 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 7.5, over: 0.25, verge: 'coped' }
    },
    {
      of: { ring: [[5.9,8.2],[16.1,9.4],[18.2,-7.3],[7.9,-8.6]] },
      h: 6.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.42,
        w: 3.4,
        h: 0.66,
        lights: [9,4],
        surround: 'flat',
        frame: 'f1efe8',
        trim: 'ab9d80',
        n: 1
      },
      faces: {
        "1": {
          style: 'georgian',
          bay: 2.42,
          w: 1.25,
          h: 0.66,
          lights: [3,4],
          surround: 'flat',
          frame: 'f1efe8',
          trim: 'ab9d80',
          n: 3
        },
        "2": {
          style: 'georgian',
          bay: 2.42,
          w: 1.25,
          h: 0.66,
          lights: [3,4],
          surround: 'flat',
          frame: 'f1efe8',
          trim: 'ab9d80',
          n: 3
        }
      },
      quoins: true,
      base: { h: 0.4 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 97, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[-13.5,8.3],[-6.6,9.2],[-5.9,3.4],[-12.8,2.5]] },
      h: 2.9,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.42,
        w: 1.25,
        h: 0.66,
        lights: [3,4],
        surround: 'flat',
        frame: 'f1efe8',
        trim: 'ab9d80',
        n: 2
      },
      quoins: true,
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.25 }
    },
    {
      of: { ring: [[-17.6,2.7],[-12.8,3.2],[-6,3.3],[-5,-5.2],[-16.3,-6.8]] },
      h: 4.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1, h: 0.66, lights: [3,4], surround: 'flat', frame: 'f1efe8', trim: 'ab9d80' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.25 }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-4.9,-1.3,10.4,1,1.5,7.5],[6.2,0.1,10.4,1,1.5,7.5],[16.8,-0.5,9.6,1,1.3,7.5]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ab9d80',
      faces: [[[-0.977,0,4.439],[1.303,0,4.139],[1.303,3.15,4.139],[-0.977,3.15,4.439]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f1efe8',
      faces: [[[-0.476,0.55,4.414],[0.813,0.55,4.244],[0.813,2.75,4.244],[-0.476,2.75,4.414]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ab9d80',
      faces: [[[-1.149,3.1,4.664],[1.528,3.1,4.311],[0.189,3.9,4.487]]]
    },
    { near: 1, t: 'steps', mass: 0, edge: 0, w: 2.4, n: 4, h: 0.55, out: 0.4 },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: 'd8d5cb',
      faces: [[[-0.274,1.4,4.417],[0.093,1.4,4.369],[0.093,2.5,4.369],[-0.274,2.5,4.417]]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: 'd8d5cb',
      faces: [[[0.252,1.4,4.348],[0.618,1.4,4.3],[0.618,2.5,4.3],[0.252,2.5,4.348]]]
    },
    { near: 2, t: 'finial', at: [11.3,9.7,8.8], h: 0.8, kind: 'cross', color: 'ab9d80' }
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

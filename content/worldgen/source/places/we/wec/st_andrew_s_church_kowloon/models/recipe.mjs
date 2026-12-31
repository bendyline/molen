// St Andrew's Church, Kowloon: St Andrew's Church: a small red brick Victorian Gothic church with white stone dressings, a west gable with a large traceried window, a square tower with a white belfry and crenellated top at the south corner, and a side aisle with little gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_andrew_s_church_kowloon',
  title: 'St Andrew\'s Church, Kowloon',
  anchor: [114.1725142,22.3021314],
  heading: 0.07682,
  description: 'St Andrew\'s Church: a small red brick Victorian Gothic church with white stone dressings, a west gable with a large traceried window, a square tower with a white belfry and crenellated top at the south corner, and a side aisle with little gables.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  ground: false,
  tone: { wall: '9d5e4c', trim: 'ddd7c8', roof: '6c7a72', base: '8a6a5a', glass: '2e3846', door: '2a2a30', gold: 'c9a043' },
  mat: { wall: 'brick', roof: 'metal_painted', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.4,-0.9,27.8,8,0] },
      h: 8.6,
      floors: [1.5,1],
      face: { style: 'lancet', bay: 3.4, w: 0.9, h: 0.6, sillAt: 0.2, frame: 'ddd7c8', rows: { "0": 'blank' } },
      faces: { "3": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.25, verge: 'coped', gableColor: '9d5e4c' }
    },
    {
      of: { rect: [2.4,5.5,23.8,4.8,0] },
      y: 0.02,
      h: 5,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.2, h: 0.68, sillAt: 0.18, frame: 'ddd7c8', lights: [2,3] },
      cornice: 'simple',
      corniceColor: 'ddd7c8',
      roof: { type: 'shed', down: 90, pitch: 22 }
    },
    {
      of: { rect: [0.2,-6.05,27.4,2.3,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.2, h: 0.68, sillAt: 0.18, frame: 'ddd7c8', lights: [2,3] },
      cornice: 'simple',
      corniceColor: 'ddd7c8',
      roof: { type: 'shed', down: -90, pitch: 25 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 3, y: 2.9, w: 3.8, h: 5, head: 'pointed', frame: 'ddd7c8', lights: [4,4] },
    { t: 'rose', mass: 0, edge: 3, y: 10.2, r: 0.45, petals: 4 },
    { t: 'finial', at: [-14.3,-0.9], y: 12.7, kind: 'cross', h: 1.2, color: 'ddd7c8' },
    { t: 'door', mass: 2, edge: 3, w: 1.3, h: 2.5, head: 'pointed', surround: 'arch' },
    { t: 'bands', mass: 0, edges: [3], ys: [2.4], h: 0.3, out: 0.12, color: 'ddd7c8' },
    {
      t: 'tower',
      at: [-12.1,5.45],
      w: 4.5,
      h: 15.4,
      stages: [2.5,1.25],
      belfry: { n: 2, w: 0.8, h: 0.62, head: 'pointed' },
      quoins: 'ddd7c8',
      buttress: false,
      top: 'crenel',
      color: '9d5e4c'
    },
    { t: 'box', at: [-12.1,15,5.45], size: [4.6,0.55,4.6], color: 'ddd7c8' },
    { t: 'box', at: [-12.1,2.6,5.45], size: [4.75,0.3,4.75], color: 'ddd7c8' },
    { t: 'box', at: [-12.1,10.2,5.45], size: [4.75,0.3,4.75], color: 'ddd7c8' },
    { t: 'box', at: [-12.1,14.9,5.45], size: [4.75,0.3,4.75], color: 'ddd7c8' },
    { t: 'box', at: [-14.25,10.4,3.3], size: [0.55,6.2,0.55], color: 'ddd7c8', near: 1 },
    { t: 'box', at: [-9.95,10.4,3.3], size: [0.55,6.2,0.55], color: 'ddd7c8', near: 1 },
    { t: 'box', at: [-14.25,10.4,7.6], size: [0.55,6.2,0.55], color: 'ddd7c8', near: 1 },
    { t: 'box', at: [-9.95,10.4,7.6], size: [0.55,6.2,0.55], color: 'ddd7c8', near: 1 },
    { t: 'door', at: [-14.4,5.45], deg: 90, w: 1.6, h: 3, head: 'pointed' },
    { t: 'rose', at: [-14.4,5.45], deg: 90, y: 8.4, r: 0.75, petals: 6 },
    { t: 'gable', mass: 1, edge: 0, x: 3.5000000000000004, w: 3.2, rise: 2, out: 0.15, window: true },
    { t: 'gable', mass: 1, edge: 0, x: 8.5, w: 3.2, rise: 2, out: 0.15, window: true },
    { t: 'gable', mass: 1, edge: 0, x: 13.5, w: 3.2, rise: 2, out: 0.15, window: true },
    { t: 'gable', mass: 1, edge: 0, x: 18.5, w: 3.2, rise: 2, out: 0.15, window: true },
    { t: 'buttresses', mass: 1, edges: [0], bay: 5, w: 0.6, d: 0.6, h: 4.2, color: '9d5e4c' }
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

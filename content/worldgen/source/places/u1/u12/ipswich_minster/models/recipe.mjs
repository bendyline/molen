// Ipswich Minster: Ipswich Minster, St Mary-le-Tower: a dark flint church with pale stone dressings and a tall west tower whose stone belfry has paired pointed openings, corner pinnacles and an octagonal stone spire with small spire lights.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ipswich_minster',
  title: 'Ipswich Minster',
  anchor: [1.1554584,52.0583629],
  heading: 93,
  description: 'Ipswich Minster, St Mary-le-Tower: a dark flint church with pale stone dressings and a tall west tower whose stone belfry has paired pointed openings, corner pinnacles and an octagonal stone spire with small spire lights.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7d776a', trim: 'c6b695', roof: '6b6a66', base: '5f5a50', glass: '2a3038', door: '4a3424' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-4.5,-3.6,9.2,31.6,0] },
      h: 10.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.2, h: 0.2, sillAt: 0.72, lights: [3,3] },
      roof: { type: 'gable', pitch: 48, over: 0.35, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-11.6,0,5.2,38,0] },
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 4.8, w: 2, h: 0.62, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 2.8, down: 180, over: 0.3 }
    },
    {
      of: { rect: [3.1,-3.4,6.2,24.4,0] },
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 4.8, w: 2, h: 0.62, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 3.2, down: 0, over: 0.3 }
    },
    {
      of: { rect: [9.6,13.2,7.8,7.8,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 48, over: 0.35, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-4.5,16.2,8.4,8.4,0] },
      h: 19,
      floors: [9,10],
      face: 'blank',
      faces: { "0": { style: 'gothic', bay: 4, w: 2.2, h: 0.6, n: 1 } },
      base: { h: 1, out: 0.2 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4.5,16.2,8,8,0] },
      y: 19,
      h: 12,
      floors: 1,
      color: 'b9aa8a',
      face: 'blank',
      cornice: 'corbel',
      corniceColor: 'c6b695',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.6, h: 0.7 } }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 1, w: 2.2, h: 3.4, head: 'pointed' },
    { t: 'window', mass: 5, edge: 0, x: 2.45, y: 2.4, w: 1.8, h: 7.2, head: 'pointed' },
    { t: 'window', mass: 5, edge: 0, x: 5.55, y: 2.4, w: 1.8, h: 7.2, head: 'pointed' },
    { t: 'window', mass: 5, edge: 1, x: 2.45, y: 2.4, w: 1.8, h: 7.2, head: 'pointed' },
    { t: 'window', mass: 5, edge: 1, x: 5.55, y: 2.4, w: 1.8, h: 7.2, head: 'pointed' },
    { t: 'window', mass: 5, edge: 2, x: 2.45, y: 2.4, w: 1.8, h: 7.2, head: 'pointed' },
    { t: 'window', mass: 5, edge: 2, x: 5.55, y: 2.4, w: 1.8, h: 7.2, head: 'pointed' },
    { t: 'window', mass: 5, edge: 3, x: 2.45, y: 2.4, w: 1.8, h: 7.2, head: 'pointed' },
    { t: 'window', mass: 5, edge: 3, x: 5.55, y: 2.4, w: 1.8, h: 7.2, head: 'pointed' },
    { t: 'clock', near: 1, mass: 4, edge: 0, y: 15.4, r: 1.2 },
    { t: 'clock', near: 1, mass: 4, edge: 1, y: 15.4, r: 1.2 },
    { t: 'clock', near: 1, mass: 4, edge: 3, y: 15.4, r: 1.2 },
    { t: 'buttresses', mass: 4, edges: [0,1,2,3], n: 2, w: 1.1, d: 0.9, h: 18.4 },
    {
      t: 'turned',
      at: [-8.4,12.299999999999999],
      layers: [[19,0.55],[33,0.55],[33.1,0.66],[33.5,0.66]],
      n: 4,
      color: 'c6b695'
    },
    { t: 'turned', at: [-8.4,12.299999999999999], layers: [[33.5,0.55],[37.6,0.05]], n: 4, color: 'c6b695' },
    {
      t: 'turned',
      at: [-0.6000000000000001,12.299999999999999],
      layers: [[19,0.55],[33,0.55],[33.1,0.66],[33.5,0.66]],
      n: 4,
      color: 'c6b695'
    },
    {
      t: 'turned',
      at: [-0.6000000000000001,12.299999999999999],
      layers: [[33.5,0.55],[37.6,0.05]],
      n: 4,
      color: 'c6b695'
    },
    {
      t: 'turned',
      at: [-0.6000000000000001,20.099999999999998],
      layers: [[19,0.55],[33,0.55],[33.1,0.66],[33.5,0.66]],
      n: 4,
      color: 'c6b695'
    },
    {
      t: 'turned',
      at: [-0.6000000000000001,20.099999999999998],
      layers: [[33.5,0.55],[37.6,0.05]],
      n: 4,
      color: 'c6b695'
    },
    {
      t: 'turned',
      at: [-8.4,20.099999999999998],
      layers: [[19,0.55],[33,0.55],[33.1,0.66],[33.5,0.66]],
      n: 4,
      color: 'c6b695'
    },
    { t: 'turned', at: [-8.4,20.099999999999998], layers: [[33.5,0.55],[37.6,0.05]], n: 4, color: 'c6b695' },
    { t: 'turned', at: [-4.5,16.2], layers: [[31,3.6],[54,0.15]], n: 8, color: 'cdbf9e', deg: 22.5 },
    { t: 'box', at: [-4.5,32,19.2], size: [1.1,2.6,0.7], color: 'c6b695', deg: 0, near: 1 },
    { t: 'turned', at: [-4.5,19.2], layers: [[34.6,0.75],[36.8,0.05]], n: 4, color: 'c6b695', deg: 45, near: 1 },
    { t: 'box', at: [-1.5,32,16.2], size: [0.7,2.6,1.1], color: 'c6b695', deg: 0, near: 1 },
    { t: 'turned', at: [-1.5,16.2], layers: [[34.6,0.75],[36.8,0.05]], n: 4, color: 'c6b695', deg: 45, near: 1 },
    { t: 'box', at: [-4.5,32,13.2], size: [1.1,2.6,0.7], color: 'c6b695', deg: 0, near: 1 },
    { t: 'turned', at: [-4.5,13.2], layers: [[34.6,0.75],[36.8,0.05]], n: 4, color: 'c6b695', deg: 45, near: 1 },
    { t: 'box', at: [-7.5,32,16.2], size: [0.7,2.6,1.1], color: 'c6b695', deg: 0, near: 1 },
    { t: 'turned', at: [-7.5,16.2], layers: [[34.6,0.75],[36.8,0.05]], n: 4, color: 'c6b695', deg: 45, near: 1 },
    {
      t: 'rods',
      color: 'b09a5a',
      lines: [[[-4.5,53.6,16.2],[-4.5,55.4,16.2],0.12],[[-5.0040000000000004,54.824,16.2],[-3.996,54.824,16.2],0.11]]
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

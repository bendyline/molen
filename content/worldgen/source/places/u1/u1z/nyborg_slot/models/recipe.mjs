// Nyborg Slot: Nyborg Slot: the long medieval royal wing of red brick under a steep red tile roof, with crow-stepped end gables, round turrets with conical caps at the west corners, a jettied timber oriel, and the massive round Knud tower standing apart on the rampart.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nyborg_slot',
  title: 'Nyborg Slot',
  anchor: [10.78674155,55.31273291],
  heading: 71.27421215,
  description: 'Nyborg Slot: the long medieval royal wing of red brick under a steep red tile roof, with crow-stepped end gables, round turrets with conical caps at the west corners, a jettied timber oriel, and the massive round Knud tower standing apart on the rampart.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38.1,
    z: -71.5,
    step: 6,
    nx: 14,
    h: [0.5,0.3,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.6,-0.7,-0.9,-1,-1.1,-1.2,0.5,0.4,0.3,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.7,-0.9,-1,-1.1,-1.2,0.6,0.4,0.3,0.2,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.8,-0.9,-1,-1.1,0.6,0.4,0.3,0.2,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.7,-0.9,-1,-1.1,0.6,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-0.9,-1,0.6,0.5,0.4,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-0.9,-1,0.5,0.4,0.4,0.3,0.2,0.1,0,-0.2,-0.3,-0.4,-0.6,-0.7,-0.8,-0.9,0.5,0.4,0.3,0.2,0.2,0.1,0,-0.1,-0.3,-0.4,-0.5,-0.7,-0.8,-0.9,0.6,0.5,0.4,0.3,0.1,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,0.6,0.5,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,0.6,0.5,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,0.6,0.5,0.4,0.3,0.2,0.1,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.6,-0.7,0.6,0.5,0.4,0.3,0.2,0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,0.6,0.5,0.5,0.4,0.3,0.1,0,0,0,-0.2,-0.3,-0.4,-0.5,-0.7,0.6,0.5,0.4,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6]
  }
};

const design = {
  front: 19,
  tone: { wall: '9c5e47', trim: 'bfa288', base: '8a8478', roof: 'a8583a', glass: '272d30', door: '4a3020' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    {
      of: { ring: [[-30,-6.6],[32.1,-6.6],[32.2,5],[-30.1,5.3]] },
      h: 12.6,
      floors: [3.6,4,5],
      face: {
        style: 'mill',
        bay: 5.2,
        w: 1.1,
        h: 0.5,
        head: 'segment',
        surround: 'none',
        lights: [3,3],
        frame: 'b9b8ae',
        rows: { "0": { h: 0.18, w: 0.7, bay: 7 }, "1": { h: 0.35, w: 0.9 } }
      },
      base: { h: 0.7, out: 0.2, color: '8a8478' },
      courses: [2],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, over: 0.3, verge: 'stepped' }
    },
    {
      of: { circle: [-29.4,2.2,4.3,14] },
      y: 0.02,
      h: 15.2,
      floors: 3,
      face: {
        style: 'mill',
        bay: 4.5,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'none',
        lights: [3,3],
        frame: 'b9b8ae',
        rows: {  }
      },
      base: { h: 0.7, out: 0.2, color: '8a8478' },
      courses: [2],
      cornice: 'corbel',
      corniceColor: 'b99a80',
      roof: { type: 'cone', rise: 4.6, over: 0.45, finial: 'ball' }
    },
    {
      of: { circle: [29.4,2.6,4.3,14] },
      y: 0.02,
      h: 15.2,
      floors: 3,
      face: {
        style: 'mill',
        bay: 4.5,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'none',
        lights: [3,3],
        frame: 'b9b8ae',
        rows: {  }
      },
      base: { h: 0.7, out: 0.2, color: '8a8478' },
      courses: [2],
      cornice: 'corbel',
      corniceColor: 'b99a80',
      roof: { type: 'cone', rise: 4.6, over: 0.45, finial: 'ball' }
    },
    {
      of: { circle: [20.4,-59.8,7.2,18] },
      h: 16,
      floors: [4,4,4,4],
      face: {
        style: 'mill',
        bay: 9,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'none',
        lights: [3,3],
        frame: 'b9b8ae',
        rows: { "0": 'blank' }
      },
      base: { h: 0.9, out: 0.25, color: '8a8478' },
      cornice: 'corbel',
      corniceColor: 'b99a80',
      roof: { type: 'cone', rise: 6.8, over: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [9,7.4,6], size: [4.4,3.4,1.5], color: '5a4436', deg: 0 },
    { t: 'box', at: [7.8,8.6,6.8], size: [0.75,1.3,0.1], color: '2a2e30', deg: 0, near: 1 },
    { t: 'box', at: [9,8.6,6.8], size: [0.75,1.3,0.1], color: '2a2e30', deg: 0, near: 1 },
    { t: 'box', at: [10.2,8.6,6.8], size: [0.75,1.3,0.1], color: '2a2e30', deg: 0, near: 1 },
    { t: 'sheet', color: 'a8583a', faces: [[[6.5,10.8,6.95],[11.5,10.8,6.95],[11.5,12.4,5.2],[6.5,12.4,5.2]]] },
    {
      t: 'rods',
      color: '4a382c',
      near: 2,
      lines: [[[7.2,6,5.25],[7.2,7.45,6.6],0.12],[[9,6,5.25],[9,7.45,6.6],0.12],[[10.8,6,5.25],[10.8,7.45,6.6],0.12]]
    },
    { t: 'chimneys', color: '9c5e47', at: [[-18,-0.6,21,1.3,0.9],[12,-0.6,21,1.3,0.9]] },
    { t: 'door', mass: 0, edge: 2, u: 0.45, w: 1.8, h: 3, head: 'pointed' },
    { t: 'wall', path: [[31,-7],[20.4,-52.8]], h: 3.2, thick: 1.2 }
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

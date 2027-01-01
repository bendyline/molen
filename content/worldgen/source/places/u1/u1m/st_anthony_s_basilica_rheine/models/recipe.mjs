// St Anthony's Basilica, Rheine: St Anthony's Basilica in Rheine: a large neo-Romanesque church of brown-yellow sandstone with green copper roofs, a very tall west tower full of small round-arched openings ending in gables, corner turrets and a slender green spire, and an octagonal crossing tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_anthony_s_basilica_rheine',
  title: 'St Anthony\'s Basilica, Rheine',
  anchor: [7.44953531,52.28196382],
  heading: 53.13010235,
  description: 'St Anthony\'s Basilica in Rheine: a large neo-Romanesque church of brown-yellow sandstone with green copper roofs, a very tall west tower full of small round-arched openings ending in gables, corner turrets and a slender green spire, and an octagonal crossing tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '9d8a6c', trim: 'b5a488', roof: '79a896', base: '7d705a', glass: '262a30', door: '43302a', gold: 'c9a640' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'metal_copper' },
  masses: [
    {
      of: { rect: [0,6,25,47,0] },
      h: 12.5,
      floors: 1,
      face: { style: 'romanesque', bay: 4.2, w: 1.3, h: 0.5, sillAt: 0.26, surround: 'arch', trim: 'b5a488' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [0,6,13.6,47,0] },
      h: 21,
      floors: [13,8],
      face: {
        style: 'romanesque',
        bay: 3.6,
        w: 1.2,
        h: 0.55,
        sillAt: 0.26,
        surround: 'arch',
        trim: 'b5a488',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [0,-12.5,34,13.4,0] },
      h: 21,
      floors: [11,10],
      face: { style: 'romanesque', bay: 4.2, w: 1.3, h: 0.5, sillAt: 0.26, surround: 'arch', trim: 'b5a488' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, over: 0.3, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [0,-24.5,15,11,0] },
      h: 20,
      floors: [11,9],
      face: { style: 'romanesque', bay: 4.2, w: 1.3, h: 0.5, sillAt: 0.26, surround: 'arch', trim: 'b5a488' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, over: 0.3, dir: 90 }
    },
    {
      of: { apse: [0,-30,7.4,270,10,0.2] },
      h: 16,
      floors: [8,8],
      face: { style: 'romanesque', bay: 3, w: 1.1, h: 0.5, sillAt: 0.26, surround: 'arch', trim: 'b5a488' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 40 }
    },
    {
      of: { rect: [0,-26,24.6,8,0] },
      h: 10,
      floors: 1,
      face: { style: 'romanesque', bay: 4.2, w: 1.3, h: 0.5, sillAt: 0.26, surround: 'arch', trim: 'b5a488' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { circle: [0,-12.5,8.4,8,22.5] },
      h: 36,
      floors: [27,9],
      y: 0.02,
      face: {
        style: 'romanesque',
        n: 3,
        w: 1.1,
        h: 0.55,
        surround: 'arch',
        trim: 'b5a488',
        glass: '1f2226',
        rows: { "0": 'blank' }
      },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 12, finial: 'cross' }
    },
    {
      of: { rect: [-11,33,9,10,0] },
      h: 13,
      floors: 2,
      face: { style: 'romanesque', bay: 4.2, w: 1.3, h: 0.5, sillAt: 0.26, surround: 'arch', trim: 'b5a488' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 34 }
    },
    {
      of: { rect: [11,33,9,10,0] },
      h: 13,
      floors: 2,
      face: { style: 'romanesque', bay: 4.2, w: 1.3, h: 0.5, sillAt: 0.26, surround: 'arch', trim: 'b5a488' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 34 }
    },
    {
      of: { rect: [0,35.5,13.2,13,0] },
      h: 62,
      floors: [15,8,8,8,9,14],
      y: 0.02,
      face: {
        style: 'romanesque',
        n: 3,
        w: 1.3,
        h: 0.55,
        surround: 'arch',
        trim: 'b5a488',
        glass: '1f2226',
        rows: {
          "0": 'blank',
          "1": { style: 'romanesque', n: 4, w: 0.9, h: 0.45, surround: 'arch', trim: 'b5a488', glass: '1f2226' },
          "2": { style: 'romanesque', n: 3, w: 1.3, h: 0.55, surround: 'arch', trim: 'b5a488', glass: '1f2226' },
          "3": { style: 'romanesque', n: 4, w: 0.9, h: 0.45, surround: 'arch', trim: 'b5a488', glass: '1f2226' },
          "4": { style: 'romanesque', n: 3, w: 1.3, h: 0.55, surround: 'arch', trim: 'b5a488', glass: '1f2226' },
          "5": { style: 'romanesque', n: 2, w: 2.4, h: 0.62, surround: 'arch', trim: 'b5a488', glass: '1f2226' }
        }
      },
      courses: [1,3,5],
      cornice: 'corbel',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 9, edge: 0, u: 0.5, w: 4, h: 6.5, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 9, edge: 0, y: 10.8, r: 2.2, petals: 8 },
    { t: 'gable', mass: 9, edge: 0, w: 9.5, rise: 8.5, out: 0.2, window: false },
    { t: 'gable', mass: 9, edge: 1, w: 9.5, rise: 8.5, out: 0.2, window: false },
    { t: 'gable', mass: 9, edge: 2, w: 9.5, rise: 8.5, out: 0.2, window: false },
    { t: 'gable', mass: 9, edge: 3, w: 9.5, rise: 8.5, out: 0.2, window: false },
    { t: 'turned', at: [0,35.5], slot: 'wall', color: '9d8a6c', n: 8, deg: 22.5, layers: [[62,6.2],[72,5.8]] },
    { t: 'turned', at: [0,35.5], slot: 'trim', color: '5d6660', n: 8, deg: 22.5, layers: [[72,6.3],[83,3.5]] },
    { t: 'turned', at: [0,35.5], slot: 'trim', color: '79a896', n: 8, deg: 22.5, layers: [[83,3.8],[99,0.25],[100,0.2]] },
    { t: 'finial', at: [0,35.5], y: 100, h: 3, kind: 'cross' },
    { t: 'turned', at: [-5.3,30.3], slot: 'wall', color: '9d8a6c', n: 8, layers: [[62,1.6],[70,1.6]] },
    { t: 'turned', at: [-5.3,30.3], slot: 'trim', color: '79a896', n: 8, layers: [[70,1.9500000000000002],[77,0.05]] },
    { t: 'turned', at: [5.3,30.3], slot: 'wall', color: '9d8a6c', n: 8, layers: [[62,1.6],[70,1.6]] },
    { t: 'turned', at: [5.3,30.3], slot: 'trim', color: '79a896', n: 8, layers: [[70,1.9500000000000002],[77,0.05]] },
    { t: 'turned', at: [-5.3,40.7], slot: 'wall', color: '9d8a6c', n: 8, layers: [[62,1.6],[70,1.6]] },
    { t: 'turned', at: [-5.3,40.7], slot: 'trim', color: '79a896', n: 8, layers: [[70,1.9500000000000002],[77,0.05]] },
    { t: 'turned', at: [5.3,40.7], slot: 'wall', color: '9d8a6c', n: 8, layers: [[62,1.6],[70,1.6]] },
    { t: 'turned', at: [5.3,40.7], slot: 'trim', color: '79a896', n: 8, layers: [[70,1.9500000000000002],[77,0.05]] },
    { t: 'turned', at: [-8.6,39], slot: 'wall', color: '9d8a6c', n: 8, layers: [[0,2.1],[33,2.1]] },
    { t: 'turned', at: [-8.6,39], slot: 'trim', color: '79a896', n: 8, layers: [[33,2.45],[40,0.05]] },
    { t: 'turned', at: [8.6,39], slot: 'wall', color: '9d8a6c', n: 8, layers: [[0,2.1],[33,2.1]] },
    { t: 'turned', at: [8.6,39], slot: 'trim', color: '79a896', n: 8, layers: [[33,2.45],[40,0.05]] },
    { t: 'turned', at: [-8.4,-4.6], slot: 'wall', color: '9d8a6c', n: 8, layers: [[0,1.5],[33,1.5]] },
    { t: 'turned', at: [-8.4,-4.6], slot: 'trim', color: '79a896', n: 8, layers: [[33,1.85],[39,0.05]] },
    { t: 'turned', at: [8.4,-4.6], slot: 'wall', color: '9d8a6c', n: 8, layers: [[0,1.5],[33,1.5]] },
    { t: 'turned', at: [8.4,-4.6], slot: 'trim', color: '79a896', n: 8, layers: [[33,1.85],[39,0.05]] },
    { t: 'turned', at: [-14.5,-18.5], slot: 'wall', color: '9d8a6c', n: 8, layers: [[0,1.6],[24,1.6]], near: 1 },
    {
      t: 'turned',
      at: [-14.5,-18.5],
      slot: 'trim',
      color: '79a896',
      n: 8,
      layers: [[24,1.9500000000000002],[30,0.05]],
      near: 1
    },
    { t: 'turned', at: [14.5,-18.5], slot: 'wall', color: '9d8a6c', n: 8, layers: [[0,1.6],[24,1.6]], near: 1 },
    {
      t: 'turned',
      at: [14.5,-18.5],
      slot: 'trim',
      color: '79a896',
      n: 8,
      layers: [[24,1.9500000000000002],[30,0.05]],
      near: 1
    }
  ],
  bury: 1.15
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

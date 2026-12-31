// San Joaquin Church (Iloilo): Coral stone church whose wide triangular pediment is filled with a carved battle scene, with a bell tower of octagonal stages and a small dome beside the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'san_joaquin_church_iloilo',
  title: 'San Joaquin Church (Iloilo)',
  anchor: [122.1410288,10.58595146],
  heading: 56.5237217,
  description: 'Coral stone church whose wide triangular pediment is filled with a carved battle scene, with a bell tower of octagonal stages and a small dome beside the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a3957a', trim: 'bcae90', base: '857a66', roof: '7e7a74', glass: '3a3a3a', door: '4a3020' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[10.6,-36.2],[-6,-36.2],[-6,33],[10.6,33]] },
      h: 9.6,
      floors: 1,
      face: { style: 'arched', bay: 7, w: 1.7, h: 0.42, sillAt: 0.46 },
      faces: { "0": 'blank' },
      base: { h: 1, out: 0.3 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 41, dir: 90, over: 0.2, verge: 'coped', gableColor: 'b3a283', maxGable: 18 }
    },
    {
      of: { ring: [[8,33],[-4,33],[-4,37.2],[8,37.2]] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1, h: 0.4, sillAt: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.3 },
      y: 0.02
    },
    {
      of: { ring: [[-6,-36.6],[-13,-36.6],[-13,-29.6],[-6,-29.6]] },
      h: 11,
      floors: [1,1],
      face: { style: 'arched', bay: 6, w: 1.4, h: 0.5, n: 1 },
      base: { h: 1, out: 0.3 },
      courses: [1],
      cornice: 'classical',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { circle: [-9.5,-33.1,3.3,8,22.5] },
      y: 11,
      h: 5.2,
      face: { style: 'arched', bay: 2.3, w: 1.3, h: 3, sillAt: 0.15, glass: '1c1a18' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [-9.5,-33.1,2.6,8,22.5] },
      y: 16.2,
      h: 3.8,
      face: { style: 'arched', bay: 1.9, w: 1, h: 2.3, sillAt: 0.15, glass: '1c1a18' },
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 2.4 }
    },
    {
      of: { circle: [-9.5,-33.1,0.9,8,22.5] },
      y: 21.8,
      h: 1.4,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'dome', rise: 0.9, finial: 'cross' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.8, h: 4.4, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 0, u: 0.16, w: 1.5, h: 2.6, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, u: 0.16, y: 5.4, w: 1.1, h: 2.1, head: 'round' },
    { t: 'door', mass: 0, edge: 0, u: 0.84, w: 1.5, h: 2.6, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, u: 0.84, y: 5.4, w: 1.1, h: 2.1, head: 'round' },
    { t: 'window', mass: 0, edge: 0, y: 5.6, w: 1.3, h: 2.3, head: 'round' },
    { t: 'boxes', slot: 'trim', color: 'bcae90', at: [[2.3,9.2,-36.45,17.2,0.5,0.6]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'bcae90',
      at: [[2.3,8.6,-36.3,16.8,0.3,0.3],[2.3,4.6,-36.3,16.8,0.3,0.3]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'b0a286', at: [[-5.7,0,-36.35,0.5,9.2,0.35]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b0a286', at: [[-1.6,0,-36.35,0.5,9.2,0.35]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b0a286', at: [[-0.4,0,-36.35,0.5,9.2,0.35]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b0a286', at: [[6.2,0,-36.35,0.5,9.2,0.35]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b0a286', at: [[10.3,0,-36.35,0.5,9.2,0.35]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b0a286', at: [[4.9,0,-36.35,0.5,9.2,0.35]], near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7c5e4e',
      at: [[2.3,9.9,-36.36,13.4,1.1,0.14],[2.3,11,-36.36,10.6,1,0.14],[2.3,12,-36.36,7.8,1,0.14],[2.3,13,-36.36,5,1,0.14],[2.3,14,-36.36,2.4,1,0.14]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '55463c',
      at: [[-3.6,10,-36.47,0.55,1,0.1],[-2.13,10,-36.47,0.55,1.3,0.1],[-0.6600000000000001,10,-36.47,0.55,1.6,0.1],[0.81,10,-36.47,0.55,1,0.1],[2.28,10,-36.47,0.55,1.3,0.1],[3.7499999999999996,10,-36.47,0.55,1.6,0.1],[5.220000000000001,10,-36.47,0.55,1,0.1],[6.6899999999999995,10,-36.47,0.55,1.3,0.1],[8.16,10,-36.47,0.55,1.6,0.1],[-0.7,12,-36.47,0.5,0.8,0.1],[0.8,12,-36.47,0.5,1.3,0.1],[2.3,12,-36.47,0.5,0.8,0.1],[3.8,12,-36.47,0.5,1.3,0.1],[5.3,12,-36.47,0.5,0.8,0.1]],
      near: 2
    },
    {
      t: 'turned',
      at: [-5.8,-36.1],
      n: 6,
      slot: 'trim',
      layers: [[10.2,0.4],[11.2,0.4],[11.6,0.55],[12.399999999999999,0.05]]
    },
    {
      t: 'turned',
      at: [10.4,-36.1],
      n: 6,
      slot: 'trim',
      layers: [[10.2,0.4],[11.2,0.4],[11.6,0.55],[12.399999999999999,0.05]]
    },
    { t: 'turned', at: [2.3,-36.1], n: 6, slot: 'trim', layers: [[17,0.4],[18,0.4],[18.4,0.55],[19.2,0.05]] },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 9, w: 1.2, d: 1, h: 8 }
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

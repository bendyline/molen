// Temple of Mut, Jebel Barkal: Ruined forecourt of a rock-cut temple at the foot of Jebel Barkal: two tall sandstone columns with Hathor heads, broken column drums and the dark doorway cut into the rock behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_mut_jebel_barkal',
  title: 'Temple of Mut, Jebel Barkal',
  anchor: [31.82890742,18.53475698],
  heading: -30,
  description: 'Ruined forecourt of a rock-cut temple at the foot of Jebel Barkal: two tall sandstone columns with Hathor heads, broken column drums and the dark doorway cut into the rock behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c79a66', trim: '9a7248', base: 'b98d5e', roof: 'c79a66', glass: '2a1f16', door: '2a1f16' },
  mat: { wall: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[6,-9],[-6,-9],[-6,-7.4],[6,-7.4]] },
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'c79a66' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall', at: [[-2.6,0,2,2.6,0.5,2.6],[-2.6,0.5,2,2.1,0.45,2.1]] },
    { t: 'turned', at: [-2.6,2], n: 10, slot: 'wall', layers: [[0.95,0.85],[2,0.9],[6.1,0.74],[6.15,0.8],[6.4,0.72]] },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-2.6,6.4,2,1.55,1.5,1.45],[-2.6,7.9,2,1.75,0.18,1.6],[-2.6,8.08,2,1.3,1,1.05],[-2.6,9.08,2,1.55,0.22,1.2]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9a7248',
      near: 1,
      at: [[-2.6,6.7,2.75,0.8,1,0.1],[-3.22,6.5,2.74,0.24,1.2,0.1],[-1.98,6.5,2.74,0.24,1.2,0.1],[-2.6,8.25,2.54,0.5,0.65,0.1]]
    },
    { t: 'boxes', slot: 'wall', at: [[2.6,0,2,2.6,0.5,2.6],[2.6,0.5,2,2.1,0.45,2.1]] },
    { t: 'turned', at: [2.6,2], n: 10, slot: 'wall', layers: [[0.95,0.85],[2,0.9],[6.1,0.74],[6.15,0.8],[6.4,0.72]] },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[2.6,6.4,2,1.55,1.5,1.45],[2.6,7.9,2,1.75,0.18,1.6],[2.6,8.08,2,1.3,1,1.05],[2.6,9.08,2,1.55,0.22,1.2]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9a7248',
      near: 1,
      at: [[2.6,6.7,2.75,0.8,1,0.1],[1.98,6.5,2.74,0.24,1.2,0.1],[3.22,6.5,2.74,0.24,1.2,0.1],[2.6,8.25,2.54,0.5,0.65,0.1]]
    },
    { t: 'turned', at: [-6,3], n: 8, near: 1, slot: 'wall', layers: [[0,0.95],[0.25,0.82],[1.6,0.78]] },
    { t: 'turned', at: [-5,-1], n: 8, near: 1, slot: 'wall', layers: [[0,0.95],[0.25,0.82],[2.2,0.78]] },
    { t: 'turned', at: [-2.6,-3], n: 8, near: 1, slot: 'wall', layers: [[0,0.95],[0.25,0.82],[1,0.78]] },
    { t: 'turned', at: [2.6,-3], n: 8, near: 1, slot: 'wall', layers: [[0,0.95],[0.25,0.82],[1.4,0.78]] },
    { t: 'turned', at: [5.2,-1], n: 8, near: 1, slot: 'wall', layers: [[0,0.95],[0.25,0.82],[2.6,0.78]] },
    { t: 'turned', at: [6.2,3.2], n: 8, near: 1, slot: 'wall', layers: [[0,0.95],[0.25,0.82],[0.9,0.78]] },
    { t: 'turned', at: [-2.6,6.6], n: 8, near: 1, slot: 'wall', layers: [[0,0.95],[0.25,0.82],[0.8,0.78]] },
    { t: 'turned', at: [2.6,6.6], n: 8, near: 1, slot: 'wall', layers: [[0,0.95],[0.25,0.82],[1.2,0.78]] },
    {
      t: 'boxes',
      slot: 'wall',
      near: 1,
      at: [[-7.4,0,5.6,1.2,0.6,0.8,30],[7,0,6,1.4,0.5,0.9,-20],[0.4,0,5,1,0.5,0.7,55],[-4,0,7.4,0.9,0.45,0.9,10],[4.4,0,0.4,1.1,0.55,0.8,70]]
    },
    { t: 'wall', path: [[-7,-7],[-7,4]], thick: 0.9, h: 1.4 },
    { t: 'wall', path: [[7,-7],[7,4]], thick: 0.9, h: 1.1 },
    { t: 'door', mass: 0, edge: 2, w: 1.8, h: 3, head: 'flat', surround: 'flat', color: '241a12' },
    {
      t: 'rock',
      at: [0,-13],
      w: 19,
      d: 9.5,
      h: 7.5,
      shape: [[0,1],[0.6,0.86],[1,0.4]],
      rough: 0.11,
      seed: 4,
      color: 'b98d5e'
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

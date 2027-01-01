// Viking Ship Museum (Roskilde): The Viking Ship Hall on Roskilde fjord, a long hall of raw concrete from 1969: a deep upper brow carried on square pillars in front of a recessed wall with a long band of narrow windows, open under the brow toward the water at one end, with two low slanting roof lights.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'viking_ship_museum_roskilde',
  title: 'Viking Ship Museum (Roskilde)',
  anchor: [12.0814606,55.6508988],
  heading: 0.136512,
  description: 'The Viking Ship Hall on Roskilde fjord, a long hall of raw concrete from 1969: a deep upper brow carried on square pillars in front of a recessed wall with a long band of narrow windows, open under the brow toward the water at one end, with two low slanting roof lights.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[35.67,17.66],[35.63,-17.89],[-35.57,-18.32],[-34.62,18.04]]}],
  parts: [
    { ring: [[2.9,-1.3],[24.49,-1.23],[24.43,-7.01],[2.8,-6.75]] },
    { ring: [[-21.59,-1.26],[-0.19,-1.05],[-0.23,-7],[-21.54,-6.52]] }
  ]
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'b2ada1', wall2: '8f8b81', trim: 'bcb7ab', roof: '77756e', base: '7f7c73', glass: '2c3a42', door: '3a4146' },
  mat: { wall: 'concrete_plain', wall2: 'concrete_plain', trim: 'concrete_plain', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-33.4,-16.4],[24.5,-16.2],[24.5,16],[-32.6,16.2]] },
      h: 5.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 1.95, w: 1.35, h: 0.52, sillAt: 0.4, lights: [1,2] },
      faces: { "1": { style: 'curtain', h: 0.8, sillAt: 0.08, mullion: 1.8 } },
      base: { h: 0.9, out: 0.12, color: '7f7c73' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    { of: 'plan', y: 5.35, h: 2.75, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'flat', parapet: 0.25 } },
    {
      of: 'part:0',
      y: 8.1,
      h: 0.45,
      floors: 1,
      face: { style: 'ribbon', h: 0.7, sillAt: 0.15, mullion: 1.8 },
      cornice: 'none',
      roof: { type: 'shed', down: 90, rise: 1.3, over: 0.5 }
    },
    {
      of: 'part:1',
      y: 8.1,
      h: 0.45,
      floors: 1,
      face: { style: 'ribbon', h: 0.7, sillAt: 0.15, mullion: 1.8 },
      cornice: 'none',
      roof: { type: 'shed', down: 90, rise: 1.3, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a9a498',
      at: [[-35.1,0,17.45,0.55,5.4,0.55,0],[-29.25,0,17.45,0.55,5.4,0.55,0],[-23.4,0,17.45,0.55,5.4,0.55,0],[-17.55,0,17.45,0.55,5.4,0.55,0],[-11.7,0,17.45,0.55,5.4,0.55,0],[-5.85,0,17.45,0.55,5.4,0.55,0],[0,0,17.45,0.55,5.4,0.55,0],[5.85,0,17.45,0.55,5.4,0.55,0],[11.7,0,17.45,0.55,5.4,0.55,0],[17.55,0,17.45,0.55,5.4,0.55,0],[23.4,0,17.45,0.55,5.4,0.55,0],[29.25,0,17.45,0.55,5.4,0.55,0],[35.1,0,17.45,0.55,5.4,0.55,0],[-35.2,0,-17.6,0.55,5.4,0.55,0],[-29.35,0,-17.6,0.55,5.4,0.55,0],[-23.5,0,-17.6,0.55,5.4,0.55,0],[-17.65,0,-17.6,0.55,5.4,0.55,0],[-11.8,0,-17.6,0.55,5.4,0.55,0],[-5.95,0,-17.6,0.55,5.4,0.55,0],[-0.1,0,-17.6,0.55,5.4,0.55,0],[5.75,0,-17.6,0.55,5.4,0.55,0],[11.6,0,-17.6,0.55,5.4,0.55,0],[17.45,0,-17.6,0.55,5.4,0.55,0],[23.3,0,-17.6,0.55,5.4,0.55,0],[29.15,0,-17.6,0.55,5.4,0.55,0],[35,0,-17.6,0.55,5.4,0.55,0],[35.1,0,-12,0.55,5.4,0.55,0],[35.1,0,-6,0.55,5.4,0.55,0],[35.1,0,0,0.55,5.4,0.55,0],[35.1,0,6,0.55,5.4,0.55,0],[35.1,0,12,0.55,5.4,0.55,0],[-35.1,0,-12,0.55,5.4,0.55,0],[-35.1,0,-6,0.55,5.4,0.55,0],[-35.1,0,0,0.55,5.4,0.55,0],[-35.1,0,6,0.55,5.4,0.55,0],[-35.1,0,12,0.55,5.4,0.55,0]]
    },
    { t: 'bands', mass: 1, ys: [0.12], h: 0.45, out: 0.3, color: 'bcb7ab' },
    { t: 'bands', mass: 1, ys: [2.35], h: 0.35, out: 0.18, color: 'bcb7ab' },
    { t: 'fins', mass: 1, edges: [1,3], bay: 5.85, w: 0.4, d: 0.22, color: 'a9a498', near: 2 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a19d92',
      faces: [[[13,0,18.3],[13,0,20],[21,5.3,20],[21,5.3,18.3]],[[13,0,20],[21,5.3,20],[21,6.3,20],[13,1,20]]]
    },
    { t: 'box', at: [22.3,5,17.9], size: [2.8,0.35,4], color: 'a19d92', deg: 0 },
    { t: 'box', at: [23.4,0,19.3], size: [0.4,5,0.4], color: 'a9a498', deg: 0 },
    { t: 'door', mass: 0, edge: 2, u: 0.75, w: 3.4, h: 2.8, surround: 'none', lights: [4,1] }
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

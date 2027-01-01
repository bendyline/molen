// Negishi Racecourse: Ruined grandstand of the 1929 Negishi racecourse: a tall concrete rear wall with arched windows and three square towers with round windows near their tops, one end overgrown with ivy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'negishi_racecourse',
  title: 'Negishi Racecourse',
  anchor: [139.6362811,35.4243626],
  heading: -48.9,
  description: 'Ruined grandstand of the 1929 Negishi racecourse: a tall concrete rear wall with arched windows and three square towers with round windows near their tops, one end overgrown with ivy.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -35,
    z: -19.6,
    step: 6,
    nx: 13,
    h: [-4.5,-3.7,-3.2,-3,-2.8,-2.7,-3.1,-3.4,-3.8,-4.1,-4.2,-4.6,-5,-3.6,-2.8,-2.1,-1.6,-1.6,-1.6,-1.7,-2.1,-2.7,-3.3,-3.6,-4,-5.2,-2.7,-2,-1.2,-0.6,-0.5,-0.6,-0.6,-1.2,-1.9,-2.5,-2.9,-3.8,-5.3,-2.1,-1.1,-0.6,-0.1,0.4,0.5,-0.2,-0.7,-1.2,-1.8,-2.7,-3.5,-4.9,-1.5,-0.8,0,0.5,0.9,0.6,0.1,-0.5,-1,-1.6,-2.5,-3.3,-4.4,-1.7,-0.9,0.1,0.8,0.4,0.2,0.2,-0.6,-1.4,-1.8,-2.3,-3.5,-5.3,-2.1,-1.3,-0.5,-0.1,-0.2,-0.4,-0.8,-1.6,-2.3,-2.6,-3,-4.4,-6.3,-2.3,-2.1,-1.6,-1.3,-1.1,-1.7,-2.5,-3.1,-3.7,-4.2,-4.8,-5.6,-7.2,-2.8,-2.7,-2.6,-2.2,-2.6,-3.4,-4.2,-4.9,-5.3,-5.8,-6.5,-7.2,-8.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a59a80', trim: 'c2b8a0', roof: '6e6a60', base: '8a8272', glass: '2c3032', door: '3a3630' },
  mat: { wall: 'concrete_panel', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-0.8,-0.5,56,30,0] },
      h: 17,
      floors: [5,6.5,5.5],
      face: {
        style: 'arched',
        bay: 3.8,
        w: 2,
        h: 0.7,
        frame: '6a665c',
        rows: { "0": { head: 'flat' }, "2": { head: 'flat', w: 1.4 } }
      },
      courses: [1,2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-25,14.6,8.6,8.6,0] },
      h: 26,
      y: 0.02,
      color: 'a89a7a',
      floors: [5,6.5,5.5,2,7],
      face: { style: 'arched', n: 1, w: 1.6, h: 0.6, rows: { "0": 'blank', "4": 'blank' } },
      courses: [3,4],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-2,14.6,8.6,8.6,0] },
      h: 27,
      y: 0.04,
      color: 'a89a7a',
      floors: [5,6.5,5.5,3,7],
      face: { style: 'arched', n: 1, w: 1.6, h: 0.6, rows: { "0": 'blank', "4": 'blank' } },
      courses: [3,4],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [24,14.6,8.6,8.6,0] },
      h: 31,
      y: 0.06,
      color: '5f7a44',
      floors: [5,6.5,5.5,7,7],
      face: { style: 'arched', n: 1, w: 1.6, h: 0.6, rows: { "0": 'blank', "4": 'blank' } },
      courses: [3,4],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'rose', mass: 1, edge: 0, u: 0.3, y: 22, r: 1.05, petals: 4 },
    { t: 'rose', mass: 1, edge: 0, u: 0.7, y: 22, r: 1.05, petals: 4 },
    { t: 'rose', mass: 1, edge: 1, u: 0.3, y: 22, r: 1.05, petals: 4 },
    { t: 'rose', mass: 1, edge: 1, u: 0.7, y: 22, r: 1.05, petals: 4 },
    { t: 'rose', mass: 1, edge: 3, u: 0.3, y: 22, r: 1.05, petals: 4 },
    { t: 'rose', mass: 1, edge: 3, u: 0.7, y: 22, r: 1.05, petals: 4 },
    { t: 'rose', mass: 2, edge: 0, u: 0.3, y: 23, r: 1.05, petals: 4 },
    { t: 'rose', mass: 2, edge: 0, u: 0.7, y: 23, r: 1.05, petals: 4 },
    { t: 'rose', mass: 2, edge: 1, u: 0.3, y: 23, r: 1.05, petals: 4 },
    { t: 'rose', mass: 2, edge: 1, u: 0.7, y: 23, r: 1.05, petals: 4 },
    { t: 'rose', mass: 2, edge: 3, u: 0.3, y: 23, r: 1.05, petals: 4 },
    { t: 'rose', mass: 2, edge: 3, u: 0.7, y: 23, r: 1.05, petals: 4 },
    { t: 'rose', mass: 3, edge: 0, u: 0.3, y: 27, r: 1.05, petals: 4 },
    { t: 'rose', mass: 3, edge: 0, u: 0.7, y: 27, r: 1.05, petals: 4 },
    { t: 'rose', mass: 3, edge: 1, u: 0.3, y: 27, r: 1.05, petals: 4 },
    { t: 'rose', mass: 3, edge: 1, u: 0.7, y: 27, r: 1.05, petals: 4 },
    { t: 'rose', mass: 3, edge: 3, u: 0.3, y: 27, r: 1.05, petals: 4 },
    { t: 'rose', mass: 3, edge: 3, u: 0.7, y: 27, r: 1.05, petals: 4 },
    { t: 'relief', mass: 0, edge: 0, u: 0.77, y: 0, w: 11, h: 15.5, d: 0.25, color: '56703c' },
    { t: 'relief', mass: 3, edge: 1, u: 0.5, y: 0, w: 8.2, h: 22, d: 0.2, color: '4f6a36' },
    { t: 'relief', mass: 1, edge: 0, u: 0.2, y: 0, w: 2.4, h: 9, d: 0.2, color: '5f7a44' },
    { t: 'wall', path: [[-31,24],[31,24]], thick: 0.4, h: 1.4, slot: 'base', color: '8a5a48' }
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

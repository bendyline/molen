// George Caleb Bingham House: The painter George Caleb Bingham’s house in Arrow Rock: a low red-painted brick house on a stone footing with white windows, gray shingle gables and tall red end chimneys, joined to a white clapboard wing by a corner porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'george_caleb_bingham_house',
  title: 'George Caleb Bingham House',
  anchor: [-92.94317171,39.07094978],
  heading: 75.069,
  description: 'The painter George Caleb Bingham’s house in Arrow Rock: a low red-painted brick house on a stone footing with white windows, gray shingle gables and tall red end chimneys, joined to a white clapboard wing by a corner porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: '9a4a40', wall2: 'e2e0d6', trim: 'e6e3d8', base: 'a39a86', roof: '6f6e6a', glass: '2c3236', door: 'e2ded2' },
  mat: { wall: 'brick', wall2: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { ring: [[-8.2,5.8],[-2.1,5.9],[-2.1,-6.4],[-7.9,-6.4]] },
      h: 3.9,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1,
        h: 1.65,
        lights: [3,3],
        surround: 'flat',
        trim: 'e6e3d8',
        frame: 'e6e3d8',
        sillAt: 0.25,
        shutters: { color: '24272b', kind: 'louvre' }
      },
      faces: { "1": 'blank' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      corniceColor: 'e6e3d8',
      roof: { type: 'gable', pitch: 35, over: 0.25, dir: 90, gables: [0,2] }
    },
    {
      of: { rect: [4.6,-2.25,6.2,8.1,0] },
      h: 3.7,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1,
        h: 1.65,
        lights: [3,3],
        surround: 'flat',
        trim: 'e6e3d8',
        frame: 'e6e3d8',
        sillAt: 0.25
      },
      base: { h: 0.7, out: 0.06 },
      cornice: 'eaves',
      corniceColor: 'e6e3d8',
      roof: { type: 'gable', pitch: 30, over: 0.3, dir: 0 },
      y: 0.02
    },
    {
      of: { rect: [0.2,-3.55,4.6,5.5,0] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1,
        h: 1.65,
        lights: [3,3],
        surround: 'flat',
        trim: 'e6e3d8',
        frame: 'e6e3d8',
        sillAt: 0.25
      },
      base: { h: 0.7, out: 0.04 },
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.03
    }
  ],
  parts: [
    { t: 'boxes', at: [[0.2,0,0.9,4.8,0.7,3.4]], color: '8f887a' },
    { t: 'boxes', at: [[0.4,0.7,2.35,0.14,2.7,0.14],[2.3,0.7,2.35,0.14,2.7,0.14]], color: 'e6e3d8' },
    {
      t: 'sheet',
      faces: [[[-2.2,4.25,-0.9],[2.6,4.25,-0.9],[2.6,3.4,2.75],[-2.2,3.4,2.75]]],
      color: '6f6e6a',
      slot: 'roof'
    },
    { t: 'door', mass: 0, edge: 1, u: 0.12, w: 1, h: 2.4, y: 0.7 },
    { t: 'window', head: 'flat', mass: 0, edge: 1, u: 0.3, y: 1.5, w: 1, h: 1.6 },
    { t: 'steps', at: [0.2,2.9], deg: 0, w: 1.6, n: 4, h: 0.7, out: 0.4 },
    { t: 'chimneys', at: [[-5.1,5.5,7.6,0.9,0.65,0],[-5,-6.05,7.6,0.9,0.65,0]], color: '9a4a40', pots: false }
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

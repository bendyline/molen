// Macedonia Baptist Church: Macedonia Baptist Church near Burlington, Ohio: a small white weatherboard church with a low gabled roof and a narrow square tower in the middle of the front, its double door at the foot and a little pyramid cap of metal.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'macedonia_baptist_church_burlington_ohio',
  title: 'Macedonia Baptist Church',
  anchor: [-82.52951076,38.43958771],
  heading: 90,
  description: 'Macedonia Baptist Church near Burlington, Ohio: a small white weatherboard church with a low gabled roof and a narrow square tower in the middle of the front, its double door at the foot and a little pyramid cap of metal.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'dddcd4', roof: '6e7378', trim: 'e8e6de', base: '8a847a', glass: '3a424a', door: 'e2e0d8' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-0.15,0.4,8.8,13.2,0] },
      h: 4.3,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1, h: 2.2, sillAt: 0.22, frame: 'e8e6de' },
      faces: { "2": 'blank' },
      base: { h: 0.45, out: 0.06 },
      cornice: 'simple',
      corniceColor: 'e8e6de',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.35, gableColor: 'dddcd4', verge: 'board' }
    },
    {
      of: { rect: [0,-6.6,2.8,2.7,0] },
      y: 0.02,
      h: 10.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.06 },
      cornice: 'simple',
      corniceColor: 'e8e6de',
      roof: { type: 'pyramid', rise: 1.5, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, w: 1.8, h: 2.7, head: 'flat', steps: 2 },
    { t: 'window', mass: 1, edge: 2, y: 3, w: 1.6, h: 0.6, head: 'flat', frame: 'c8c6be', lights: [2,1] },
    { t: 'window', mass: 1, edge: 2, y: 8.7, w: 0.6, h: 1, head: 'flat', frame: 'c8c6be' }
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

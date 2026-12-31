// Dussen Castle: Red brick moated castle with two tall polygonal entrance towers under pointed grey-green caps, a low gate between them, and steep-roofed wings with stepped gables round a small court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dussen_castle',
  title: 'Dussen Castle',
  anchor: [4.969585,51.7338361],
  heading: 0,
  description: 'Red brick moated castle with two tall polygonal entrance towers under pointed grey-green caps, a low gate between them, and steep-roofed wings with stepped gables round a small court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8d5240', trim: 'd8d2c2', roof: '5a6260', base: '6f473a', glass: '2f3740', door: '3f2c22' },
  mat: { wall: 'brick', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: { rect: [8.6,8,10.4,27.6,0] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55 },
      base: { h: 1.6, out: 0.12 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, verge: 'stepped', over: 0.3 }
    },
    {
      of: { rect: [-9,8,10.4,27.6,0] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.55 },
      base: { h: 1.6, out: 0.12 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, verge: 'stepped', over: 0.3 }
    },
    {
      of: { rect: [-0.2,16.2,7.2,10.6,0] },
      h: 9,
      floors: 3,
      face: { style: 'arched', bay: 2.4, w: 1.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.2 }
    },
    {
      of: { rect: [-0.2,-6.4,4.4,4,0] },
      h: 9,
      floors: 3,
      face: { style: 'georgian', bay: 2.6, w: 1.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90 }
    },
    {
      of: { circle: [6.1,-7.4,4.3,8,22.5] },
      h: 15,
      floors: 4,
      face: { style: 'georgian', bay: 3.2, w: 1, h: 0.5 },
      base: { h: 1.6, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 8, color: '6a7672', over: 0.5, finial: 'spire' }
    },
    {
      of: { circle: [-5.9,-7.6,4.3,8,22.5] },
      h: 15,
      floors: 4,
      face: { style: 'georgian', bay: 3.2, w: 1, h: 0.5 },
      base: { h: 1.6, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 8, color: '6a7672', over: 0.5, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 0, w: 2.2, h: 3.4, head: 'round', surround: 'arch' },
    { t: 'chimneys', at: [[8.6,2,17,1.2,0.8],[-9,14,17,1.2,0.8]], color: '8d5240' }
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

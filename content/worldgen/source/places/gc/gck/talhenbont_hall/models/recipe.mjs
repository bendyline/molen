// Talhenbont Hall: Talhenbont Hall (Plas Talhenbont), a house of 1607 in grey rubble stone: a gabled wing beside a two-storey main range with mullioned windows, an arched doorway and four tall chimneys over slate roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'talhenbont_hall',
  title: 'Talhenbont Hall',
  anchor: [-4.29046714,52.93179768],
  heading: -5,
  description: 'Talhenbont Hall (Plas Talhenbont), a house of 1607 in grey rubble stone: a gabled wing beside a two-storey main range with mullioned windows, an arched doorway and four tall chimneys over slate roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.3,
    z: -16.3,
    step: 6,
    nx: 7,
    h: [1.6,1.3,1,0.6,0.2,-0.2,-0.6,1.3,1,0.7,0.4,0,-0.4,-0.8,1,0.7,0.4,0.1,-0.3,-0.7,-1,0.8,0.5,0.2,-0.2,-0.6,-0.9,-1.3,0.4,0.1,-0.2,-0.5,-0.8,-1.2,-1.6,0.1,-0.2,-0.5,-0.8,-1.1,-1.5,-1.8]
  }
};

const design = {
  front: 0,
  tone: { wall: '7d7a70', trim: 'b4ada0', roof: '555b63', base: '6b685f', glass: '2f373f', door: '3a2a20' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-3.96,-3.96,7.6,15.6,45] },
      h: 6.2,
      floors: 2,
      face: { bay: 3.6, w: 1.2, h: 0.52, lights: [4,3], surround: 'hood', trim: 'b9b2a4', frame: 'eceae2' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 135, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [3.25,2.12,11.4,8.6,45] },
      h: 6,
      floors: 2,
      face: { bay: 4, w: 1.6, h: 0.52, lights: [4,3], surround: 'hood', trim: 'b9b2a4', frame: 'eceae2' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 45, over: 0.2, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, u: 0.14, w: 1.3, h: 2.5, head: 'round', surround: 'arch', hood: true },
    { t: 'box', at: [-10.3,6.6,0.82], size: [0.8,1,0.12], deg: 45, slot: 'glass' },
    { t: 'box', at: [-8.74,6.6,2.38], size: [0.8,1,0.12], deg: 45, slot: 'glass' },
    {
      t: 'chimneys',
      at: [[-7.07,-5.66,13.4,1.3,0.9,45],[-1.84,-6.08,13.6,1.3,0.9,45],[1.41,0.28,12.6,1.3,0.9,45],[6.93,5.8,12.6,1.3,0.9,45]],
      color: '8a877d'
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

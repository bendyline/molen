// Chichibu distillery: Chichibu Distillery: a few small white, grey and brown wooden sheds and houses with dark roofs around an open yard, with a copper pot still and two barrels at the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chichibu_distillery',
  title: 'Chichibu distillery',
  anchor: [139.0543889,36.0465556],
  heading: 22,
  description: 'Chichibu Distillery: a few small white, grey and brown wooden sheds and houses with dark roofs around an open yard, with a copper pot still and two barrels at the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dddbd2', trim: 'e8e6de', roof: '4c5056', base: '8f8b82', glass: '333c46', door: '55504a' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-19,-12,14,8,0] },
      h: 7.2,
      floors: 2,
      color: 'dddbd2',
      face: { style: 'modern', bay: 2, w: 1.1, h: 0.42 },
      cornice: 'none',
      base: { h: 0.3, color: '8f8b82' },
      roof: { type: 'gable', dir: 0, rise: 1.3, over: 0.45, color: '4c5056', gableColor: 'dddbd2', verge: 'board' }
    },
    {
      of: { rect: [-11.5,-1,6,8,0] },
      h: 3.1,
      floors: 1,
      color: '8c5438',
      face: { style: 'georgian', bay: 3, w: 0.9, h: 0.4 },
      cornice: 'none',
      base: { h: 0.3, color: '8f8b82' },
      roof: { type: 'gable', dir: 90, rise: 1.7, over: 0.45, color: '4c5056', gableColor: '8c5438', verge: 'board' }
    },
    {
      of: { rect: [-2.5,-16,13,8,0] },
      h: 3.9,
      floors: 1,
      color: 'bcbbb2',
      face: 'blank',
      cornice: 'none',
      base: { h: 0.3, color: '8f8b82' },
      roof: { type: 'gable', dir: 0, rise: 1.6, over: 0.45, color: '4c5056', gableColor: 'bcbbb2', verge: 'board' }
    },
    {
      of: { rect: [8,-8,7.6,9,0] },
      h: 5.6,
      floors: 2,
      color: 'dddbd2',
      face: { style: 'georgian', bay: 2.6, w: 1.2, h: 0.45, surround: 'none' },
      cornice: 'none',
      base: { h: 0.3, color: '8f8b82' },
      roof: { type: 'gable', dir: 90, rise: 2, over: 0.45, color: '4c5056', gableColor: 'dddbd2', verge: 'board' }
    },
    {
      of: { rect: [-15.4,0,2.2,5,0] },
      h: 2.4,
      floors: 1,
      color: 'a9a9a2',
      face: 'blank',
      roof: { type: 'shed', down: 180, rise: 0.6, color: '4c5056' }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 0, w: 3.6, h: 3, color: '55504a', surround: 'flat' },
    { t: 'door', mass: 3, edge: 0, x: 6, w: 1, h: 2.2, color: '55504a' },
    { t: 'canopy', mass: 3, edge: 0, w: 5.2, depth: 1, y: 2.6, thick: 0.16, color: '4c5056' },
    { t: 'turned', at: [15,6], layers: [[0,2.3],[0.45,2.3]], color: 'c9c6bc', slot: 'wall' },
    {
      t: 'turned',
      at: [15,6],
      layers: [[0.45,1.6],[0.9,1.75],[1.5,1.65],[2.2,1],[2.5,0.55],[3,0.8],[3.6,0.7],[4.4,0.34],[5.2,0.24],[5.5,0.14]],
      color: '8a5236',
      slot: 'bronze'
    },
    { t: 'rods', lines: [[[15,5.3,6],[15.5,5.55,6],0.16],[[15.5,5.55,6],[15.8,5,6],0.14]], color: '8a5236' },
    {
      t: 'turned',
      at: [9.5,8],
      layers: [[0,0.48],[0.35,0.6],[0.75,0.62],[1.15,0.5],[1.2,0.46]],
      color: '4a3a2c',
      slot: 'paint'
    },
    {
      t: 'turned',
      at: [-1.8,7.6],
      layers: [[0,0.48],[0.35,0.6],[0.75,0.62],[1.15,0.5],[1.2,0.46]],
      color: '4a3a2c',
      slot: 'paint'
    },
    { t: 'sign', at: [9.5,8.66], deg: 0, y: 0.42, text: 'CHICHIBU\nDISTILLERY', h: 0.12, color: 'e4e0d4' }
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

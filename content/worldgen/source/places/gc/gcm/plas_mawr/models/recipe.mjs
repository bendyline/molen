// Plas Mawr: Plas Mawr in Conwy, an Elizabethan town house of 1576 to 1585: white lime-rendered ranges round small courts, crow-stepped gables, slate roofs, an eight-sided stair tower that looks over the town and a gatehouse on the High Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'plas_mawr',
  title: 'Plas Mawr',
  anchor: [-3.83014108,53.281307],
  heading: 50.194,
  description: 'Plas Mawr in Conwy, an Elizabethan town house of 1576 to 1585: white lime-rendered ranges round small courts, crow-stepped gables, slate roofs, an eight-sided stair tower that looks over the town and a gatehouse on the High Street.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18,
    z: -12.7,
    step: 6,
    nx: 11,
    h: [0.4,0.2,0,-0.2,-0.4,-0.8,-1.1,-1.4,-1.7,-2,-2.3,0.6,0.3,0.1,-0.1,-0.3,-0.6,-0.9,-1.2,-1.5,-1.8,-2.1,0.7,0.4,0.2,0,-0.3,-0.5,-0.8,-1,-1.3,-1.6,-2,0.7,0.5,0.2,0,-0.2,-0.4,-0.7,-0.9,-1.2,-1.5,-1.8,0.7,0.5,0.3,0,-0.2,-0.4,-0.6,-0.9,-1.1,-1.4,-1.7,0.8,0.5,0.3,0,-0.3,-0.5,-0.7,-0.8,-1.1,-1.4,-1.7,1,0.6,0.3,0,-0.3,-0.5,-0.7,-0.9,-1.1,-1.4,-1.7]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'e8e3d8',
    wall2: 'd8d0c0',
    trim: '8d7f6b',
    roof: '5c636b',
    base: 'cfc6b6',
    glass: '3c4448',
    door: '4a3527',
    metal: '3a3a3a'
  },
  mat: { wall: 'plaster_lime', wall2: 'stone_drywall', trim: 'stone_sandstone', roof: 'slate', base: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0.2,-3.3,26,9.2,2] },
      h: 7.2,
      floors: 2,
      face: { style: 'tudor', bay: 4.4, w: 1.7, h: 0.5, lights: [3,2] },
      cornice: 'none',
      roof: { type: 'gable', dir: 2, pitch: 47, verge: 'stepped' }
    },
    {
      of: { rect: [-10.2,0.3,6.2,17.2,2] },
      h: 7.2,
      floors: 2,
      face: { style: 'tudor', bay: 4.4, w: 1.7, h: 0.5, lights: [3,2] },
      cornice: 'none',
      roof: { type: 'gable', dir: 92, pitch: 50, verge: 'stepped' }
    },
    {
      of: { rect: [8.7,1.1,9,15.8,1] },
      h: 7.2,
      floors: 2,
      face: { style: 'tudor', bay: 4.4, w: 1.7, h: 0.5, lights: [3,2] },
      cornice: 'none',
      roof: { type: 'gable', dir: 91, pitch: 47, verge: 'stepped' }
    },
    {
      of: { circle: [1,-0.2,2.35,8,22.5] },
      h: 15.2,
      floors: 5,
      face: { style: 'cottage', n: 1, bay: 9, w: 0.6, h: 0.3, lights: [2,2], surround: 'flat' },
      base: false,
      cornice: 'corbel',
      corniceColor: 'd8d0c0',
      roof: { type: 'pyramid', rise: 2.5, over: 0.3, finial: 'vane', finialH: 2 }
    },
    {
      of: { circle: [-5.6,2.3,1.8,8,22.5] },
      h: 9,
      floors: 3,
      face: { style: 'cottage', n: 1, bay: 9, w: 0.6, h: 0.3, lights: [2,2], surround: 'flat' },
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 2.3, over: 0.3, finial: 'ball', finialH: 0.9 }
    },
    {
      of: { rect: [27,-0.8,7.6,12,1] },
      h: 8.8,
      floors: 3,
      face: { style: 'tudor', bay: 4.2, w: 2.2, h: 0.52, lights: [4,2] },
      cornice: 'none',
      base: { h: 0.8 },
      roof: { type: 'gable', dir: 91, pitch: 46, verge: 'stepped' }
    },
    {
      of: { rect: [28.6,-0.8,5.4,5.4,1] },
      h: 9.4,
      floors: 3,
      face: { style: 'tudor', n: 1, bay: 5, w: 3, h: 0.56, lights: [5,2] },
      cornice: 'none',
      base: { h: 0.8 },
      roof: { type: 'gable', dir: 1, pitch: 47, verge: 'stepped' }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 2, u: 0.22, w: 3, h: 0.6, rise: 2.6, out: 0.12 },
    { t: 'gable', mass: 0, edge: 2, u: 0.5, w: 3, h: 0.6, rise: 2.6, out: 0.12 },
    { t: 'gable', mass: 2, edge: 3, u: 0.62, w: 3, h: 0.6, rise: 2.6, out: 0.12 },
    { t: 'gable', mass: 2, edge: 1, u: 0.45, w: 3, h: 0.6, rise: 2.6, out: 0.12 },
    { t: 'gable', mass: 1, edge: 3, u: 0.5, w: 3, h: 0.6, rise: 2.6, out: 0.12 },
    { t: 'bay', mass: 6, edge: 1, w: 3.6, depth: 0.8, y: 3.1, h: 2.6, shape: 'box', floors: 1 },
    { t: 'door', mass: 6, edge: 1, w: 2.2, h: 2.7, head: 'round', surround: 'arch' },
    { t: 'door', mass: 5, edge: 3, w: 2, h: 2.6, head: 'round' },
    { t: 'door', mass: 2, edge: 0, w: 1.5, h: 2.4, head: 'round' },
    { t: 'door', mass: 0, edge: 0, u: 0.32, w: 1.4, h: 2.3, head: 'round' },
    {
      t: 'chimneys',
      at: [[-10.6,8.4,14.2,1.7,1,2],[-9.8,-8,13.6,1.6,1,2],[13,-3.6,14.2,1,1.6,2],[9.2,8.6,14,1.7,1,1],[27,5,15.4,1.5,1,1],[27,-6.6,15.4,1.5,1,1]],
      pots: 2,
      color: 'e2dccf'
    },
    { t: 'wall', path: [[-7,9],[-7,15.5],[4.2,15.5],[4.2,9]], h: 2.7, thick: 0.5, slot: 'wall2', color: 'b4ab9b' },
    { t: 'wall', path: [[13.4,-6.4],[23.2,-6.4]], h: 3.4, thick: 0.5, slot: 'wall' },
    { t: 'wall', path: [[13.6,5],[23.2,5]], h: 3.4, thick: 0.5, slot: 'wall' }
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

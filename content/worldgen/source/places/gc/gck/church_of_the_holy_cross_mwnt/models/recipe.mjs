// Church of the Holy Cross, Mwnt: The Church of the Holy Cross at Mwnt: a tiny whitewashed chapel with a steep dark slate roof, a single bellcote with its bell on the west gable and a few small dark openings, inside a low stone churchyard wall on the clifftop.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_the_holy_cross_mwnt',
  title: 'Church of the Holy Cross, Mwnt',
  anchor: [-4.6388207,52.1369],
  heading: 60,
  description: 'The Church of the Holy Cross at Mwnt: a tiny whitewashed chapel with a steep dark slate roof, a single bellcote with its bell on the west gable and a few small dark openings, inside a low stone churchyard wall on the clifftop.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.4,
    z: -17.4,
    step: 6,
    nx: 7,
    h: [0.5,0.1,-0.2,-0.3,-0.4,-0.5,-0.5,0.8,0.4,0,-0.2,-0.3,-0.4,-0.4,1,0.5,0.1,-0.1,-0.3,-0.4,-0.4,1.1,0.6,0.2,-0.1,-0.4,-0.5,-0.6,1.1,0.5,0,-0.3,-0.6,-0.8,-0.9,1,0.4,-0.2,-0.6,-0.9,-1.1,-1.3,0.9,0.2,-0.4,-0.9,-1.3,-1.6,-1.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e9e9e3', trim: 'deded7', roof: '4a4e57', base: 'd8d8d0', glass: '222830', door: '5b4333' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.5,-0.5,6.8,15,0] },
      h: 3,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'arched', bay: 4.6, w: 0.75, h: 0.4, sillAt: 0.34, lights: [2,2] } },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, over: 0.15, dir: 90, verge: 'coped', gableColor: 'e9e9e3' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, u: 0.82, w: 1.1, h: 2.1, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 4.6, w: 0.9, h: 1.9, head: 'flat' },
    { t: 'box', at: [1.3,1.9,7.04], size: [0.7,0.6,0.1], color: '8c8f8c', deg: 0 },
    { t: 'box', at: [-1.05,5.9,6.7], size: [0.45,2.1,0.62], color: 'e9e9e3', deg: 0 },
    { t: 'box', at: [0.05,5.9,6.7], size: [0.45,2.1,0.62], color: 'e9e9e3', deg: 0 },
    { t: 'box', at: [-0.5,6,6.7], size: [0.7,0.3,0.58], color: 'e9e9e3', deg: 0 },
    {
      t: 'sheet',
      color: 'e9e9e3',
      faces: [
        [[-1.28,8,7.01],[0.28,8,7.01],[-0.5,8.9,7.01]],
        [[0.28,8,6.39],[-1.28,8,6.39],[-0.5,8.9,6.39]],
        [[-1.28,8,6.39],[-1.28,8,7.01],[-0.5,8.9,7.01],[-0.5,8.9,6.39]],
        [[0.28,8,7.01],[0.28,8,6.39],[-0.5,8.9,6.39],[-0.5,8.9,7.01]]
      ]
    },
    { t: 'turned', at: [-0.5,6.7], layers: [[6.75,0.28],[7,0.2],[7.3,0.08]], n: 6, color: '4c4a40' },
    { t: 'rods', color: '4c4a40', lines: [[[-0.5,7.3,6.7],[-0.5,8,6.7],0.05]] },
    { t: 'wall', path: [[11,-13],[11,4]], h: 1.1, thick: 0.8, color: '6e6a62' },
    { t: 'wall', path: [[11,7],[11,13],[-11,13],[-11,-13],[11,-13]], h: 1.1, thick: 0.8, color: '6e6a62' },
    { t: 'box', at: [5.5,0,-6], size: [0.15,0.95,0.65], color: '75756d', deg: 0, near: 1 },
    { t: 'box', at: [7,0,0], size: [0.15,0.95,0.65], color: '75756d', deg: 0, near: 1 },
    { t: 'box', at: [6,0,9], size: [0.15,0.95,0.65], color: '75756d', deg: 0, near: 1 },
    { t: 'box', at: [-6,0,8], size: [0.15,0.95,0.65], color: '75756d', deg: 0, near: 1 },
    { t: 'box', at: [-7.5,0,2], size: [0.15,0.95,0.65], color: '75756d', deg: 0, near: 1 },
    { t: 'box', at: [-6.5,0,-5], size: [0.15,0.95,0.65], color: '75756d', deg: 0, near: 1 },
    { t: 'box', at: [8,0,-9], size: [0.15,0.95,0.65], color: '75756d', deg: 0, near: 1 },
    { t: 'box', at: [3,0,10.5], size: [0.15,0.95,0.65], color: '75756d', deg: 0, near: 1 }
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

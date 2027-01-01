// Old Sanctuary of Our Lady of Caravaggio: The old sanctuary of Our Lady of Caravaggio in Farroupilha: a white church with a gabled front, pilasters, a round window and pinnacles, and beside it a bell tower of dark basalt with a clock, a buff belfry, small spires and a white angel on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_sanctuary_of_our_lady_of_caravaggio',
  title: 'Old Sanctuary of Our Lady of Caravaggio',
  anchor: [-51.34596399,-29.1733461],
  heading: 0,
  description: 'The old sanctuary of Our Lady of Caravaggio in Farroupilha: a white church with a gabled front, pilasters, a round window and pinnacles, and beside it a bell tower of dark basalt with a clock, a buff belfry, small spires and a white angel on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dcd6c6', trim: 'eeeadd', roof: '8f5a48', base: '8c867a', glass: '33383e', door: '4a382c', gold: 'c9a640' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,3.7,14.4,20,0] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.4, h: 0.45, sillAt: 0.38, surround: 'arch', trim: 'eeeadd' },
      faces: { "0": 'blank' },
      pilasters: { bay: 5, w: 0.6, d: 0.2 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 33, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [0,-10.4,14.4,8.2,0] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.4, h: 0.45, sillAt: 0.38, surround: 'arch', trim: 'eeeadd' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 33, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [0,-9.6,19.8,6,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.4, h: 0.45, sillAt: 0.38, surround: 'arch', trim: 'eeeadd' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, over: 0.3, dir: 0 }
    },
    {
      of: { rect: [0,14,14.6,0.9,0] },
      h: 9.2,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 4.8, w: 0.7, d: 0.25 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-10.2,11.6,4.8,4.8,0] },
      h: 13.6,
      floors: 1,
      face: { style: 'slits', n: 1, w: 0.5, h: 0.12, sillAt: 0.35 },
      color: '524d49',
      quoins: false,
      cornice: 'classical',
      corniceColor: 'eeeadd',
      y: 0.02,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'front', mass: 3, edge: 0, shape: 'triangle', h: 5.6, w: 14.6, thick: 0.7, finial: 'cross', finialH: 1.8 },
    { t: 'door', mass: 3, edge: 0, w: 2.6, h: 4.8, head: 'round', surround: 'arch', hood: 'pediment' },
    { t: 'window', mass: 3, edge: 0, x: 2.7, y: 5.3, w: 1.3, h: 2.2, head: 'round' },
    { t: 'window', mass: 3, edge: 0, x: 11.899999999999999, y: 5.3, w: 1.3, h: 2.2, head: 'round' },
    { t: 'window', mass: 3, edge: 0, y: 9.9, w: 1.6, h: 1.6, head: 'round' },
    { t: 'box', at: [-7,9.2,14], size: [0.8,1.6,0.8], color: 'eeeadd', deg: 0 },
    { t: 'turned', at: [-7,14], slot: 'trim', color: 'eeeadd', n: 6, layers: [[10.8,0.5],[12.4,0.05]] },
    { t: 'box', at: [7,9.2,14], size: [0.8,1.6,0.8], color: 'eeeadd', deg: 0 },
    { t: 'turned', at: [7,14], slot: 'trim', color: 'eeeadd', n: 6, layers: [[10.8,0.5],[12.4,0.05]] },
    { t: 'clock', mass: 4, edge: 0, y: 11.4, r: 0.85 },
    {
      t: 'tower',
      at: [-10.2,11.6],
      w: 4.6,
      y: 13.6,
      h: 5,
      stages: 1,
      belfry: { n: 2, w: 0.8, h: 0.66, head: 'round' },
      cornice: 'classical',
      top: 'none',
      color: 'c6b48a'
    },
    { t: 'box', at: [-12.1,18.6,9.7], size: [0.75,1.3,0.75], color: 'c6b48a', deg: 0 },
    { t: 'turned', at: [-12.1,9.7], slot: 'trim', color: 'c6b48a', n: 6, layers: [[19.9,0.5],[21.6,0.04]] },
    { t: 'box', at: [-8.299999999999999,18.6,9.7], size: [0.75,1.3,0.75], color: 'c6b48a', deg: 0 },
    { t: 'turned', at: [-8.299999999999999,9.7], slot: 'trim', color: 'c6b48a', n: 6, layers: [[19.9,0.5],[21.6,0.04]] },
    { t: 'box', at: [-12.1,18.6,13.5], size: [0.75,1.3,0.75], color: 'c6b48a', deg: 0 },
    { t: 'turned', at: [-12.1,13.5], slot: 'trim', color: 'c6b48a', n: 6, layers: [[19.9,0.5],[21.6,0.04]] },
    { t: 'box', at: [-8.299999999999999,18.6,13.5], size: [0.75,1.3,0.75], color: 'c6b48a', deg: 0 },
    { t: 'turned', at: [-8.299999999999999,13.5], slot: 'trim', color: 'c6b48a', n: 6, layers: [[19.9,0.5],[21.6,0.04]] },
    {
      t: 'turned',
      at: [-10.2,11.6],
      slot: 'wall',
      color: 'c6b48a',
      n: 8,
      deg: 22.5,
      layers: [[18.6,2],[20,1.4],[23.4,0.45],[23.9,0.55]]
    },
    { t: 'statue', at: [-10.2,11.6], y: 23.9, h: 2, pedestal: [0.45,0.3], color: 'f0eee6' },
    { t: 'box', at: [11.8,0,-13], size: [3.6,4.4,5], color: 'dcd6c6', deg: 0 }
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

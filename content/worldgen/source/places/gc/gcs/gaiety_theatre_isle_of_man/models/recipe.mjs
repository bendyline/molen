// Gaiety Theatre: Frank Matcham's Gaiety Theatre on Douglas promenade: a cream front with a tall shaped gable between two pedimented bays with dark domed caps, a columned loggia and a long green iron canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gaiety_theatre_isle_of_man',
  title: 'Gaiety Theatre',
  anchor: [-4.4788888,54.1551906],
  heading: 286.39,
  description: 'Frank Matcham\'s Gaiety Theatre on Douglas promenade: a cream front with a tall shaped gable between two pedimented bays with dark domed caps, a columned loggia and a long green iron canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[9.03,-30.04],[-9.46,-29.7],[-9.7,29.6],[9.24,28.95]]}], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'e8dcae', trim: 'f4eed4', roof: '55585c', base: 'cfc29a', glass: '333a42', door: '3a3430' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [4.6,4.4,3.6],
      face: 'blank',
      cornice: 'classical',
      courses: [1,2],
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-0.2,-6,16,34,0] },
      y: 12.6,
      h: 1.2,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90 }
    },
    {
      of: { rect: [-0.2,-21,15,14,0] },
      y: 12.6,
      h: 6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 20, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 2,
      shape: [[0,1],[0.18,0.95],[0.34,0.75],[0.42,0.5],[0.72,0.46],[0.75,0.2],[1,0.14]],
      w: 9.4,
      h: 5.6,
      thick: 0.6,
      out: 0.2,
      finial: 'ball'
    },
    { t: 'front', mass: 0, edge: 2, u: 0.13, shape: 'triangle', w: 4.8, h: 2.2, thick: 0.5, out: 0.15, finial: 'ball' },
    { t: 'front', mass: 0, edge: 2, u: 0.87, shape: 'triangle', w: 4.8, h: 2.2, thick: 0.5, out: 0.15, finial: 'ball' },
    {
      t: 'turned',
      at: [-6.8,28],
      slot: 'roof',
      color: '2f4a44',
      n: 8,
      layers: [[13.3,1.7],[14.6,1.9],[15.8,1.2],[16.4,0.4],[18,0.08]]
    },
    { t: 'turned', at: [-6.8,28], slot: 'trim', n: 8, layers: [[12.6,1.5],[13.3,1.5]] },
    {
      t: 'turned',
      at: [6.4,28],
      slot: 'roof',
      color: '2f4a44',
      n: 8,
      layers: [[13.3,1.7],[14.6,1.9],[15.8,1.2],[16.4,0.4],[18,0.08]]
    },
    { t: 'turned', at: [6.4,28], slot: 'trim', n: 8, layers: [[12.6,1.5],[13.3,1.5]] },
    { t: 'flag', at: [6.4,18,28], h: 4, color: 'b03a34' },
    { t: 'boxes', slot: 'glass', color: '2c2824', at: [[-0.25,5.2,29.55,7.6,3.4,0.14,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-0.25,4.6,30,8.6,0.4,1.2,0],[-0.25,8.6,29.9,8.6,0.45,1,0],[-4.1,5,30.2,0.34,3.6,0.34,0],[-2.6,5,30.2,0.34,3.6,0.34,0],[-0.1,5,30.2,0.34,3.6,0.34,0],[2.1,5,30.2,0.34,3.6,0.34,0],[3.5,5,30.2,0.34,3.6,0.34,0]]
    },
    { t: 'balustrade', mass: 0, edge: 2, u: 0.5, y: 4.6, d: 0.6, kind: 'stone' },
    { t: 'window', mass: 0, edge: 2, u: 0.1, y: 9.4, w: 0.9, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 2, u: 0.2, y: 9.4, w: 0.9, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 2, u: 0.8, y: 9.4, w: 0.9, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 2, u: 0.9, y: 9.4, w: 0.9, h: 2.4, head: 'round' },
    { t: 'rose', mass: 0, edge: 2, u: 0.15, y: 6.9, r: 0.9, petals: 0 },
    { t: 'rose', mass: 0, edge: 2, u: 0.85, y: 6.9, r: 0.9, petals: 0 },
    { t: 'window', mass: 0, edge: 2, u: 0.4, y: 11, w: 1.1, h: 1.3, head: 'round' },
    { t: 'window', mass: 0, edge: 2, u: 0.5, y: 11, w: 1.1, h: 1.3, head: 'round' },
    { t: 'window', mass: 0, edge: 2, u: 0.6, y: 11, w: 1.1, h: 1.3, head: 'round' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f5a48',
      at: [[-0.25,3.5,31,18.6,0.45,2.8,0],[-8.8,0,32.2,0.18,3.5,0.18,0],[-3.4,0,32.2,0.18,3.5,0.18,0],[2.9,0,32.2,0.18,3.5,0.18,0],[8.3,0,32.2,0.18,3.5,0.18,0]]
    },
    { t: 'sheet', slot: 'trim', color: '2f5a48', faces: [[[-3.6,3.95,32.45],[3.1,3.95,32.45],[-0.25,5.4,32.45]]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '3a3028',
      at: [[-7,0.1,29.56,1.8,2.9,0.12,0],[-4.2,0.1,29.56,1.8,2.9,0.12,0],[-1.4,0.1,29.56,1.8,2.9,0.12,0],[1.4,0.1,29.56,1.8,2.9,0.12,0],[4.2,0.1,29.56,1.8,2.9,0.12,0],[6.8,0.1,29.56,1.8,2.9,0.12,0]]
    },
    { t: 'sign', at: [-0.25,29.56], deg: -2.2, y: 14.4, h: 0.66, text: 'GAIETY THEATRE', color: '6a5a30', w: 6.6 },
    { t: 'sign', at: [-0.25,29.36], deg: -2.2, y: 9.85, h: 0.58, text: 'OPERA HOUSE', color: '6a5a30', w: 5.4 },
    { t: 'sign', at: [-0.25,32.52], deg: 0, y: 4.1, h: 0.42, text: 'GAIETY THEATRE', color: 'f4eed4', w: 4.4 }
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

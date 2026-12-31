// Rowallan Castle: Ayrshire castle house of rough tawny stone: two round turrets with cone roofs flank the doorway, reached by a long straight stair with flanking parapets, under steep slate roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rowallan_castle',
  title: 'Rowallan Castle',
  anchor: [-4.4889255,55.6500629],
  heading: 34,
  description: 'Ayrshire castle house of rough tawny stone: two round turrets with cone roofs flank the doorway, reached by a long straight stair with flanking parapets, under steep slate roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a48a70', trim: 'c2ab8c', roof: '505560', base: '8c7862', glass: '2c3238', door: '4a2f20' },
  mat: { wall: 'stone_drywall', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [4.2,-0.2,13,20.6,0] },
      h: 10.4,
      floors: 3,
      face: { style: 'cottage', bay: 4.6, w: 1, h: 0.55, surround: 'flat' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'stepped', over: 0.2 }
    },
    {
      of: { rect: [-7.5,5,11,10,0] },
      h: 8,
      floors: 2,
      face: { style: 'cottage', bay: 4, w: 0.9 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, verge: 'stepped' }
    },
    {
      of: { circle: [11,-3.9,2.3,14,0] },
      h: 11.6,
      floors: [3,3.2,3,2.4],
      face: { style: 'arched', n: 1, bay: 2.6, w: 0.7 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.2, finial: 'ball' }
    },
    {
      of: { circle: [11,3.9,2.3,14,0] },
      h: 11.6,
      floors: [3,3.2,3,2.4],
      face: { style: 'arched', n: 1, bay: 2.6, w: 0.7 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.2, finial: 'ball' }
    },
    {
      of: { rect: [11.4,0,1.8,3.6,0] },
      h: 12.4,
      floors: 4,
      face: { style: 'cottage', bay: 2.8, w: 0.9, rows: { "0": 'blank', "1": 'blank' } },
      cornice: 'band',
      roof: { type: 'gable', pitch: 40, dir: 0, verge: 'stepped' }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 1, y: 3, w: 1.5, h: 2.5, head: 'round' },
    { t: 'sheet', slot: 'base', color: '9c9488', faces: [[[18.6,0.05,-1.3],[12.4,3,-1.3],[12.4,3,1.3],[18.6,0.05,1.3]]] },
    { t: 'sheet', slot: 'base', color: '8c7862', faces: [[[18.8,0,-1.55],[12.3,4,-1.55],[12.3,0,-1.55]]] },
    { t: 'sheet', slot: 'base', color: '8c7862', faces: [[[18.8,0,1.55],[12.3,4,1.55],[12.3,0,1.55]]] },
    { t: 'rods', color: 'c2ab8c', lines: [[[18.8,0.3,-1.55],[12.3,4.1,-1.55],0.2]] },
    { t: 'rods', color: 'c2ab8c', lines: [[[18.8,0.3,1.55],[12.3,4.1,1.55],0.2]] },
    { t: 'chimneys', at: [[4,-9.6,17.6,1.8,0.9],[4,9.2,17.6,1.8,0.9]], color: 'a48a70' },
    { t: 'wall', path: [[9,11],[9,17],[15,17]], h: [4.5,3,3.5], thick: 1, ragged: 0.35, step: 1.4 },
    { t: 'flag', at: [4,16.8,0], h: 4 }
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

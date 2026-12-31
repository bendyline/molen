// Dumfries Museum: Dumfries Museum on Corbelly Hill: the white tapering windmill tower with its corniced camera obscura top and red sandstone doorway, beside the low slate-roofed museum wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dumfries_museum',
  title: 'Dumfries Museum',
  anchor: [-3.61457647,55.06523593],
  heading: -90,
  description: 'Dumfries Museum on Corbelly Hill: the white tapering windmill tower with its corniced camera obscura top and red sandstone doorway, beside the low slate-roofed museum wing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-11.68,5.78],[11.92,5.95],[11.92,-5.68],[-11.51,-5.85]]}],
  parts: [],
  ground: {
    x: -16,
    z: -18.7,
    step: 6,
    nx: 9,
    h: [3,2.5,2,1.3,0.6,-0.1,-0.9,-1.6,-2.3,2.5,2,1.5,0.8,0.2,-0.6,-1.3,-2,-2.7,2,1.5,1,0.3,-0.3,-1,-1.7,-2.5,-3.2,1.6,1.1,0.5,-0.2,-0.8,-1.5,-2.2,-2.9,-3.6,1.2,0.6,0,-0.7,-1.3,-2,-2.7,-3.3,-4,0.7,0.1,-0.5,-1.2,-1.8,-2.6,-3.3,-3.9,-4.6]
  }
};

const design = {
  tone: { wall: 'e6e4dc', trim: 'f2f0ea', roof: '454a52', base: 'a9a496', glass: '2e3a40', door: '2f5a3e' },
  mat: { wall: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { style: 'georgian', bay: 4, w: 1.3, h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 40 }
    },
    { of: { circle: [19,-10,4.5,20] }, h: 6, face: 'blank', cornice: 'none', roof: { type: 'flat' }, y: 0.02 },
    { of: { circle: [19,-10,4.1,20] }, y: 6, h: 4.2, face: 'blank', cornice: 'none', roof: { type: 'flat' } },
    {
      of: { circle: [19,-10,3.75,20] },
      y: 10.2,
      h: 3.2,
      face: 'blank',
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [19,-10,3.6,20] },
      y: 13.4,
      h: 1.5,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'saucer', rise: 1, finial: 'ball' }
    }
  ],
  parts: [
    { t: 'turned', at: [19,-10], n: 20, slot: 'trim', layers: [[5.9,4.75],[6.3,4.75]] },
    { t: 'turned', at: [19,-10], n: 20, slot: 'trim', layers: [[10.1,4.35],[10.5,4.35]] },
    { t: 'boxes', color: '8a4a3c', at: [[14.55,0.4,-10,0.5,3.8,2.6],[14.4,4.2,-10,0.7,0.5,3]] },
    { t: 'boxes', slot: 'door', at: [[14.2,0.4,-10,0.3,3,1.3]] },
    { t: 'sheet', color: '8a4a3c', faces: [[[14.2,4.7,-11.5],[14.2,4.7,-8.5],[14.2,5.5,-10]]] },
    { t: 'boxes', slot: 'glass', at: [[14.75,7,-10,0.3,2,1.1]] },
    { t: 'boxes', slot: 'glass', at: [[15.1,11,-10,0.3,2,1.1]] },
    { t: 'boxes', slot: 'glass', at: [[19,7,-14.2,1.1,1.8,0.3],[19,7,-5.8,1.1,1.8,0.3],[23.2,11,-10,0.3,1.8,1.1]] },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[14.7,9,-10,0.45,0.3,1.9],[15.05,13,-10,0.45,0.3,1.9],[19,8.8,-14.25,1.9,0.3,0.45],[19,8.8,-5.75,1.9,0.3,0.45]]
    },
    { t: 'dormers', mass: 0, edge: 0, n: 3, w: 1.6, h: 1.3, roof: 'gable' },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 2.8 }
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

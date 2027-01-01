// Norfolk and Suffolk Aviation Museum: The Norfolk and Suffolk Aviation Museum at Flixton: green corrugated metal hangars, one with a curved Nissen roof, with a Bloodhound missile on its launcher and old jets parked on the grass.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'norfolk_and_suffolk_aviation_museum',
  title: 'Norfolk and Suffolk Aviation Museum',
  anchor: [1.39717647,52.43560029],
  heading: -9.689,
  description: 'The Norfolk and Suffolk Aviation Museum at Flixton: green corrugated metal hangars, one with a curved Nissen roof, with a Bloodhound missile on its launcher and old jets parked on the grass.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-20.41,13.35],[20.75,13.53],[20.83,-13.96],[-20.08,-13.38]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '56685a', trim: 'c9cdc6', base: '8a8a80', roof: '7f9184', glass: '2f3a40', door: '3c4a40', wall2: '3f5446' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "0": { style: 'modern', bay: 8, w: 1.4, h: 0.3 } },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 12, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [-2.5,-18.6,24.8,8.8,0] },
      h: 1.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 3.4, dir: 0 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.3, w: 6, h: 3.6, color: '2e3a34' },
    { t: 'door', mass: 0, edge: 0, u: 0.75, w: 1.4, h: 2.4 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '55613f',
      at: [[-32,0.2,19,6,0.5,3.2,0],[-25,0,19,3.2,2.6,2.4,0],[-25,2.6,19,1.4,1,1.4,0]]
    },
    { t: 'rods', color: 'e6e6e0', lines: [[[-34,1.6,19],[-29.4,6.1,19],0.38]] },
    { t: 'rods', color: '26282a', lines: [[[-29.4,6.1,19],[-28.2,7.3,19],0.22]] },
    {
      t: 'rods',
      color: 'c8a24a',
      lines: [[[-33.2,1.6,18.3],[-30.5,4.2,18.3],0.22],[[-33.2,1.6,19.7],[-30.5,4.2,19.7],0.22]]
    },
    { t: 'rods', color: 'b8bcb6', lines: [[[-31,0.6,19],[-31,3.5,19],0.15],[[-33,0.6,19],[-30,4.5,19],0.12]] },
    { t: 'boxes', slot: 'trim', color: 'b9bec2', at: [[-9,1.3,24,9,1.5,1.5,0],[-4,1.6,24,1.8,0.9,0.9,0]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b9bec2', at: [[-9,1.8,24,2.6,0.25,10,0],[-13,2.5,24,1.4,0.2,4,0]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b9bec2', at: [[-13.2,2.7,24,1.7,2.1,0.22,0]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '222426', at: [[-9,0,24,0.4,1.4,2.6,0]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b23a30', at: [[9,1.3,25,9,1.5,1.5,180],[4,1.6,25,1.8,0.9,0.9,180]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b23a30', at: [[9,1.8,25,2.6,0.25,10,180],[13,2.5,25,1.4,0.2,4,180]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'b23a30', at: [[13.2,2.7,25,1.7,2.1,0.22,180]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '222426', at: [[9,0,25,0.4,1.4,2.6,180]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '8a9298', at: [[-33,1.3,3,9,1.5,1.5,90],[-33,1.6,8,1.8,0.9,0.9,90]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '8a9298', at: [[-33,1.8,3,2.6,0.25,10,90],[-33,2.5,-1,1.4,0.2,4,90]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '8a9298', at: [[-33,2.7,-1.2000000000000002,1.7,2.1,0.22,90]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '222426', at: [[-33,0,3,0.4,1.4,2.6,90]], near: 1 }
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

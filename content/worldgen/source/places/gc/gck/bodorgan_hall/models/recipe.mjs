// Bodorgan Hall: Bodorgan Hall on Anglesey, the Meyrick family's house by John Cooper, 1779 to 1784: a compact two-storey limestone block with a three-window bow toward the estuary under a shallow dome, low hipped slate roofs behind a parapet, a porch on paired columns, a long three-storey service wing ending in a square block, and a small court of larders. Drawn from the mapped outline and the public listing text; the low wing of about 1830 to the north-east is not mapped and is left out.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bodorgan_hall',
  title: 'Bodorgan Hall',
  anchor: [-4.4167815,53.1788712],
  heading: -0.342879,
  description: 'Bodorgan Hall on Anglesey, the Meyrick family\'s house by John Cooper, 1779 to 1784: a compact two-storey limestone block with a three-window bow toward the estuary under a shallow dome, low hipped slate roofs behind a parapet, a porch on paired columns, a long three-storey service wing ending in a square block, and a small court of larders. Drawn from the mapped outline and the public listing text; the low wing of about 1830 to the north-east is not mapped and is left out.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.7,
    z: -23.6,
    step: 6,
    nx: 11,
    h: [2.9,2.7,2.5,2.2,1.7,1.2,0.4,-0.3,-1.1,-2,-3,2.7,2.5,2.3,2,1.5,0.9,0.2,-0.6,-1.5,-2.4,-3.5,2.5,2.3,2,1.7,1.2,0.6,-0.1,-1,-1.9,-2.8,-3.9,2.3,2,1.8,1.4,0.9,0.3,-0.5,-1.3,-2.2,-3.2,-4.3,2.1,1.8,1.5,1,0.6,-0.1,-0.8,-1.6,-2.6,-3.6,-4.8,1.8,1.5,1.2,0.7,0.2,-0.4,-1.1,-1.9,-2.9,-4,-5.1,1.6,1.3,0.9,0.5,-0.1,-0.7,-1.5,-2.3,-3.3,-4.3,-5.5,1.4,1.1,0.7,0.2,-0.4,-1,-1.8,-2.6,-3.6,-4.7,-5.8,1.2,0.8,0.4,-0.1,-0.7,-1.3,-2.1,-3,-4,-5.1,-6.2]
  }
};

const design = {
  front: 1,
  tone: { wall: 'cfc7b4', wall2: 'c6b48c', trim: 'd9d2c0', roof: '5a6068', base: 'b3ab99', glass: '2f3a42', door: '3d4a40' },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_sandstone',
    trim: 'stone_limestone',
    roof: 'slate',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: { rect: [12.6,-3.15,20.2,25.5,0] },
      h: 9.6,
      floors: [5.2,4.4],
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.62, lights: [1,2], frame: 'e9e6dc', surround: 'flat' },
      faces: { "1": { bay: 2.75, w: 1.15, h: 0.62, lights: [1,2], surround: 'flat' } },
      base: { h: 0.5 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.1 }
    },
    {
      of: {
        ring: [[22.7,1.55],[23.204,1.261],[24.934,-0.589],[25.35,-1.548],[25.35,-4.752],[24.934,-5.711],[23.204,-7.561],[22.7,-7.85],[19.7,-7.85],[19.7,1.5500000000000003]]
      },
      h: 9.6,
      floors: [5.2,4.4],
      face: 'blank',
      faces: {
        "1": { n: 1, w: 1.15, h: 0.62, lights: [1,2], surround: 'flat' },
        "3": { n: 1, w: 1.15, h: 0.62, lights: [1,2], surround: 'flat' },
        "5": { n: 1, w: 1.15, h: 0.62, lights: [1,2], surround: 'flat' }
      },
      base: { h: 0.5 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'saucer', rise: 1.7 }
    },
    {
      of: { rect: [-6.9,-5.3,18.8,8.6,0] },
      h: 9.3,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1, h: 0.55, lights: [1,2], surround: 'flat' },
      courses: true,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2 },
      y: 0.02
    },
    {
      of: { rect: [-20.5,-5.3,8.6,8.6,0] },
      h: 11.2,
      floors: 3,
      face: { style: 'georgian', n: 4, w: 0.95, h: 0.56, lights: [1,2], surround: 'flat' },
      courses: true,
      cornice: 'classical',
      pilasters: { bay: 8.2, w: 0.55, d: 0.14 },
      roof: { type: 'hip', pitch: 18, over: 0.1 }
    },
    {
      of: { rect: [-4.7,1.8,14.4,5.4,0] },
      h: 8.6,
      floors: 3,
      face: { style: 'georgian', n: 4, w: 0.95, h: 0.55, lights: [1,2], surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, over: 0.2 },
      y: 0.02
    },
    {
      of: { ring: [[-3,10.4],[-0.6,10.4],[0.7,8.8],[0.7,4],[-3,4]] },
      h: 3.4,
      floors: 1,
      face: { bay: 2.6, w: 0.9, h: 0.5, lights: [2,2], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    },
    {
      of: { rect: [-16.7,4,10.8,10.4,0] },
      h: 3.6,
      floors: 1,
      face: { bay: 3.2, w: 1, h: 0.52, lights: [2,2], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { circle: [-22.2,8.2,3.1,8,22.5] },
      h: 3.8,
      floors: 1,
      face: { n: 1, w: 0.9, h: 0.5, lights: [2,2], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 2.1, over: 0.35, finial: 'ball' }
    },
    {
      of: { rect: [7.85,11.9,6.5,5.2,0] },
      slot: 'wall2',
      h: 6.2,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { n: 2, w: 1.7, h: 0.6, head: 'round', surround: 'arch', lights: [2,3] },
        "1": { n: 1, w: 2, h: 0.62, head: 'round', surround: 'arch', lights: [2,3] }
      },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 2, w: 5.2, depth: 2.6, h: 4.4, n: 4, r: 0.2, order: 'doric', ped: 0 },
    { t: 'door', mass: 0, edge: 2, w: 1.5, h: 3, lights: [2,2] },
    {
      t: 'chimneys',
      at: [[8.4,-8.6,14.2,2.2,0.95,90],[16.8,-8.6,14.2,2.2,0.95,90],[8.4,2.6,14.2,2.2,0.95,90],[16.8,2.6,14.2,2.2,0.95,90],[-7,-5.3,12.8,1.9,0.85,90],[-20.5,-5.3,13.6,1.6,0.9,90]],
      color: 'c4bca9'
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

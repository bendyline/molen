// Stokesay Castle: Stokesay Castle in Shropshire, a fortified manor house of the 1280s: a great hall with cross gables between a battlemented many-sided south tower and a north tower that carries a jettied timber storey, with the yellow timber-framed gatehouse of about 1640 across the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stokesay_castle',
  title: 'Stokesay Castle',
  anchor: [-2.83147734,52.43033948],
  heading: -70.56,
  description: 'Stokesay Castle in Shropshire, a fortified manor house of the 1280s: a great hall with cross gables between a battlemented many-sided south tower and a north tower that carries a jettied timber storey, with the yellow timber-framed gatehouse of about 1640 across the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-8.6,5.79],[9.01,5.37],[8.68,-6.49],[-8.81,-6.3]]}],
  parts: [],
  ground: {
    x: -37.4,
    z: -11.7,
    step: 6,
    nx: 12,
    h: [-0.4,-0.3,-0.2,-0.1,-0.1,0,0.1,0.3,0.4,0.5,0.7,0.8,-0.6,-0.4,-0.3,-0.2,-0.2,-0.1,0,0.2,0.3,0.5,0.6,0.8,-0.7,-0.6,-0.4,-0.3,-0.3,-0.2,0,0.1,0.3,0.4,0.5,0.7,-0.8,-0.7,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.2,0.3,0.4,0.6,-0.9,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.2,0.3,0.5,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.2,0.4,-1.2,-1,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.2,-0.1,0,0.2,-1.4,-1.2,-1,-0.8,-0.8,-0.7,-0.7,-0.6,-0.5,-0.3,-0.2,-0.1,-1.6,-1.4,-1.2,-1,-1,-0.9,-0.9,-0.9,-0.8,-0.6,-0.5,-0.4,-1.9,-1.6,-1.5,-1.4,-1.3,-1.3,-1.2,-1.2,-1.1,-1,-0.9,-0.8]
  }
};

const design = {
  front: 0,
  tone: {
    wall: '9b8a6d',
    wall2: 'c98f3c',
    trim: 'b3a386',
    roof: '6f6552',
    roof2: '6f6552',
    base: '8d7d62',
    glass: '2f3233',
    door: '4b3726',
    metal: '55524c'
  },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', trim: 'wood_vertical', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, n: 4, w: 1.7, h: 0.68, sillAt: 0.24, lights: [2,3] },
      faces: { "1": 'blank', "3": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 51, maxGable: 20, gables: [1,3] }
    },
    {
      of: { ring: [[-17.4,-6],[-8.8,-6.3],[-8.6,5.8],[-17.2,5.9]] },
      h: 7,
      floors: 2,
      face: { style: 'lancet', bay: 4.6, w: 1, h: 0.5, lights: [2,2] },
      base: false,
      cornice: 'none',
      roof: { type: 'halfhip', dir: 90, pitch: 50, maxGable: 20 }
    },
    {
      of: { rect: [-19.4,0.8,4.4,5.4] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 18 }
    },
    {
      of: { rect: [11.85,-0.55,6.3,11.9] },
      h: 9.4,
      floors: 2,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.3 },
      base: { h: 1.6, out: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [16,-1.4,4,3.8] },
      h: 9.4,
      floors: 2,
      face: { style: 'slits', bay: 9, n: 1, w: 0.5, h: 0.3 },
      base: { h: 1.6, out: 0.35 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [11.95,-0.6,7.7,13.3] },
      y: 9.3,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      color: 'c3a38a',
      face: { style: 'tudor', bay: 2.7, w: 1.9, h: 0.42, sillAt: 0.4, lights: [4,1], surround: 'none' },
      pilasters: { bay: 0.92, w: 0.2, d: 0.06, caps: false, slot: 'trim', color: '4a3d33' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, pitch: 48, gablet: 0.26, over: 0.35, gableColor: 'b99c84' }
    },
    {
      of: { rect: [16.6,-1.4,5.8,6] },
      y: 9.3,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      color: 'c3a38a',
      face: { style: 'tudor', bay: 2.7, w: 1.9, h: 0.42, sillAt: 0.4, lights: [4,1], surround: 'none' },
      pilasters: { bay: 0.92, w: 0.2, d: 0.06, caps: false, slot: 'trim', color: '4a3d33' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 0, pitch: 48, gablet: 0.26, over: 0.35, gableColor: 'b99c84' }
    },
    {
      of: { ring: [[-28.2,-0.4],[-21.3,1.4],[-19.7,3.9],[-21.2,10],[-23.9,11.6],[-30.7,9.9],[-32.6,7.3],[-31.1,1.2]] },
      h: 14.6,
      floors: 3,
      face: { style: 'slits', bay: 9, n: 1, w: 0.6, h: 0.36 },
      base: { h: 1.8, out: 0.4 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 2.3, gap: 1, h: 1.5, t: 0.7 } }
    },
    {
      of: { rect: [4.4,27.8,12,5.6,-16] },
      h: 2.9,
      floors: 1,
      slot: 'wall2',
      color: 'd39a3c',
      face: { style: 'tudor', bay: 3.4, w: 1.2, h: 0.4, lights: [3,2], surround: 'none' },
      pilasters: { bay: 0.72, w: 0.2, d: 0.06, caps: false, slot: 'trim', color: '4a372a' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [4.4,27.8,12.8,6.5,-16] },
      y: 2.85,
      h: 2.8,
      floors: 1,
      slot: 'wall2',
      color: 'd39a3c',
      face: { style: 'tudor', bay: 3.2, w: 1.5, h: 0.46, lights: [4,2], surround: 'none' },
      pilasters: { bay: 0.64, w: 0.2, d: 0.06, caps: false, slot: 'trim', color: '4a372a' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: -16, pitch: 50, over: 0.35, gableColor: 'd39a3c' }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 0, u: 0.2, w: 3.7, h: 0.4, rise: 3.3, out: 0.1 },
    { t: 'gable', mass: 0, edge: 0, u: 0.5, w: 3.7, h: 0.4, rise: 3.3, out: 0.1 },
    { t: 'gable', mass: 0, edge: 0, u: 0.8, w: 3.7, h: 0.4, rise: 3.3, out: 0.1 },
    { t: 'gable', mass: 0, edge: 2, u: 0.13, w: 3.7, h: 0.4, rise: 3.3, out: 0.1 },
    { t: 'gable', mass: 0, edge: 2, u: 0.38, w: 3.7, h: 0.4, rise: 3.3, out: 0.1 },
    { t: 'gable', mass: 0, edge: 2, u: 0.63, w: 3.7, h: 0.4, rise: 3.3, out: 0.1 },
    { t: 'gable', mass: 0, edge: 2, u: 0.88, w: 3.7, h: 0.4, rise: 3.3, out: 0.1 },
    { t: 'door', mass: 0, edge: 0, u: 0.93, w: 1.6, h: 2.9, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [2], bay: 4.3, w: 0.8, d: 1.2, h: 5 },
    { t: 'prism', of: { rect: [-14.6,7.1,5,1.8] }, h: 1.2, slot: 'base' },
    { t: 'prism', of: { rect: [-15.8,7.1,2.6,1.8] }, h: 2.6, slot: 'base' },
    { t: 'door', mass: 1, edge: 2, x: 6.6, w: 1.2, h: 2.2, y: 0.1 },
    {
      t: 'tower',
      at: [-29.9,1.6],
      n: 8,
      r: 1.9,
      h: 17.2,
      stages: 1,
      belfry: false,
      face: 'blank',
      top: 'crenel',
      crenel: { w: 1.1, gap: 0.7, h: 1, t: 0.5 },
      cornice: 'none'
    },
    { near: 1, t: 'prism', of: { rect: [-20.6,2.6,1.3,1.9,-60] }, h: 7.4, inset: 0.22, slot: 'wall' },
    { near: 1, t: 'prism', of: { rect: [-20.2,7.2,1.3,1.9,-76] }, h: 7.4, inset: 0.22, slot: 'wall' },
    { near: 1, t: 'prism', of: { rect: [-22.4,11,1.3,1.9,-30] }, h: 7.4, inset: 0.22, slot: 'wall' },
    { near: 1, t: 'prism', of: { rect: [-27.4,11.2,1.3,1.9,14] }, h: 7.4, inset: 0.22, slot: 'wall' },
    { near: 1, t: 'prism', of: { rect: [-32,8.7,1.3,1.9,55] }, h: 7.4, inset: 0.22, slot: 'wall' },
    { t: 'flag', at: [-26,14.7,5.6], h: 6, color: 'c33a34' },
    { t: 'chimneys', at: [[8.6,2.6,14.6,1.1,1.1],[-9,-5,13.6,1.3,1.1],[7.2,26,11,1,1.1]], pots: 0, color: '9a8a70' },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: '4a3d33',
      lines: [
        [[15.05,7.9,-6.4],[15.85,9.3,-6.4],0.1],
        [[15.05,7.9,-3.6],[15.85,9.3,-3.6],0.1],
        [[15.05,7.9,1.8],[15.85,9.3,1.8],0.1],
        [[15.05,7.9,4.6],[15.85,9.3,4.6],0.1],
        [[9.4,7.9,5.45],[9.4,9.3,6.1],0.1],
        [[9.4,7.9,-6.55],[9.4,9.3,-7.3],0.1],
        [[11.8,7.9,5.45],[11.8,9.3,6.1],0.1],
        [[11.8,7.9,-6.55],[11.8,9.3,-7.3],0.1],
        [[14.2,7.9,5.45],[14.2,9.3,6.1],0.1],
        [[14.2,7.9,-6.55],[14.2,9.3,-7.3],0.1],
        [[18.05,7.9,-3],[19.4,9.3,-3],0.1],
        [[18.05,7.9,0.2],[19.4,9.3,0.2],0.1]
      ]
    },
    { t: 'gable', mass: 8, edge: 0, u: 0.5, w: 3.4, h: 0.3, rise: 2.7, out: 0.2 },
    { t: 'gable', mass: 8, edge: 2, u: 0.5, w: 3.4, h: 0.3, rise: 2.7, out: 0.2 },
    { t: 'door', mass: 7, edge: 0, w: 2, h: 2.3, color: '5a4030' },
    { t: 'door', mass: 7, edge: 2, w: 2, h: 2.3, color: '5a4030' },
    { t: 'wall', path: [[15,5.6],[20,13],[16,23.4],[10.8,25.2]], h: 2.6, thick: 0.8, ragged: 0.12, step: 3 },
    { t: 'wall', path: [[-1.6,29.6],[-14,30],[-23,23],[-25.6,12]], h: 2.1, thick: 0.8, ragged: 0.25, step: 3 }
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

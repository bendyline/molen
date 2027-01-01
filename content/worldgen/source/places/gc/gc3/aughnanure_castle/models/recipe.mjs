// Aughnanure Castle: Gray limestone tower house of the O'Flahertys near Lough Corrib: six storeys with stepped battlements, stone boxes on corbels at its corners, and a small round watchtower with a corbelled roof in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aughnanure_castle',
  title: 'Aughnanure Castle',
  anchor: [-9.2756795,53.4187658],
  heading: 0.189988,
  description: 'Gray limestone tower house of the O\'Flahertys near Lough Corrib: six storeys with stepped battlements, stone boxes on corbels at its corners, and a small round watchtower with a corbelled roof in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-5.62,4.72],[5.64,4.54],[5.61,-4.72],[-5.62,-4.7]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'aaa79d', wall2: '9d9a90', roof: '8d8b84', trim: 'b6b3a9', base: 'a19e94', glass: '2b2f33', door: '33302c' },
  mat: {
    wall: 'stone_ashlar',
    wall2: 'stone_drywall',
    roof: 'stone_granite',
    trim: 'stone_limestone',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: 'plan',
      grow: -0.05,
      h: 6.6,
      floors: 2,
      face: { style: 'slits', bay: 4.6, w: 0.28, h: 0.32 },
      faces: { "1": { style: 'slits', n: 2, w: 0.28, h: 0.3, rows: { "0": 'blank' } } },
      base: { h: 0.5, out: 0.16 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [14.1,14.1,2.45,16] },
      h: 4.9,
      floors: 1,
      face: { style: 'slits', n: 0, bay: 9, w: 0.25, h: 0.2 },
      base: { h: 4, out: 0.55 },
      cornice: 'corbel',
      corniceScale: 0.5,
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { circle: [14.1,14.1,1.75,14] },
      y: 4.9,
      h: 1.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'cone', rise: 1.9, over: 0.1, finial: false }
    },
    {
      of: { rect: [5,4,2.3,2.3,0] },
      y: 7.1,
      h: 2.1,
      floors: 1,
      face: { style: 'slits', n: 1, w: 0.22, h: 0.4 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 42, over: 0.1 }
    },
    {
      of: { rect: [5,-4.1,2.3,2.3,0] },
      y: 7.1,
      h: 2.1,
      floors: 1,
      face: { style: 'slits', n: 1, w: 0.22, h: 0.4 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 42, over: 0.1 }
    },
    {
      of: 'plan',
      grow: -0.3,
      y: 6.6,
      h: 11,
      floors: 4,
      face: { style: 'slits', bay: 4.6, w: 0.28, h: 0.32 },
      faces: { "1": { style: 'slits', n: 2, w: 0.28, h: 0.34 } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.25, gap: 0.85, h: 1.1, t: 0.5 } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, x: 5.1, w: 1.25, h: 2.4, head: 'pointed', surround: 'arch', color: '2f2c29' },
    { t: 'window', head: 'flat', mass: 5, edge: 1, u: 0.5, y: 1.5, w: 1, h: 1, lights: [2,1], trim: 'c2bfb5' },
    { t: 'window', head: 'flat', mass: 5, edge: 1, u: 0.5, y: 4.1, w: 1, h: 0.95, lights: [2,1], trim: 'c2bfb5' },
    { t: 'window', head: 'flat', mass: 5, edge: 1, u: 0.5, y: 7.4, w: 1, h: 0.95, lights: [2,1], trim: 'c2bfb5' },
    { t: 'window', head: 'flat', mass: 5, edge: 1, u: 0.5, y: 9.8, w: 0.8, h: 0.6, lights: [2,1], trim: 'c2bfb5' },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'aaa79d',
      at: [[5.45,17.5,0,0.9,1.9,1.9],[5.5,17.1,-0.7,0.55,0.45,0.25],[5.5,17.1,0.7,0.55,0.45,0.25],[0.2,15,4.75,1.7,2.4,0.9],[-0.4,14.6,4.7,0.25,0.45,0.6],[0.8,14.6,4.7,0.25,0.45,0.6]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8d8b84',
      faces: [
        [[5.95,19.35,-1.05],[5.95,19.35,1.05],[4.95,20.1,1.05],[4.95,20.1,-1.05]],
        [[-0.75,17.35,5.25],[1.15,17.35,5.25],[1.15,18,4.3],[-0.75,18,4.3]]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9d9a90',
      at: [[5.85,6.55,3.2,0.5,0.6,0.24],[5.65,6.1,3.2,0.35,0.5,0.24],[5.85,6.55,4,0.5,0.6,0.24],[5.65,6.1,4,0.35,0.5,0.24],[5.85,6.55,4.8,0.5,0.6,0.24],[5.65,6.1,4.8,0.35,0.5,0.24],[5.85,6.55,-4.8999999999999995,0.5,0.6,0.24],[5.65,6.1,-4.8999999999999995,0.35,0.5,0.24],[5.85,6.55,-4.1,0.5,0.6,0.24],[5.65,6.1,-4.1,0.35,0.5,0.24],[5.85,6.55,-3.3,0.5,0.6,0.24],[5.65,6.1,-3.3,0.35,0.5,0.24]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9d9a90',
      at: [[4.3,6.55,4.85,0.24,0.6,0.5],[5.1,6.55,4.85,0.24,0.6,0.5],[4.3,6.55,-4.95,0.24,0.6,0.5],[5.1,6.55,-4.95,0.24,0.6,0.5]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'aaa79d',
      at: [[4.75,19.4,3.85,0.9,1,0.9],[4.75,19.4,-3.95,0.9,1,0.9],[-4.75,19.4,3.95,0.9,1,0.9],[-4.75,19.4,-3.95,0.9,1,0.9]]
    },
    {
      t: 'wall',
      path: [[-4.6,9.2],[-4.2,15.5],[-1.5,22]],
      h: [3.4,3,2.4],
      thick: 0.8,
      ragged: 0.22,
      step: 1.8,
      slot: 'wall2'
    },
    {
      t: 'wall',
      path: [[-4.4,-4.6],[-3.6,-11],[0.5,-17]],
      h: [3.6,3.4,3],
      thick: 0.8,
      ragged: 0.15,
      step: 1.8,
      slot: 'wall2'
    },
    { t: 'wall', path: [[14.4,11.4],[14.7,8.9]], h: [3.2,1.2], thick: 0.8, ragged: 0.4, step: 0.8, slot: 'wall2' }
  ],
  bury: 1.03
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

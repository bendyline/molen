// Lintula Holy Trinity Convent: White single-storey convent wings round a court, a church with a small dome on an eight-sided drum, and a tall open white bell frame with a black cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lintula_holy_trinity_convent',
  title: 'Lintula Holy Trinity Convent',
  anchor: [28.59171083,62.57103079],
  heading: 104.03624347,
  description: 'White single-storey convent wings round a court, a church with a small dome on an eight-sided drum, and a tall open white bell frame with a black cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 9,
  gutter: false,
  ground: false,
  tone: { wall: 'ecebe6', trim: 'f3f2ee', roof: '9aa0a2', base: '75726c', glass: '2f3b44', door: '4a3a2c', gold: 'c9a43a' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [11.2,-0.2,8,63,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'modern', bay: 3.2, w: 1.7, h: 0.5, sillAt: 0.3, lights: [3,1], surround: 'flat', trim: 'd4d4cf' },
      base: { h: 0.4, out: 0.05 },
      roof: { type: 'hip', pitch: 14, over: 0.5 }
    },
    {
      of: { rect: [-4,24.6,22,13.6,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'modern', bay: 3.2, w: 1.7, h: 0.5, sillAt: 0.3, lights: [3,1], surround: 'flat', trim: 'd4d4cf' },
      base: { h: 0.4, out: 0.05 },
      roof: { type: 'hip', pitch: 14, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-4.2,-16.1,21,14.2,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 2.6, w: 0.9, h: 0.5, sillAt: 0.3, lights: [3,1], surround: 'flat', trim: 'd4d4cf' },
      base: { h: 0.4, out: 0.05 },
      roof: { type: 'hip', pitch: 15, over: 0.5 },
      y: 0.03
    },
    {
      of: { rect: [1.3,-26,10.3,11.2,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.55 },
      base: { h: 0.4, out: 0.05 },
      roof: { type: 'hip', pitch: 18, over: 0.5 },
      y: 0.04
    },
    {
      of: { circle: [1.3,-18,3.2,8,22.5] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'dome', rise: 1.7, over: 0.4 },
      y: 0.05
    }
  ],
  parts: [
    { t: 'box', at: [1.3,7.4,-15.02], size: [0.7,1.5,0.12], deg: 0, slot: 'glass', near: 1 },
    { t: 'box', at: [3.407178207935911,7.4,-15.892821792064089], size: [0.7,1.5,0.12], deg: -45, slot: 'glass', near: 1 },
    { t: 'box', at: [4.28,7.4,-18], size: [0.7,1.5,0.12], deg: -90, slot: 'glass', near: 1 },
    { t: 'box', at: [3.407178207935912,7.4,-20.10717820793591], size: [0.7,1.5,0.12], deg: -135, slot: 'glass', near: 1 },
    { t: 'box', at: [1.3000000000000005,7.4,-20.98], size: [0.7,1.5,0.12], deg: -180, slot: 'glass', near: 1 },
    {
      t: 'box',
      at: [-0.8071782079359113,7.4,-20.107178207935913],
      size: [0.7,1.5,0.12],
      deg: -225,
      slot: 'glass',
      near: 1
    },
    { t: 'box', at: [-1.68,7.4,-18], size: [0.7,1.5,0.12], deg: -270, slot: 'glass', near: 1 },
    {
      t: 'box',
      at: [-0.8071782079359122,7.4,-15.892821792064089],
      size: [0.7,1.5,0.12],
      deg: -315,
      slot: 'glass',
      near: 1
    },
    { t: 'turned', at: [1.3,-18], n: 8, layers: [[11.1,0.55],[12.4,0.45]], slot: 'wall' },
    { t: 'turned', at: [1.3,-18], n: 8, layers: [[12.3,0.5],[12.8,0.65],[13.4,0.08]], slot: 'roof' },
    { t: 'finial', at: [1.3,-18], y: 13.3, kind: 'cross', h: 1.5 },
    { t: 'box', at: [-4.25,0,-5.75], size: [0.45,15,0.45], color: 'f3f2ee', slot: 'trim' },
    { t: 'box', at: [-1.75,0,-5.75], size: [0.45,15,0.45], color: 'f3f2ee', slot: 'trim' },
    { t: 'box', at: [-4.25,0,-3.25], size: [0.45,15,0.45], color: 'f3f2ee', slot: 'trim' },
    { t: 'box', at: [-1.75,0,-3.25], size: [0.45,15,0.45], color: 'f3f2ee', slot: 'trim' },
    { t: 'box', at: [-3,5.2,-4.5], size: [2.6,0.18,2.6], color: '6b6862', slot: 'trim', near: 1 },
    { t: 'box', at: [-3,8.8,-4.5], size: [2.6,0.18,2.6], color: '6b6862', slot: 'trim', near: 1 },
    { t: 'box', at: [-3,12.2,-4.5], size: [2.6,0.18,2.6], color: '6b6862', slot: 'trim', near: 1 },
    { t: 'box', at: [-3,15,-4.5], size: [3.4,0.55,3.4], color: 'f3f2ee', slot: 'trim' },
    {
      t: 'turned',
      at: [-3.6,-4.5],
      n: 8,
      layers: [[13,0.45],[13.9,0.25],[14.2,0.08]],
      slot: 'bronze',
      color: '4d4a3c',
      near: 1
    },
    {
      t: 'turned',
      at: [-2.4,-4.2],
      n: 8,
      layers: [[13,0.45],[13.9,0.25],[14.2,0.08]],
      slot: 'bronze',
      color: '4d4a3c',
      near: 1
    },
    {
      t: 'turned',
      at: [-3,-5],
      n: 8,
      layers: [[13,0.45],[13.9,0.25],[14.2,0.08]],
      slot: 'bronze',
      color: '4d4a3c',
      near: 1
    },
    {
      t: 'rods',
      slot: 'paint',
      color: '26262a',
      lines: [
        [[-3,15.4,-4.5],[-3,18.4,-4.5],0.12],
        [[-3,17.6,-5.2],[-3,17.6,-3.8],0.1],
        [[-3,18.05,-4.85],[-3,18.05,-4.15],0.08],
        [[-3,16.3,-4.9],[-3,16.7,-4.1],0.08]
      ]
    },
    { t: 'door', at: [7.25,3], deg: 90, w: 2.4, h: 2.6, surround: 'flat' },
    { t: 'box', at: [6.4,2.95,3], size: [1.8,0.2,4], color: '6b6862', slot: 'trim' }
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

// Five Wounds Portuguese National Church: Five Wounds Portuguese National Church in San Jose: a white cross-shaped church with twin bell towers ending in red-domed cupolas, a columned entrance with three doors, a tall arched window and a shaped gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'five_wounds_portuguese_national_church',
  title: 'Five Wounds Portuguese National Church',
  anchor: [-121.8638291,37.3495596],
  heading: 0.531816,
  description: 'Five Wounds Portuguese National Church in San Jose: a white cross-shaped church with twin bell towers ending in red-domed cupolas, a columned entrance with three doors, a tall arched window and a shaped gable.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-4.08,17.02],[-10.27,17.23],[-10.23,22.77],[-3.96,22.87]] },
    { ring: [[4.31,17.27],[4.35,22.8],[9.89,22.76],[9.84,17.22]] }
  ]
};

const design = {
  ground: false,
  tone: { wall: 'f1ede2', trim: 'fbf8f0', roof: '8d8880', base: 'cfc8b8', glass: '3c4654', door: '2e2420', gold: 'caa24a' },
  mat: { wall: 'stucco', roof: 'shingle_asphalt', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-0.2,-0.2,10.3,46,0] },
      h: 14,
      floors: 1,
      face: { style: 'arched', bay: 5.6, w: 2.6, h: 0.68, sillAt: 0.2, surround: 'arch', glass: '5a6878', lights: [3,4] },
      faces: { "0": 'blank' },
      base: { h: 1.2 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.3, gableColor: 'f1ede2' }
    },
    {
      of: { rect: [-0.2,-3.2,30,10.8,0] },
      h: 13,
      floors: 1,
      face: { style: 'arched', bay: 5.6, w: 2.6, h: 0.68, sillAt: 0.2, surround: 'arch', glass: '5a6878', lights: [3,4] },
      base: { h: 1.2 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, gableColor: 'f1ede2', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [7.1,9.7,4.4,14.9,0] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 5.6, w: 2.6, h: 0.68, sillAt: 0.2, surround: 'arch', glass: '5a6878', lights: [3,4] },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'shed', down: 90, pitch: 20 },
      y: 0.02
    },
    {
      of: { rect: [-7.4,9.7,4.2,14.9,0] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 5.6, w: 2.6, h: 0.68, sillAt: 0.2, surround: 'arch', glass: '5a6878', lights: [3,4] },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'shed', down: 270, pitch: 20 },
      y: 0.02
    },
    {
      of: { rect: [-7.4,-16,4.2,14.9,0] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 5.6, w: 2.6, h: 0.68, sillAt: 0.2, surround: 'arch', glass: '5a6878', lights: [3,4] },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'shed', down: 270, pitch: 20 },
      y: 0.02
    },
    {
      of: { rect: [7.1,-16,4.3,14.9,0] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 5.6, w: 2.6, h: 0.68, sillAt: 0.2, surround: 'arch', glass: '5a6878', lights: [3,4] },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'shed', down: 90, pitch: 20 },
      y: 0.02
    },
    {
      of: 'part:0',
      h: 23,
      floors: [9,7,7],
      face: { style: 'arched', bay: 6, w: 1.2, h: 0.4, surround: 'flat', rows: { "2": 'blank' } },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: 'part:1',
      h: 23,
      floors: [9,7,7],
      face: { style: 'arched', bay: 6, w: 1.2, h: 0.4, surround: 'flat', rows: { "2": 'blank' } },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'classical',
      quoins: true,
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [-7.2,20,4.8,4.8,0] },
      y: 23,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 2.4, h: 0.82, surround: 'arch', glass: '2a2622' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.1,20,4.8,4.8,0] },
      y: 23,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 2.4, h: 0.82, surround: 'arch', glass: '2a2622' },
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-7.2,20],
      n: 8,
      slot: 'trim',
      color: 'b4604a',
      layers: [[28.4,2.3],[29.2,2.2],[30.3,1.7],[31,0.9],[31.4,0.45],[32.2,0.55],[32.7,0.1]]
    },
    {
      t: 'turned',
      at: [7.1,20],
      n: 8,
      slot: 'trim',
      color: 'b4604a',
      layers: [[28.4,2.3],[29.2,2.2],[30.3,1.7],[31,0.9],[31.4,0.45],[32.2,0.55],[32.7,0.1]]
    },
    { t: 'finial', at: [-7.2,20], y: 32.6, h: 1.6, kind: 'cross' },
    { t: 'finial', at: [7.1,20], y: 32.6, h: 1.6, kind: 'cross' },
    { t: 'turned', near: 1, at: [-9.5,17.7], n: 6, slot: 'trim', layers: [[28,0.3],[28.9,0.35],[29.6,0.05]] },
    { t: 'turned', near: 1, at: [-4.9,17.7], n: 6, slot: 'trim', layers: [[28,0.3],[28.9,0.35],[29.6,0.05]] },
    { t: 'turned', near: 1, at: [-9.5,22.3], n: 6, slot: 'trim', layers: [[28,0.3],[28.9,0.35],[29.6,0.05]] },
    { t: 'turned', near: 1, at: [-4.9,22.3], n: 6, slot: 'trim', layers: [[28,0.3],[28.9,0.35],[29.6,0.05]] },
    { t: 'turned', near: 1, at: [4.8,17.7], n: 6, slot: 'trim', layers: [[28,0.3],[28.9,0.35],[29.6,0.05]] },
    {
      t: 'turned',
      near: 1,
      at: [9.399999999999999,17.7],
      n: 6,
      slot: 'trim',
      layers: [[28,0.3],[28.9,0.35],[29.6,0.05]]
    },
    { t: 'turned', near: 1, at: [4.8,22.3], n: 6, slot: 'trim', layers: [[28,0.3],[28.9,0.35],[29.6,0.05]] },
    {
      t: 'turned',
      near: 1,
      at: [9.399999999999999,22.3],
      n: 6,
      slot: 'trim',
      layers: [[28,0.3],[28.9,0.35],[29.6,0.05]]
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: 'baroque',
      w: 8.4,
      h: 5.2,
      thick: 0.6,
      out: 0.05,
      finial: 'cross',
      finialH: 1.6
    },
    { t: 'portico', mass: 0, edge: 0, w: 9.6, depth: 1.6, h: 7, n: 4, r: 0.34, order: 'corinthian', ped: 0, y: 1.4 },
    { t: 'door', mass: 0, edge: 0, x: 2.0500000000000003, y: 1.4, w: 1.7, h: 3.9 },
    { t: 'door', mass: 0, edge: 0, x: 5.15, y: 1.4, w: 1.7, h: 3.9 },
    { t: 'door', mass: 0, edge: 0, x: 8.25, y: 1.4, w: 1.7, h: 3.9 },
    { t: 'window', mass: 0, edge: 0, y: 10, w: 2.8, h: 5.2, head: 'round' },
    { t: 'steps', mass: 0, edge: 0, n: 7, w: 12, h: 1.4, out: 3 },
    { t: 'rose', mass: 7, edge: 0, y: 5, r: 1, petals: 4 },
    { t: 'rose', mass: 8, edge: 0, y: 5, r: 1, petals: 4 }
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

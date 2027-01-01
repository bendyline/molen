// Cathedral of Our Lady of the Omen: The Cathedral of the Sign in Kursk: a mint green neoclassical cathedral with white Corinthian porticoes and pediments, a great grey dome on a high columned drum with a gilt cupola, four small domed turrets and a tiered bell tower with a gold spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_of_our_lady_of_the_omen',
  title: 'Cathedral of Our Lady of the Omen',
  anchor: [36.1924686,51.7276189],
  heading: 81,
  description: 'The Cathedral of the Sign in Kursk: a mint green neoclassical cathedral with white Corinthian porticoes and pediments, a great grey dome on a high columned drum with a gilt cupola, four small domed turrets and a tiered bell tower with a gold spire.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[15.92,5.39],[17.22,-26.43],[-15.51,-27.87],[-16.99,3.92]] },
    {
      ring: [[11.16,-30.76],[8.76,-34.51],[5.24,-37.13],[0.92,-38.19],[-3.5,-37.57],[-7.43,-35.19],[-10.04,-31.68],[-11.07,-27.54],[-11.63,-13.39],[11.06,-12.42],[11.62,-26.57]]
    }
  ]
};

const design = {
  ground: false,
  tone: { wall: '9cc9b8', trim: 'eef0ea', roof: '8c969a', base: 'b8b4ac', glass: '2c343c', door: '5a4030', gold: 'd8ac40' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: 'part:0',
      h: 15,
      floors: [9,5.5],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.8,
        h: 0.55,
        surround: 'arch',
        frame: 'ffffff',
        trim: 'eef0ea',
        rows: { "1": { h: 0.4, head: 'round' } }
      },
      base: { h: 1.2, color: 'b8b4ac' },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 4.6, w: 0.7, d: 0.3, color: 'eef0ea' },
      roof: { type: 'hip', pitch: 12, over: 0.4 }
    },
    {
      of: { rect: [-0.4,18,23.6,28,0] },
      h: 13.5,
      floors: [8,5],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.8,
        h: 0.55,
        surround: 'arch',
        frame: 'ffffff',
        trim: 'eef0ea',
        rows: { "1": { h: 0.4, head: 'round' } }
      },
      base: { h: 1.2, color: 'b8b4ac' },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 4.6, w: 0.7, d: 0.3, color: 'eef0ea' },
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4, gableColor: '9cc9b8' },
      y: 0.02
    },
    {
      of: { rect: [0.3,-24,22,9,0] },
      h: 13.5,
      floors: [8,5],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.8,
        h: 0.55,
        surround: 'arch',
        frame: 'ffffff',
        trim: 'eef0ea',
        rows: { "1": { h: 0.4, head: 'round' } }
      },
      base: { h: 1.2, color: 'b8b4ac' },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 4.6, w: 0.7, d: 0.3, color: 'eef0ea' },
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.4, gableColor: '9cc9b8' },
      y: 0.02
    },
    {
      of: 'part:1',
      h: 13,
      floors: [8,4],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.8,
        h: 0.55,
        surround: 'arch',
        frame: 'ffffff',
        trim: 'eef0ea',
        rows: { "1": { h: 0.4, head: 'round' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18 },
      y: 0.02
    },
    {
      of: { rect: [-1,36,24,7,0] },
      h: 12.5,
      floors: [8,5],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 1.8,
        h: 0.55,
        surround: 'arch',
        frame: 'ffffff',
        trim: 'eef0ea',
        rows: { "1": { h: 0.4, head: 'round' } }
      },
      base: { h: 1.2, color: 'b8b4ac' },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 4.6, w: 0.7, d: 0.3, color: 'eef0ea' },
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4, gableColor: '9cc9b8' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,-11],
      y: 16,
      r: 11,
      drum: 10,
      rise: 12.5,
      n: 'round',
      wins: 12,
      columns: 16,
      ribs: 16,
      dome: 'a2a8ac',
      roofSlot: 'wall',
      lantern: 3.4,
      lanternR: 2,
      finial: 'none'
    },
    { t: 'turned', at: [0,-11], n: 16, deg: 11.25, slot: 'wall', color: '9cc9b8', layers: [[14.5,9.2],[25,9.2]] },
    { t: 'turned', at: [0,-11], n: 24, deg: 7.5, slot: 'trim', color: 'eef0ea', layers: [[24.6,11.3],[26.4,11.3]] },
    {
      t: 'turned',
      at: [0,-11],
      n: 10,
      deg: 18,
      slot: 'wall',
      color: 'd8ac40',
      layers: [[43.2,1.2],[44.2,1.9],[45.4,1.6],[46.6,0.3],[47,0.2]]
    },
    { t: 'finial', at: [0,47,-11], h: 2.6, kind: 'cross' },
    {
      t: 'dome',
      near: 1,
      at: [-12,-22],
      y: 15,
      r: 2.5,
      drum: 5,
      rise: 2.8,
      n: 8,
      wins: 8,
      columns: 8,
      dome: 'a2a8ac',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'dome',
      near: 1,
      at: [12,-22],
      y: 15,
      r: 2.5,
      drum: 5,
      rise: 2.8,
      n: 8,
      wins: 8,
      columns: 8,
      dome: 'a2a8ac',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'dome',
      near: 1,
      at: [-12,0],
      y: 15,
      r: 2.5,
      drum: 5,
      rise: 2.8,
      n: 8,
      wins: 8,
      columns: 8,
      dome: 'a2a8ac',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'dome',
      near: 1,
      at: [12,0],
      y: 15,
      r: 2.5,
      drum: 5,
      rise: 2.8,
      n: 8,
      wins: 8,
      columns: 8,
      dome: 'a2a8ac',
      roofSlot: 'wall',
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'tower',
      at: [-16,26],
      w: 7,
      h: 29,
      stages: [1.6,1.3,1],
      shrink: 0.85,
      belfry: { n: 1, w: 2, h: 0.64, head: 'round', surround: 'pediment' },
      cornice: 'classical',
      top: 'dome',
      topH: 3,
      topColor: '7fae9c'
    },
    {
      t: 'turned',
      at: [-16,26],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: '9cc9b8',
      layers: [[31.4,1.3],[34.5,1.2],[35,1.6],[35.4,0.8]]
    },
    {
      t: 'turned',
      at: [-16,26],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'd8ac40',
      layers: [[35.4,0.8],[36.4,0.6],[46,0.05]]
    },
    { t: 'finial', at: [-16,46,26], h: 1.8, kind: 'cross' },
    { t: 'box', at: [-18.8,0,-11], size: [4.8,1.2,22], color: 'b8b4ac', slot: 'base', deg: 0 },
    { t: 'column', near: 1, at: [-20.6,-20], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [-20.6,-16.4], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [-20.6,-12.8], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [-20.6,-9.2], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [-20.6,-5.6], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [-20.6,-2], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'box', at: [-18.9,11.8,-11], size: [4.6,1.8,21], color: 'eef0ea', slot: 'trim', deg: 0 },
    { t: 'sheet', slot: 'wall', color: '9cc9b8', faces: [[[-21.22,13.6,-21.5],[-21.22,13.6,-0.5],[-21.22,17.4,-11]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8c969a',
      faces: [
        [[-21.5,13.6,-21.8],[-21.5,17.7,-11],[-16,17.7,-11],[-16,13.6,-21.8]],
        [[-21.5,17.7,-11],[-21.5,13.6,-0.2],[-16,13.6,-0.2],[-16,17.7,-11]]
      ]
    },
    { t: 'box', at: [18.8,0,-11], size: [4.8,1.2,22], color: 'b8b4ac', slot: 'base', deg: 0 },
    { t: 'column', near: 1, at: [20.6,-20], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [20.6,-16.4], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [20.6,-12.8], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [20.6,-9.2], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [20.6,-5.6], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'column', near: 1, at: [20.6,-2], y: 1.2, h: 10.6, r: 0.62, order: 'corinthian', color: 'eef0ea' },
    { t: 'box', at: [18.9,11.8,-11], size: [4.6,1.8,21], color: 'eef0ea', slot: 'trim', deg: 0 },
    { t: 'sheet', slot: 'wall', color: '9cc9b8', faces: [[[21.22,13.6,-21.5],[21.22,13.6,-0.5],[21.22,17.4,-11]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8c969a',
      faces: [
        [[21.5,13.6,-21.8],[21.5,17.7,-11],[16,17.7,-11],[16,13.6,-21.8]],
        [[21.5,17.7,-11],[21.5,13.6,-0.2],[16,13.6,-0.2],[16,17.7,-11]]
      ]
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

// Old Monroe County Courthouse: Red brick county courthouse of 1903 with an oval courtroom, white pedimented gables and a tall white clock tower; it is the courthouse of To Kill a Mockingbird.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_monroe_county_courthouse',
  title: 'Old Monroe County Courthouse',
  anchor: [-87.3242984,31.52711442],
  heading: 0,
  description: 'Red brick county courthouse of 1903 with an oval courtroom, white pedimented gables and a tall white clock tower; it is the courthouse of To Kill a Mockingbird.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  tone: { wall: 'a4573c', trim: 'f3f2ee', roof: '6a6c70', base: '8d5a48', glass: '4a565e', door: 'efeee9', gold: 'f0efea' },
  mat: { wall: 'brick', trim: 'wood_painted_lap', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: { ring: [[2.8,11.2],[11.7,11.2],[16.2,7.6],[16.4,-1.5],[11.7,-5.7],[3.2,-5.7]] },
      h: 7.9,
      floors: 2,
      face: { bay: 2.8, w: 1.05, h: 0.54, lights: [2,2], surround: 'lintel' },
      base: { h: 0.9, out: 0.1 },
      quoins: 'a4573c',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.4,2.8,9.2,17.2,0] },
      y: 7.9,
      h: 1.5,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'trim',
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.45, gableColor: 'f3f2ee' }
    },
    {
      of: { rect: [9,3.1,14.9,9.4,-0.6] },
      y: 7.9,
      h: 1.55,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'trim',
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 33, dir: 0, over: 0.45, gableColor: 'f3f2ee' }
    },
    {
      of: {
        ring: [[6.199999999999999,1.6],[5.9442647042546,3.669444685793724],[5.1898824526046745,5.635118773793291],[3.9746811211739033,7.398455157286222],[2.3595959789590824,8.871032786952679],[0.4256141389990935,9.979010471492499],[-1.730286473645593,10.66682958329096],[-3.9999999999999996,10.9],[-6.269713526354407,10.66682958329096],[-8.42561413899909,9.979010471492499],[-10.359595978959081,8.871032786952679],[-11.974681121173901,7.398455157286223],[-13.189882452604673,5.635118773793291],[-13.9442647042546,3.6694446857937253],[-14.2,1.6000000000000012],[-13.9442647042546,-0.4694446857937229],[-13.189882452604675,-2.4351187737932896],[-11.974681121173907,-4.198455157286217],[-10.359595978959083,-5.671032786952676],[-8.425614138999094,-6.779010471492498],[-6.269713526354408,-7.466829583290961],[-4.000000000000002,-7.700000000000001],[-1.7302864736455952,-7.466829583290961],[0.42561413899909084,-6.7790104714925],[2.3595959789590797,-5.671032786952679],[3.9746811211739024,-4.198455157286224],[5.189882452604673,-2.435118773793293],[5.9442647042546,-0.46944468579372645]]
      },
      h: 11,
      floors: [3.6,3.9,3.5],
      face: { bay: 2.2, w: 0.95, h: 0.5, lights: [2,2], surround: 'lintel' },
      base: { h: 0.9, out: 0.1 },
      cornice: 'corbel',
      corniceColor: '8d4a33',
      roof: { type: 'cone', rise: 3.4, over: 0.4, finial: false }
    },
    {
      of: { ring: [[-16.6,10.2],[-10,10.2],[-9,-3.8],[-16.8,-3.8]] },
      h: 10.2,
      floors: [3.6,3.4,3.2],
      face: { bay: 2.6, w: 1, h: 0.5, lights: [2,2], surround: 'lintel' },
      base: { h: 0.9, out: 0.1 },
      cornice: 'corbel',
      corniceColor: '8d4a33',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { ring: [[-10,-3],[3,-3],[3.1,-11.2],[-10.1,-11.2]] },
      h: 4,
      floors: 1,
      face: { bay: 2.7, w: 1, h: 0.5, lights: [2,2], surround: 'lintel' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [7.5,5.7,2.2,1.3,0] },
      y: 21.3,
      h: 1.75,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'trim',
      roof: { type: 'barrel', rise: 0.95, over: 0.12, dir: 90, slot: 'trim', color: 'f3f2ee' }
    },
    {
      of: { rect: [4.8,3,2.2,1.3,90] },
      y: 21.3,
      h: 1.75,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'trim',
      roof: { type: 'barrel', rise: 0.95, over: 0.12, dir: 180, slot: 'trim', color: 'f3f2ee' }
    },
    {
      of: { rect: [7.5,0.3,2.2,1.3,180] },
      y: 21.3,
      h: 1.75,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'trim',
      roof: { type: 'barrel', rise: 0.95, over: 0.12, dir: 270, slot: 'trim', color: 'f3f2ee' }
    },
    {
      of: { rect: [10.2,3,2.2,1.3,270] },
      y: 21.3,
      h: 1.75,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'trim',
      roof: { type: 'barrel', rise: 0.95, over: 0.12, dir: 360, slot: 'trim', color: 'f3f2ee' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', at: [[7.5,11,3,7.4,2.6,7.4]] },
    { near: 1, t: 'clock', mass: 6, edge: 0, y: 1.35, r: 0.92 },
    { near: 1, t: 'clock', mass: 7, edge: 0, y: 1.35, r: 0.92 },
    { near: 1, t: 'clock', mass: 8, edge: 0, y: 1.35, r: 0.92 },
    { near: 1, t: 'clock', mass: 9, edge: 0, y: 1.35, r: 0.92 },
    {
      t: 'cupola',
      at: [7.5,3],
      y: 13.6,
      r: 4.15,
      n: 8,
      drum: 1.2,
      rise: 0.05,
      wins: 0,
      color: 'trim',
      slot: 'trim',
      roofSlot: 'trim',
      dome: 'f3f2ee',
      finial: false
    },
    {
      t: 'tower',
      at: [7.5,3],
      n: 8,
      w: 6.2,
      y: 14.6,
      h: 6.6,
      stages: [1],
      slot: 'trim',
      belfry: { n: 1, w: 1.15, h: 0.62, sillAt: 0.14, head: 'flat', lights: [1,2], glass: '3e474d', surround: 'flat' },
      cornice: 'classical',
      top: 'none'
    },
    {
      t: 'dome',
      at: [7.5,3],
      y: 21.2,
      r: 3.15,
      n: 16,
      drum: 1.3,
      rise: 4.1,
      shape: 'pointed',
      wins: 0,
      slot: 'trim',
      roofSlot: 'trim',
      color: 'f3f2ee',
      dome: 'eceeee',
      ribs: 8,
      ribColor: 'dfe2e2',
      lantern: 0.9,
      lanternR: 0.5,
      finial: 'ball',
      finialH: 3
    },
    { near: 1, t: 'door', mass: 0, edge: 3, y: 0.6, w: 1.9, h: 3, lights: [2,2], surround: 'flat' },
    { near: 1, t: 'door', mass: 0, edge: 1, y: 0.6, w: 1.9, h: 3, lights: [2,2], surround: 'flat' },
    { near: 1, t: 'balcony', mass: 0, edge: 3, y: 4.4, w: 4.6, depth: 1.3, rail: 'f3f2ee' },
    { near: 1, t: 'balcony', mass: 0, edge: 1, y: 4.4, w: 4.6, depth: 1.3, rail: 'f3f2ee' },
    { near: 2, t: 'steps', mass: 0, edge: 3, n: 4, w: 3.4, h: 0.6, out: 1.4 },
    { near: 2, t: 'steps', mass: 0, edge: 1, n: 4, w: 3.4, h: 0.6, out: 1.4 },
    {
      t: 'chimneys',
      at: [[2.6,6.6,12.8,0.9,0.9],[13.7,5.4,12.6,0.9,0.9],[10.4,-3.2,12.6,0.9,0.9],[2.8,-2,12.8,0.9,0.9],[-15.6,-2.4,13.6,1,0.9],[-15.6,8.4,13.6,1,0.9],[-10.6,-2.8,13.4,1,0.9]],
      pots: 0
    },
    {
      t: 'cupola',
      at: [-4,1.6],
      y: 13,
      r: 2.6,
      n: 12,
      drum: 1.3,
      rise: 0.5,
      wins: 12,
      shape: 'saucer',
      color: 'e9e7e0',
      slot: 'trim',
      dome: '6a6c70',
      finial: false
    },
    { t: 'rose', mass: 1, edge: 0, y: 3, r: 0.55, petals: 0, near: 2 },
    { t: 'rose', mass: 2, edge: 1, y: 3, r: 0.55, petals: 0, near: 2 },
    { t: 'rose', mass: 1, edge: 2, y: 3, r: 0.55, petals: 0, near: 2 }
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

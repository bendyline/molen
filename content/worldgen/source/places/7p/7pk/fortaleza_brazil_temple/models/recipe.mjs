// Fortaleza Brazil Temple: Fortaleza Brazil Temple: a white granite temple of stepped flat-roofed blocks with tall round-headed windows, and over the front a tower of a square arched stage, an octagonal lantern and a small grey dome with a gilded angel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fortaleza_brazil_temple',
  title: 'Fortaleza Brazil Temple',
  anchor: [-38.46106181,-3.74779283],
  heading: 20.22485943,
  description: 'Fortaleza Brazil Temple: a white granite temple of stepped flat-roofed blocks with tall round-headed windows, and over the front a tower of a square arched stage, an octagonal lantern and a small grey dome with a gilded angel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.59,9.26],[-15.59,15.29],[-8.06,15.06],[-8.05,18.54],[12.01,17.83],[11.9,14.06],[18.49,13.85],[18.29,10.75],[22.62,10.42],[21.94,-11.23],[17.24,-11.08],[17.09,-15.79],[9.93,-15.38],[9.75,-18.49],[-10.59,-17.67],[-10.4,-14.56],[-17.66,-14.43],[-17.51,-9.72],[-22.59,-9.75],[-21.9,9.37]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'dcd9cf', roof: 'c4c1b8', trim: 'e8e5dc', base: 'b9b4a8', glass: '39445a', door: '6a5238', gold: 'd2ab48' },
  mat: { wall: 'stone_granite', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.3, h: 0.66, sillAt: 0.18, frame: 'e8e5dc', surround: 'flat' },
      base: { h: 1, out: 0.25 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [0,0,36,26,0] },
      y: 0.02,
      h: 11.4,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.1, h: 2.2, sillAt: 0.7, frame: 'e8e5dc' },
      base: false,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-18,0,9.4,14.4,0] },
      y: 0.04,
      h: 12.4,
      floors: 1,
      face: { style: 'georgian', bay: 4.4, w: 0.9, h: 3.6, sillAt: 0.3, frame: 'e8e5dc' },
      faces: { "3": 'blank' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-18.6,0,8.6,8.2,0] },
      y: 0.06,
      h: 14.4,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-18,0,5.8,5.8,0] },
      y: 14.4,
      h: 1.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-18,0,5,5,0] },
      y: 16.2,
      h: 6.3,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.6, h: 0.72, sillAt: 0.12, frame: 'e8e5dc' },
      base: false,
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-18,0,2.1,8,22.5] },
      y: 22.5,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 1.6, w: 0.65, h: 0.66, sillAt: 0.14, frame: 'e8e5dc', edge: 0.2 },
      base: false,
      cornice: 'simple',
      roof: { type: 'dome', rise: 2.3, over: 0.15, color: '9a9c9c' }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 3, y: 5, w: 2.6, h: 6, head: 'round', frame: 'e8e5dc', surround: 'arch' },
    { t: 'window', mass: 2, edge: 3, u: 0.13, y: 4.6, w: 0.9, h: 5, frame: 'e8e5dc' },
    { t: 'window', mass: 2, edge: 3, u: 0.87, y: 4.6, w: 0.9, h: 5, frame: 'e8e5dc' },
    { t: 'door', mass: 3, edge: 3, w: 2.8, h: 3, steps: 3 },
    { t: 'turned', at: [-18,0], layers: [[29.6,0.5],[30.4,0.35],[30.7,0.55]], color: 'e8e5dc', n: 8 },
    {
      t: 'statue',
      at: [-18,0],
      y: 30.7,
      h: 2.6,
      deg: -90,
      kind: 'angel',
      arms: ["down","raise"],
      wear: 'robe',
      wings: false,
      color: 'd2ab48',
      pedestal: [0,0]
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

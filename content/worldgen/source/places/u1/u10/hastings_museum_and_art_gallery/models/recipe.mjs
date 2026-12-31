// Hastings Museum and Art Gallery: A red brick museum house with battlements, stone window surrounds and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hastings_museum_and_art_gallery',
  title: 'Hastings Museum and Art Gallery',
  anchor: [0.57112818,50.85630145],
  heading: -64.058,
  description: 'A red brick museum house with battlements, stone window surrounds and tall chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.1,
    z: -16.8,
    step: 6,
    nx: 10,
    h: [0.9,0.8,0.6,0.4,0.2,-0.1,-0.4,-0.7,-1,-1.3,0.9,0.8,0.6,0.4,0.1,-0.2,-0.4,-0.7,-0.9,-1.2,0.8,0.8,0.6,0.3,0.1,-0.2,-0.4,-0.6,-0.8,-1,0.7,0.7,0.5,0.3,0,-0.2,-0.3,-0.5,-0.6,-1,0.5,0.5,0.4,0.2,0,-0.1,-0.2,-0.5,-0.7,-1.1,0.2,0.2,0.2,0,-0.1,-0.2,-0.4,-0.6,-0.8,-1.2,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-1.1,-1.4]
  }
};

const design = {
  tone: { wall: 'a0553f', wall2: '8c8f90', trim: 'd2c29f', base: '7c4a3a', roof: '5c5f64', glass: '333d46', door: '3a2c22' },
  mat: { wall: 'brick', wall2: 'concrete_panel', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-1.6,-11.9],[-12.4,-11.9],[-12.4,3.6],[-1.6,3.6]] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 2,
        h: 0.55,
        sillAt: 0.22,
        lights: [4,3],
        head: 'flat',
        surround: 'hood',
        trim: 'd2c29f',
        frame: 'd2c29f'
      },
      base: { h: 0.7, out: 0.12 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'd2c29f',
      quoins: 'd2c29f',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 }, coping: 'd2c29f' }
    },
    {
      of: { ring: [[10.6,-11.9],[-1.8,-11.9],[-1.8,12],[10.6,12]] },
      h: 10.4,
      floors: 2,
      y: 0.02,
      face: {
        style: 'tudor',
        bay: 4.1,
        w: 2.3,
        h: 0.55,
        sillAt: 0.22,
        lights: [4,3],
        head: 'flat',
        surround: 'hood',
        trim: 'd2c29f',
        frame: 'd2c29f'
      },
      base: { h: 0.7, out: 0.12 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'd2c29f',
      quoins: 'd2c29f',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 }, coping: 'd2c29f' }
    },
    {
      of: { ring: [[21.1,-11.9],[10.6,-11.9],[10.6,7],[21.1,7]] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 2,
        h: 0.55,
        sillAt: 0.22,
        lights: [4,3],
        head: 'flat',
        surround: 'hood',
        trim: 'd2c29f',
        frame: 'd2c29f'
      },
      base: { h: 0.7, out: 0.12 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'd2c29f',
      quoins: 'd2c29f',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 }, coping: 'd2c29f' }
    },
    {
      of: { ring: [[-12.4,-11.9],[-20.9,-11.9],[-20.9,3.4],[-12.4,3.4]] },
      h: 7.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.3 },
      faces: { "2": 'blank' },
      base: { h: 0.7, out: 0.1 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[6,-9],[-8,-9],[-8,-1],[6,-1]] },
      y: 8.6,
      h: 2.2,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 28, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 0,
      edge: 2,
      u: 0.55,
      w: 4.6,
      h: 5,
      d: 1.1,
      rise: 0.4,
      doorW: 2.2,
      doorH: 3.2,
      color: 'd2c29f',
      head: 'pointed'
    },
    { t: 'bay', mass: 0, edge: 2, u: 0.55, w: 3.4, depth: 0.9, y: 5.4, h: 3.2, floors: 1, shape: 'cant', roof: 'flat' },
    {
      t: 'chimneys',
      at: [[3,3,14.6,1,1],[4.4,3,14.6,1,1],[-7,-7,12.4,1.1,0.8],[16,-7,11.8,1.1,0.8],[18,-7,11.8,1.1,0.8]],
      pots: true
    },
    { t: 'turret', mass: 1, corner: 2, w: 1.4, h: 11.6 },
    { t: 'turret', mass: 1, corner: 1, w: 1.4, h: 11.6 },
    { t: 'boxes', slot: 'trim', color: 'b9bdbe', at: [[-16.6,2,3.5,3,4.6,0.14]], near: 1 },
    { t: 'flag', at: [-9,6.4], h: 6.5, color: '2b4a8a' }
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

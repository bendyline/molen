// Burton Constable Hall: Burton Constable Hall: a long Elizabethan red brick house with stone dressings and battlements, taller end towers, a pedimented stone centre between two capped turrets on the east front and deep wings round the court behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'burton_constable_hall',
  title: 'Burton Constable Hall',
  anchor: [-0.19597673,53.81383369],
  heading: 75.964,
  description: 'Burton Constable Hall: a long Elizabethan red brick house with stone dressings and battlements, taller end towers, a pedimented stone centre between two capped turrets on the east front and deep wings round the court behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a9624a', trim: 'd8ccb2', roof: '5c5d60', base: '8c6654', glass: '333a42', door: '4a3426' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.25,18.4,63.5,20.8,0] },
      h: 13,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4,
        w: 2,
        h: 0.58,
        head: 'flat',
        surround: 'flat',
        lights: [3,3],
        trim: 'd8ccb2',
        frame: 'e6ddcb'
      },
      base: { h: 1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { rect: [-26.65,23.3,11.299999999999997,12.600000000000001,0] },
      h: 16,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4,
        w: 2,
        h: 0.58,
        head: 'flat',
        surround: 'flat',
        lights: [3,3],
        trim: 'd8ccb2',
        frame: 'e6ddcb'
      },
      base: { h: 1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [27.15,23.3,11.299999999999997,12.600000000000001,0] },
      h: 16,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4,
        w: 2,
        h: 0.58,
        head: 'flat',
        surround: 'flat',
        lights: [3,3],
        trim: 'd8ccb2',
        frame: 'e6ddcb'
      },
      base: { h: 1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [0,25.2,12,10.399999999999999,0] },
      h: 15.4,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.2,
        w: 2.2,
        h: 0.58,
        head: 'flat',
        surround: 'pediment',
        lights: [3,3],
        trim: 'd8ccb2',
        frame: 'e6ddcb'
      },
      base: { h: 1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.8 } },
      color: 'd2c4a8',
      y: 0.02
    },
    {
      of: { rect: [-25,-3,14,24,0] },
      h: 12.4,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4,
        w: 2,
        h: 0.58,
        head: 'flat',
        surround: 'flat',
        lights: [3,3],
        trim: 'd8ccb2',
        frame: 'e6ddcb'
      },
      base: { h: 1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [-27,-21.5,18,13,0] },
      h: 9,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4,
        w: 2,
        h: 0.58,
        head: 'flat',
        surround: 'flat',
        lights: [3,3],
        trim: 'd8ccb2',
        frame: 'e6ddcb'
      },
      base: { h: 1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { rect: [24.5,-9.5,11,31,0] },
      h: 12.4,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 4,
        w: 2,
        h: 0.58,
        head: 'flat',
        surround: 'flat',
        lights: [3,3],
        trim: 'd8ccb2',
        frame: 'e6ddcb'
      },
      base: { h: 1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [32.5,-4.5,7,21,0] },
      h: 9,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4,
        w: 2,
        h: 0.58,
        head: 'flat',
        surround: 'flat',
        lights: [3,3],
        trim: 'd8ccb2',
        frame: 'e6ddcb'
      },
      base: { h: 1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [-9.2,29.4,2.3,8,22.5] },
      h: 18.6,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.35 },
      courses: [1,2,3],
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'bell', rise: 3.4, color: '7f8a86', finial: 'spire' }
    },
    {
      of: { circle: [9.2,29.4,2.3,8,22.5] },
      h: 18.6,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.35 },
      courses: [1,2,3],
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'bell', rise: 3.4, color: '7f8a86', finial: 'spire' }
    },
    {
      of: { circle: [-31.6,29,2.7,8,22.5] },
      h: 23,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.35 },
      courses: [1,2,3],
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.6, gap: 0.5, h: 0.8 } }
    },
    {
      of: { circle: [32,29,2.4,8,22.5] },
      h: 18.5,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.35 },
      courses: [1,2,3],
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.6, gap: 0.5, h: 0.8 } }
    },
    {
      of: { circle: [-18.6,-28.6,2,8,22.5] },
      h: 15,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.35 },
      courses: [1,2,3],
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'bell', rise: 3, color: '7f8a86', finial: 'spire' }
    },
    {
      of: { circle: [29.6,-24.6,2,8,22.5] },
      h: 15,
      floors: 4,
      face: { style: 'slits', bay: 3, w: 0.6, h: 0.35 },
      courses: [1,2,3],
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'bell', rise: 3, color: '7f8a86', finial: 'spire' }
    },
    { of: { rect: [0,17.5,48,9,0] }, y: 13, h: 0.6, floors: 1, face: 'blank', roof: { type: 'hip', pitch: 28 } }
  ],
  parts: [
    { t: 'front', mass: 3, edge: 0, shape: 'triangle', w: 8, h: 2.6, thick: 0.6 },
    { t: 'portal', mass: 3, edge: 0, w: 4, h: 5.4, d: 0.6, rise: 1, doorW: 2, doorH: 3.4 },
    {
      t: 'chimneys',
      at: [[-26,6,18,1.6,1],[-26,-8,17.5,1.6,1],[-12,14,18.4,1.8,1],[12,14,18.4,1.8,1],[25,-6,17.5,1.6,1],[25,-18,17,1.4,1]],
      color: '9a5a46'
    },
    { t: 'flag', at: [0,18], y: 15, h: 6 }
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

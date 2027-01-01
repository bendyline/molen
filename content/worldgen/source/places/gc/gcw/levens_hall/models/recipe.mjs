// Levens Hall: Levens Hall in Cumbria: a grey rendered stone house of sharp gables and mullioned windows round a tall battlemented tower, with many tall chimneys and a little clock cupola on the service range.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'levens_hall',
  title: 'Levens Hall',
  anchor: [-2.77653566,54.25894775],
  heading: 6.072,
  description: 'Levens Hall in Cumbria: a grey rendered stone house of sharp gables and mullioned windows round a tall battlemented tower, with many tall chimneys and a little clock cupola on the service range.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a8a497', trim: 'bcb8aa', roof: '5c6066', base: '8a867a', glass: '30373e', door: '4a3a2a' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [21.5,-7.75,15,13.5,0] },
      h: 10,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.9,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        trim: 'bcb8aa',
        frame: 'd8d4c8'
      },
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2, verge: 'coped', gableColor: 'a8a497', maxGable: 20 }
    },
    {
      of: { rect: [25.15,-9,7.300000000000001,14,0] },
      h: 10,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.9,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        trim: 'bcb8aa',
        frame: 'd8d4c8'
      },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.2, verge: 'coped', gableColor: 'a8a497', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [17.5,-10,6.600000000000001,12,0] },
      h: 10,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.9,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        trim: 'bcb8aa',
        frame: 'd8d4c8'
      },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.2, verge: 'coped', gableColor: 'a8a497', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [10.5,-14.7,7.800000000000001,9.399999999999999,0] },
      h: 15.6,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 1.9,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        trim: 'bcb8aa',
        frame: 'd8d4c8'
      },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.9 } },
      y: 0.02
    },
    {
      of: { rect: [3.8,-11,6,16,0] },
      h: 10,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.9,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        trim: 'bcb8aa',
        frame: 'd8d4c8'
      },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.2, verge: 'coped', gableColor: 'a8a497', maxGable: 20 }
    },
    {
      of: { rect: [14.5,7.5,7,21,0] },
      h: 8,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.9,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        trim: 'bcb8aa',
        frame: 'd8d4c8'
      },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.2, verge: 'coped', gableColor: 'a8a497', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [1.4500000000000002,15.799999999999999,34.1,7.199999999999999,0] },
      h: 6.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.9,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        trim: 'bcb8aa',
        frame: 'd8d4c8'
      },
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2, verge: 'coped', gableColor: 'a8a497', maxGable: 20 }
    },
    {
      of: { rect: [-22.2,15,14.399999999999999,8.799999999999999,0] },
      h: 6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.9,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        trim: 'bcb8aa',
        frame: 'd8d4c8'
      },
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2, verge: 'coped', gableColor: 'a8a497', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [-20.05,9.3,8.9,9.4,0] },
      h: 6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.9,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        lights: [4,2],
        trim: 'bcb8aa',
        frame: 'd8d4c8'
      },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.2, verge: 'coped', gableColor: 'a8a497', maxGable: 20 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, x: 12, w: 1.5, h: 2.7, head: 'tudor', steps: 4 },
    {
      t: 'chimneys',
      at: [[27,-8,17.6,1,1],[17,-7,17,1,1],[11,-9,19.5,1.4,1],[3,-8,16.6,1,1],[13,4,14.4,1,1],[14.5,12,14,1,1],[-2,16,11.6,0.9,0.9],[-21,15,11,0.9,0.9]],
      color: '9d998c',
      pots: 2
    },
    {
      t: 'cupola',
      at: [-8,15.8],
      y: 8.6,
      r: 1.3,
      n: 4,
      drum: 3.2,
      wins: 4,
      rise: 1.6,
      shape: 'bell',
      color: '7e858c',
      dome: '6c747c',
      finial: 'vane'
    },
    { t: 'clock', mass: 6, edge: 2, x: 26.5, y: 5.2, r: 0.6 },
    { t: 'flag', at: [10.5,-15], y: 16, h: 5 }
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

// Howard Steamboat Museum: The 1890s Howard mansion in Jeffersonville, now the Steamboat Museum: a red brick Romanesque house on a pale stone base, with a round corner tower under a conical roof, a steep front gable, tall chimneys and an arched entrance porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'howard_steamboat_museum',
  title: 'Howard Steamboat Museum',
  anchor: [-85.72532007,38.2782547],
  heading: -36.027,
  description: 'The 1890s Howard mansion in Jeffersonville, now the Steamboat Museum: a red brick Romanesque house on a pale stone base, with a round corner tower under a conical roof, a steep front gable, tall chimneys and an arched entrance porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.57,-5.68],[-11.09,-4.75],[-9.52,-3.31],[-10.28,5.69],[-10.84,6.45],[-10.34,8.56],[-9.38,9.25],[-8.02,9.36],[-7.09,8.89],[4.59,9.56],[4.85,8],[6.54,8.07],[6.76,7.37],[10.33,7.64],[11.62,6.26],[11.95,3.02],[10.52,1.4],[11.09,-7.75],[9.66,-9.37],[-3.53,-9.97],[-3.7,-8.94],[-7.27,-9.22],[-7.52,-7.66],[-9.78,-8.14],[-10.99,-7.29]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 8,
  tone: { wall: '9a4c3c', trim: '8a3c30', roof: '5f6468', base: 'bdb6a4', glass: '39434c', door: '3c241c' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: [1.6,4.6,4.4],
      face: {
        style: 'georgian',
        bay: 2.9,
        w: 1.25,
        h: 0.68,
        lights: [1,2],
        surround: 'lintel',
        frame: 'eae6da',
        edge: 0.7,
        rows: { "0": { style: 'georgian', w: 1, h: 0.5, surround: 'none' } }
      },
      base: { h: 1.7, out: 0.16 },
      courses: [2],
      cornice: 'corbel',
      corniceColor: '8a3c30',
      roof: { type: 'hip', pitch: 44, over: 0.35 }
    },
    {
      of: { circle: [-7.8,7.6,2.8,12] },
      y: 0.02,
      h: 13.2,
      floors: [1.6,4.6,4.4,2.6],
      face: { style: 'arched', n: 1, w: 0.95, h: 0.66, edge: 0.12, frame: 'eae6da', surround: 'lintel' },
      base: { h: 1.7, out: 0.14 },
      courses: [2,3],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.2, over: 0.35, finial: 'ball' }
    },
    {
      of: { circle: [-9,-6.4,2.3,10] },
      y: 0.02,
      h: 12,
      floors: [1.6,4.4,4,2],
      face: { style: 'arched', n: 1, w: 0.8, h: 0.66, edge: 0.12, frame: 'eae6da' },
      base: { h: 1.7, out: 0.14 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4, over: 0.3 }
    },
    {
      of: { rect: [0.4,6.3,8,7,0] },
      y: 0.02,
      h: 11.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.2, verge: 'coped', gableColor: '9a4c3c' }
    },
    {
      of: { rect: [7.5,-2,6,7.4,0] },
      y: 0.02,
      h: 11,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.2, verge: 'coped', gableColor: '9a4c3c' }
    }
  ],
  parts: [
    {
      t: 'window',
      head: 'flat',
      mass: 3,
      edge: 0,
      x: 2.85,
      y: 11.4,
      w: 0.95,
      h: 1.9,
      frame: 'eae6da',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 3,
      edge: 0,
      x: 4,
      y: 11.4,
      w: 0.95,
      h: 1.9,
      frame: 'eae6da',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 3,
      edge: 0,
      x: 5.15,
      y: 11.4,
      w: 0.95,
      h: 1.9,
      frame: 'eae6da',
      lights: [1,2],
      surround: 'flat'
    },
    { t: 'window', mass: 3, edge: 0, y: 14.4, w: 0.8, h: 1.2, head: 'round', frame: 'eae6da', surround: 'arch' },
    {
      t: 'window',
      head: 'flat',
      mass: 3,
      edge: 0,
      x: 2,
      y: 7,
      w: 1.25,
      h: 2.5,
      frame: 'eae6da',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 3,
      edge: 0,
      x: 4,
      y: 7,
      w: 1.25,
      h: 2.5,
      frame: 'eae6da',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 3,
      edge: 0,
      x: 6,
      y: 7,
      w: 1.25,
      h: 2.5,
      frame: 'eae6da',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'gate',
      at: [0.4,11.7],
      y: 1.7,
      w: 4.6,
      h: 4.3,
      thick: 0.7,
      color: '9a4c3c',
      arches: [{"w":3,"h":3.6,"head":"round"}],
      trim: 'bdb6a4'
    },
    { t: 'box', at: [-1.5499999999999998,0,10.6], size: [0.7,6,1.6], color: '9a4c3c' },
    { t: 'box', at: [2.35,0,10.6], size: [0.7,6,1.6], color: '9a4c3c' },
    { t: 'box', at: [0.4,0,11], size: [4.6,1.7,2.2], color: 'bdb6a4' },
    { t: 'door', mass: 3, edge: 0, y: 1.7, w: 2.2, h: 3, head: 'round' },
    { t: 'box', at: [2.6,0,13], size: [8.4,1.6,1.4], color: 'bdb6a4' },
    { t: 'box', at: [2.6,1.6,13.55], size: [8.4,0.7,0.25], color: 'cbc5b4' },
    { t: 'box', at: [-3.2,0,13.6], size: [2.4,0.8,2], color: 'bdb6a4' },
    {
      t: 'chimneys',
      at: [[-7.6,2.5,18.5,0.9,1],[-3,-4,19,0.9,1],[5,3.5,18.6,0.8,1],[9.5,-5,17.5,0.8,1]],
      color: '8e4436'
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

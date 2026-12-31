// Blairsden (house): Blairsden at Peapack-Gladstone, New Jersey: a large early twentieth century country house in a French manner, red brick with limestone quoins and window frames, steep hipped slate roofs, projecting pavilions, stone dormers and tall brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'blairsden_house',
  title: 'Blairsden (house)',
  anchor: [-74.63662347,40.71421661],
  heading: -7.125,
  description: 'Blairsden at Peapack-Gladstone, New Jersey: a large early twentieth century country house in a French manner, red brick with limestone quoins and window frames, steep hipped slate roofs, projecting pavilions, stone dormers and tall brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8d5a48', trim: 'd5cab2', roof: '575c66', base: 'd5cab2', glass: '303840', door: '3a2c24' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-12.3,0.04999999999999982,54.6,21.1,0] },
      h: 9.2,
      floors: [4.4,4],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.35,
        h: 0.64,
        surround: 'flat',
        trim: 'd5cab2',
        frame: 'e8e4da',
        lights: [2,4],
        rows: { "0": { head: 'segment', surround: 'arch' } }
      },
      base: { h: 0.8, color: 'd5cab2' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd5cab2',
      quoins: 'd5cab2',
      roof: { type: 'hip', pitch: 50, over: 0.45, color: '575c66' }
    },
    {
      of: { rect: [-28.799999999999997,0.1999999999999993,9.999999999999996,33,0] },
      h: 9.6,
      floors: [4.4,4],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.35,
        h: 0.64,
        surround: 'flat',
        trim: 'd5cab2',
        frame: 'e8e4da',
        lights: [2,4],
        rows: { "0": { head: 'segment', surround: 'arch' } }
      },
      base: { h: 0.8, color: 'd5cab2' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd5cab2',
      quoins: 'd5cab2',
      roof: { type: 'hip', pitch: 52, over: 0.45, color: '575c66' },
      y: 0.02
    },
    {
      of: { rect: [-4.75,0.05000000000000071,10.3,33.1,0] },
      h: 9.6,
      floors: [4.4,4],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.35,
        h: 0.64,
        surround: 'flat',
        trim: 'd5cab2',
        frame: 'e8e4da',
        lights: [2,4],
        rows: { "0": { head: 'segment', surround: 'arch' } }
      },
      base: { h: 0.8, color: 'd5cab2' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd5cab2',
      quoins: 'd5cab2',
      roof: { type: 'hip', pitch: 52, over: 0.45, color: '575c66' },
      y: 0.02
    },
    {
      of: { rect: [7.6499999999999995,-0.6499999999999995,14.9,21.9,0] },
      h: 8.8,
      floors: [4.4,4],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.35,
        h: 0.64,
        surround: 'flat',
        trim: 'd5cab2',
        frame: 'e8e4da',
        lights: [2,4],
        rows: { "0": { head: 'segment', surround: 'arch' } }
      },
      base: { h: 0.8, color: 'd5cab2' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd5cab2',
      quoins: 'd5cab2',
      roof: { type: 'hip', pitch: 48, over: 0.45, color: '575c66' },
      y: 0.02
    },
    {
      of: { rect: [23.25,5.75,16.5,5.8999999999999995,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1.8, h: 0.75, surround: 'arch', trim: 'd5cab2' },
      cornice: 'classical',
      corniceColor: 'd5cab2',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [35.65,8.3,8.7,13.200000000000001,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.8, h: 0.72, surround: 'arch', trim: 'd5cab2' },
      quoins: 'd5cab2',
      cornice: 'classical',
      corniceColor: 'd5cab2',
      roof: { type: 'pyramid', rise: 6.5, over: 0.5, color: '575c66' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, bay: 4.4, w: 1.5, h: 1.8, roof: 'gable' },
    { t: 'dormers', mass: 0, edge: 2, bay: 4.4, w: 1.5, h: 1.8, roof: 'gable' },
    { t: 'dormers', mass: 1, edge: 0, n: 2, w: 1.6, h: 1.9, roof: 'round' },
    { t: 'dormers', mass: 2, edge: 0, n: 2, w: 1.6, h: 1.9, roof: 'round' },
    { t: 'dormers', mass: 1, edge: 2, n: 2, w: 1.6, h: 1.9, roof: 'round' },
    { t: 'dormers', mass: 2, edge: 2, n: 2, w: 1.6, h: 1.9, roof: 'round' },
    { t: 'dormers', mass: 3, edge: 0, n: 3, w: 1.4, h: 1.7, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-36,0,22,1.2,2.6],[-23.5,-3,21,1.2,2.6],[-17,2,21.5,2.4,1.2],[-10.4,-3,22,1.2,2.6],[1.5,3,21,1.2,2.6],[11,-2,19.5,2.4,1.2],[-29,-9,20.5,2,1.1],[-4.8,-9,20.5,2,1.1]],
      pots: 3
    },
    {
      t: 'door',
      at: [-39.75,0.4],
      deg: 90,
      w: 2.4,
      h: 3.8,
      head: 'round',
      color: '3a2c24',
      surround: 'arch',
      trim: 'd5cab2'
    },
    { t: 'canopy', mass: 0, edge: 3, w: 6, depth: 2.6, y: 4.4, color: 'd5cab2' }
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

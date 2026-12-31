// Kohl Mansion: The Kohl Mansion in Burlingame, a Tudor Revival house now part of Mercy High School: red brick with pale stone quoins, steep slate gables, two-storey white stone bay windows with battlements on the gable ends and a tall pale chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kohl_mansion',
  title: 'Kohl Mansion',
  anchor: [-122.38320042,37.58397332],
  heading: -53.616,
  description: 'The Kohl Mansion in Burlingame, a Tudor Revival house now part of Mercy High School: red brick with pale stone quoins, steep slate gables, two-storey white stone bay windows with battlements on the gable ends and a tall pale chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 15,
  tone: { wall: '93483a', trim: 'ddd6c4', roof: '62666a', base: 'a89e8a', glass: '2a343c', door: '4a3226' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [27.8,19.25,11.600000000000001,36.5,0] },
      h: 10,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat', frame: 'e6e0d2' },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      quoins: 'd8d0bc',
      cornice: 'band',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3, verge: 'coped', gableColor: '93483a', maxGable: 18 }
    },
    {
      of: { rect: [40.25,7.75,14.5,12.5,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat', frame: 'e6e0d2' },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      quoins: 'd8d0bc',
      cornice: 'band',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, verge: 'coped', gableColor: '93483a', maxGable: 18 },
      y: 0.02
    },
    {
      of: { rect: [52.15,19.4,10.700000000000003,34.8,0] },
      h: 9.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat', frame: 'e6e0d2' },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      quoins: 'd8d0bc',
      cornice: 'band',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3, verge: 'coped', gableColor: '93483a', maxGable: 18 },
      y: 0.04
    },
    {
      of: { rect: [10.3,-30.25,48.6,14.5,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat', frame: 'e6e0d2' },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      quoins: 'd8d0bc',
      cornice: 'band',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, verge: 'coped', gableColor: '93483a', maxGable: 18 }
    },
    {
      of: { rect: [-6.75,3.75,15.5,54.5,0] },
      h: 9.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat', frame: 'e6e0d2' },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      quoins: 'd8d0bc',
      cornice: 'band',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3, verge: 'coped', gableColor: '93483a', maxGable: 18 },
      y: 0.02
    },
    {
      of: { rect: [17.6,-11,33.2,25,0] },
      y: 0.04,
      h: 8.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat', frame: 'e6e0d2' },
      cornice: 'band',
      corniceColor: 'd8d0bc',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    },
    {
      of: { rect: [-36,-21.15,44,19.7,0] },
      h: 9.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat', frame: 'e6e0d2' },
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      quoins: 'd8d0bc',
      cornice: 'band',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, verge: 'coped', gableColor: '93483a', maxGable: 18 },
      y: 0.02
    },
    {
      of: { rect: [-17,5.1,6,10.2,0] },
      y: 0.06,
      h: 5,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1.5, h: 0.55, lights: [3,3], surround: 'flat', frame: 'e6e0d2' },
      quoins: 'd8d0bc',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'coped', gableColor: '93483a' }
    },
    {
      of: { ring: [[23.8,37.5],[25.400000000000002,39.7],[30.2,39.7],[31.8,37.5]] },
      y: 0.03,
      h: 9.8,
      floors: 2,
      slot: 'trim',
      face: { style: 'georgian', n: 2, w: 1.5, h: 0.7, sillAt: 0.14, lights: [3,3], frame: '8a857a', edge: 0.15 },
      base: { h: 0.7, out: 0.08 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.55, gap: 0.45, h: 0.45 } }
    },
    {
      of: { ring: [[48.2,36.8],[49.800000000000004,39],[54.6,39],[56.2,36.8]] },
      y: 0.03,
      h: 9.8,
      floors: 2,
      slot: 'trim',
      face: { style: 'georgian', n: 2, w: 1.5, h: 0.7, sillAt: 0.14, lights: [3,3], frame: '8a857a', edge: 0.15 },
      base: { h: 0.7, out: 0.08 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.55, gap: 0.45, h: 0.45 } }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 11.2,
      w: 2.2,
      h: 1.8,
      head: 'flat',
      surround: 'hood',
      frame: 'e6e0d2',
      lights: [3,2]
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      y: 11.2,
      w: 2.2,
      h: 1.8,
      head: 'flat',
      surround: 'hood',
      frame: 'e6e0d2',
      lights: [3,2]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 4,
      y: 1.2,
      w: 3.4,
      h: 6.6,
      head: 'pointed',
      surround: 'arch',
      frame: 'e6e0d2',
      lights: [5,6]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 11,
      y: 1.2,
      w: 3.4,
      h: 6.6,
      head: 'pointed',
      surround: 'arch',
      frame: 'e6e0d2',
      lights: [5,6]
    },
    { t: 'gable', mass: 4, edge: 1, u: 0.3, w: 7, h: 4, out: 0.2, window: true },
    { t: 'dormers', mass: 6, edges: [0,2], n: 4, w: 1.6, h: 1.6, in: 1.1, roof: 'gable' },
    { t: 'chimneys', at: [[22.6,16,18.6,1.3,2.2]], color: 'ddd6c4' },
    { t: 'chimneys', at: [[56.6,18,17,1,1.8],[10,-30,17.6,1,1.8],[-40,-21,17.4,1,1.8],[-7,8,18,1,1.8]], color: '93483a' }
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

// 24 Sussex Drive: 24 Sussex Drive, the official residence of the Canadian prime minister in Ottawa: a gray limestone house with steep dark slate roofs, several front and river gables, dormers and tall stone chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: '24_sussex_drive',
  title: '24 Sussex Drive',
  anchor: [-75.69384071,45.44441944],
  heading: -66.038,
  description: '24 Sussex Drive, the official residence of the Canadian prime minister in Ottawa: a gray limestone house with steep dark slate roofs, several front and river gables, dormers and tall stone chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 14,
  tone: { wall: '948b7e', trim: 'd6cfc0', roof: '4d5157', base: '7c756a', glass: '2d363d', door: '4a3527' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-4.1,-0.5499999999999998,25.8,16.9,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.52, lights: [3,2], surround: 'flat', frame: 'e8e4da' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 47, over: 0.4 }
    },
    {
      of: { rect: [13.05,1.4500000000000002,8.5,8.5,0] },
      y: 0.02,
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.5, lights: [3,2], surround: 'flat', frame: 'e8e4da' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 46, over: 0.35 }
    },
    {
      of: { rect: [-3.45,5.7,7.5,7.4,0] },
      y: 0.04,
      h: 6.7,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.52, lights: [3,2], surround: 'flat', frame: 'e8e4da' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.25, verge: 'coped', gableColor: '948b7e' }
    },
    {
      of: { rect: [-13.850000000000001,0.15000000000000036,6.9,16.3,0] },
      y: 0.06,
      h: 6.7,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.52, lights: [3,2], surround: 'flat', frame: 'e8e4da' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.25, verge: 'coped', gableColor: '948b7e' }
    },
    {
      of: { rect: [1,-5.6,8,7.199999999999999,0] },
      y: 0.08,
      h: 6.7,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1.1, h: 0.52, lights: [3,2], surround: 'flat', frame: 'e8e4da' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.25, verge: 'coped', gableColor: '948b7e' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 3.75,
      y: 7.4,
      w: 1.3,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 3.35,
      y: 7.4,
      w: 1.3,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 3,
      edge: 2,
      x: 3.35,
      y: 7.4,
      w: 1.3,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      x: 4,
      y: 7.4,
      w: 1.3,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: 'eeeae0'
    },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      x: 19.4,
      w: 2.6,
      h: 3.6,
      d: 0.5,
      doorW: 1.4,
      doorH: 2.5,
      rise: 1,
      color: 'd6cfc0',
      roofColor: '4d5157'
    },
    { t: 'dormers', mass: 0, edges: [0,2], n: 4, w: 1.4, h: 1.5, in: 0.9, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-13.5,-1,15,1.6,0.8],[-8.5,-1,14.6,1.5,0.8],[2.5,-1,14.8,1.6,0.8],[7.6,-1,13.6,0.9,0.8],[14,1.4,11.2,1.2,0.8]],
      color: '8d8478'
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

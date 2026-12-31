// Ballymaloe House: Ballymaloe House near Midleton, County Cork: a long two-storey creeper-covered country house with a slate hipped roof, a white door under a fanlight, a taller three-storey gabled wing at one end and the stump of an old castle tower at the other.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballymaloe_house',
  title: 'Ballymaloe House',
  anchor: [-8.07477056,51.86521105],
  heading: -10.305,
  description: 'Ballymaloe House near Midleton, County Cork: a long two-storey creeper-covered country house with a slate hipped roof, a white door under a fanlight, a taller three-storey gabled wing at one end and the stump of an old castle tower at the other.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[8.49,-9.92],[19.26,-10.39],[19.42,-7.18],[29.22,-7.46],[28.86,-17.84],[18.66,-17.44],[18.72,-16.68],[8.33,-16.32]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: 'a8a08e', roof: '55585e', trim: 'e9e7e0', base: '8a8374', glass: '303940', door: '1f4a5a' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-23.6,8.8],[4.1,8.3],[4.1,-3],[-23.8,-3]] },
      h: 7,
      floors: 2,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: '8d877a',
      roof: { type: 'hip', pitch: 36, over: 0.35 }
    },
    {
      of: { ring: [[-23.8,-2.8],[8.5,-3.1],[8.5,-16.3],[-24.1,-15.1]] },
      y: 0.02,
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.8, w: 1, h: 0.55, frame: 'e9e7e0' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.35 }
    },
    {
      of: { ring: [[4,16.3],[15,16],[14.8,-8],[4,-8]] },
      y: 0.04,
      h: 9.6,
      floors: 3,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: '8d877a',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.35, gableColor: 'a8a08e', gables: [0,2] }
    },
    {
      of: { ring: [[14.8,2.7],[19.6,2.6],[19.6,-1.5],[23.8,-1.5],[23.8,-7.3],[19.4,-7.2],[19.3,-10.4],[14.8,-10.2]] },
      y: 0.06,
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1, h: 0.55, frame: 'e9e7e0' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 32, over: 0.35 }
    },
    {
      of: 'plan',
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 3.5, w: 0.9, h: 0.5, frame: 'e9e7e0' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.35 }
    }
  ],
  parts: [
    { t: 'ivy', path: [[-23.4,8.82],[-15.9,8.69]], w: 7.6, h: 6.7, thick: 0.1, color: '4c6434', seed: 2 },
    { t: 'ivy', path: [[-15.6,8.68],[-3.6,8.47]], w: 12, h: 6.4, thick: 0.08, color: '5a7040', seed: 5 },
    { t: 'ivy', path: [[-3.4,8.46],[3.9,8.33]], w: 7.2, h: 5.4, thick: 0.1, color: '4c6434', seed: 9 },
    {
      t: 'window',
      at: [-21,8.86],
      deg: -0.83,
      y: 4.4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-17.3,8.81],
      deg: -0.83,
      y: 4.4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-13.6,8.76],
      deg: -0.83,
      y: 4.4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-6.2,8.65],
      deg: -0.83,
      y: 4.4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-2.5,8.59],
      deg: -0.83,
      y: 4.4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [1.2,8.54],
      deg: -0.83,
      y: 4.4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-21,8.86],
      deg: -0.83,
      y: 1,
      w: 1.15,
      h: 2.1,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-17.3,8.81],
      deg: -0.83,
      y: 1,
      w: 1.15,
      h: 2.1,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-13.6,8.76],
      deg: -0.83,
      y: 1,
      w: 1.15,
      h: 2.1,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-6.2,8.65],
      deg: -0.83,
      y: 1,
      w: 1.15,
      h: 2.1,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-2.5,8.59],
      deg: -0.83,
      y: 1,
      w: 1.15,
      h: 2.1,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [1.2,8.54],
      deg: -0.83,
      y: 1,
      w: 1.15,
      h: 2.1,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-9.85,8.7],
      deg: -0.83,
      y: 4.4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    { t: 'box', at: [-9.85,0,8.7], size: [2.5,3,0.14], color: 'e9e7e0', deg: -0.83 },
    { t: 'door', at: [-9.85,8.8], deg: -0.83, y: 0.15, w: 1.4, h: 2.45, color: '1f4a5a', surround: 'none' },
    {
      t: 'window',
      at: [-9.85,8.72],
      deg: -0.83,
      y: 2.8,
      w: 2.2,
      h: 0.95,
      head: 'round',
      surround: 'arch',
      lights: [6,1],
      frame: 'e9e7e0',
      trim: 'e9e7e0'
    },
    {
      t: 'window',
      at: [6.4,16.16],
      deg: -1.06,
      y: 1,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [9.7,16.1],
      deg: -1.06,
      y: 1,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [13,16.04],
      deg: -1.06,
      y: 1,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [6.4,16.16],
      deg: -1.06,
      y: 4.2,
      w: 1.05,
      h: 1.7,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [9.7,16.1],
      deg: -1.06,
      y: 4.2,
      w: 1.05,
      h: 1.7,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [13,16.04],
      deg: -1.06,
      y: 4.2,
      w: 1.05,
      h: 1.7,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [6.4,16.16],
      deg: -1.06,
      y: 7.2,
      w: 0.95,
      h: 1.4,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [9.7,16.1],
      deg: -1.06,
      y: 7.2,
      w: 0.95,
      h: 1.4,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [13,16.04],
      deg: -1.06,
      y: 7.2,
      w: 0.95,
      h: 1.4,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [4.13,10.6],
      deg: 89.28,
      y: 1,
      w: 1,
      h: 1.8,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [4.17,13.8],
      deg: 89.28,
      y: 1,
      w: 1,
      h: 1.8,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [4.13,10.6],
      deg: 89.28,
      y: 4.2,
      w: 1,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [4.17,13.8],
      deg: 89.28,
      y: 4.2,
      w: 1,
      h: 1.6,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [4.13,10.6],
      deg: 89.28,
      y: 7.2,
      w: 0.9,
      h: 1.35,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [4.17,13.8],
      deg: 89.28,
      y: 7.2,
      w: 0.9,
      h: 1.35,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      frame: 'e9e7e0',
      trim: 'd8d2c4'
    },
    { t: 'tower', at: [-21,-0.5], w: 6, d: 6, h: 11.8, belfry: false, top: 'crenel', quoins: false, color: '96907e' },
    { t: 'ivy', path: [[-24,2.55],[-18.5,2.55]], w: 4.5, h: 10.6, thick: 0.12, color: '4c6434', seed: 3, over: true },
    {
      t: 'chimneys',
      at: [[-17,3,12.2,1.7,0.7,0],[-9,3,12.2,1.7,0.7,0],[-1,3,12.2,1.7,0.7,0],[13.6,6,14.4,0.8,1.2,0],[9.5,-7.5,14.4,1.3,0.8,0]],
      color: '8c877a',
      pots: false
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

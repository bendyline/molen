// Spode Museum: The Spode works in Stoke-on-Trent, home of the Spode Museum: long dark brick pottery ranges with tall small-paned windows, a CHINA 1770 front, parallel slate roofs, and the white-painted heritage centre ranges along the street side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'spode_museum',
  title: 'Spode Museum',
  anchor: [-2.18553068,53.0051446],
  heading: -32.471,
  description: 'The Spode works in Stoke-on-Trent, home of the Spode Museum: long dark brick pottery ranges with tall small-paned windows, a CHINA 1770 front, parallel slate roofs, and the white-painted heritage centre ranges along the street side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-29.48,-31.01],[-34.37,-26.67],[-32.27,-24.28],[-23.28,-23.03],[-0.45,-22.77],[0.39,-48.84],[-25.34,-49.9],[-28.81,-48.48],[-33.09,-46.09],[-37.64,-41.96]]
    }
  ],
  parts: []
};

const design = {
  front: 17,
  ground: false,
  tone: { wall: '7a5242', roof: '565b60', base: '5a4a42', trim: 'dcd9d0', glass: '2c3840', door: '3a4a3c' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [1.0999999999999996,15.149999999999999,19,40.3,0] },
      h: 8,
      floors: 2,
      face: { style: 'mill', bay: 4, w: 1.9, h: 0.6, lights: [4,4], frame: 'dcd9d0', trim: '9a7a68' },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.2, maxGable: 22 }
    },
    {
      of: { rect: [20,6.25,19,58.5,0] },
      h: 8.2,
      floors: 2,
      face: { style: 'mill', bay: 4, w: 1.9, h: 0.6, lights: [4,4], frame: 'dcd9d0', trim: '9a7a68' },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.2, maxGable: 22 },
      y: 0.02
    },
    {
      of: { rect: [38.7,6.199999999999999,18.6,58.4,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'mill', bay: 4, w: 1.9, h: 0.6, lights: [4,4], frame: 'dcd9d0', trim: '9a7a68' },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.2, maxGable: 22 },
      y: 0.03
    },
    {
      of: { rect: [-6.65,-13.95,34.7,18.1,0] },
      h: 7,
      floors: 2,
      face: { style: 'mill', bay: 4, w: 1.9, h: 0.6, lights: [4,4], frame: 'dcd9d0', trim: '9a7a68' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.2, maxGable: 20 },
      color: '8e5040',
      y: 0.04
    },
    {
      of: { rect: [24.4,-28.849999999999998,11.599999999999998,11.899999999999999,0] },
      h: 10,
      floors: 3,
      face: { style: 'mill', bay: 4, w: 1.9, h: 0.6, lights: [4,4], frame: 'dcd9d0', trim: '9a7a68' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.2 },
      color: '8e5040',
      y: 0.05
    },
    {
      of: { rect: [-44.099999999999994,12.15,7.399999999999999,31.3,0] },
      h: 6.5,
      floors: 2,
      face: { style: 'mill', bay: 4, w: 1.9, h: 0.6, lights: [4,4], frame: 'dcd9d0', trim: '9a7a68' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.2 },
      color: '8e5040',
      y: 0.06
    },
    {
      of: { ring: [[-48,-3.7],[-34.4,-17.6],[-28.4,-15.2],[-41.1,-2]] },
      h: 6.5,
      floors: 2,
      face: { style: 'mill', bay: 4, w: 1.9, h: 0.6, lights: [4,4], frame: 'dcd9d0', trim: '9a7a68' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.2 },
      color: '8e5040',
      y: 0.07
    },
    {
      of: 'plan',
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.2, frame: 'f0eee6' },
      color: 'dcd9d0',
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.08
    }
  ],
  parts: [
    { t: 'box', at: [20,0,35.599999999999994], size: [19,8.2,0.16], color: '7a5242' },
    {
      t: 'window',
      at: [13,35.73],
      deg: 0,
      y: 2.2,
      w: 2.2,
      h: 3.9,
      head: 'flat',
      surround: 'flat',
      lights: [4,6],
      frame: 'dcd9d0',
      trim: 'dcd9d0'
    },
    {
      t: 'window',
      at: [17,35.73],
      deg: 0,
      y: 2.2,
      w: 2.2,
      h: 3.9,
      head: 'flat',
      surround: 'flat',
      lights: [4,6],
      frame: 'dcd9d0',
      trim: 'dcd9d0'
    },
    {
      t: 'window',
      at: [23,35.73],
      deg: 0,
      y: 2.2,
      w: 2.2,
      h: 3.9,
      head: 'flat',
      surround: 'flat',
      lights: [4,6],
      frame: 'dcd9d0',
      trim: 'dcd9d0'
    },
    {
      t: 'window',
      at: [27,35.73],
      deg: 0,
      y: 2.2,
      w: 2.2,
      h: 3.9,
      head: 'flat',
      surround: 'flat',
      lights: [4,6],
      frame: 'dcd9d0',
      trim: 'dcd9d0'
    },
    { t: 'box', at: [20,4.1,35.65], size: [19.2,0.2,0.16], color: 'dcd9d0' },
    { t: 'box', at: [13,6.3,35.699999999999996], size: [3.2,1.2,0.12], color: 'dcd9d0' },
    { t: 'sign', at: [13,35.79], deg: 0, y: 6.5, h: 0.75, text: 'CHINA', color: '9a2c24', w: 2.8 },
    { t: 'box', at: [27,6.3,35.699999999999996], size: [3.2,1.2,0.12], color: 'dcd9d0' },
    { t: 'sign', at: [27,35.79], deg: 0, y: 6.5, h: 0.75, text: '1770', color: '9a2c24', w: 2.8 },
    { t: 'box', at: [18.6,1.2,35.73], size: [1.8,6.4,0.06], color: 'e4e4ea' },
    { t: 'box', at: [21.4,1.2,35.73], size: [1.8,6.4,0.06], color: 'e4e4ea' },
    { t: 'chimneys', at: [[-20,-14,11.5,1,0.9],[24.5,-30,14.5,1.2,0.9],[-44,8,10,0.8,0.8]], pots: 3 }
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

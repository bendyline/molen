// Athclare Castle: Athclare Castle in County Louth: a square grey rubble tower house with a battlemented top and turret corners, a long two-storey stone range with a slate roof beside it and a later house with red brick chimneys at the far end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'athclare_castle',
  title: 'Athclare Castle',
  anchor: [-6.3978745,53.8151912],
  heading: 0.43376,
  description: 'Athclare Castle in County Louth: a square grey rubble tower house with a battlemented top and turret corners, a long two-storey stone range with a slate roof beside it and a later house with red brick chimneys at the far end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.62,-4.9],[-17.86,-4.87],[-17.76,-1.71],[-26.2,-1.54],[-26.14,8],[-20.93,8.08],[-20.8,9.89],[-16.15,9.91],[-16.21,7.94],[-11.56,7.96]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: '8f8a7c', trim: 'aaa494', roof: '54585e', base: '827d6e', glass: '262c30', door: '3a3028', wall2: 'b9a684' },
  mat: { wall: 'stone_drywall', roof: 'slate', wall2: 'plaster_lime' },
  masses: [
    {
      of: { rect: [8.75,-0.675,7.1,8.45,0] },
      h: 13.6,
      floors: 4,
      face: {
        style: 'cottage',
        bay: 4,
        w: 0.55,
        h: 0.32,
        sillAt: 0.4,
        head: 'round',
        surround: 'flat',
        trim: 'aaa494',
        lights: [1,1]
      },
      base: { h: 0.9, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.6 } }
    },
    {
      of: { rect: [-3.19,-0.65,16.82,8.5,0] },
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, over: 0.25, dir: 0, gableColor: '8f8a7c' }
    },
    {
      of: 'plan',
      y: 0.03,
      h: 5.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', trim: 'aaa494', frame: 'e8e6de' },
      base: { h: 0.4, out: 0.08 },
      quoins: 'aaa494',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [5.9,13.6,-4.2], size: [1.5,2.3,1.5], color: '8f8a7c', deg: 0, slot: 'wall' },
    { t: 'box', at: [11.6,13.6,-4.2], size: [1.5,2.3,1.5], color: '8f8a7c', deg: 0, slot: 'wall' },
    { t: 'box', at: [5.9,13.6,2.85], size: [1.5,2.3,1.5], color: '8f8a7c', deg: 0, slot: 'wall' },
    { t: 'box', at: [11.6,13.6,2.85], size: [1.5,2.3,1.5], color: '8f8a7c', deg: 0, slot: 'wall' },
    {
      t: 'window',
      at: [8.8,3.58],
      deg: 0,
      y: 9.2,
      w: 1.1,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      trim: 'aaa494',
      lights: [2,2],
      frame: '4a463e'
    },
    { t: 'box', at: [-7.7,0,4.4], size: [7.8,0.5,1.6], color: '827d6e', deg: 0, slot: 'base' },
    {
      t: 'window',
      at: [-9.4,3.64],
      deg: 0,
      y: 3.8,
      w: 1.2,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      trim: 'aaa494',
      frame: 'e8e6de',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-9.4,3.64],
      deg: 0,
      y: 1,
      w: 1.2,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      trim: 'aaa494',
      frame: 'e8e6de',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-6.2,3.64],
      deg: 0,
      y: 3.8,
      w: 1.2,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      trim: 'aaa494',
      frame: 'e8e6de',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-6.2,3.64],
      deg: 0,
      y: 1,
      w: 1.2,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      trim: 'aaa494',
      frame: 'e8e6de',
      lights: [3,3]
    },
    { t: 'door', at: [-0.4,3.66], w: 1.4, h: 2.5, head: 'pointed', surround: 'arch', color: '2e2620' },
    {
      t: 'window',
      at: [-2.3,3.64],
      deg: 0,
      y: 3.6,
      w: 0.55,
      h: 0.95,
      head: 'round',
      surround: 'arch',
      trim: 'aaa494',
      lights: [1,1]
    },
    {
      t: 'window',
      at: [1.6,3.64],
      deg: 0,
      y: 3.6,
      w: 0.55,
      h: 0.95,
      head: 'round',
      surround: 'arch',
      trim: 'aaa494',
      lights: [1,1]
    },
    {
      t: 'window',
      at: [3.7,3.64],
      deg: 0,
      y: 3.6,
      w: 0.55,
      h: 0.95,
      head: 'round',
      surround: 'arch',
      trim: 'aaa494',
      lights: [1,1]
    },
    {
      t: 'window',
      at: [-2.3,3.64],
      deg: 0,
      y: 1.2,
      w: 0.55,
      h: 0.95,
      head: 'round',
      surround: 'arch',
      trim: 'aaa494',
      lights: [1,1]
    },
    {
      t: 'window',
      at: [1.8,3.64],
      deg: 0,
      y: 1.2,
      w: 0.55,
      h: 0.95,
      head: 'round',
      surround: 'arch',
      trim: 'aaa494',
      lights: [1,1]
    },
    {
      t: 'window',
      at: [-9,-4.94],
      deg: 180,
      y: 3.6,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      trim: 'aaa494',
      frame: 'e8e6de',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-5,-4.94],
      deg: 180,
      y: 3.6,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      trim: 'aaa494',
      frame: 'e8e6de',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [-1,-4.94],
      deg: 180,
      y: 3.6,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      trim: 'aaa494',
      frame: 'e8e6de',
      lights: [3,3]
    },
    {
      t: 'window',
      at: [3,-4.94],
      deg: 180,
      y: 3.6,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'flat',
      trim: 'aaa494',
      frame: 'e8e6de',
      lights: [3,3]
    },
    {
      t: 'chimneys',
      at: [[-10.8,0.2,10.8,0.8,1.6,0],[-17,2,11,1.4,0.8,26],[-21.4,3.4,10.6,1.4,0.8,26]],
      color: '8c5a4a'
    },
    { t: 'ivy', mass: 1, edge: 2, u: 0.5, w: 2.4, y: 0, h: 1.4 },
    { t: 'wall', path: [[-10,13],[2,11],[15,8]], h: 1.1, thick: 0.5, color: '7c786c' }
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

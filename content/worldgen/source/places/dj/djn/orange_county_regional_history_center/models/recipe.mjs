// Orange County Regional History Center: The 1927 Orange County Courthouse in Orlando, now the History Center: a pale limestone block with a rusticated ground floor, a row of arched windows, giant columns before tall green windows, a heavy cornice and an attic storey.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'orange_county_regional_history_center',
  title: 'Orange County Regional History Center',
  anchor: [-81.37784442,28.54309107],
  heading: -90,
  description: 'The 1927 Orange County Courthouse in Orlando, now the History Center: a pale limestone block with a rusticated ground floor, a row of arched windows, giant columns before tall green windows, a heavy cornice and an attic storey.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[18.9,-12.22],[18.9,-11.7],[-18.34,-11.43],[-18.34,-11.96],[-25.69,-11.96],[-25.69,11.65],[-18.34,11.39],[-18.34,10.86],[18.9,10.6],[18.9,11.12],[26.25,11.12],[25.99,-12.22]]
    },
    {
      ring: [[-25.69,-12.74],[-25.69,-11.96],[-18.34,-11.96],[-18.34,-11.43],[-8.64,-11.43],[-8.64,-28.22],[-28.31,-28.22],[-28.31,-12.74]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'cfcbbd', trim: 'ddd9cc', roof: '8a867e', base: 'b7b3a6', glass: '3f5a50', door: '3a2c24' },
  mat: { wall: 'stone_limestone', roof: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 21,
      floors: [5.2,5.2,4.1,3.6,2.9],
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.7,
        h: 0.6,
        lights: [2,3],
        surround: 'lintel',
        frame: 'd8d4c6',
        rows: {
          "0": { style: 'georgian', h: 0.42, w: 1.3, surround: 'none', glass: '2f3b40' },
          "1": { style: 'arched', w: 2.5, h: 0.72, head: 'round', surround: 'arch', lights: [3,3] },
          "2": { style: 'georgian', w: 2.3, h: 0.92, sillAt: 0.06, lights: [2,3] },
          "3": { style: 'georgian', w: 2.3, h: 0.7, sillAt: 0, lights: [2,2] },
          "4": { style: 'georgian', w: 1.3, h: 0.5, surround: 'none' }
        }
      },
      faces: { "4": 'blank' },
      base: { h: 0.8, out: 0.16 },
      courses: [1,2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    },
    {
      of: 'plan:1',
      h: 7,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 2, h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'window',
      edge: 4,
      x: 5.05,
      y: 6,
      w: 2.3,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      frame: 'ddd9cc',
      lights: [3,3]
    },
    {
      t: 'window',
      edge: 4,
      x: 8.45,
      y: 6,
      w: 2.3,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      frame: 'ddd9cc',
      lights: [3,3]
    },
    {
      t: 'window',
      edge: 4,
      x: 11.85,
      y: 6,
      w: 2.3,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      frame: 'ddd9cc',
      lights: [3,3]
    },
    {
      t: 'window',
      edge: 4,
      x: 15.25,
      y: 6,
      w: 2.3,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      frame: 'ddd9cc',
      lights: [3,3]
    },
    {
      t: 'window',
      edge: 4,
      x: 18.65,
      y: 6,
      w: 2.3,
      h: 3.4,
      head: 'round',
      surround: 'arch',
      frame: 'ddd9cc',
      lights: [3,3]
    },
    { t: 'door', edge: 4, x: 7.55, w: 2.6, h: 3, lights: [2,2] },
    { t: 'door', edge: 4, x: 16.15, w: 2.6, h: 3, lights: [2,2] },
    { t: 'window', head: 'flat', edge: 4, x: 2.549999999999999, y: 1.1, w: 1.3, h: 2, frame: 'ddd9cc', lights: [2,2] },
    { t: 'window', head: 'flat', edge: 4, x: 11.85, y: 1.1, w: 1.3, h: 2, frame: 'ddd9cc', lights: [2,2] },
    { t: 'window', head: 'flat', edge: 4, x: 21.15, y: 1.1, w: 1.3, h: 2, frame: 'ddd9cc', lights: [2,2] },
    { t: 'window', head: 'flat', edge: 4, x: 7.85, y: 11, w: 2.3, h: 5.9, frame: '49624f', lights: [3,6] },
    { t: 'window', head: 'flat', edge: 4, x: 11.85, y: 11, w: 2.3, h: 5.9, frame: '49624f', lights: [3,6] },
    { t: 'window', head: 'flat', edge: 4, x: 15.85, y: 11, w: 2.3, h: 5.9, frame: '49624f', lights: [3,6] },
    {
      t: 'window',
      head: 'flat',
      edge: 4,
      x: 2.6500000000000004,
      y: 11.1,
      w: 1.8,
      h: 2.9,
      surround: 'pediment',
      frame: 'ddd9cc',
      lights: [2,3]
    },
    { t: 'window', head: 'flat', edge: 4, x: 2.6500000000000004, y: 15, w: 1.6, h: 2, frame: 'ddd9cc', lights: [2,2] },
    {
      t: 'window',
      head: 'flat',
      edge: 4,
      x: 21.049999999999997,
      y: 11.1,
      w: 1.8,
      h: 2.9,
      surround: 'pediment',
      frame: 'ddd9cc',
      lights: [2,3]
    },
    { t: 'window', head: 'flat', edge: 4, x: 21.049999999999997, y: 15, w: 1.6, h: 2, frame: 'ddd9cc', lights: [2,2] },
    { t: 'window', head: 'flat', edge: 4, x: 5.25, y: 18.7, w: 1.3, h: 1.5, frame: 'ddd9cc', lights: [2,2] },
    { t: 'window', head: 'flat', edge: 4, x: 8.45, y: 18.7, w: 1.3, h: 1.5, frame: 'ddd9cc', lights: [2,2] },
    { t: 'window', head: 'flat', edge: 4, x: 11.85, y: 18.7, w: 1.3, h: 1.5, frame: 'ddd9cc', lights: [2,2] },
    { t: 'window', head: 'flat', edge: 4, x: 15.25, y: 18.7, w: 1.3, h: 1.5, frame: 'ddd9cc', lights: [2,2] },
    { t: 'window', head: 'flat', edge: 4, x: 18.45, y: 18.7, w: 1.3, h: 1.5, frame: 'ddd9cc', lights: [2,2] },
    { t: 'column', at: [-26.55,-6], y: 10.4, h: 7.2, r: 0.55, color: 'e2ded1' },
    { t: 'column', at: [-26.55,-2], y: 10.4, h: 7.2, r: 0.55, color: 'e2ded1' },
    { t: 'column', at: [-26.55,2], y: 10.4, h: 7.2, r: 0.55, color: 'e2ded1' },
    { t: 'column', at: [-26.55,6], y: 10.4, h: 7.2, r: 0.55, color: 'e2ded1' },
    { t: 'box', at: [-26.3,9.9,0], size: [1.6,0.55,14.6], color: 'ddd9cc' },
    { t: 'column', at: [-14,-12.3], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [-10,-12.3], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [-6,-12.3], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [-2,-12.3], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [2,-12.3], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [6,-12.3], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [10,-12.3], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [14,-12.3], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [-14,11.6], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [-10,11.6], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [-6,11.6], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [-2,11.6], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [2,11.6], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [6,11.6], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [10,11.6], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'column', at: [14,11.6], y: 10.4, h: 7.2, r: 0.48, color: 'e2ded1' },
    { t: 'box', at: [0,9.9,-12], size: [29.6,0.55,1.4], color: 'ddd9cc' },
    { t: 'box', at: [0,9.9,11.3], size: [29.6,0.55,1.4], color: 'ddd9cc' },
    { t: 'bands', mass: 0, ys: [17.6], h: 0.9, out: 0.7, color: 'ddd9cc' },
    { t: 'bands', mass: 0, ys: [2.6,3.7,4.6], h: 0.1, out: 0.05, color: 'b7b3a6' },
    { t: 'relief', edge: 4, x: 11.85, w: 7, y: 3.9, h: 0.5, d: 0.12, color: '8d887b' }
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

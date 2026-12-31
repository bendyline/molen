// Heyward-Washington House: Heyward-Washington House of 1772 on Church Street, Charleston: a three-storey Georgian brick town house on a raised basement, five bays wide, with white shutters below, dark shutters above, a white pedimented doorway up a flight of steps and a low hipped roof between brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'heyward_washington_house',
  title: 'Heyward-Washington House',
  anchor: [-79.92929603,32.77527832],
  heading: -97.595,
  description: 'Heyward-Washington House of 1772 on Church Street, Charleston: a three-storey Georgian brick town house on a raised basement, five bays wide, with white shutters below, dark shutters above, a white pedimented doorway up a flight of steps and a low hipped roof between brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.45,7.86],[7.01,7.62],[6.98,-7.32],[-6.47,-7.09]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8a5c4b', roof: '585a5c', trim: 'e9e6de', base: '7c5345', glass: '343c44', door: 'e9e6de' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 11.2,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.05, h: 0.55, frame: 'e9e6de' },
      faces: { "0": 'blank', "1": 'blank' },
      base: { h: 0.25, out: 0.08 },
      cornice: 'simple',
      corniceColor: '6c5146',
      roof: { type: 'hip', pitch: 27, over: 0.45 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-4.95,7.89],
      deg: -1.27,
      y: 0.35,
      w: 1.1,
      h: 0.6,
      head: 'segment',
      surround: 'none',
      lights: [3,1],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-2.35,7.83],
      deg: -1.27,
      y: 0.35,
      w: 1.1,
      h: 0.6,
      head: 'segment',
      surround: 'none',
      lights: [3,1],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [2.85,7.71],
      deg: -1.27,
      y: 0.35,
      w: 1.1,
      h: 0.6,
      head: 'segment',
      surround: 'none',
      lights: [3,1],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [5.45,7.65],
      deg: -1.27,
      y: 0.35,
      w: 1.1,
      h: 0.6,
      head: 'segment',
      surround: 'none',
      lights: [3,1],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-4.95,7.87],
      deg: -1.27,
      y: 1.75,
      w: 1.15,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,6],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-2.35,7.81],
      deg: -1.27,
      y: 1.75,
      w: 1.15,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,6],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [2.85,7.69],
      deg: -1.27,
      y: 1.75,
      w: 1.15,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,6],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [5.45,7.63],
      deg: -1.27,
      y: 1.75,
      w: 1.15,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,6],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e9e6de',
      at: [[-5.85,1.73,7.95,0.53,1.99,0.09,-1.27],[-4.05,1.73,7.91,0.53,1.99,0.09,-1.27],[-3.25,1.73,7.89,0.53,1.99,0.09,-1.27],[-1.45,1.73,7.85,0.53,1.99,0.09,-1.27],[1.95,1.73,7.77,0.53,1.99,0.09,-1.27],[3.75,1.73,7.73,0.53,1.99,0.09,-1.27],[4.55,1.73,7.71,0.53,1.99,0.09,-1.27],[6.35,1.73,7.67,0.53,1.99,0.09,-1.27]],
      near: 1
    },
    {
      t: 'window',
      at: [-4.95,7.87],
      deg: -1.27,
      y: 5.15,
      w: 1.15,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,6],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-2.35,7.81],
      deg: -1.27,
      y: 5.15,
      w: 1.15,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,6],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [0.25,7.75],
      deg: -1.27,
      y: 5.15,
      w: 1.15,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,6],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [2.85,7.69],
      deg: -1.27,
      y: 5.15,
      w: 1.15,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,6],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [5.45,7.63],
      deg: -1.27,
      y: 5.15,
      w: 1.15,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,6],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2f2c',
      at: [[-5.85,5.13,7.95,0.53,1.99,0.09,-1.27],[-4.05,5.13,7.91,0.53,1.99,0.09,-1.27],[-3.25,5.13,7.89,0.53,1.99,0.09,-1.27],[-1.45,5.13,7.85,0.53,1.99,0.09,-1.27],[-0.65,5.13,7.83,0.53,1.99,0.09,-1.27],[1.15,5.13,7.79,0.53,1.99,0.09,-1.27],[1.95,5.13,7.77,0.53,1.99,0.09,-1.27],[3.75,5.13,7.73,0.53,1.99,0.09,-1.27],[4.55,5.13,7.71,0.53,1.99,0.09,-1.27],[6.35,5.13,7.67,0.53,1.99,0.09,-1.27]],
      near: 1
    },
    {
      t: 'window',
      at: [-4.95,7.87],
      deg: -1.27,
      y: 8.55,
      w: 1.05,
      h: 1.35,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-2.35,7.81],
      deg: -1.27,
      y: 8.55,
      w: 1.05,
      h: 1.35,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [0.25,7.75],
      deg: -1.27,
      y: 8.55,
      w: 1.05,
      h: 1.35,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [2.85,7.69],
      deg: -1.27,
      y: 8.55,
      w: 1.05,
      h: 1.35,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [5.45,7.63],
      deg: -1.27,
      y: 8.55,
      w: 1.05,
      h: 1.35,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2b2f2c',
      at: [[-5.78,8.53,7.94,0.48,1.39,0.09,-1.27],[-4.12,8.53,7.91,0.48,1.39,0.09,-1.27],[-3.18,8.53,7.89,0.48,1.39,0.09,-1.27],[-1.52,8.53,7.85,0.48,1.39,0.09,-1.27],[-0.58,8.53,7.83,0.48,1.39,0.09,-1.27],[1.08,8.53,7.79,0.48,1.39,0.09,-1.27],[2.02,8.53,7.77,0.48,1.39,0.09,-1.27],[3.68,8.53,7.73,0.48,1.39,0.09,-1.27],[4.62,8.53,7.71,0.48,1.39,0.09,-1.27],[6.27,8.53,7.68,0.48,1.39,0.09,-1.27]],
      near: 1
    },
    { t: 'box', at: [0.25,1.45,7.85], size: [2.1,3,0.22], color: 'e9e6de', deg: -1.27 },
    { t: 'door', at: [0.25,7.99], deg: -1.27, y: 1.5, w: 1.15, h: 2.3, head: 'flat', surround: 'none', color: 'f0ede6' },
    {
      t: 'window',
      at: [0.25,7.99],
      deg: -1.27,
      y: 3.85,
      w: 1.1,
      h: 0.55,
      head: 'round',
      surround: 'none',
      lights: [4,1],
      frame: 'e9e6de'
    },
    { t: 'sheet', slot: 'trim', color: 'e9e6de', faces: [[[-0.95,4.45,8.13],[1.45,4.45,8.13],[0.25,5.05,8.13]]] },
    { t: 'box', at: [0.25,4.38,7.95], size: [2.45,0.14,0.42], color: 'e9e6de', deg: -1.27 },
    { t: 'steps', at: [0.27,8.75], deg: -1.27, w: 2.2, n: 7, h: 1.45, out: 0.6, color: 'b8b2a4', sides: false },
    {
      t: 'chimneys',
      at: [[-5.9,1,15.4,0.7,1.5,0],[6.3,2.5,15.6,0.7,1.5,0],[6.3,-3.6,15.2,0.7,1.3,0]],
      color: '80503f',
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

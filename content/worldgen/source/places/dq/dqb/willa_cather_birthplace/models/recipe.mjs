// Willa Cather Birthplace: The log and clapboard farmhouse at Gore where Willa Cather was born: a weathered white two-storey house with a rusty metal gable roof, green shutters, a small flat-roofed door porch on slim posts and a lower rear wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'willa_cather_birthplace',
  title: 'Willa Cather Birthplace',
  anchor: [-78.32388819,39.26777848],
  heading: 0,
  description: 'The log and clapboard farmhouse at Gore where Willa Cather was born: a weathered white two-storey house with a rusty metal gable roof, green shutters, a small flat-roofed door porch on slim posts and a lower rear wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd9d6cb', trim: 'd8d5ca', roof: '8a5c48', base: '8a847a', glass: '2a3034', door: '6a6a62' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-4,0,12.4,6.4,0] },
      h: 5.8,
      floors: 2,
      face: 'blank',
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.35, dir: 0, gableColor: 'd9d6cb' }
    },
    {
      of: { rect: [-0.8,-5.8,5.4,5.6,0] },
      h: 4.2,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 2.2,
        w: 0.7,
        h: 0.5,
        surround: 'flat',
        frame: 'd8d5ca',
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, over: 0.25, dir: 90 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-8.22,3.23],
      deg: 0,
      y: 3.6,
      w: 0.85,
      h: 1.55,
      head: 'flat',
      surround: 'flat',
      trim: 'd2cfc4',
      frame: 'd8d5ca',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-5.74,3.23],
      deg: 0,
      y: 3.6,
      w: 0.85,
      h: 1.55,
      head: 'flat',
      surround: 'flat',
      trim: 'd2cfc4',
      frame: 'd8d5ca',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-3.26,3.23],
      deg: 0,
      y: 3.6,
      w: 0.85,
      h: 1.55,
      head: 'flat',
      surround: 'flat',
      trim: 'd2cfc4',
      frame: 'd8d5ca',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-1.27,3.23],
      deg: 0,
      y: 3.6,
      w: 0.85,
      h: 1.55,
      head: 'flat',
      surround: 'flat',
      trim: 'd2cfc4',
      frame: 'd8d5ca',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [0.96,3.23],
      deg: 0,
      y: 3.6,
      w: 0.85,
      h: 1.55,
      head: 'flat',
      surround: 'flat',
      trim: 'd2cfc4',
      frame: 'd8d5ca',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-3.26,3.23],
      deg: 0,
      y: 0.9,
      w: 0.85,
      h: 1.55,
      head: 'flat',
      surround: 'flat',
      trim: 'd2cfc4',
      frame: 'd8d5ca',
      lights: [2,3]
    },
    {
      t: 'window',
      at: [-1.02,3.23],
      deg: 0,
      y: 0.9,
      w: 0.85,
      h: 1.55,
      head: 'flat',
      surround: 'flat',
      trim: 'd2cfc4',
      frame: 'd8d5ca',
      lights: [2,3]
    },
    {
      t: 'boxes',
      at: [[-8.870000000000001,3.6,3.27,0.38,1.55,0.06],[-7.57,3.6,3.27,0.38,1.55,0.06],[-6.390000000000001,3.6,3.27,0.38,1.55,0.06],[-5.09,3.6,3.27,0.38,1.55,0.06],[-3.9099999999999997,3.6,3.27,0.38,1.55,0.06],[-2.61,3.6,3.27,0.38,1.55,0.06],[-1.92,3.6,3.27,0.38,1.55,0.06],[-0.62,3.6,3.27,0.38,1.55,0.06],[0.30999999999999994,3.6,3.27,0.38,1.55,0.06],[1.6099999999999999,3.6,3.27,0.38,1.55,0.06],[-3.9099999999999997,0.9,3.27,0.38,1.55,0.06],[-2.61,0.9,3.27,0.38,1.55,0.06],[-1.67,0.9,3.27,0.38,1.55,0.06],[-0.37,0.9,3.27,0.38,1.55,0.06]],
      color: '3c6448',
      near: 1
    },
    { t: 'box', at: [-6.6,0,4.1], size: [2.5,0.4,1.8], color: '8a847a' },
    { t: 'boxes', at: [[-7.7,0.4,4.85,0.14,2.5,0.14],[-5.5,0.4,4.85,0.14,2.5,0.14]], color: 'd9d6cb' },
    { t: 'box', at: [-6.6,2.9,4.1], size: [2.8,0.28,2], color: 'd9d6cb' },
    { t: 'door', at: [-6.6,3.22], y: 0.4, w: 1, h: 2.2, color: '77786e' },
    { t: 'chimneys', at: [[-8.6,0,9,0.8,0.7,0]], pots: false }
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

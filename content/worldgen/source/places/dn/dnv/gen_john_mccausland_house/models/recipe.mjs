// Gen. John McCausland House: General John McCausland House near Pliny, West Virginia: a square two-storey house of yellow sandstone blocks with a low hipped metal roof, a white square cupola with windows, a one-storey porch across the three-bay front and a lower rear wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gen_john_mccausland_house',
  title: 'Gen. John McCausland House',
  anchor: [-81.9702434,38.6573096],
  heading: 1.389282,
  description: 'General John McCausland House near Pliny, West Virginia: a square two-storey house of yellow sandstone blocks with a low hipped metal roof, a white square cupola with windows, a one-storey porch across the three-bay front and a lower rear wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b59b6c', roof: 'b9bcbb', trim: 'e4e2da', base: '8c7b5a', glass: '333d44', door: '4a3527' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,0,16.9,14.3,0] },
      h: 7.6,
      floors: 2,
      face: 'blank',
      base: { h: 0.9, out: 0.12, color: '7d6e52' },
      cornice: 'simple',
      corniceColor: 'e4e2da',
      roof: { type: 'hip', pitch: 19, over: 0.7 }
    },
    {
      of: { rect: [-0.7,-12,15,10,0] },
      y: 0.02,
      h: 5.8,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.5, frame: 'e4e2da', shutters: { color: '26402f', kind: 'louvre' } },
      base: { h: 0.6, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-5.33,7.15],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [0,7.15],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [5.33,7.15],
      deg: 0,
      y: 4.9,
      w: 1.05,
      h: 1.9,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f4437',
      at: [[-6.41,4.88,7.23,0.48,1.94,0.09,0],[-4.25,4.88,7.23,0.48,1.94,0.09,0],[-1.08,4.88,7.23,0.48,1.94,0.09,0],[1.08,4.88,7.23,0.48,1.94,0.09,0],[4.25,4.88,7.23,0.48,1.94,0.09,0],[6.41,4.88,7.23,0.48,1.94,0.09,0]],
      near: 1
    },
    {
      t: 'window',
      at: [-5.33,7.15],
      deg: 0,
      y: 1.45,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [5.33,7.15],
      deg: 0,
      y: 1.45,
      w: 1.05,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f4437',
      at: [[-6.41,1.43,7.23,0.48,2.04,0.09,0],[-4.25,1.43,7.23,0.48,2.04,0.09,0],[4.25,1.43,7.23,0.48,2.04,0.09,0],[6.41,1.43,7.23,0.48,2.04,0.09,0]],
      near: 1
    },
    { t: 'door', at: [0,7.21], deg: 0, y: 1, w: 1.4, h: 2.7, color: '4a3527' },
    {
      t: 'window',
      at: [8.45,4.29],
      deg: -90,
      y: 4.9,
      w: 1,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [8.45,0],
      deg: -90,
      y: 4.9,
      w: 1,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [8.45,-4.29],
      deg: -90,
      y: 4.9,
      w: 1,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f4437',
      at: [[8.53,4.88,5.32,0.46,1.89,0.09,-90],[8.53,4.88,3.26,0.46,1.89,0.09,-90],[8.53,4.88,1.03,0.46,1.89,0.09,-90],[8.53,4.88,-1.03,0.46,1.89,0.09,-90],[8.53,4.88,-3.26,0.46,1.89,0.09,-90],[8.53,4.88,-5.32,0.46,1.89,0.09,-90]],
      near: 1
    },
    {
      t: 'window',
      at: [8.45,4.29],
      deg: -90,
      y: 1.45,
      w: 1,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [8.45,0],
      deg: -90,
      y: 1.45,
      w: 1,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [8.45,-4.29],
      deg: -90,
      y: 1.45,
      w: 1,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [2,3],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f4437',
      at: [[8.53,1.43,5.32,0.46,1.99,0.09,-90],[8.53,1.43,3.26,0.46,1.99,0.09,-90],[8.53,1.43,1.03,0.46,1.99,0.09,-90],[8.53,1.43,-1.03,0.46,1.99,0.09,-90],[8.53,1.43,-3.26,0.46,1.99,0.09,-90],[8.53,1.43,-5.32,0.46,1.99,0.09,-90]],
      near: 1
    },
    {
      t: 'window',
      at: [-8.45,-4.29],
      deg: 90,
      y: 4.9,
      w: 1,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-8.45,0],
      deg: 90,
      y: 4.9,
      w: 1,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-8.45,4.29],
      deg: 90,
      y: 4.9,
      w: 1,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f4437',
      at: [[-8.53,4.88,-5.32,0.46,1.89,0.09,90],[-8.53,4.88,-3.26,0.46,1.89,0.09,90],[-8.53,4.88,-1.03,0.46,1.89,0.09,90],[-8.53,4.88,1.03,0.46,1.89,0.09,90],[-8.53,4.88,3.26,0.46,1.89,0.09,90],[-8.53,4.88,5.32,0.46,1.89,0.09,90]],
      near: 1
    },
    {
      t: 'window',
      at: [-8.45,-4.29],
      deg: 90,
      y: 1.45,
      w: 1,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-8.45,0],
      deg: 90,
      y: 1.45,
      w: 1,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'window',
      at: [-8.45,4.29],
      deg: 90,
      y: 1.45,
      w: 1,
      h: 1.95,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f4437',
      at: [[-8.53,1.43,-5.32,0.46,1.99,0.09,90],[-8.53,1.43,-3.26,0.46,1.99,0.09,90],[-8.53,1.43,-1.03,0.46,1.99,0.09,90],[-8.53,1.43,1.03,0.46,1.99,0.09,90],[-8.53,1.43,3.26,0.46,1.99,0.09,90],[-8.53,1.43,5.32,0.46,1.99,0.09,90]],
      near: 1
    },
    { t: 'box', at: [0,0.78,8.9], size: [16.84,0.22,2.7], color: '8d8272', deg: 0 },
    { t: 'turned', at: [-8.19,10.48], layers: [[1,0.12],[3.95,0.102]], color: 'e4e2da', n: 8 },
    { t: 'turned', at: [-4.81,10.48], layers: [[1,0.12],[3.95,0.102]], color: 'e4e2da', n: 8 },
    { t: 'turned', at: [-1.69,10.48], layers: [[1,0.12],[3.95,0.102]], color: 'e4e2da', n: 8 },
    { t: 'turned', at: [1.69,10.48], layers: [[1,0.12],[3.95,0.102]], color: 'e4e2da', n: 8 },
    { t: 'turned', at: [4.81,10.48], layers: [[1,0.12],[3.95,0.102]], color: 'e4e2da', n: 8 },
    { t: 'turned', at: [8.19,10.48], layers: [[1,0.12],[3.95,0.102]], color: 'e4e2da', n: 8 },
    { t: 'box', at: [0,3.95,8.9], size: [16.84,0.32,2.7], color: 'e4e2da', deg: 0 },
    { t: 'box', at: [0,4.27,9.04], size: [17.36,0.14,2.9000000000000004], color: 'a9adac', deg: 0 },
    { t: 'box', at: [-8.06,0,10.27], size: [0.6,0.8,0.6], color: '7d6e52' },
    { t: 'box', at: [-4.03,0,10.27], size: [0.6,0.8,0.6], color: '7d6e52' },
    { t: 'box', at: [4.03,0,10.27], size: [0.6,0.8,0.6], color: '7d6e52' },
    { t: 'box', at: [8.06,0,10.27], size: [0.6,0.8,0.6], color: '7d6e52' },
    { t: 'steps', at: [0,11.44], deg: 0, w: 2.6, n: 5, h: 1, out: 0.3, color: '8d8272' },
    { t: 'box', at: [0,9,0], size: [3,2.3,3], color: 'e4e2da' },
    { t: 'box', at: [0,11.3,0], size: [4.68,0.22,4.68], color: 'e4e2da' },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b9bcbb',
      faces: [
        [[-2.34,11.52,2.34],[2.34,11.52,2.34],[0,12.15,0]],
        [[2.34,11.52,2.34],[2.34,11.52,-2.34],[0,12.15,0]],
        [[2.34,11.52,-2.34],[-2.34,11.52,-2.34],[0,12.15,0]],
        [[-2.34,11.52,-2.34],[-2.34,11.52,2.34],[0,12.15,0]]
      ]
    },
    { t: 'box', at: [-1.04,10.1,2], size: [0.55,0.85,0.06], color: '333d44', deg: 0, slot: 'glass' },
    { t: 'box', at: [0,10.1,2], size: [0.55,0.85,0.06], color: '333d44', deg: 0, slot: 'glass' },
    { t: 'box', at: [1.04,10.1,2], size: [0.55,0.85,0.06], color: '333d44', deg: 0, slot: 'glass' },
    { t: 'box', at: [-1.04,10.1,-2], size: [0.55,0.85,0.06], color: '333d44', deg: 0, slot: 'glass' },
    { t: 'box', at: [0,10.1,-2], size: [0.55,0.85,0.06], color: '333d44', deg: 0, slot: 'glass' },
    { t: 'box', at: [1.04,10.1,-2], size: [0.55,0.85,0.06], color: '333d44', deg: 0, slot: 'glass' },
    { t: 'box', at: [2,10.1,-1.04], size: [0.55,0.85,0.06], color: '333d44', deg: 90, slot: 'glass' },
    { t: 'box', at: [2,10.1,0], size: [0.55,0.85,0.06], color: '333d44', deg: 90, slot: 'glass' },
    { t: 'box', at: [2,10.1,1.04], size: [0.55,0.85,0.06], color: '333d44', deg: 90, slot: 'glass' },
    { t: 'box', at: [-2,10.1,-1.04], size: [0.55,0.85,0.06], color: '333d44', deg: 90, slot: 'glass' },
    { t: 'box', at: [-2,10.1,0], size: [0.55,0.85,0.06], color: '333d44', deg: 90, slot: 'glass' },
    { t: 'box', at: [-2,10.1,1.04], size: [0.55,0.85,0.06], color: '333d44', deg: 90, slot: 'glass' },
    {
      t: 'chimneys',
      at: [[-7.28,3.25,10.4,0.6,0.8,0],[7.28,3.25,10.4,0.6,0.8,0],[7.28,-3.9,10.4,0.6,0.8,0],[-2.6,-14.95,8.2,0.7,0.6,0]],
      color: '8c5c48',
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

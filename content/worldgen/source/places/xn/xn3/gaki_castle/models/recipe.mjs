// Ōgaki Castle: Ogaki Castle: a white four-storey keep with stacked grey tile roofs and tall triangular gables, lower white turrets attached and banners before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gaki_castle',
  title: 'Ōgaki Castle',
  anchor: [136.6160781,35.3619355],
  heading: 11,
  description: 'Ogaki Castle: a white four-storey keep with stacked grey tile roofs and tall triangular gables, lower white turrets attached and banners before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'ecebe3', trim: 'e4e2d8', roof: '565c62', base: '8a847a', glass: '26282a', door: '33302c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-2.6,-3.6,12.4,11.6,0] },
      y: 4.4,
      h: 4.8,
      floors: 1,
      face: { style: 'slits', bay: 1.6, w: 0.6, h: 0.3, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.15, lift: 0.42, top: 1.525, color: '565c62' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-2.6,-3.6,10,9.2,0] },
      y: 9.2,
      h: 3.5,
      floors: 1,
      face: { style: 'slits', bay: 1.6, w: 0.6, h: 0.3, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.15, lift: 0.42, top: 1.4249999999999998, color: '565c62' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-2.6,-3.6,8,7.2,0] },
      y: 12.7,
      h: 3.3,
      floors: 1,
      face: { style: 'slits', bay: 1.6, w: 0.6, h: 0.3, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.15, lift: 0.42, top: 1.4249999999999998, color: '565c62' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-2.6,-3.6,6,5.4,0] },
      y: 16,
      h: 3.2,
      floors: 1,
      face: { style: 'slits', bay: 1.6, w: 0.6, h: 0.3, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 1.0924999999999998, lift: 0.5, gablet: 0.55, color: '565c62' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-7,8,7.4,6.4,0] },
      y: 2.2,
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 1.6, w: 0.6, h: 0.3, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 0.9, lift: 0.35, gablet: 0.5, color: '565c62' },
      gableColor: 'e9e7df'
    },
    {
      of: { rect: [7.2,-6.8,7.6,8.6,0] },
      y: 2.2,
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 1.6, w: 0.6, h: 0.3, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 0.9, lift: 0.35, gablet: 0.5, color: '565c62' },
      gableColor: 'e9e7df'
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-2.6,-3.6,16,15.2,0] }, h: 4.4, inset: 1.2, slot: 'base' },
    { t: 'boxes', slot: 'base', at: [[-7,0,8,8.4,2.2,7.4],[7.2,0,-6.8,8.6,2.2,9.6]] },
    { t: 'sheet', slot: 'wall', faces: [[[-5.800000000000001,9.62,2.9],[0.6000000000000001,9.62,2.9],[-2.6,12.4,2.9]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '545a60',
      faces: [
        [[-6.25,9.5,3.2499999999999996],[-2.6,12.7,3.2499999999999996],[-2.6,12.7,-0.10000000000000009],[-6.25,9.5,-0.10000000000000009]],
        [[-2.6,12.7,3.2499999999999996],[1.0500000000000003,9.5,3.2499999999999996],[1.0500000000000003,9.5,-0.10000000000000009],[-2.6,12.7,-0.10000000000000009]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[4.300000000000001,9.62,-1.2999999999999998],[4.300000000000001,9.62,-5.9],[4.300000000000001,11.7,-3.5999999999999996]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '545a60',
      faces: [
        [[4.65,9.5,-0.8499999999999996],[4.65,12,-3.5999999999999996],[1.3000000000000003,12,-3.5999999999999996],[1.3000000000000003,9.5,-0.8499999999999999]],
        [[4.65,12,-3.5999999999999996],[4.65,9.5,-6.35],[1.3000000000000003,9.5,-6.35],[1.3000000000000003,12,-3.5999999999999996]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [[[-9.5,9.62,-5.900000000000001],[-9.5,9.62,-1.3000000000000016],[-9.5,11.7,-3.6000000000000014]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '545a60',
      faces: [
        [[-9.85,9.5,-6.3500000000000005],[-9.85,12,-3.6000000000000014],[-6.5,12,-3.600000000000001],[-6.5,9.5,-6.3500000000000005]],
        [[-9.85,12,-3.6000000000000014],[-9.850000000000001,9.5,-0.8500000000000014],[-6.500000000000001,9.5,-0.8500000000000008],[-6.5,12,-3.600000000000001]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[-4.800000000000001,13.07,1.4999999999999996],[-0.3999999999999999,13.07,1.4999999999999996],[-2.6,15.05,1.4999999999999996]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '545a60',
      faces: [
        [[-5.25,12.950000000000001,1.8499999999999992],[-2.6,15.350000000000001,1.8499999999999992],[-2.6,15.350000000000001,-0.9000000000000004],[-5.25,12.950000000000001,-0.9000000000000004]],
        [[-2.6,15.350000000000001,1.8499999999999992],[0.050000000000000266,12.950000000000001,1.8499999999999992],[0.050000000000000266,12.950000000000001,-0.9000000000000004],[-2.6,15.350000000000001,-0.9000000000000004]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [[[0.6000000000000009,9.62,-10.1],[-5.8,9.62,-10.100000000000001],[-2.599999999999999,12.4,-10.1]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '545a60',
      faces: [
        [[1.0500000000000012,9.5,-10.45],[-2.599999999999999,12.7,-10.45],[-2.5999999999999996,12.7,-7.1],[1.0500000000000007,9.5,-7.1]],
        [[-2.599999999999999,12.7,-10.45],[-6.249999999999999,9.5,-10.45],[-6.25,9.5,-7.1000000000000005],[-2.5999999999999996,12.7,-7.1]]
      ]
    },
    { t: 'wall', path: [[-19,12],[-11.5,12]], h: 3, thick: 0.6, color: 'ecebe3' },
    { near: 1, t: 'boxes', slot: 'trim', color: '1e1c1a', at: [[-1.2,0,8,0.9,5.6,0.1]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'c9a23e', at: [[3.4,0,8,0.9,4.8,0.1]] }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

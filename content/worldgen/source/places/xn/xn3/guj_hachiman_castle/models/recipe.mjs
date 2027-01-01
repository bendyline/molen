// Gujo Hachiman Castle: Gujo Hachiman Castle: a small white wooden keep on a hilltop with five stacked grey roofs, many sharp white gables, a low side turret and stone walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'guj_hachiman_castle',
  title: 'Gujo Hachiman Castle',
  anchor: [136.96147744,35.75306384],
  heading: 0,
  description: 'Gujo Hachiman Castle: a small white wooden keep on a hilltop with five stacked grey roofs, many sharp white gables, a low side turret and stone walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20,
    z: -11,
    step: 6,
    nx: 8,
    h: [4.6,4.6,4.5,2.5,0.1,-2.7,-6.9,-11.1,4.2,4,3.7,1.6,-1,-3.8,-7.9,-11.9,3.6,3.2,2.8,0.6,-2.1,-5,-8.9,-12.7,1.9,1.2,0.5,-1.6,-4.2,-6.9,-10.3,-13.6,0.3,-0.7,-1.8,-3.8,-6.2,-8.7,-11.7,-14.6,-1.9,-3,-4.1,-6.1,-8.4,-10.8,-13.3,-15.9]
  }
};

const design = {
  front: 5,
  tone: { wall: 'efeee6', trim: 'e4e2d8', roof: '6a6e70', base: '8d877a', glass: '26282a', door: '33302c' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-1.6,0.2,12.4,10.8,0] },
      y: 3.6,
      h: 4.6,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.65, h: 0.34, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.15, lift: 0.42, top: 1.475, color: '5e6468' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-1.6,0.2,10.2,8.8,0] },
      y: 8.2,
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.65, h: 0.34, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.15, lift: 0.42, top: 1.375, color: '5e6468' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-1.6,0.2,8.4,7,0] },
      y: 11.2,
      h: 2.8,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.65, h: 0.34, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.15, lift: 0.42, top: 1.375, color: '5e6468' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-1.6,0.2,6.6,5.6,0] },
      y: 14,
      h: 2.7,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.65, h: 0.34, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 27, over: 1.15, lift: 0.42, top: 1.3249999999999997, color: '5e6468' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [-1.6,0.2,5,4.4,0] },
      y: 16.7,
      h: 2.5,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.65, h: 0.34, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 1.0924999999999998, lift: 0.5, gablet: 0.55, color: '5e6468' },
      gableColor: 'e9e7df',
      y2: 0
    },
    {
      of: { rect: [8.4,3.2,6,4.6,0] },
      y: 1.8,
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 1.5, w: 0.65, h: 0.34, frame: '33302c', trim: 'd8d4c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 0.8, lift: 0.3, color: '5e6468' },
      gableColor: 'e9e7df'
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-1.6,0.2,15.4,13.8,0] }, h: 3.6, inset: 1.1, slot: 'base' },
    { t: 'boxes', slot: 'base', at: [[8.4,0,3.2,6.8,1.8,5.4]] },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[-6.5,8.62,6.3],[-2.6999999999999997,8.62,6.3],[-4.6,10.4,6.3]],
        [[-4.6499999999999995,8.65,-5.8999999999999995],[-4.55,8.65,-5.8999999999999995],[-4.6,8.7,-5.8999999999999995]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '5e6468',
      faces: [
        [[-6.949999999999999,8.5,6.6499999999999995],[-4.6,10.7,6.6499999999999995],[-4.6,10.7,3.9],[-6.949999999999999,8.5,3.9]],
        [[-4.6,10.7,6.6499999999999995],[-2.2499999999999996,8.5,6.6499999999999995],[-2.2499999999999996,8.5,3.9],[-4.6,10.7,3.9]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[-0.5,8.62,6.3],[3.3,8.62,6.3],[1.4,10.4,6.3]],
        [[1.3499999999999999,8.65,-5.8999999999999995],[1.45,8.65,-5.8999999999999995],[1.4,8.7,-5.8999999999999995]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '5e6468',
      faces: [
        [[-0.9500000000000002,8.5,6.6499999999999995],[1.4,10.7,6.6499999999999995],[1.4,10.7,3.9],[-0.9500000000000002,8.5,3.9]],
        [[1.4,10.7,6.6499999999999995],[3.75,8.5,6.6499999999999995],[3.75,8.5,3.9],[1.4,10.7,3.9]]
      ]
    },
    { t: 'sheet', slot: 'wall', faces: [[[-4.300000000000001,11.62,5.2],[1.1,11.62,5.2],[-1.6,13.9,5.2]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '5e6468',
      faces: [
        [[-4.75,11.5,5.55],[-1.6,14.2,5.55],[-1.6,14.2,2.8000000000000003],[-4.75,11.5,2.8000000000000003]],
        [[-1.6,14.2,5.55],[1.5500000000000003,11.5,5.55],[1.5500000000000003,11.5,2.8000000000000003],[-1.6,14.2,2.8000000000000003]]
      ]
    },
    { t: 'sheet', slot: 'wall', faces: [[[-4.8,14.419999999999998,4.3],[-2.2,14.419999999999998,4.3],[-3.5,15.6,4.3]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '5e6468',
      faces: [
        [[-5.25,14.299999999999999,4.6499999999999995],[-3.5,15.899999999999999,4.6499999999999995],[-3.5,15.899999999999999,2.5],[-5.25,14.299999999999999,2.5]],
        [[-3.5,15.899999999999999,4.6499999999999995],[-1.75,14.299999999999999,4.6499999999999995],[-1.75,14.299999999999999,2.5],[-3.5,15.899999999999999,2.5]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[-1.0000000000000002,14.419999999999998,4.3],[1.5999999999999999,14.419999999999998,4.3],[0.2999999999999998,15.6,4.3]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '5e6468',
      faces: [
        [[-1.4500000000000002,14.299999999999999,4.6499999999999995],[0.2999999999999998,15.899999999999999,4.6499999999999995],[0.2999999999999998,15.899999999999999,2.5],[-1.4500000000000002,14.299999999999999,2.5]],
        [[0.2999999999999998,15.899999999999999,4.6499999999999995],[2.05,14.299999999999999,4.6499999999999995],[2.05,14.299999999999999,2.5],[0.2999999999999998,15.899999999999999,2.5]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[5.3,8.62,2.5000000000000004],[5.300000000000001,8.62,-2.099999999999999],[5.300000000000001,10.6,0.20000000000000043]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '5e6468',
      faces: [
        [[5.6499999999999995,8.5,2.9500000000000006],[5.65,10.9,0.20000000000000046],[2.7000000000000006,10.9,0.20000000000000026],[2.7,8.5,2.9500000000000006]],
        [[5.65,10.9,0.20000000000000046],[5.65,8.5,-2.5499999999999994],[2.700000000000001,8.5,-2.5499999999999994],[2.7000000000000006,10.9,0.20000000000000026]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [[[-8.5,8.62,-2.100000000000001],[-8.5,8.62,2.4999999999999987],[-8.5,10.6,0.19999999999999873]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '5e6468',
      faces: [
        [[-8.85,8.5,-2.550000000000001],[-8.85,10.9,0.19999999999999868],[-5.9,10.9,0.19999999999999923],[-5.9,8.5,-2.5500000000000007]],
        [[-8.85,10.9,0.19999999999999868],[-8.850000000000001,8.5,2.949999999999999],[-5.900000000000001,8.5,2.9499999999999993],[-5.9,10.9,0.19999999999999923]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[0.6000000000000009,8.62,-5.8999999999999995],[-3.7999999999999994,8.62,-5.9],[-1.5999999999999994,10.5,-5.8999999999999995]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '5e6468',
      faces: [
        [[1.0500000000000012,8.5,-6.249999999999999],[-1.5999999999999992,10.8,-6.249999999999999],[-1.5999999999999996,10.8,-3.4999999999999996],[1.0500000000000007,8.5,-3.4999999999999996]],
        [[-1.5999999999999992,10.8,-6.249999999999999],[-4.249999999999999,8.5,-6.25],[-4.249999999999999,8.5,-3.5],[-1.5999999999999996,10.8,-3.4999999999999996]]
      ]
    },
    { t: 'wall', path: [[-16,9],[-6,10],[6,8.5],[13,7]], h: 2.2, thick: 0.5, color: 'efeee6' }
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

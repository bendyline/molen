// Tanzan Shrine: Tanzan Shrine in the hills of Sakurai, Nara: the only wooden pagoda with thirteen roofs, 17 meters high with thick bark roofs close above each other over a red core, first built in 678 and rebuilt in 1532. Beside it stand the vermilion main shrine with its galleries on posts and the smaller halls, and the long stone stair with a red torii leads up to them. Only the pagoda has a named outline; the halls follow the mapped buildings, with estimated heights.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tanzan_shrine',
  title: 'Tanzan Shrine',
  anchor: [135.8613834,34.4657255],
  heading: 0,
  description: 'Tanzan Shrine in the hills of Sakurai, Nara: the only wooden pagoda with thirteen roofs, 17 meters high with thick bark roofs close above each other over a red core, first built in 678 and rebuilt in 1532. Beside it stand the vermilion main shrine with its galleries on posts and the smaller halls, and the long stone stair with a red torii leads up to them. Only the pagoda has a named outline; the halls follow the mapped buildings, with estimated heights.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39.5,
    z: -55,
    step: 6,
    nx: 17,
    h: [33.6,34,33.9,33.1,32.4,31,29.4,27.7,25.5,23.3,21.7,20.6,19.5,18.7,18,17.5,17.5,30.8,31.3,31.3,30.5,29.7,28.2,26.5,24.8,22.8,20.9,19.5,18.5,17.6,17,16.4,16,15.8,27.9,28.6,28.6,27.8,27,25.4,23.6,21.8,20.1,18.4,17.3,16.4,15.6,15.2,14.8,14.4,14.1,24.6,25.3,25.3,24.4,23.5,21.9,20.2,18.6,17.1,15.6,14.6,13.9,13.3,13,12.7,12.4,12.1,21,21.5,21.4,20.3,19.3,18,16.6,15.2,13.9,12.5,11.7,11.1,10.6,10.4,10.3,10.1,10,17.4,17.8,17.5,16.3,15.2,14,12.9,11.8,10.6,9.5,8.7,8.3,7.9,7.9,7.9,7.9,7.9,13.8,14,13.8,12.9,12,11,9.8,8.7,7.7,6.7,6.2,6.1,6,6.1,6.2,6.3,6.3,10.2,10.3,10.1,9.5,9,7.9,6.8,5.7,4.8,4,3.7,3.9,4.1,4.4,4.6,4.8,4.8,6.9,6.8,6.6,6.3,5.9,4.9,3.8,2.8,2,1.3,1.2,1.7,2.1,2.5,2.9,3.2,3.1,4.1,3.9,3.6,3.2,2.9,2,1,0.1,-0.7,-1.4,-1.4,-0.8,-0.2,0.4,0.9,1.2,0.8,1.3,0.9,0.6,0.2,-0.1,-0.9,-1.8,-2.6,-3.3,-4.1,-4,-3.3,-2.6,-1.8,-1,-0.8,-1.5,-0.8,-1.1,-1.4,-1.9,-2.4,-3.1,-3.9,-4.7,-5.3,-6,-5.9,-5.2,-4.5,-3.9,-3.2,-3,-3.8,-2.5,-2.7,-3,-3.6,-4.2,-5,-5.8,-6.5,-7,-7.6,-7.5,-6.9,-6.4,-5.9,-5.4,-5.3,-6.1,-4.2,-4.2,-4.6,-5.3,-6.1,-6.8,-7.6,-8.2,-8.6,-9.1,-9,-8.6,-8.2,-7.9,-7.6,-7.6,-8.4,-5.1,-5.3,-5.7,-6.5,-7.2,-7.9,-8.4,-9,-9.4,-9.8,-9.9,-9.9,-9.8,-9.7,-9.7,-9.8,-10.4,-6,-6.4,-6.9,-7.6,-8.4,-8.9,-9.3,-9.7,-10.2,-10.6,-10.9,-11.1,-11.3,-11.6,-11.8,-12.1,-12.5,-6.8,-7.2,-7.7,-8.4,-9.2,-9.6,-10,-10.3,-10.7,-11,-11.4,-11.8,-12.2,-12.6,-13,-13.5,-13.9,-7.4,-7.6,-8,-8.8,-9.5,-10,-10.4,-10.7,-10.9,-11.1,-11.4,-11.8,-12.2,-12.8,-13.3,-13.9,-14.5,-8,-8,-8.4,-9.1,-9.9,-10.4,-10.8,-11.1,-11.1,-11.1,-11.4,-11.8,-12.2,-12.9,-13.6,-14.4,-15.1,-8.1,-8.1,-8.3,-8.8,-9.4,-9.8,-10.2,-10.5,-10.6,-10.8,-11,-11.2,-11.5,-12.3,-13.1,-13.9,-14.7]
  }
};

const design = {
  front: 3,
  tone: {
    wall: 'a4483a',
    wall2: '7d5a48',
    trim: 'ded8cb',
    roof: '6f6257',
    roof2: '6f6257',
    base: '8f8c84',
    glass: 'd8cfbc',
    door: '6b3026',
    metal: '4a4b46'
  },
  mat: {
    wall: 'wood_vertical',
    wall2: 'wood_vertical',
    roof: 'shingle_cedar',
    roof2: 'shingle_cedar',
    trim: 'plaster_lime',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [0.3,-0.5,7.7,7.4,1.5] },
      h: 0.95,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'base' }
    },
    {
      of: { rect: [0.3,-0.5,3.5,3.5,1.5] },
      y: 1,
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.75, lift: 0.24, color: '75685c', top: 0.85 }
    },
    {
      of: { rect: [0.3,-0.5,2.9949999999999997,2.9949999999999997,1.5] },
      y: 4.72,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.35, lift: 0.16, color: '6f6257', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.94,2.94,1.5] },
      y: 5.48,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.32, lift: 0.16, color: '75685c', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.885,2.885,1.5] },
      y: 6.24,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.29, lift: 0.16, color: '6f6257', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.8299999999999996,2.8299999999999996,1.5] },
      y: 7,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.26, lift: 0.16, color: '75685c', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.775,2.775,1.5] },
      y: 7.76,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.23, lift: 0.16, color: '6f6257', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.7199999999999998,2.7199999999999998,1.5] },
      y: 8.52,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.2, lift: 0.16, color: '75685c', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.665,2.665,1.5] },
      y: 9.28,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.17, lift: 0.16, color: '6f6257', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.61,2.61,1.5] },
      y: 10.04,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.14, lift: 0.16, color: '75685c', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.5549999999999997,2.5549999999999997,1.5] },
      y: 10.8,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.11, lift: 0.16, color: '6f6257', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.5,2.5,1.5] },
      y: 11.56,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.08, lift: 0.16, color: '75685c', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.445,2.445,1.5] },
      y: 12.32,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 25, over: 1.05, lift: 0.16, color: '6f6257', top: 0.62 }
    },
    {
      of: { rect: [0.3,-0.5,2.3899999999999997,2.3899999999999997,1.5] },
      y: 13.08,
      h: 0.42,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 30, over: 1.02, lift: 0.16, color: '75685c' }
    },
    {
      of: { rect: [33,-20.8,29,7.4,-3] },
      h: 4.4,
      floors: 1,
      face: {
        bay: 2.2,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        sillAt: 0.12,
        surround: 'none',
        lights: [3,3],
        glass: 'd8cfbc',
        frame: '7e3a30'
      },
      base: { h: 0.5, out: 0.2, color: '8f8c84' },
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'irimoya', pitch: 34, over: 1.3, lift: 0.35, gablet: 0.45, color: '6f6257' }
    },
    {
      of: { rect: [17.6,-33,6.4,18.6,3] },
      h: 4.2,
      floors: 1,
      face: {
        bay: 2.2,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        sillAt: 0.12,
        surround: 'none',
        lights: [3,3],
        glass: 'd8cfbc',
        frame: '7e3a30'
      },
      base: { h: 0.5, out: 0.2, color: '8f8c84' },
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'irimoya', pitch: 34, over: 1.3, lift: 0.35, gablet: 0.45, color: '6f6257' }
    },
    {
      of: { rect: [44.4,-34,6.6,20,6] },
      h: 4.2,
      floors: 1,
      face: {
        bay: 2.2,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        sillAt: 0.12,
        surround: 'none',
        lights: [3,3],
        glass: 'd8cfbc',
        frame: '7e3a30'
      },
      base: { h: 0.5, out: 0.2, color: '8f8c84' },
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'irimoya', pitch: 34, over: 1.3, lift: 0.35, gablet: 0.45, color: '6f6257' }
    },
    {
      of: { rect: [37.4,-44.4,14.5,7.4,-2] },
      h: 5.2,
      floors: 1,
      face: {
        bay: 2.2,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        sillAt: 0.12,
        surround: 'none',
        lights: [3,3],
        glass: 'd8cfbc',
        frame: '7e3a30'
      },
      base: { h: 1.2, out: 0.5, color: '8f8c84' },
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'irimoya', pitch: 38, over: 1.8, lift: 0.35, gablet: 0.45, color: '6f6257' }
    },
    {
      of: { rect: [15.6,-26.6,5.4,8.6,3] },
      h: 3.8,
      floors: 1,
      face: {
        bay: 2.2,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        sillAt: 0.12,
        surround: 'none',
        lights: [3,3],
        glass: 'd8cfbc',
        frame: '7e3a30'
      },
      base: { h: 0.5, out: 0.2, color: '8f8c84' },
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'flared', pitch: 34, over: 0.7, lift: 0.35, gablet: 0.45, color: '6f6257', top: 0.7 }
    },
    {
      of: { rect: [15.6,-26.6,4.8,8,3] },
      y: 4.4,
      h: 2.9,
      floors: 1,
      face: {
        bay: 2.2,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        sillAt: 0.12,
        surround: 'none',
        lights: [3,3],
        glass: 'd8cfbc',
        frame: '7e3a30'
      },
      base: false,
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'irimoya', pitch: 36, over: 1.7, lift: 0.35, gablet: 0.45, color: '6f6257' }
    },
    {
      of: { rect: [-25.5,7.4,15.2,14,0] },
      h: 4.4,
      floors: 1,
      face: {
        bay: 2.2,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        sillAt: 0.12,
        surround: 'none',
        lights: [3,3],
        glass: 'd8cfbc',
        frame: '7e3a30'
      },
      base: { h: 0.5, out: 0.2, color: '8f8c84' },
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'irimoya', pitch: 33, over: 1.5, lift: 0.35, gablet: 0.45, color: '6f6257' },
      slot: 'wall2'
    },
    {
      of: { rect: [-8,7.4,5.4,18.4,0] },
      h: 3.2,
      floors: 1,
      face: {
        bay: 2.2,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        sillAt: 0.12,
        surround: 'none',
        lights: [3,3],
        glass: 'd8cfbc',
        frame: '7e3a30'
      },
      base: { h: 0.5, out: 0.2, color: '8f8c84' },
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'irimoya', pitch: 34, over: 0.8, lift: 0.35, gablet: 0.45, color: '6f6257' },
      slot: 'wall2'
    },
    {
      of: { rect: [-27.2,-22,9.6,11,-4] },
      h: 4.6,
      floors: 1,
      face: {
        bay: 2.2,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        sillAt: 0.12,
        surround: 'none',
        lights: [3,3],
        glass: 'd8cfbc',
        frame: '7e3a30'
      },
      base: { h: 0.5, out: 0.2, color: '8f8c84' },
      courses: false,
      cornice: 'none',
      roof: { trim: '8a4a3c', type: 'irimoya', pitch: 36, over: 1.5, lift: 0.35, gablet: 0.45, color: '6f6257' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0.3,-0.5],
      slot: 'roof2',
      color: '5b5a52',
      layers: [[14.55,0.55],[14.9,0.5],[15,0.16],[17.4,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0.3,-0.5],
      slot: 'roof2',
      color: '6a685e',
      layers: [[15.2,0.12],[15.28,0.42],[15.36,0.42],[15.44,0.12],[15.54,0.12],[15.62,0.38],[15.7,0.38],[15.78,0.12],[15.879999999999999,0.12],[15.959999999999999,0.33999999999999997],[16.04,0.33999999999999997],[16.12,0.12],[16.22,0.12],[16.3,0.3],[16.38,0.3],[16.46,0.12],[16.56,0.12],[16.64,0.26],[16.72,0.26],[16.8,0.12]]
    },
    {
      t: 'sheet',
      slot: 'door',
      color: '6b3026',
      faces: [[[-0.32,1.05,1.34],[0.92,1.05,1.34],[0.92,3.1,1.34],[-0.32,3.1,1.34]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ded8cb',
      faces: [
        [[-1.2,1.5,1.34],[-0.5,1.5,1.34],[-0.5,2.9,1.34],[-1.2,2.9,1.34]],
        [[1.1,1.5,1.34],[1.8,1.5,1.34],[1.8,2.9,1.34],[1.1,2.9,1.34]]
      ]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'b04e3e',
      at: [[-1.42,0.95,1.35,0.24,2.9,0.24],[-0.4,0.95,1.35,0.24,2.9,0.24],[1,0.95,1.35,0.24,2.9,0.24],[2.02,0.95,1.35,0.24,2.9,0.24]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: 'b04e3e',
      faces: [
        [[-1.5,3.15,1.39],[2.1,3.15,1.39],[2.1,3.35,1.39],[-1.5,3.35,1.39]],
        [[-1.5,1,1.39],[2.1,1,1.39],[2.1,1.2,1.39],[-1.5,1.2,1.39]]
      ]
    },
    {
      t: 'sheet',
      slot: 'door',
      color: '6b3026',
      faces: [[[-1.54,1.05,-1.12],[-1.54,1.05,0.12],[-1.54,3.1,0.12],[-1.54,3.1,-1.12]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ded8cb',
      faces: [
        [[-1.54,1.5,-2],[-1.54,1.5,-1.3],[-1.54,2.9,-1.3],[-1.54,2.9,-2]],
        [[-1.54,1.5,0.3],[-1.54,1.5,1],[-1.54,2.9,1],[-1.54,2.9,0.3]]
      ]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'b04e3e',
      at: [[-1.55,0.95,-2.22,0.24,2.9,0.24],[-1.55,0.95,-1.2,0.24,2.9,0.24],[-1.55,0.95,0.2,0.24,2.9,0.24],[-1.55,0.95,1.22,0.24,2.9,0.24]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: 'b04e3e',
      faces: [
        [[-1.59,3.15,-2.3],[-1.59,3.15,1.3],[-1.59,3.35,1.3],[-1.59,3.35,-2.3]],
        [[-1.59,1,-2.3],[-1.59,1,1.3],[-1.59,1.2,1.3],[-1.59,1.2,-2.3]]
      ]
    },
    {
      t: 'sheet',
      slot: 'door',
      color: '6b3026',
      faces: [[[0.92,1.05,-2.34],[-0.32,1.05,-2.34],[-0.32,3.1,-2.34],[0.92,3.1,-2.34]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ded8cb',
      faces: [
        [[1.8,1.5,-2.34],[1.1,1.5,-2.34],[1.1,2.9,-2.34],[1.8,2.9,-2.34]],
        [[-0.5,1.5,-2.34],[-1.2,1.5,-2.34],[-1.2,2.9,-2.34],[-0.5,2.9,-2.34]]
      ]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'b04e3e',
      at: [[2.02,0.95,-2.35,0.24,2.9,0.24],[1,0.95,-2.35,0.24,2.9,0.24],[-0.4,0.95,-2.35,0.24,2.9,0.24],[-1.42,0.95,-2.35,0.24,2.9,0.24]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: 'b04e3e',
      faces: [
        [[2.1,3.15,-2.39],[-1.5,3.15,-2.39],[-1.5,3.35,-2.39],[2.1,3.35,-2.39]],
        [[2.1,1,-2.39],[-1.5,1,-2.39],[-1.5,1.2,-2.39],[2.1,1.2,-2.39]]
      ]
    },
    {
      t: 'sheet',
      slot: 'door',
      color: '6b3026',
      faces: [[[2.14,1.05,0.12],[2.14,1.05,-1.12],[2.14,3.1,-1.12],[2.14,3.1,0.12]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ded8cb',
      faces: [
        [[2.14,1.5,1],[2.14,1.5,0.3],[2.14,2.9,0.3],[2.14,2.9,1]],
        [[2.14,1.5,-1.3],[2.14,1.5,-2],[2.14,2.9,-2],[2.14,2.9,-1.3]]
      ]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'b04e3e',
      at: [[2.15,0.95,1.22,0.24,2.9,0.24],[2.15,0.95,0.2,0.24,2.9,0.24],[2.15,0.95,-1.2,0.24,2.9,0.24],[2.15,0.95,-2.22,0.24,2.9,0.24]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'wall',
      color: 'b04e3e',
      faces: [
        [[2.19,3.15,1.3],[2.19,3.15,-2.3],[2.19,3.35,-2.3],[2.19,3.35,1.3]],
        [[2.19,1,1.3],[2.19,1,-2.3],[2.19,1.2,-2.3],[2.19,1.2,1.3]]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'base',
      at: [[0.3,0,3.6,2.6,0.72,0.8],[0.3,0,3.95,2.6,0.48,0.8],[0.3,0,4.3,2.6,0.24,0.8]]
    },
    { near: 1, t: 'box', at: [32.8,-0.2,-16.1], size: [30.5,0.3,2], slot: 'wall', color: 'a4483a', deg: -3 },
    {
      near: 1,
      t: 'rods',
      color: 'b04e3e',
      lines: [[[17.7,0.75,-14.4],[48,0.75,-16],0.07],[[17.7,1.2,-14.4],[48,1.2,-16],0.07]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      color: 'a4483a',
      at: [[18.2,-6,-14.7,0.35,7.2,0.35],[21.15,-6,-14.854999999999999,0.35,7.2,0.35],[24.1,-6,-15.01,0.35,7.2,0.35],[27.05,-6,-15.165,0.35,7.2,0.35],[30,-6,-15.319999999999999,0.35,7.2,0.35],[32.95,-6,-15.475,0.35,7.2,0.35],[35.900000000000006,-6,-15.629999999999999,0.35,7.2,0.35],[38.85,-6,-15.785,0.35,7.2,0.35],[41.8,-6,-15.94,0.35,7.2,0.35],[44.75,-6,-16.095,0.35,7.2,0.35],[47.7,-6,-16.25,0.35,7.2,0.35]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'roof2',
      color: '4a4b46',
      at: [[19.5,2.7,-14.9,0.34,0.5,0.34],[21.95,2.7,-15.030000000000001,0.34,0.5,0.34],[24.4,2.7,-15.16,0.34,0.5,0.34],[26.85,2.7,-15.290000000000001,0.34,0.5,0.34],[29.3,2.7,-15.42,0.34,0.5,0.34],[31.75,2.7,-15.55,0.34,0.5,0.34],[34.2,2.7,-15.68,0.34,0.5,0.34],[36.650000000000006,2.7,-15.81,0.34,0.5,0.34],[39.1,2.7,-15.940000000000001,0.34,0.5,0.34],[41.55,2.7,-16.07,0.34,0.5,0.34],[44,2.7,-16.2,0.34,0.5,0.34],[46.45,2.7,-16.330000000000002,0.34,0.5,0.34]]
    },
    { near: 1, t: 'gable', mass: 17, edge: 0, w: 5.5, h: 0.6, rise: 2.8, out: 1.5, color: '6f6257' },
    { t: 'torii', at: [14.6,50], deg: 0, w: 4.6, h: 5.4, r: 0.24, color: 'b8432f', top: '3a3532', style: 'myojin' },
    { near: 1, t: 'prism', of: { rect: [14.5,47.4,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [14.4,45.35,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [14.3,43.3,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [14.2,41.25,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [14.1,39.2,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [14,37.15,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [13.9,35.1,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [13.8,33.05,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [13.7,31,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [13.6,28.95,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [13.5,26.9,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [13.4,24.85,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [13.3,22.8,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [13.2,20.75,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [13.1,18.7,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [13,16.65,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [12.9,14.6,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [12.8,12.55,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [12.7,10.5,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [12.6,8.45,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [12.5,6.4,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [12.4,4.35,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [12.3,2.3,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [12.2,0.25,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [12.1,-1.8,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [12,-3.85,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [11.9,-5.9,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [11.8,-7.95,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    { near: 1, t: 'prism', of: { rect: [11.7,-10,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '8b887f' },
    { near: 1, t: 'prism', of: { rect: [11.6,-12.05,4,2.3,0] }, y: 0, h: 0.4, slot: 'base', color: '9a978e' },
    {
      near: 2,
      t: 'turned',
      at: [11,44],
      n: 6,
      slot: 'base',
      color: '84827a',
      layers: [[0,0.55],[0.3,0.55],[0.4,0.22],[1.5,0.2],[1.6,0.5],[2.2,0.45],[2.25,0.75],[2.7,0.1]]
    },
    {
      near: 2,
      t: 'turned',
      at: [17.8,44],
      n: 6,
      slot: 'base',
      color: '84827a',
      layers: [[0,0.55],[0.3,0.55],[0.4,0.22],[1.5,0.2],[1.6,0.5],[2.2,0.45],[2.25,0.75],[2.7,0.1]]
    },
    {
      near: 2,
      t: 'turned',
      at: [10.6,30],
      n: 6,
      slot: 'base',
      color: '84827a',
      layers: [[0,0.55],[0.3,0.55],[0.4,0.22],[1.5,0.2],[1.6,0.5],[2.2,0.45],[2.25,0.75],[2.7,0.1]]
    },
    {
      near: 2,
      t: 'turned',
      at: [17,30],
      n: 6,
      slot: 'base',
      color: '84827a',
      layers: [[0,0.55],[0.3,0.55],[0.4,0.22],[1.5,0.2],[1.6,0.5],[2.2,0.45],[2.25,0.75],[2.7,0.1]]
    }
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

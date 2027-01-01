// Sun Moon Lake Wen Wu Temple: Wen Wu Temple above Sun Moon Lake, rebuilt in 1969 in the northern palace style: three halls behind each other up the slope with orange glazed double roofs, red walls and columns and white balustrades, bell and drum towers beside the front hall, a wide stair down to the road, a grey stone gate of five openings and two giant red lions on white balls. The gate, the lions and the pavilions are not mapped; they stand on the mapped path and are estimates.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sun_moon_lake_wen_wu_temple',
  title: 'Sun Moon Lake Wen Wu Temple',
  anchor: [120.9276602,23.8699569],
  heading: 239,
  description: 'Wen Wu Temple above Sun Moon Lake, rebuilt in 1969 in the northern palace style: three halls behind each other up the slope with orange glazed double roofs, red walls and columns and white balustrades, bell and drum towers beside the front hall, a wide stair down to the road, a grey stone gate of five openings and two giant red lions on white balls. The gate, the lions and the pavilions are not mapped; they stand on the mapped path and are estimates.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -35.2,
    z: -72.1,
    step: 6,
    nx: 14,
    h: [-22.7,-20.5,-18.5,-16.8,-15.8,-15.4,-15.1,-14.8,-14.8,-15,-15.2,-15.4,-15.5,-15.3,-20.9,-18.7,-16.6,-14.7,-14.2,-13.7,-13.4,-13.4,-13.5,-13.6,-13.8,-14,-14.2,-14.2,-19,-16.8,-14.6,-13.3,-12.5,-12,-11.8,-12,-12.2,-12.2,-12.4,-12.7,-12.9,-13.3,-17,-14.7,-12.9,-11.9,-11,-10.3,-10.4,-10.7,-10.9,-11.1,-11.4,-11.6,-11.8,-12.4,-14.7,-12.6,-11.3,-10.3,-9.4,-9.1,-9.2,-9.5,-9.8,-10.1,-10.3,-10.5,-11,-11.5,-12.6,-11,-9.9,-8.7,-7.8,-7.8,-7.9,-8.2,-8.5,-9,-9.3,-9.6,-10.1,-10.6,-10.7,-9.5,-8.4,-7.3,-6.8,-6.6,-6.5,-6.8,-7.2,-7.6,-8.1,-8.8,-9.3,-9.8,-9.2,-8.1,-6.9,-6.1,-5.9,-5.6,-5.4,-5.4,-5.8,-6.2,-6.8,-7.5,-8.3,-8.9,-7.7,-6.6,-5.4,-5.2,-4.9,-4.7,-4.5,-4.5,-4.6,-4.9,-5.6,-6.3,-7.1,-7.7,-6.2,-5.1,-4.4,-4.1,-3.9,-3.8,-3.6,-3.5,-3.6,-3.9,-4.4,-5.1,-5.7,-6.2,-4.6,-3.7,-3.2,-2.9,-2.6,-2.6,-2.5,-2.4,-2.5,-2.9,-3.4,-3.9,-4.1,-4.4,-2.8,-2.3,-2,-1.6,-1.4,-1.3,-1.3,-1.2,-1.4,-1.7,-2.2,-2.5,-2.6,-2.7,-1.3,-0.9,-0.6,-0.2,-0.1,-0.1,0,-0.1,-0.4,-0.6,-0.8,-0.9,-1.1,-1.2,0.1,0.5,0.8,1,1.1,1.2,1.2,0.9,0.7,0.5,0.5,0.5,0.5,0.2,1.4,1.8,2.2,2.3,2.4,2.4,2.3,2,1.7,1.6,1.7,1.8,1.8,1.6,2.6,2.9,3.2,3.5,3.6,3.6,3.5,3.3,2.9,2.8,2.9,3,2.9,2.6,3.7,4,4.4,4.7,4.9,4.9,4.9,4.7,4.4,4.3,4.2,4.2,4,3.7,4.7,5.2,5.6,5.9,6.1,6.1,6.2,6.2,5.8,5.6,5.4,5.3,5,4.7,5.8,6.3,6.8,7.2,7.3,7.3,7.4,7.3,7,6.7,6.6,6.5,6.3,6,6.9,7.4,7.9,8.2,8.4,8.5,8.5,8.3,8.1,7.8,7.8,7.8,7.6,7.6]
  }
};

const design = {
  front: 2,
  tone: {
    wall: 'a23a30',
    wall2: '6c7672',
    trim: 'e2dfd8',
    roof: 'c67c30',
    roof2: 'c67c30',
    base: 'a9a49a',
    glass: '4a2f2a',
    door: '5a2a24',
    gold: 'b98a3e'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stone_granite',
    roof: 'tile_glazed',
    roof2: 'tile_glazed',
    trim: 'stone_marble',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [-1,-28.2,27,12.4,0] },
      h: 6.8,
      floors: 1,
      face: {
        bay: 4,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        sillAt: 0.08,
        surround: 'none',
        lights: [4,3],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: { h: 1.2, out: 0.9, color: 'a9a49a' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 30, over: 1.9, lift: 0.8, color: 'c67c30', top: 1.9 }
    },
    {
      of: { rect: [-1,-28.2,22.4,8.2,0] },
      y: 7.7,
      h: 3.2,
      floors: 1,
      face: {
        bay: 3,
        w: 1.9,
        h: 0.5,
        head: 'flat',
        sillAt: 0.2,
        surround: 'none',
        lights: [3,2],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.9, lift: 0.8, color: 'c67c30', gablet: 0.42 }
    },
    {
      of: { rect: [-1,-27.6,47,9,0] },
      y: 0.02,
      h: 5.4,
      floors: 1,
      face: {
        bay: 4,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        sillAt: 0.08,
        surround: 'none',
        lights: [4,3],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: { h: 1.2, out: 0.9, color: 'a9a49a' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 26, over: 1.1, lift: 0.8, color: 'c67c30' }
    },
    {
      of: { rect: [-21.6,-28,7.6,7.6,0] },
      y: 0.02,
      h: 6.6,
      floors: 1,
      face: {
        bay: 4,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        sillAt: 0.08,
        surround: 'none',
        lights: [4,3],
        glass: '4a2f2a',
        frame: 'b98a3e',
        n: 1
      },
      base: { h: 1.2, out: 0.9, color: 'a9a49a' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 30, over: 1.3, lift: 0.8, color: 'c67c30', top: 1.5 }
    },
    {
      of: { rect: [-21.6,-28,5.6,5.6,0] },
      y: 7.4,
      h: 3,
      floors: 1,
      face: {
        bay: 3,
        w: 1.9,
        h: 0.5,
        head: 'flat',
        sillAt: 0.2,
        surround: 'none',
        lights: [3,2],
        glass: '4a2f2a',
        frame: 'b98a3e',
        n: 1
      },
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 30, over: 1.3, lift: 0.8, color: 'c67c30', top: 1.4 }
    },
    {
      of: { rect: [-21.6,-28,4,4,0] },
      y: 11.2,
      h: 1.9,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 38, over: 1.4, lift: 0.8, color: 'c67c30' }
    },
    {
      of: { rect: [19.6,-28.4,7.6,7.6,0] },
      y: 0.02,
      h: 6.6,
      floors: 1,
      face: {
        bay: 4,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        sillAt: 0.08,
        surround: 'none',
        lights: [4,3],
        glass: '4a2f2a',
        frame: 'b98a3e',
        n: 1
      },
      base: { h: 1.2, out: 0.9, color: 'a9a49a' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 30, over: 1.3, lift: 0.8, color: 'c67c30', top: 1.5 }
    },
    {
      of: { rect: [19.6,-28.4,5.6,5.6,0] },
      y: 7.4,
      h: 3,
      floors: 1,
      face: {
        bay: 3,
        w: 1.9,
        h: 0.5,
        head: 'flat',
        sillAt: 0.2,
        surround: 'none',
        lights: [3,2],
        glass: '4a2f2a',
        frame: 'b98a3e',
        n: 1
      },
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 30, over: 1.3, lift: 0.8, color: 'c67c30', top: 1.4 }
    },
    {
      of: { rect: [19.6,-28.4,4,4,0] },
      y: 11.2,
      h: 1.9,
      floors: 1,
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 38, over: 1.4, lift: 0.8, color: 'c67c30' }
    },
    {
      of: { rect: [-2.9,0.7,30,18.8,-1.4] },
      h: 8,
      floors: 1,
      face: {
        bay: 4,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        sillAt: 0.08,
        surround: 'none',
        lights: [4,3],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: { h: 1.2, out: 0.9, color: 'a9a49a' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 30, over: 1.9, lift: 0.8, color: 'c67c30', top: 1.9 }
    },
    {
      of: { rect: [-2.9,0.7,25.4,14.600000000000001,-1.4] },
      y: 8.9,
      h: 3.6,
      floors: 1,
      face: {
        bay: 3,
        w: 1.9,
        h: 0.5,
        head: 'flat',
        sillAt: 0.2,
        surround: 'none',
        lights: [3,2],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.9, lift: 0.8, color: 'c67c30', gablet: 0.42 }
    },
    {
      of: { rect: [0.4,27.6,34,12.6,-2.4] },
      h: 8,
      floors: 1,
      face: {
        bay: 4,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        sillAt: 0.08,
        surround: 'none',
        lights: [4,3],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: { h: 1.2, out: 0.9, color: 'a9a49a' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 30, over: 1.9, lift: 0.8, color: 'c67c30', top: 1.9 }
    },
    {
      of: { rect: [0.4,27.6,29.4,8.399999999999999,-2.4] },
      y: 8.9,
      h: 3.8,
      floors: 1,
      face: {
        bay: 3,
        w: 1.9,
        h: 0.5,
        head: 'flat',
        sillAt: 0.2,
        surround: 'none',
        lights: [3,2],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.9, lift: 0.8, color: 'c67c30', gablet: 0.42 }
    },
    {
      of: { rect: [0.4,28,48.6,9.6,-2.4] },
      y: 0.02,
      h: 6.2,
      floors: 1,
      face: {
        bay: 4,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        sillAt: 0.08,
        surround: 'none',
        lights: [4,3],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: { h: 1.2, out: 0.9, color: 'a9a49a' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 26, over: 1.2, lift: 0.8, color: 'c67c30' }
    },
    {
      of: { rect: [31.8,1.1,8.5,20.2,0] },
      h: 5.6,
      floors: 1,
      face: {
        bay: 4,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        sillAt: 0.08,
        surround: 'none',
        lights: [4,3],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: { h: 1.2, out: 0.9, color: 'a9a49a' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 28, over: 1, lift: 0.8, color: 'c67c30' }
    },
    {
      of: { rect: [31.9,-28.2,9.8,11.4,0] },
      h: 5.2,
      floors: 1,
      face: {
        bay: 4,
        w: 2.4,
        h: 0.62,
        head: 'flat',
        sillAt: 0.08,
        surround: 'none',
        lights: [4,3],
        glass: '4a2f2a',
        frame: 'b98a3e'
      },
      base: { h: 1.2, out: 0.9, color: 'a9a49a' },
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 28, over: 0.9, lift: 0.8, color: 'c67c30' }
    },
    {
      of: { rect: [-1,-66,8.8,1.7,0] },
      y: 9.8,
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      color: '6c7672',
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.3, lift: 0.7, color: 'c67c30' }
    },
    {
      of: { rect: [-8.6,-66,6.6,1.7,0] },
      y: 9.8,
      h: 2,
      floors: 1,
      slot: 'wall2',
      color: '6c7672',
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.3, lift: 0.7, color: 'c67c30' }
    },
    {
      of: { rect: [6.6,-66,6.6,1.7,0] },
      y: 9.8,
      h: 2,
      floors: 1,
      slot: 'wall2',
      color: '6c7672',
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.3, lift: 0.7, color: 'c67c30' }
    },
    {
      of: { rect: [-14.2,-66,4.8,1.7,0] },
      y: 8.2,
      h: 1.4,
      floors: 1,
      slot: 'wall2',
      color: '6c7672',
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.3, lift: 0.7, color: 'c67c30' }
    },
    {
      of: { rect: [12.2,-66,4.8,1.7,0] },
      y: 8.2,
      h: 1.4,
      floors: 1,
      slot: 'wall2',
      color: '6c7672',
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'flared', pitch: 34, over: 1.3, lift: 0.7, color: 'c67c30' }
    },
    {
      of: { rect: [-1,-66,31.4,1.5,0] },
      y: 7.4,
      h: 2.5,
      floors: 1,
      slot: 'wall2',
      color: '6c7672',
      face: 'blank',
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-1,-66,32,3,0] },
      y: 0.02,
      h: 0.35,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'base', color: 'a9a49a' }
    },
    { of: { rect: [-1,-28.4,52,15,0] }, y: 0.02, h: 0.5, hidden: true },
    { of: { rect: [-2.9,0.4,36,25,0] }, y: 0.02, h: 0.5, hidden: true },
    { of: { rect: [0.4,27,52,17,0] }, y: 0.02, h: 0.5, hidden: true }
  ],
  parts: [
    { t: 'prism', of: { rect: [-15.9,-66,1.7,2.1,0] }, y: 0, h: 8.6, slot: 'wall2', color: '6c7672' },
    { t: 'prism', of: { rect: [-9.6,-66,1.35,2.1,0] }, y: 0, h: 9.9, slot: 'wall2', color: '6c7672' },
    { t: 'prism', of: { rect: [-4.7,-66,1.35,2.1,0] }, y: 0, h: 9.9, slot: 'wall2', color: '6c7672' },
    { t: 'prism', of: { rect: [2.7,-66,1.35,2.1,0] }, y: 0, h: 9.9, slot: 'wall2', color: '6c7672' },
    { t: 'prism', of: { rect: [7.6,-66,1.35,2.1,0] }, y: 0, h: 9.9, slot: 'wall2', color: '6c7672' },
    { t: 'prism', of: { rect: [13.9,-66,1.7,2.1,0] }, y: 0, h: 8.6, slot: 'wall2', color: '6c7672' },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd9d4c6',
      faces: [[[1.6,10.6,-67],[-3.6,10.6,-67],[-3.6,12.4,-67],[1.6,12.4,-67]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd9d4c6',
      faces: [
        [[8.6,10.3,-66.91],[4.6,10.3,-66.91],[4.6,11.4,-66.91],[8.6,11.4,-66.91]],
        [[-6.6,10.3,-66.91],[-10.6,10.3,-66.91],[-10.6,11.4,-66.91],[-6.6,11.4,-66.91]]
      ]
    },
    { t: 'prism', of: { rect: [-1,-63.3,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    {
      near: 1,
      t: 'prism',
      of: { rect: [-1,-61.919999999999995,26,1.7,0] },
      y: 0,
      h: 0.42,
      slot: 'base',
      color: 'b0aa9f'
    },
    { t: 'prism', of: { rect: [-1,-60.54,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    { near: 1, t: 'prism', of: { rect: [-1,-59.16,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'b0aa9f' },
    { t: 'prism', of: { rect: [-1,-57.78,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    { near: 1, t: 'prism', of: { rect: [-1,-56.4,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'b0aa9f' },
    { t: 'prism', of: { rect: [-1,-55.019999999999996,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    { near: 1, t: 'prism', of: { rect: [-1,-53.64,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'b0aa9f' },
    { t: 'prism', of: { rect: [-1,-52.26,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    {
      near: 1,
      t: 'prism',
      of: { rect: [-1,-50.879999999999995,26,1.7,0] },
      y: 0,
      h: 0.42,
      slot: 'base',
      color: 'b0aa9f'
    },
    { t: 'prism', of: { rect: [-1,-49.5,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    { near: 1, t: 'prism', of: { rect: [-1,-48.12,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'b0aa9f' },
    { t: 'prism', of: { rect: [-1,-46.739999999999995,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    { near: 1, t: 'prism', of: { rect: [-1,-45.36,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'b0aa9f' },
    { t: 'prism', of: { rect: [-1,-43.98,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    {
      near: 1,
      t: 'prism',
      of: { rect: [-1,-42.599999999999994,26,1.7,0] },
      y: 0,
      h: 0.42,
      slot: 'base',
      color: 'b0aa9f'
    },
    { t: 'prism', of: { rect: [-1,-41.22,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    { near: 1, t: 'prism', of: { rect: [-1,-39.84,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'b0aa9f' },
    { t: 'prism', of: { rect: [-1,-38.46,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'a59f94' },
    { near: 1, t: 'prism', of: { rect: [-1,-37.08,26,1.7,0] }, y: 0, h: 0.42, slot: 'base', color: 'b0aa9f' },
    { t: 'wall', path: [[-14.6,-63.5],[-14.6,-36.6]], h: 1.15, thick: 0.35, color: 'e2dfd8', top: 'e2dfd8' },
    { t: 'wall', path: [[12.6,-63.5],[12.6,-36.6]], h: 1.15, thick: 0.35, color: 'e2dfd8', top: 'e2dfd8' },
    {
      near: 1,
      t: 'wall',
      path: [[-16.6,-66],[-29,-66.5],[-31,-48]],
      h: 1.2,
      thick: 0.35,
      color: 'e2dfd8',
      top: 'e2dfd8'
    },
    { near: 1, t: 'wall', path: [[14.6,-66],[27,-66.5],[29,-48]], h: 1.2, thick: 0.35, color: 'e2dfd8', top: 'e2dfd8' },
    {
      near: 1,
      t: 'turned',
      at: [-20,-61],
      slot: 'trim',
      color: 'e6e4de',
      layers: [[-0.2,1],[0.35,1.9],[1.4,2.6],[2.4,2.75],[3.6,2.4],[4.5,1.5],[4.9,0.2]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-20,-60.6],
      slot: 'wall',
      color: '96352f',
      layers: [[4.2,1],[5,2.2],[6.4,2.6],[7.6,2.1],[8.3,1],[8.6,0.1]]
    },
    { near: 1, t: 'boxes', slot: 'wall', color: '96352f', at: [[-20,6,-62.9,2.7,1.1,2],[-20,4.6,-62.6,2.3,0.6,1.6]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'efeee9',
      at: [[-20,5.3,-62.7,2.2,0.6,1.7],[-20.8,7.2,-62.9,0.6,0.6,0.5],[-19.2,7.2,-62.9,0.6,0.6,0.5]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: '7e2b27',
      at: [[-21.9,7.4,-61,0.7,1.2,0.8],[-18.1,7.4,-61,0.7,1.2,0.8],[-20,8.3,-60.4,1.4,0.8,1.6]]
    },
    {
      near: 1,
      t: 'rods',
      color: '96352f',
      lines: [
        [[-20,6,-60.2],[-20,3.8,-55.8],1.75],
        [[-20,3.8,-55.8],[-20,2.2,-53.4],1.55],
        [[-21,2.6,-54],[-21.2,0,-52.6],0.7],
        [[-19,2.6,-54],[-18.8,0,-52.6],0.7],
        [[-20,3.4,-53.4],[-20,6.6,-52.4],0.6],
        [[-21.6,5,-60],[-22.2,2.4,-60.8],0.6],
        [[-18.4,5,-60],[-17.8,2.4,-60.8],0.6]
      ]
    },
    {
      near: 1,
      t: 'turned',
      at: [18,-61],
      slot: 'trim',
      color: 'e6e4de',
      layers: [[-0.2,1],[0.35,1.9],[1.4,2.6],[2.4,2.75],[3.6,2.4],[4.5,1.5],[4.9,0.2]]
    },
    {
      near: 1,
      t: 'turned',
      at: [18,-60.6],
      slot: 'wall',
      color: '96352f',
      layers: [[4.2,1],[5,2.2],[6.4,2.6],[7.6,2.1],[8.3,1],[8.6,0.1]]
    },
    { near: 1, t: 'boxes', slot: 'wall', color: '96352f', at: [[18,6,-62.9,2.7,1.1,2],[18,4.6,-62.6,2.3,0.6,1.6]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'efeee9',
      at: [[18,5.3,-62.7,2.2,0.6,1.7],[17.2,7.2,-62.9,0.6,0.6,0.5],[18.8,7.2,-62.9,0.6,0.6,0.5]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: '7e2b27',
      at: [[16.1,7.4,-61,0.7,1.2,0.8],[19.9,7.4,-61,0.7,1.2,0.8],[18,8.3,-60.4,1.4,0.8,1.6]]
    },
    {
      near: 1,
      t: 'rods',
      color: '96352f',
      lines: [
        [[18,6,-60.2],[18,3.8,-55.8],1.75],
        [[18,3.8,-55.8],[18,2.2,-53.4],1.55],
        [[17,2.6,-54],[16.8,0,-52.6],0.7],
        [[19,2.6,-54],[19.2,0,-52.6],0.7],
        [[18,3.4,-53.4],[18,6.6,-52.4],0.6],
        [[16.4,5,-60],[15.8,2.4,-60.8],0.6],
        [[19.6,5,-60],[20.2,2.4,-60.8],0.6]
      ]
    },
    {
      near: 1,
      t: 'turned',
      at: [-27,-56],
      n: 6,
      slot: 'roof',
      color: 'c67c30',
      layers: [[3.7,3.4],[3.95,3.3],[4.6,2],[5.9,0.5],[6.5,0.45],[7,0.05]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      color: 'a23a30',
      at: [[-24.7,0,-56,0.42,3.8,0.42],[-25.85,0,-54.008,0.42,3.8,0.42],[-28.15,0,-54.008,0.42,3.8,0.42],[-29.3,0,-56,0.42,3.8,0.42],[-28.15,0,-57.992,0.42,3.8,0.42],[-25.85,0,-57.992,0.42,3.8,0.42]]
    },
    {
      near: 1,
      t: 'turned',
      at: [25,-56],
      n: 6,
      slot: 'roof',
      color: 'c67c30',
      layers: [[3.7,3.4],[3.95,3.3],[4.6,2],[5.9,0.5],[6.5,0.45],[7,0.05]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      color: 'a23a30',
      at: [[27.3,0,-56,0.42,3.8,0.42],[26.15,0,-54.008,0.42,3.8,0.42],[23.85,0,-54.008,0.42,3.8,0.42],[22.7,0,-56,0.42,3.8,0.42],[23.85,0,-57.992,0.42,3.8,0.42],[26.15,0,-57.992,0.42,3.8,0.42]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '8f8f8a',
      at: [[10.5,1.2,-35.5,0.62,5.4,0.62],[5.9,1.2,-35.5,0.62,5.4,0.62],[1.3,1.2,-35.5,0.62,5.4,0.62],[-3.3,1.2,-35.5,0.62,5.4,0.62],[-7.9,1.2,-35.5,0.62,5.4,0.62],[-12.5,1.2,-35.5,0.62,5.4,0.62]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a23a30',
      at: [[-16.3,1.2,-9.9,0.6,6.4,0.6],[-12.47,1.2,-9.9,0.6,6.4,0.6],[-8.64,1.2,-9.9,0.6,6.4,0.6],[-4.8100000000000005,1.2,-9.9,0.6,6.4,0.6],[-0.9800000000000004,1.2,-9.9,0.6,6.4,0.6],[2.849999999999998,1.2,-9.9,0.6,6.4,0.6],[6.68,1.2,-9.9,0.6,6.4,0.6],[10.510000000000002,1.2,-9.9,0.6,6.4,0.6]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a23a30',
      at: [[-14.2,1.2,20.3,0.6,6.4,0.6],[-10.03,1.2,20.3,0.6,6.4,0.6],[-5.859999999999999,1.2,20.3,0.6,6.4,0.6],[-1.6899999999999995,1.2,20.3,0.6,6.4,0.6],[2.4800000000000004,1.2,20.3,0.6,6.4,0.6],[6.650000000000002,1.2,20.3,0.6,6.4,0.6],[10.82,1.2,20.3,0.6,6.4,0.6],[14.989999999999998,1.2,20.3,0.6,6.4,0.6]],
      near: 1
    },
    { near: 1, t: 'bands', mass: 0, ys: [6.35], h: 0.55, out: 0.12, color: '4f6d68' },
    { near: 1, t: 'bands', mass: 9, ys: [7.5], h: 0.55, out: 0.12, color: '4f6d68' },
    { near: 1, t: 'bands', mass: 11, ys: [7.5], h: 0.55, out: 0.12, color: '4f6d68' },
    { near: 1, t: 'bands', mass: 1, ys: [0.35], h: 0.75, out: 0.5, color: 'e2dfd8' },
    { near: 1, t: 'bands', mass: 10, ys: [0.35], h: 0.75, out: 0.5, color: 'e2dfd8' },
    { near: 1, t: 'bands', mass: 12, ys: [0.35], h: 0.75, out: 0.5, color: 'e2dfd8' },
    { near: 1, t: 'bands', mass: 2, ys: [1.25], h: 0.8, out: 0.75, color: 'e2dfd8' },
    { near: 1, t: 'bands', mass: 13, ys: [1.25], h: 0.8, out: 0.75, color: 'e2dfd8' },
    { t: 'steps', near: 1, mass: 0, edge: 2, w: 14, h: 1.2 },
    { t: 'steps', near: 1, mass: 9, edge: 2, w: 12, h: 1.2 },
    { t: 'steps', near: 1, mass: 11, edge: 2, w: 12, h: 1.2 },
    {
      near: 2,
      t: 'boxes',
      slot: 'roof',
      color: 'a9652a',
      at: [[-9,14.600000000000001,-28.2,0.5,1.3,0.5],[7,14.600000000000001,-28.2,0.5,1.3,0.5]]
    },
    { near: 2, t: 'boxes', slot: 'roof', color: 'a9652a', at: [[-12.4,16.9,0.7,0.5,1.3,0.5],[6.6,16.9,0.7,0.5,1.3,0.5]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'roof',
      color: 'a9652a',
      at: [[-10.1,16.3,27.6,0.5,1.3,0.5],[10.9,16.3,27.6,0.5,1.3,0.5]]
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

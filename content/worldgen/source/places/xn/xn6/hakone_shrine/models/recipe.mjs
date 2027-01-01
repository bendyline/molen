// Hakone Shrine: The main hall of Hakone Shrine: vermilion timber walls on a stone platform with a red railed veranda, dark grey-green copper roofs with a front gable and a curved porch gable, stone steps, guardian lions and red lanterns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hakone_shrine',
  title: 'Hakone Shrine',
  anchor: [139.02563251,35.20408203],
  heading: 169.9920202,
  description: 'The main hall of Hakone Shrine: vermilion timber walls on a stone platform with a red railed veranda, dark grey-green copper roofs with a front gable and a curved porch gable, stone steps, guardian lions and red lanterns.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -10.8,
    z: -18.4,
    step: 6,
    nx: 5,
    h: [-0.2,-0.6,-1.1,-1.6,-2,0.2,-0.3,-0.8,-1.3,-1.7,0.4,0,-0.4,-0.8,-1.2,0.7,0.3,-0.1,-0.3,-0.5,1.2,0.8,0.5,0.3,0.2,1.7,1.4,1.2,1.1,1,2.3,2.1,2,1.8,1.7]
  }
};

const design = {
  front: 2,
  eastern: 'jp',
  tone: { wall: 'a02c22', trim: '8e261e', roof: '56655f', base: '8d8a80', glass: '2a1c18', door: '6e1c16', gold: 'b8924a' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_copper', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,11.8,17.6,0] },
      h: 1.5,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', color: '9a968c' }
    },
    {
      of: { rect: [0,-3.7,9.2,7.8,0] },
      y: 1.5,
      h: 3.7,
      floors: 1,
      face: { style: 'shoji', bay: 1.85, w: 1.35, h: 0.68, glass: '2a1c18', frame: '1f1a18', trim: '8e261e' },
      cornice: 'band',
      corniceColor: '2b2622',
      base: false,
      roof: {
        type: 'irimoya',
        rise: 3.9,
        over: 1.55,
        lift: 0.55,
        gablet: 0.55,
        dir: 0,
        gableColor: 'a02c22',
        color: '56655f',
        cap: '333d39',
        rafters: 'b03a2a',
        brackets: '8e2a20'
      }
    },
    {
      of: { rect: [0,1.4,4.8,3,0] },
      y: 1.5,
      h: 3,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.5, color: '56655f', gableColor: 'a02c22' }
    },
    {
      of: { rect: [0,5.4,7.4,6,0] },
      y: 1.5,
      h: 3.9,
      face: { style: 'shoji', bay: 2.2, w: 1.2, h: 0.45, frame: '1f1a18' },
      base: false,
      cornice: 'band',
      corniceColor: '2b2622',
      roof: {
        type: 'irimoya',
        rise: 3.3,
        over: 1.25,
        lift: 0.4,
        gablet: 0.6,
        dir: 90,
        gableColor: 'a02c22',
        color: '56655f',
        cap: '333d39',
        rafters: 'b03a2a',
        brackets: false
      }
    }
  ],
  parts: [
    {
      t: 'karahafu',
      mass: 1,
      edge: 2,
      w: 5.2,
      depth: 3.4,
      y: 3.25,
      rise: 0.95,
      posts: 2,
      post: 0.22,
      color: 'a02c22',
      trim: '2f3a35',
      wood: 'a02c22',
      fieldColor: '8e261e',
      crest: 'b8924a'
    },
    { t: 'gable', mass: 1, edge: 2, w: 4.2, rise: 2, out: 0.2 },
    { t: 'steps', at: [0,-8.8], deg: 180, w: 5.6, n: 7, h: 1.5, out: 3.2, color: '9a968c', slot: 'base' },
    {
      t: 'rods',
      near: 1,
      color: 'b53424',
      lines: [
        [[-5.4,2.35,-8.45],[-2.484,2.35,-8.45],0.07],
        [[-5.4,1.95,-8.45],[-2.484,1.95,-8.45],0.05],
        [[-5.4,1.5,-8.45],[-5.4,2.45,-8.45],0.07],
        [[-3.942,1.5,-8.45],[-3.942,2.45,-8.45],0.07],
        [[-2.484,1.5,-8.45],[-2.484,2.45,-8.45],0.07],
        [[2.484,2.35,-8.45],[5.4,2.35,-8.45],0.07],
        [[2.484,1.95,-8.45],[5.4,1.95,-8.45],0.05],
        [[2.484,1.5,-8.45],[2.484,2.45,-8.45],0.07],
        [[3.942,1.5,-8.45],[3.942,2.45,-8.45],0.07],
        [[5.4,1.5,-8.45],[5.4,2.45,-8.45],0.07],
        [[5.4,2.35,-8.45],[5.4,2.35,8.45],0.07],
        [[5.4,1.95,-8.45],[5.4,1.95,8.45],0.05],
        [[5.4,1.5,-8.45],[5.4,2.45,-8.45],0.07],
        [[5.4,1.5,-7.242857142857142],[5.4,2.45,-7.242857142857142],0.07],
        [[5.4,1.5,-6.035714285714285],[5.4,2.45,-6.035714285714285],0.07],
        [[5.4,1.5,-4.828571428571428],[5.4,2.45,-4.828571428571428],0.07],
        [[5.4,1.5,-3.621428571428571],[5.4,2.45,-3.621428571428571],0.07],
        [[5.4,1.5,-2.4142857142857137],[5.4,2.45,-2.4142857142857137],0.07],
        [[5.4,1.5,-1.2071428571428573],[5.4,2.45,-1.2071428571428573],0.07],
        [[5.4,1.5,0],[5.4,2.45,0],0.07],
        [[5.4,1.5,1.2071428571428573],[5.4,2.45,1.2071428571428573],0.07],
        [[5.4,1.5,2.4142857142857146],[5.4,2.45,2.4142857142857146],0.07],
        [[5.4,1.5,3.621428571428572],[5.4,2.45,3.621428571428572],0.07],
        [[5.4,1.5,4.828571428571427],[5.4,2.45,4.828571428571427],0.07],
        [[5.4,1.5,6.035714285714285],[5.4,2.45,6.035714285714285],0.07],
        [[5.4,1.5,7.242857142857142],[5.4,2.45,7.242857142857142],0.07],
        [[5.4,1.5,8.45],[5.4,2.45,8.45],0.07],
        [[5.4,2.35,8.45],[-5.4,2.35,8.45],0.07],
        [[5.4,1.95,8.45],[-5.4,1.95,8.45],0.05],
        [[5.4,1.5,8.45],[5.4,2.45,8.45],0.07],
        [[4.2,1.5,8.45],[4.2,2.45,8.45],0.07],
        [[3.0000000000000004,1.5,8.45],[3.0000000000000004,2.45,8.45],0.07],
        [[1.8000000000000003,1.5,8.45],[1.8000000000000003,2.45,8.45],0.07],
        [[0.6000000000000005,1.5,8.45],[0.6000000000000005,2.45,8.45],0.07],
        [[-0.6000000000000005,1.5,8.45],[-0.6000000000000005,2.45,8.45],0.07],
        [[-1.7999999999999998,1.5,8.45],[-1.7999999999999998,2.45,8.45],0.07],
        [[-3,1.5,8.45],[-3,2.45,8.45],0.07],
        [[-4.199999999999999,1.5,8.45],[-4.199999999999999,2.45,8.45],0.07],
        [[-5.4,1.5,8.45],[-5.4,2.45,8.45],0.07],
        [[-5.4,2.35,8.45],[-5.4,2.35,-8.45],0.07],
        [[-5.4,1.95,8.45],[-5.4,1.95,-8.45],0.05],
        [[-5.4,1.5,8.45],[-5.4,2.45,8.45],0.07],
        [[-5.4,1.5,7.242857142857142],[-5.4,2.45,7.242857142857142],0.07],
        [[-5.4,1.5,6.035714285714285],[-5.4,2.45,6.035714285714285],0.07],
        [[-5.4,1.5,4.828571428571428],[-5.4,2.45,4.828571428571428],0.07],
        [[-5.4,1.5,3.621428571428571],[-5.4,2.45,3.621428571428571],0.07],
        [[-5.4,1.5,2.4142857142857137],[-5.4,2.45,2.4142857142857137],0.07],
        [[-5.4,1.5,1.2071428571428573],[-5.4,2.45,1.2071428571428573],0.07],
        [[-5.4,1.5,0],[-5.4,2.45,0],0.07],
        [[-5.4,1.5,-1.2071428571428573],[-5.4,2.45,-1.2071428571428573],0.07],
        [[-5.4,1.5,-2.4142857142857146],[-5.4,2.45,-2.4142857142857146],0.07],
        [[-5.4,1.5,-3.621428571428572],[-5.4,2.45,-3.621428571428572],0.07],
        [[-5.4,1.5,-4.828571428571427],[-5.4,2.45,-4.828571428571427],0.07],
        [[-5.4,1.5,-6.035714285714285],[-5.4,2.45,-6.035714285714285],0.07],
        [[-5.4,1.5,-7.242857142857142],[-5.4,2.45,-7.242857142857142],0.07],
        [[-5.4,1.5,-8.45],[-5.4,2.45,-8.45],0.07]
      ]
    },
    { t: 'door', mass: 1, edge: 2, w: 3, h: 2.7, color: '241a16', surround: 'flat', lights: [4,3] },
    { t: 'box', at: [0,4.2,-7.72], size: [3.6,0.55,0.1], color: 'b8924a', slot: 'paint', near: 2 },
    { t: 'box', at: [0,3.95,-7.75], size: [4.6,0.16,0.14], color: 'e9e2cc', slot: 'paint', near: 2 },
    { t: 'box', at: [-3.9,1.9,-7.68], size: [0.9,1.5,0.08], color: 'e6dcc0', slot: 'paint', near: 2 },
    { t: 'box', at: [3.9,1.9,-7.68], size: [0.9,1.5,0.08], color: 'e6dcc0', slot: 'paint', near: 2 },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [-4.6,-11.2],
      deg: 0,
      h: 1.25,
      pedestal: [1.5,1.6],
      stone: '7e7b70',
      base: '6c695f',
      color: '5e5c52'
    },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'sit',
      at: [4.6,-11.2],
      deg: 0,
      h: 1.25,
      pedestal: [1.5,1.6],
      stone: '7e7b70',
      base: '6c695f',
      color: '5e5c52'
    },
    { t: 'rods', color: 'c23a26', lines: [[[-3.3,0,-12.4],[-3.3,1.7,-12.4],0.09]] },
    { t: 'box', at: [-3.3,1.7,-12.4], size: [0.55,0.6,0.55], color: 'c23a26', slot: 'paint' },
    { t: 'box', at: [-3.3,2.3,-12.4], size: [0.85,0.14,0.85], color: '2b2622', slot: 'paint' },
    { t: 'box', at: [-3.3,1.86,-12.4], size: [0.58,0.28,0.3], color: 'e8dcb8', slot: 'paint', near: 2 },
    { t: 'rods', color: 'c23a26', lines: [[[3.3,0,-12.4],[3.3,1.7,-12.4],0.09]] },
    { t: 'box', at: [3.3,1.7,-12.4], size: [0.55,0.6,0.55], color: 'c23a26', slot: 'paint' },
    { t: 'box', at: [3.3,2.3,-12.4], size: [0.85,0.14,0.85], color: '2b2622', slot: 'paint' },
    { t: 'box', at: [3.3,1.86,-12.4], size: [0.58,0.28,0.3], color: 'e8dcb8', slot: 'paint', near: 2 },
    { t: 'rods', color: 'c23a26', lines: [[[-6.4,0,-9.6],[-6.4,1.7,-9.6],0.09]] },
    { t: 'box', at: [-6.4,1.7,-9.6], size: [0.55,0.6,0.55], color: 'c23a26', slot: 'paint' },
    { t: 'box', at: [-6.4,2.3,-9.6], size: [0.85,0.14,0.85], color: '2b2622', slot: 'paint' },
    { t: 'box', at: [-6.4,1.86,-9.6], size: [0.58,0.28,0.3], color: 'e8dcb8', slot: 'paint', near: 2 },
    { t: 'rods', color: 'c23a26', lines: [[[6.4,0,-9.6],[6.4,1.7,-9.6],0.09]] },
    { t: 'box', at: [6.4,1.7,-9.6], size: [0.55,0.6,0.55], color: 'c23a26', slot: 'paint' },
    { t: 'box', at: [6.4,2.3,-9.6], size: [0.85,0.14,0.85], color: '2b2622', slot: 'paint' },
    { t: 'box', at: [6.4,1.86,-9.6], size: [0.58,0.28,0.3], color: 'e8dcb8', slot: 'paint', near: 2 },
    { t: 'box', at: [-3.6,9,-3.7], size: [0.5,0.45,0.6], color: 'b8924a', slot: 'paint', near: 2 },
    { t: 'box', at: [3.6,9,-3.7], size: [0.5,0.45,0.6], color: 'b8924a', slot: 'paint', near: 2 }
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

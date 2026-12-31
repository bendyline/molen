// Bullock Hotel: Three-storey rough pinkish-grey sandstone hotel of the 1890s with a row of arched storefronts, an iron balcony, a bracketed cornice with a round-headed attic and a gabled corner turret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bullock_hotel',
  title: 'Bullock Hotel',
  anchor: [-103.7289005,44.3776978],
  heading: 37.999,
  description: 'Three-storey rough pinkish-grey sandstone hotel of the 1890s with a row of arched storefronts, an iron balcony, a bracketed cornice with a round-headed attic and a gabled corner turret.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[20.32,8.31],[12.36,-8.49],[-20.12,-7.76],[-20.27,8.34]]}],
  parts: [],
  ground: {
    x: -25.4,
    z: -12.8,
    step: 6,
    nx: 10,
    h: [0.7,0.1,-0.3,-0.3,-0.1,0.5,1.6,2.7,3.8,5,1,0.4,-0.1,-0.2,0,0.3,1.2,2.3,3.4,4.5,1.3,0.8,0.3,-0.2,-0.1,0.3,0.8,1.9,3,4.1,1.6,1,0.5,0.1,-0.2,0.2,0.7,1.5,2.6,3.7,1.9,1.3,0.8,0.3,0,0,0.7,1.4,2.3,3.3,2.1,1.6,1,0.5,0.3,0.2,0.6,1.3,2.1,3]
  }
};

const design = {
  front: 2,
  tone: { wall: 'ad9684', trim: '4d4a3c', roof: '4a4c50', base: '96806e', glass: '2c333b', door: '5a2e24', gold: 'c9a548' },
  mat: { wall: 'stone_drywall', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [5,3.8,3.8],
      face: { style: 'victorian', bay: 3.1, w: 1.15, h: 0.62, head: 'flat', surround: 'lintel', trim: '7d6d60', frame: '3c2a24' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '4d5244',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'arcade', edge: 2, depth: 0.08, h: 4.7, bay: 2.3, n: 7, open: 4.2, w: 1.75, thick: 0.35, color: 'a28b78' },
    {
      t: 'arcade',
      edge: 1,
      depth: 0.08,
      h: 4.7,
      bay: 4,
      n: 4,
      open: 3.9,
      w: 1.5,
      thick: 0.3,
      color: 'a28b78',
      u0: 0.5,
      u1: 17
    },
    { t: 'balcony', edge: 2, u: 0.5, w: 12.5, depth: 1, y: 5.1 },
    { t: 'balcony', edge: 2, u: 0.5, w: 2.6, depth: 0.9, y: 8.9 },
    { t: 'relief', edge: 2, u: 0.5, y: 4.55, w: 6, h: 0.9, d: 1.15, color: '2f5a44' },
    { t: 'boxes', slot: 'wall', at: [[-18.3,12.4,-6.1,3.9,3.6,3.9,0]] },
    { t: 'boxes', slot: 'trim', color: '6d3a30', at: [[-18.3,15.9,-6.1,4.3,0.4,4.3,0]] },
    { t: 'prism', of: { rect: [-18.3,-6.1,4.2,2.2,0] }, y: 16.3, h: 0.01 },
    {
      t: 'sheet',
      slot: 'wall',
      color: '8b4a3c',
      faces: [
        [[-20.35,16.3,-8.15],[-20.35,16.3,-4.05],[-20.35,18.5,-6.1]],
        [[-16.25,16.3,-4.05],[-16.25,16.3,-8.15],[-16.25,18.5,-6.1]],
        [[-16.25,16.3,-8.15],[-20.35,16.3,-8.15],[-18.3,18.9,-8.15]],
        [[-20.35,16.3,-4.05],[-16.25,16.3,-4.05],[-18.3,18.5,-4.05]]
      ]
    },
    { t: 'turned', at: [-18.3,-6.1], slot: 'roof', color: '3f4a48', n: 4, deg: 45, layers: [[16.35,2.9],[21.6,0.05]] },
    { t: 'rods', color: '7a7a74', lines: [[[-18.3,21.4,-6.1],[-18.3,26,-6.1],0.07]] },
    { t: 'flag', at: [-18.3,21,-6.1], h: 5, color: 'b0443c' },
    { t: 'front', edge: 2, u: 0.74, shape: 'arch', w: 4.2, h: 1.3, y: 14, low: 1.5, thick: 0.6, finial: 'ball' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9a8a4a',
      at: [[-20.55,11.6,-4.6,0.3,0.55,0.35,0],[-20.55,11.6,-3.3,0.3,0.55,0.35,0],[-20.55,11.6,-1.9999999999999996,0.3,0.55,0.35,0],[-20.55,11.6,-0.6999999999999993,0.3,0.55,0.35,0],[-20.55,11.6,0.6000000000000005,0.3,0.55,0.35,0],[-20.55,11.6,1.9000000000000004,0.3,0.55,0.35,0],[-20.55,11.6,3.200000000000001,0.3,0.55,0.35,0],[-20.55,11.6,4.5,0.3,0.55,0.35,0],[-20.55,11.6,5.800000000000001,0.3,0.55,0.35,0]]
    },
    {
      t: 'sign',
      at: [-21.42,0.51],
      deg: 90,
      y: 4.68,
      h: 0.6,
      text: 'BULLOCK HOTEL',
      color: 'e6c768',
      w: 5.6,
      weight: 0.18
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

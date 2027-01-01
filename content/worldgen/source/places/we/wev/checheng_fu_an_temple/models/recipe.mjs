// Checheng Fu'an Temple: Large three-storey earth god temple: a central block and two corner towers under orange glazed roofs with gilded swept ridges, stone balconies on two levels and a broad red stair to the middle floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'checheng_fu_an_temple',
  title: 'Checheng Fu\'an Temple',
  anchor: [120.71083106,22.07095296],
  heading: -40.23635831,
  description: 'Large three-storey earth god temple: a central block and two corner towers under orange glazed roofs with gilded swept ridges, stone balconies on two levels and a broad red stair to the middle floor.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.5,
    z: -21,
    step: 6,
    nx: 9,
    h: [-0.1,0.4,0.5,0.5,0.5,0.5,0.5,0.5,0.5,-0.5,-0.1,0.4,0.5,0.5,0.5,0.5,0.5,0.5,-1,-0.6,-0.2,0.3,0.5,0.5,0.5,0.5,0.5,-1.5,-1.1,-0.7,-0.2,0.3,0.5,0.5,0.3,0.3,-1.8,-1.6,-1,-0.5,0,0.3,0.2,0.1,0,-2.1,-1.7,-1.2,-0.7,-0.3,-0.1,-0.1,-0.3,-0.3,-2.2,-1.7,-1.2,-0.8,-0.5,-0.4,-0.4,-0.5,-0.6,-2.2,-1.8,-1.3,-1,-0.7,-0.6,-0.6,-0.6,-0.6,-2.1,-1.8,-1.4,-1.2,-1,-0.8,-0.6,-0.6,-0.6]
  }
};

const design = {
  tone: { wall: '7e3830', trim: 'd8a63c', roof: 'b05a30', base: 'b8b2a4', glass: '2a1612', door: '3a1a12', wall2: 'c9c2b2' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed' },
  masses: [
    {
      of: { rect: [0,-4,36,24,-0.9] },
      h: 5.4,
      face: { style: 'shoji', bay: 3, w: 1.8 },
      base: { h: 0.5, out: 0.3 },
      cornice: 'band',
      roof: { type: 'flat' },
      slot: 'wall2'
    },
    {
      of: { rect: [0,-5,17,20,-0.9] },
      y: 5.4,
      h: 11,
      floors: 2,
      face: { style: 'shoji', bay: 2.4, w: 1.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'irimoya', pitch: 26, over: 1.8 }
    },
    {
      of: { rect: [-13,-4.6,8,13,-0.9] },
      y: 5.4,
      h: 11,
      floors: 2,
      face: { style: 'shoji', bay: 2.4, w: 1.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [13,-4.6,8,13,-0.9] },
      y: 5.4,
      h: 11,
      floors: 2,
      face: { style: 'shoji', bay: 2.4, w: 1.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-13,-4.6,6,9,-0.9] },
      y: 16.4,
      h: 2.8,
      face: { style: 'shoji', bay: 1.8, w: 1 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 1.7 }
    },
    {
      of: { rect: [13,-4.6,6,9,-0.9] },
      y: 16.4,
      h: 2.8,
      face: { style: 'shoji', bay: 1.8, w: 1 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 1.7 }
    },
    {
      of: { rect: [0,-5,12,14,-0.9] },
      y: 19.4,
      h: 1.8,
      face: { style: 'ribbon', h: 0.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 26, over: 1.8 }
    }
  ],
  parts: [
    { t: 'box', at: [0,5.4,5.9], size: [35,0.35,3.4], color: 'b8b2a4' },
    { t: 'box', near: 1, at: [0,5.75,7.45], size: [35,0.95,0.22], color: 'cfcabc' },
    { t: 'box', at: [0,10.9,5.9], size: [35,0.35,3.4], color: 'b8b2a4' },
    { t: 'box', near: 1, at: [0,11.25,7.45], size: [35,0.95,0.22], color: 'cfcabc' },
    { t: 'turned', near: 1, at: [-17,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    { t: 'turned', near: 1, at: [-13,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    { t: 'turned', near: 1, at: [-9,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    { t: 'turned', near: 1, at: [-5,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    { t: 'turned', near: 1, at: [-1.7,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    { t: 'turned', near: 1, at: [1.7,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    { t: 'turned', near: 1, at: [5,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    { t: 'turned', near: 1, at: [9,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    { t: 'turned', near: 1, at: [13,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    { t: 'turned', near: 1, at: [17,7.2], layers: [[0,0.3],[10.9,0.3]], n: 8, color: '8e2e24' },
    {
      t: 'sheet',
      faces: [[[-8.8,9.600000000000001,4.2],[8.8,9.600000000000001,4.2],[9.8,8.7,7.4],[-9.8,8.7,7.4]]],
      slot: 'roof'
    },
    {
      t: 'sheet',
      faces: [[[-8.8,15.100000000000001,4.6],[8.8,15.100000000000001,4.6],[9.8,14.2,7.8],[-9.8,14.2,7.8]]],
      slot: 'roof'
    },
    { t: 'box', at: [0,0,16.8], size: [20,0.45,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,16.05], size: [20,0.9,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,15.3], size: [20,1.35,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,14.55], size: [20,1.8,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,13.8], size: [20,2.25,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,13.05], size: [20,2.7,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,12.3], size: [20,3.15,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,11.55], size: [20,3.6,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,10.8], size: [20,4.05,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,10.05], size: [20,4.5,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,9.3], size: [20,4.95,0.8], color: '9a5a50' },
    { t: 'box', at: [0,0,8.55], size: [20,5.4,0.8], color: '9a5a50' },
    { t: 'box', near: 1, at: [0,2.9,12.6], size: [4.4,0.3,7.6], color: 'c4beb0' },
    { t: 'ridge', at: [0,-5], w: 12, y: 25.3, h: 0.6, tail: 2, color: 'd8a63c' },
    { t: 'ridge', at: [-13,-4.6], deg: 0, w: 6, y: 21.8, h: 0.5, tail: 1.6, color: 'd8a63c' },
    { t: 'ridge', at: [13,-4.6], deg: 0, w: 6, y: 21.8, h: 0.5, tail: 1.6, color: 'd8a63c' },
    { t: 'ridge', at: [0,7.4], w: 16, y: 9.4, h: 0.4, tail: 1.6, color: 'd8a63c' },
    { t: 'ridge', at: [0,7.8], w: 16, y: 14.9, h: 0.4, tail: 1.8, color: 'd8a63c' },
    { t: 'box', at: [0,22.2,2.2], size: [9,1.6,0.25], color: '3f7690' },
    {
      t: 'sculpt',
      at: [-3,-5],
      y: 25.8,
      h: 2.38,
      tall: 2.38,
      near: 1,
      shapes: [
        {
          limb: [[-1.9599999999999997,0.13999999999999999,0,0.11199999999999999],[-1.1199999999999999,0.77,0,0.238],[-0.13999999999999999,0.27999999999999997,0,0.27999999999999997],[0.7,0.84,0,0.308],[1.26,1.47,0,0.238],[1.89,1.3299999999999998,0,0.13999999999999999]],
          color: '3f8f6a'
        },
        { limb: [[1.1199999999999999,1.54,0,0.126],[0.77,2.2399999999999998,0,0.041999999999999996]], color: 'd9b23c' }
      ]
    },
    {
      t: 'sculpt',
      at: [3,-5],
      y: 25.8,
      h: 2.38,
      tall: 2.38,
      near: 1,
      shapes: [
        {
          limb: [[1.9599999999999997,0.13999999999999999,0,0.11199999999999999],[1.1199999999999999,0.77,0,0.238],[0.13999999999999999,0.27999999999999997,0,0.27999999999999997],[-0.7,0.84,0,0.308],[-1.26,1.47,0,0.238],[-1.89,1.3299999999999998,0,0.13999999999999999]],
          color: '3f8f6a'
        },
        { limb: [[-1.1199999999999999,1.54,0,0.126],[-0.77,2.2399999999999998,0,0.041999999999999996]], color: 'd9b23c' }
      ]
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

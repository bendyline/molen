// Olana: Olana: the hilltop house of the painter Frederic Church, built from 1870 in a Persian-inspired style of warm rubble stone with patterned bands of ocher and red brick. A tall tower with a steep patterned slate roof stands at one end, a slim bell tower in the middle and the studio wing with its small lookout tower at the other end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hudson_river_school_olana',
  title: 'Olana',
  anchor: [-73.82927415,42.21717131],
  heading: 38.92754359,
  description: 'Olana: the hilltop house of the painter Frederic Church, built from 1870 in a Persian-inspired style of warm rubble stone with patterned bands of ocher and red brick. A tall tower with a steep patterned slate roof stands at one end, a slim bell tower in the middle and the studio wing with its small lookout tower at the other end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.4,
    z: -18,
    step: 6,
    nx: 10,
    h: [-3.6,-2.9,-2.6,-2.5,-2.5,-2.8,-3,-3.3,-3.9,-4.3,-3.3,-2.3,-1.7,-1.6,-1.6,-1.8,-2.1,-2.3,-2.6,-3.1,-2.9,-2,-1,-0.6,-0.7,-1,-1.3,-1.5,-1.7,-2,-2.7,-1.7,-0.8,0.4,0,-0.4,-0.7,-0.9,-1.2,-1.3,-3.4,-1.6,-0.7,-0.1,0.5,0.1,-0.3,-0.7,-0.9,-1,-4.3,-2.6,-1.4,-0.8,-0.1,0.2,-0.4,-0.7,-0.9,-1.1,-5.7,-4.2,-2.7,-1.5,-1.2,-0.7,-0.7,-1,-1.3,-1.5,-7.4,-5.9,-4.4,-3.1,-2.5,-2,-1.6,-1.7,-1.9,-2]
  }
};

const design = {
  front: 3,
  tone: {
    wall: 'c99c6c',
    wall2: 'b9693f',
    trim: 'deb882',
    base: 'a08262',
    roof: 'b0ada6',
    roof2: '9a6a52',
    glass: '3d3a38',
    door: '5a3827',
    gold: 'd1a24a'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'brick',
    trim: 'stone_sandstone',
    base: 'stone_drywall',
    roof: 'metal_standing_seam',
    roof2: 'slate'
  },
  masses: [
    {
      of: { ring: [[-3.2,1.1],[-6,1.1],[-6,13.4],[20.2,13.4],[19.6,-8.3],[7.3,-7.8],[7.3,-13.1],[-3.3,-13]] },
      h: 11.6,
      floors: [6,5.6],
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'ogee',
        lights: [2,3],
        surround: 'arch',
        trim: 'deb882'
      },
      base: { h: 1, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.3,
      corniceColor: 'deb882',
      roof: { type: 'hip', pitch: 22, top: 2, over: 0.9 }
    },
    {
      of: { rect: [16.3,9.6,8.4,8.4,0] },
      y: 0.02,
      h: 17.6,
      floors: [6,6,5.6],
      face: {
        style: 'gothic',
        bay: 99,
        w: 1.1,
        h: 0.52,
        sillAt: 0.26,
        head: 'ogee',
        lights: [2,3],
        surround: 'arch',
        trim: 'deb882',
        n: 3,
        rows: { "0": { n: 1, w: 1.6 }, "1": null }
      },
      base: { h: 1, out: 0.24 },
      courses: [1,2],
      quoins: 'b9693f',
      cornice: 'corbel',
      corniceScale: 1.7,
      corniceColor: 'deb882',
      roof: { type: 'hip', slot: 'roof2', pitch: 69, top: 7.6, over: 0.7 }
    },
    {
      of: { rect: [-0.8,3,3.5,3.5,0] },
      y: 11.4,
      h: 7.6,
      floors: [4,3.6],
      slot: 'wall2',
      face: {
        style: 'gothic',
        bay: 99,
        w: 1.3,
        h: 0.72,
        sillAt: 0.14,
        head: 'ogee',
        lights: [1,1],
        surround: 'arch',
        trim: 'deb882',
        n: 1,
        rows: { "0": { w: 0.8, h: 0.5 } }
      },
      courses: [1],
      quoins: 'deb882',
      cornice: 'corbel',
      corniceColor: 'deb882',
      roof: { type: 'pyramid', slot: 'roof2', rise: 4.4, over: 0.4 }
    },
    {
      of: { ring: [[-13.9,13.2],[-6,13.2],[-6,-1.7],[-13.9,-1.7]] },
      h: 7.7,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 1.7,
        w: 0.95,
        h: 0.62,
        sillAt: 0.26,
        head: 'ogee',
        lights: [1,2],
        surround: 'flat',
        trim: 'deb882'
      },
      base: { h: 1.6, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'deb882',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: {
        ring: [[-13.8,-1.6],[-15.7,0.1],[-19.1,0.8],[-19.9,2.3],[-19.9,3.8],[-18.6,5.3],[-16.6,5.7],[-16.4,9.5],[-13.8,9.4]]
      },
      h: 6.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3,
        w: 1,
        h: 0.6,
        sillAt: 0.22,
        head: 'ogee',
        lights: [2,3],
        surround: 'arch',
        trim: 'deb882'
      },
      cornice: 'corbel',
      corniceColor: 'deb882',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-13.2,6,6.6,6.6,0] },
      y: 0.02,
      h: 12.7,
      floors: [7.8,4.9],
      face: {
        style: 'gothic',
        bay: 99,
        w: 0.75,
        h: 0.54,
        sillAt: 0.24,
        head: 'ogee',
        lights: [1,1],
        surround: 'arch',
        trim: 'deb882',
        n: 4,
        rows: { "0": { n: 1, w: 2, h: 0.5, lights: [2,3] } }
      },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'deb882',
      roof: { type: 'pyramid', slot: 'roof2', rise: 2.1, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 6.7,
      w: 3.1,
      h: 4.5,
      head: 'ogee',
      lights: [3,2],
      surround: 'arch',
      trim: 'b9693f'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      y: 6.7,
      w: 3.1,
      h: 4.5,
      head: 'ogee',
      lights: [3,2],
      surround: 'arch',
      trim: 'b9693f'
    },
    { t: 'balcony', near: 1, mass: 1, edge: 0, y: 6.5, w: 4.2, depth: 0.9 },
    { near: 1, t: 'bands', mass: 1, edges: 'all', ys: [11.7,12.1], color: 'b9693f' },
    { near: 1, t: 'bands', mass: 0, edges: 'all', ys: [5.4,10.2], color: 'b9693f' },
    { near: 1, t: 'bands', mass: 3, edges: 'all', ys: [6.6], color: 'b9693f' },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof2',
      color: 'd0a15f',
      faces: [
        [[12.56,18.92,13.39],[20.04,18.92,13.39],[19.87,19.37,13.22],[12.73,19.37,13.22]],
        [[20.09,18.92,5.86],[20.09,18.92,13.34],[19.92,19.37,13.17],[19.92,19.37,6.03]],
        [[12.56,18.92,5.81],[20.04,18.92,5.81],[19.87,19.37,5.98],[12.73,19.37,5.98]],
        [[12.51,18.92,5.86],[12.51,18.92,13.34],[12.68,19.37,13.17],[12.68,19.37,6.03]],
        [[13.33,20.92,12.62],[19.27,20.92,12.62],[19.1,21.37,12.45],[13.5,21.37,12.45]],
        [[19.32,20.92,6.63],[19.32,20.92,12.57],[19.15,21.37,12.4],[19.15,21.37,6.8]],
        [[13.33,20.92,6.58],[19.27,20.92,6.58],[19.1,21.37,6.75],[13.5,21.37,6.75]],
        [[13.28,20.92,6.63],[13.28,20.92,12.57],[13.45,21.37,12.4],[13.45,21.37,6.8]],
        [[14.09,22.92,11.86],[18.51,22.92,11.86],[18.33,23.37,11.68],[14.27,23.37,11.68]],
        [[18.56,22.92,7.39],[18.56,22.92,11.81],[18.38,23.37,11.63],[18.38,23.37,7.57]],
        [[14.09,22.92,7.34],[18.51,22.92,7.34],[18.33,23.37,7.52],[14.27,23.37,7.52]],
        [[14.04,22.92,7.39],[14.04,22.92,11.81],[14.22,23.37,11.63],[14.22,23.37,7.57]]
      ]
    },
    { t: 'boxes', near: 1, slot: 'trim', color: '7d5a44', at: [[16.3,25.15,9.6,3.1,0.5,3.1,0]] },
    {
      t: 'turned',
      at: [-16.4,2.8],
      slot: 'trim',
      n: 6,
      layers: [[7.6,0.42],[13.18,0.36],[13.36,0.62],[14.26,0.62],[16.6,0.04]]
    },
    {
      t: 'turned',
      at: [-10,2.8],
      slot: 'trim',
      n: 6,
      layers: [[7.6,0.42],[13.18,0.36],[13.36,0.62],[14.26,0.62],[16.6,0.04]]
    },
    {
      t: 'turned',
      at: [-10,9.2],
      slot: 'trim',
      n: 6,
      layers: [[7.6,0.42],[13.18,0.36],[13.36,0.62],[14.26,0.62],[16.6,0.04]]
    },
    {
      t: 'turned',
      at: [-16.4,9.2],
      slot: 'trim',
      n: 6,
      layers: [[7.6,0.42],[13.18,0.36],[13.36,0.62],[14.26,0.62],[16.6,0.04]]
    },
    { t: 'boxes', slot: 'base', at: [[5.4,-1,15.6,12.6,1.5,4.6,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b9693f',
      at: [[0.6,0.4,17.4,0.6,3.6,0.6,0],[4,0.4,17.4,0.6,3.6,0.6,0],[7.4,0.4,17.4,0.6,3.6,0.6,0],[10.6,0.4,17.4,0.6,3.6,0.6,0]]
    },
    { t: 'boxes', slot: 'roof', color: 'a8a0a4', at: [[5.6,4,15.6,11.4,0.4,4.8,0]] },
    { t: 'boxes', near: 1, slot: 'roof', color: 'c7bdb4', at: [[3,9.4,13.9,2.4,0.2,1.4,0],[8.4,9.4,13.9,2.4,0.2,1.4,0]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      at: [[5.4,-1.4,18.1,5,1.6,0.42,0],[5.4,-1.4,18.5,5,1.2400000000000002,0.42,0],[5.4,-1.4,18.900000000000002,5,0.8800000000000001,0.42,0],[5.4,-1.4,19.3,5,0.52,0.42,0]]
    },
    { t: 'chimneys', at: [[7.6,1.6,16.4,1.7,1.1],[13.6,-4,15.8,1.6,1],[1.4,-8,15.6,1.1,1.6]], color: 'b9693f' },
    { t: 'door', mass: 0, edge: 1, u: 0.3, w: 2, h: 3.4, head: 'ogee', surround: 'arch', steps: 3 },
    { t: 'finial', at: [-0.8,3], y: 23.2, h: 1.4, kind: 'spire' }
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

// Maokong: Maokong Station, the upper end of the gondola to the tea hills south of Taipei: a drum of gray concrete that widens toward the top, with a curved band of windows, stands over the entrance; behind it runs a long hall under a dark, slightly sloping metal roof, and cabins circle on an open platform under a steel canopy at the north end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'maokong',
  title: 'Maokong',
  anchor: [121.5881972,24.9689607],
  heading: -0.075281,
  description: 'Maokong Station, the upper end of the gondola to the tea hills south of Taipei: a drum of gray concrete that widens toward the top, with a curved band of windows, stands over the entrance; behind it runs a long hall under a dark, slightly sloping metal roof, and cabins circle on an open platform under a steel canopy at the north end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.4,
    z: -50,
    step: 6,
    nx: 8,
    h: [0.9,-0.2,-1.5,-2.9,-4.7,-6.7,-8.7,-10.7,1.5,0.3,-1.2,-2.7,-4.4,-6.3,-8.2,-10.2,2,0.7,-0.9,-2.5,-4.2,-6,-7.8,-9.7,2.5,1.1,-0.6,-2.3,-4,-5.8,-7.5,-9.4,2.6,1.3,-0.3,-1.9,-3.6,-5.6,-7.6,-9.6,2.6,1.4,-0.1,-1.5,-3.1,-5.3,-7.6,-9.8,2.6,1.5,0.2,-1.2,-2.6,-5,-7.4,-9.6,2.7,1.9,0.6,-0.7,-2.1,-4.5,-6.8,-9.1,2.8,2.3,1.1,-0.3,-1.7,-4,-6.3,-8.6,3,2.7,1.6,0.3,-1.1,-3.1,-5.2,-7.3,3.9,3.5,2.4,1.1,-0.2,-2,-3.8,-5.5,4.8,4.3,3.2,1.9,0.6,-0.9,-2.3,-3.7,5.7,5.1,4.2,2.9,1.7,0.5,-0.6,-1.7,6.6,6.1,5.3,4.2,3.1,2.1,1.2,0.4,7.4,7.1,6.5,5.5,4.5,3.7,3.1,2.5,8.2,8,7.6,6.9,6.2,5.6,5,4.3,8.6,8.8,8.8,8.4,8.1,7.7,6.9,6.1]
  }
};

const design = {
  front: 4,
  bury: 5,
  tone: {
    wall: '95958f',
    trim: 'c9cbc7',
    roof: '45494c',
    base: '85857f',
    glass: '4b5d66',
    door: '2f3639',
    metal: 'b9bdbd',
    wall2: '7d6552'
  },
  mat: {
    wall: 'concrete_plain',
    trim: 'metal_painted',
    roof: 'metal_standing_seam',
    base: 'concrete_plain',
    wall2: 'brick'
  },
  masses: [
    {
      of: {
        ring: [[-2.11,2.6],[0.78,23.01],[0.6,27],[4.4,31],[12.6,31.6],[14.78,21.41],[11.57,-10.38],[8.07,-17.18],[1.71,-15.06]]
      },
      h: 4.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.55, mullion: 2.2 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '8a8a84' }
    },
    {
      of: {
        ring: [[-2.11,2.6],[0.78,23.01],[0.6,27],[4.4,31],[12.6,31.6],[14.78,21.41],[11.57,-10.38],[8.07,-17.18],[1.71,-15.06]]
      },
      grow: -0.05,
      y: 4.2,
      h: 4,
      floors: 1,
      face: { style: 'ribbon', h: 0.5, sillAt: 0.3, mullion: 1.8 },
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 7, down: 0, over: 0.7 }
    },
    {
      of: { ring: [[-13.03,1.8],[-2.11,2.6],[1.71,-15.06],[-1.73,-21.05],[-2.19,-38.11],[-13.03,-37.84]] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      slot: 'base',
      face: { style: 'ribbon', h: 0.35, sillAt: 0.45, mullion: 2.4 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3, color: '8a8a84' }
    },
    {
      of: { ring: [[-13.4,2],[-1.9,2.8],[-1.9,-20.8],[-1.6,-40.5],[-13.4,-40.3]] },
      y: 9.9,
      h: 0.7,
      floors: 1,
      slot: 'trim',
      color: '6b7072',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '6f7476' }
    },
    {
      of: { rect: [-3.2,-4,1.4,12,0] },
      y: 4.6,
      h: 5.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'turned', at: [7.4,30.4], n: 24, slot: 'wall', color: '9c9c96', layers: [[3.3,1],[3.31,5.7],[6.7,6.25]] },
    { t: 'turned', at: [7.4,30.4], n: 24, slot: 'glass', color: '4b5d66', layers: [[6.7,6.12],[8.5,6.42]] },
    { t: 'turned', at: [7.4,30.4], n: 24, slot: 'wall', color: '9c9c96', layers: [[8.5,6.56],[10.1,6.82],[10.12,6.4]] },
    { t: 'turned', at: [7.4,30.4], n: 24, slot: 'roof', color: '45494c', layers: [[10.1,6.6],[10.9,0.05]] },
    { t: 'turned', at: [7.4,30.4], n: 24, slot: 'glass', color: '37444a', layers: [[-2,4.5],[3.35,4.5]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[7.4,6.7,36.6],[7.4,8.5,36.9],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[9,6.7,36.39],[9.08,8.5,36.68],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[10.5,6.7,35.77],[10.65,8.5,36.03],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[11.78,6.7,34.78],[12,8.5,35],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[12.77,6.7,33.5],[13.03,8.5,33.65],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[13.39,6.7,32],[13.68,8.5,32.08],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[13.6,6.7,30.4],[13.9,8.5,30.4],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[13.39,6.7,28.8],[13.68,8.5,28.72],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[12.77,6.7,27.3],[13.03,8.5,27.15],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[11.78,6.7,26.02],[12,8.5,25.8],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[10.5,6.7,25.03],[10.65,8.5,24.77],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[9,6.7,24.41],[9.08,8.5,24.12],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[7.4,6.7,24.2],[7.4,8.5,23.9],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[5.8,6.7,24.41],[5.72,8.5,24.12],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[4.3,6.7,25.03],[4.15,8.5,24.77],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[3.02,6.7,26.02],[2.8,8.5,25.8],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[2.03,6.7,27.3],[1.77,8.5,27.15],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[1.41,6.7,28.8],[1.12,8.5,28.72],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[1.2,6.7,30.4],[0.9,8.5,30.4],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[1.41,6.7,32],[1.12,8.5,32.08],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[2.03,6.7,33.5],[1.77,8.5,33.65],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[3.02,6.7,34.78],[2.8,8.5,35],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[4.3,6.7,35.77],[4.15,8.5,36.03],0.07]] },
    { t: 'rods', near: 2, slot: 'trim', color: '7f8280', lines: [[[5.8,6.7,36.39],[5.72,8.5,36.68],0.07]] },
    { t: 'sign', text: 'MAOKONG\nSTATION', at: [6.5,36.62], deg: 8, y: 4.25, h: 0.78, color: '2c62a8', w: 4.6 },
    { t: 'boxes', slot: 'wall', color: '878782', near: 1, at: [[1.6,-2,35.4,0.5,5.4,6,24]] },
    {
      t: 'rods',
      slot: 'metal',
      color: 'b9bdbd',
      near: 1,
      lines: [
        [[-12.6,4.6,-39],[-12.6,9.9,-39],0.2],
        [[-12.6,9.6,-39],[-2,9.6,-39],0.16],
        [[-12.6,7.6,-39],[-9.6,9.6,-39],0.1],
        [[-2.6,4.6,-39],[-2.6,9.9,-39],0.2]
      ]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: 'b9bdbd',
      near: 1,
      lines: [
        [[-12.6,4.6,-30],[-12.6,9.9,-30],0.2],
        [[-12.6,9.6,-30],[-2,9.6,-30],0.16],
        [[-12.6,7.6,-30],[-9.6,9.6,-30],0.1],
        [[-2.6,4.6,-30],[-2.6,9.9,-30],0.2]
      ]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: 'b9bdbd',
      near: 1,
      lines: [
        [[-12.6,4.6,-21],[-12.6,9.9,-21],0.2],
        [[-12.6,9.6,-21],[-2,9.6,-21],0.16],
        [[-12.6,7.6,-21],[-9.6,9.6,-21],0.1],
        [[-2.6,4.6,-21],[-2.6,9.9,-21],0.2]
      ]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: 'b9bdbd',
      near: 1,
      lines: [
        [[-12.6,4.6,-12],[-12.6,9.9,-12],0.2],
        [[-12.6,9.6,-12],[-2,9.6,-12],0.16],
        [[-12.6,7.6,-12],[-9.6,9.6,-12],0.1],
        [[-2.6,4.6,-12],[-2.6,9.9,-12],0.2]
      ]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: 'b9bdbd',
      near: 1,
      lines: [
        [[-12.6,4.6,-3],[-12.6,9.9,-3],0.2],
        [[-12.6,9.6,-3],[-2,9.6,-3],0.16],
        [[-12.6,7.6,-3],[-9.6,9.6,-3],0.1],
        [[-2.6,4.6,-3],[-2.6,9.9,-3],0.2]
      ]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: '5c6163',
      near: 1,
      lines: [
        [[-10.4,8.75,-46],[-10.4,8.75,-7],0.05],
        [[-5,8.75,-46],[-5,8.75,-7],0.05],
        [[-10.4,8.75,-7],[-10.19,8.75,-5.97],0.05],
        [[-10.19,8.75,-5.97],[-9.61,8.75,-5.09],0.05],
        [[-9.61,8.75,-5.09],[-8.73,8.75,-4.51],0.05],
        [[-8.73,8.75,-4.51],[-7.7,8.75,-4.3],0.05],
        [[-7.7,8.75,-4.3],[-6.67,8.75,-4.51],0.05],
        [[-6.67,8.75,-4.51],[-5.79,8.75,-5.09],0.05],
        [[-5.79,8.75,-5.09],[-5.21,8.75,-5.97],0.05],
        [[-5.21,8.75,-5.97],[-5,8.75,-7],0.05]
      ]
    },
    {
      t: 'turned',
      at: [-7.7,-7],
      n: 16,
      slot: 'metal',
      color: '8c9294',
      near: 1,
      layers: [[8.6,0.4],[8.62,2.6],[8.9,2.6],[8.92,0.4]]
    },
    { t: 'rods', slot: 'metal', color: 'b9bdbd', near: 1, lines: [[[-7.7,4.6,-7],[-7.7,9.8,-7],0.3]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e8e9e6',
      near: 1,
      at: [[-10.4,5.4,-32,1.7,0.75,1.9],[-10.4,7.2,-32,1.7,0.16,1.9]]
    },
    { t: 'boxes', slot: 'glass', color: '3d4b52', near: 1, at: [[-10.4,6.15,-32,1.62,1.05,1.82]] },
    { t: 'boxes', slot: 'trim', color: '6da544', near: 2, at: [[-10.4,5.6,-32,1.74,0.36,1.94]] },
    { t: 'rods', slot: 'metal', color: 'b9bdbd', near: 1, lines: [[[-10.4,7.3,-32],[-10.4,8.7,-32],0.06]] },
    { t: 'boxes', slot: 'trim', color: 'e8e9e6', near: 1, at: [[-5,5.4,-27,1.7,0.75,1.9],[-5,7.2,-27,1.7,0.16,1.9]] },
    { t: 'boxes', slot: 'glass', color: '3d4b52', near: 1, at: [[-5,6.15,-27,1.62,1.05,1.82]] },
    { t: 'boxes', slot: 'trim', color: 'c9574a', near: 2, at: [[-5,5.6,-27,1.74,0.36,1.94]] },
    { t: 'rods', slot: 'metal', color: 'b9bdbd', near: 1, lines: [[[-5,7.3,-27],[-5,8.7,-27],0.06]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e8e9e6',
      near: 1,
      at: [[-10.4,5.4,-17,1.7,0.75,1.9],[-10.4,7.2,-17,1.7,0.16,1.9]]
    },
    { t: 'boxes', slot: 'glass', color: '3d4b52', near: 1, at: [[-10.4,6.15,-17,1.62,1.05,1.82]] },
    { t: 'boxes', slot: 'trim', color: '3f86c4', near: 2, at: [[-10.4,5.6,-17,1.74,0.36,1.94]] },
    { t: 'rods', slot: 'metal', color: 'b9bdbd', near: 1, lines: [[[-10.4,7.3,-17],[-10.4,8.7,-17],0.06]] },
    { t: 'boxes', slot: 'trim', color: 'e8e9e6', near: 1, at: [[-5,5.4,-12,1.7,0.75,1.9],[-5,7.2,-12,1.7,0.16,1.9]] },
    { t: 'boxes', slot: 'glass', color: '3d4b52', near: 1, at: [[-5,6.15,-12,1.62,1.05,1.82]] },
    { t: 'boxes', slot: 'trim', color: '6da544', near: 2, at: [[-5,5.6,-12,1.74,0.36,1.94]] },
    { t: 'rods', slot: 'metal', color: 'b9bdbd', near: 1, lines: [[[-5,7.3,-12],[-5,8.7,-12],0.06]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e8e9e6',
      near: 1,
      at: [[-10.4,5.4,-43.5,1.7,0.75,1.9],[-10.4,7.2,-43.5,1.7,0.16,1.9]]
    },
    { t: 'boxes', slot: 'glass', color: '3d4b52', near: 1, at: [[-10.4,6.15,-43.5,1.62,1.05,1.82]] },
    { t: 'boxes', slot: 'trim', color: 'c9574a', near: 2, at: [[-10.4,5.6,-43.5,1.74,0.36,1.94]] },
    { t: 'rods', slot: 'metal', color: 'b9bdbd', near: 1, lines: [[[-10.4,7.3,-43.5],[-10.4,8.7,-43.5],0.06]] },
    {
      t: 'rods',
      slot: 'metal',
      color: 'b9bdbd',
      lines: [[[-7.7,-5,-45],[-7.7,10.2,-45],0.5],[[-11.4,9.9,-45],[-4,9.9,-45],0.28]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

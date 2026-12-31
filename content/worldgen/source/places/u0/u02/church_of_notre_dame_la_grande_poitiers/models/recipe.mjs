// Church of Notre-Dame la Grande, Poitiers: Notre-Dame la Grande in Poitiers, a Romanesque church famous for its carved west front: three round arches below, rows of small arches with statues around one large window, a gable above, and a turret with a scale-covered cone at each corner; a taller tower with the same kind of roof stands over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_notre_dame_la_grande_poitiers',
  title: 'Church of Notre-Dame la Grande, Poitiers',
  anchor: [0.3440457,46.5832076],
  heading: 122,
  description: 'Notre-Dame la Grande in Poitiers, a Romanesque church famous for its carved west front: three round arches below, rows of small arches with statues around one large window, a gable above, and a turret with a scale-covered cone at each corner; a taller tower with the same kind of roof stands over the crossing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-10.72,28.84],[4.65,29.4],[4.78,23.04],[9.11,22.99],[9.02,18.21],[6.23,18.01],[6.48,9.88],[11.09,9.9],[11.22,3.52],[14.63,3.57],[15.07,-11.22],[10.92,-11.29],[10.96,-18.58],[9.15,-23.02],[6.92,-24.27],[3.96,-24.37],[1.54,-27.45],[-0.74,-29.17],[-5,-29.41],[-8.07,-27.74],[-8.88,-29.42],[-14.21,-26.32],[-13.47,-24.37],[-14.86,-23.5],[-15.04,-19.52],[-13.29,-16.73],[-13.56,-11.73],[-10.14,-11.68],[-10.21,-1.72],[-12.31,-1.61],[-12.62,8.75],[-10.97,8.68],[-11.14,12.66],[-14.1,12.57],[-14.17,22.53],[-10.82,22.86]]
    }
  ],
  parts: [],
  ground: {
    x: -19,
    z: -33.4,
    step: 6,
    nx: 8,
    h: [-1.2,-1.1,-0.9,-0.8,-0.7,-0.5,-0.4,-0.3,-1.1,-1,-0.8,-0.7,-0.5,-0.4,-0.3,-0.2,-1,-0.9,-0.7,-0.6,-0.4,-0.3,-0.1,0,-0.9,-0.8,-0.6,-0.4,-0.3,-0.1,0.1,0.2,-0.8,-0.6,-0.5,-0.3,-0.1,0.1,0.2,0.4,-0.7,-0.5,-0.3,-0.1,0,0.2,0.4,0.5,-0.5,-0.3,-0.1,0.1,0.2,0.4,0.5,0.7,-0.3,-0.1,0.1,0.3,0.4,0.6,0.7,0.9,-0.1,0.1,0.3,0.5,0.7,0.8,1,1.1,0.1,0.3,0.5,0.7,0.9,1.1,1.2,1.4,0.4,0.6,0.7,0.9,1.1,1.3,1.4,1.5,0.6,0.8,0.9,1.1,1.3,1.5,1.6,1.7,0.9,1,1.2,1.3,1.5,1.7,1.8,1.9]
  }
};

const design = {
  front: 0,
  deg: 2.2,
  tone: { wall: 'd3c7ab', trim: 'ddd2b8', roof: '6b6f74', roof2: 'a29a88', base: 'bdb196', glass: '2c3238', door: '54402f' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone', roof: 'slate', roof2: 'shingle_cedar' },
  masses: [
    {
      of: 'plan',
      grow: -0.35,
      h: 7.2,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.1, h: 0.46 },
      faces: { "0": 'blank' },
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 27, top: 3.4, over: 0.3 }
    },
    {
      of: { rect: [-2.05,5.57,15.4,47,2.2] },
      h: 12.6,
      floors: [7.2,5.4],
      face: { style: 'romanesque', bay: 4.6, w: 1.1, h: 0.5, rows: { "0": null } },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'gable', dir: 92.2, pitch: 33, over: 0.3, verge: 'none', color: '8b8578' }
    },
    {
      of: { circle: [-1.15,-17.92,7.2,14,2.2] },
      h: 11,
      floors: [7.2,3.8],
      face: { style: 'romanesque', bay: 3.2, w: 1, h: 0.6, rows: { "0": null } },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'cone', rise: 4, color: '8b8578', finial: false }
    },
    {
      of: { rect: [-1.46,-9.62,7.8,7.8,2.2] },
      h: 23.6,
      floors: [16,7.6],
      face: { style: 'romanesque', n: 3, bay: 99, w: 1.1, h: 0.62, glass: '2c3238', rows: { "0": null } },
      base: false,
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', slot: 'wall' }
    },
    {
      of: { circle: [-1.46,-9.62,3.5,12,2.2] },
      y: 23.6,
      h: 4.2,
      floors: 1,
      face: { style: 'romanesque', n: 1, bay: 99, w: 0.9, h: 0.7, glass: '2c3238', edge: 0.2 },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'cone', rise: 8.4, slot: 'roof2', color: 'a29a88', over: 0.3, finial: 'cross', finialH: 1.4 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 0,
      w: 11.6,
      y: 12.4,
      h: 7.2,
      shape: [[0,1],[0.06,0.94],[1,0.06],[1,0]],
      thick: 1,
      out: 0.3,
      finial: 'cross',
      finialH: 1.3
    },
    { t: 'relief', mass: 1, edge: 0, w: 15.6, y: 11.7, h: 0.5, d: 0.55, color: 'ddd2b8' },
    {
      t: 'turned',
      near: 1,
      slot: 'trim',
      color: 'e2d8c0',
      at: [-2.95,28.95],
      layers: [[13.3,0.2],[13.9,0.75],[14.9,1],[15.9,0.75],[16.5,0.2]],
      n: 12
    },
    { t: 'boxes', near: 2, slot: 'wall', color: 'c2b598', at: [[-3,14.1,30.33,0.5,1.7,0.16,2.2]] },
    {
      t: 'tower',
      at: [-10.26,27.87],
      w: 3.5,
      n: 8,
      h: 17.2,
      stages: [3.4,1],
      shrink: 0.94,
      faces: { "0": null },
      belfry: { n: 1, w: 0.8, h: 0.74, edge: 0.12, surround: 'none', sill: false, glass: '2c3238', sillAt: 0.08 },
      cornice: 'corbel',
      top: 'cone',
      topH: 6.2,
      topSlot: 'roof2',
      topColor: 'a29a88',
      over: 0.25,
      finial: 'ball',
      finialH: 0.9
    },
    {
      t: 'rods',
      near: 1,
      slot: 'wall',
      color: 'd8ccb1',
      lines: [
        [[-8.33,-0.6,27.94],[-8.33,12.9,27.94],0.32],
        [[-8.95,-0.6,29.29],[-8.95,12.9,29.29],0.32],
        [[-10.33,-0.6,29.8],[-10.33,12.9,29.8],0.32],
        [[-11.68,-0.6,29.18],[-11.68,12.9,29.18],0.32],
        [[-12.19,-0.6,27.8],[-12.19,12.9,27.8],0.32],
        [[-11.57,-0.6,26.45],[-11.57,12.9,26.45],0.32],
        [[-10.19,-0.6,25.94],[-10.19,12.9,25.94],0.32],
        [[-8.84,-0.6,26.56],[-8.84,12.9,26.56],0.32]
      ]
    },
    {
      t: 'tower',
      at: [4.43,28.43],
      w: 3.5,
      n: 8,
      h: 17.2,
      stages: [3.4,1],
      shrink: 0.94,
      faces: { "0": null },
      belfry: { n: 1, w: 0.8, h: 0.74, edge: 0.12, surround: 'none', sill: false, glass: '2c3238', sillAt: 0.08 },
      cornice: 'corbel',
      top: 'cone',
      topH: 6.2,
      topSlot: 'roof2',
      topColor: 'a29a88',
      over: 0.25,
      finial: 'ball',
      finialH: 0.9
    },
    {
      t: 'rods',
      near: 1,
      slot: 'wall',
      color: 'd8ccb1',
      lines: [
        [[6.36,-0.6,28.5],[6.36,12.9,28.5],0.32],
        [[5.74,-0.6,29.85],[5.74,12.9,29.85],0.32],
        [[4.36,-0.6,30.36],[4.36,12.9,30.36],0.32],
        [[3.01,-0.6,29.74],[3.01,12.9,29.74],0.32],
        [[2.5,-0.6,28.36],[2.5,12.9,28.36],0.32],
        [[3.12,-0.6,27.01],[3.12,12.9,27.01],0.32],
        [[4.5,-0.6,26.5],[4.5,12.9,26.5],0.32],
        [[5.85,-0.6,27.12],[5.85,12.9,27.12],0.32]
      ]
    },
    { t: 'portal', mass: 1, edge: 0, w: 5, h: 6.4, d: 0.42, doorW: 2.6, doorH: 4.6, head: 'round', doorColor: '54402f' },
    {
      t: 'arcade',
      near: 1,
      mass: 1,
      edge: 0,
      u0: 1.7000000000000002,
      u1: 5.15,
      y: 0.05,
      h: 6.3,
      n: 1,
      w: 1.9610000000000003,
      open: 5.418,
      depth: 0.34,
      thick: 0.3,
      head: 'round',
      roof: 0,
      color: 'd8ccb1',
      trim: 'ddd2b8'
    },
    {
      t: 'arcade',
      near: 1,
      mass: 1,
      edge: 0,
      u0: 1.7000000000000002,
      u1: 5.800000000000001,
      y: 6.9,
      h: 2.4,
      n: 4,
      w: 0.6104999999999999,
      open: 2.064,
      depth: 0.34,
      thick: 0.3,
      head: 'round',
      roof: 0,
      color: 'd8ccb1',
      trim: 'ddd2b8'
    },
    {
      t: 'arcade',
      near: 1,
      mass: 1,
      edge: 0,
      u0: 1.7000000000000002,
      u1: 5.800000000000001,
      y: 9.35,
      h: 2.3,
      n: 3,
      w: 0.814,
      open: 1.9779999999999998,
      depth: 0.34,
      thick: 0.3,
      head: 'round',
      roof: 0,
      color: 'd8ccb1',
      trim: 'ddd2b8'
    },
    {
      t: 'arcade',
      near: 1,
      mass: 1,
      edge: 0,
      u0: 10.25,
      u1: 13.7,
      y: 0.05,
      h: 6.3,
      n: 1,
      w: 1.9610000000000003,
      open: 5.418,
      depth: 0.34,
      thick: 0.3,
      head: 'round',
      roof: 0,
      color: 'd8ccb1',
      trim: 'ddd2b8'
    },
    {
      t: 'arcade',
      near: 1,
      mass: 1,
      edge: 0,
      u0: 9.6,
      u1: 13.7,
      y: 6.9,
      h: 2.4,
      n: 4,
      w: 0.6104999999999999,
      open: 2.064,
      depth: 0.34,
      thick: 0.3,
      head: 'round',
      roof: 0,
      color: 'd8ccb1',
      trim: 'ddd2b8'
    },
    {
      t: 'arcade',
      near: 1,
      mass: 1,
      edge: 0,
      u0: 9.6,
      u1: 13.7,
      y: 9.35,
      h: 2.3,
      n: 3,
      w: 0.814,
      open: 1.9779999999999998,
      depth: 0.34,
      thick: 0.3,
      head: 'round',
      roof: 0,
      color: 'd8ccb1',
      trim: 'ddd2b8'
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'cabea3',
      at: [[-8.14,7.25,29.02,0.5,1.35,0.24,2.2],[-7.32,7.25,29.05,0.5,1.35,0.24,2.2],[-6.49,7.25,29.08,0.5,1.35,0.24,2.2],[-5.67,7.25,29.12,0.5,1.35,0.24,2.2],[-0.25,7.25,29.32,0.5,1.35,0.24,2.2],[0.58,7.25,29.36,0.5,1.35,0.24,2.2],[1.4,7.25,29.39,0.5,1.35,0.24,2.2],[2.23,7.25,29.42,0.5,1.35,0.24,2.2],[-8,9.6,29.03,0.5,1.5,0.24,2.2],[-6.9,9.6,29.07,0.5,1.5,0.24,2.2],[-5.8,9.6,29.11,0.5,1.5,0.24,2.2],[-0.11,9.6,29.33,0.5,1.5,0.24,2.2],[0.99,9.6,29.37,0.5,1.5,0.24,2.2],[2.09,9.6,29.41,0.5,1.5,0.24,2.2]]
    },
    { t: 'window', mass: 1, edge: 0, y: 7.1, w: 2.7, h: 4.4, head: 'round', lights: [4,5], d: 0.12 },
    { t: 'bands', near: 2, mass: 1, ys: [6.55], h: 0.3, out: 0.5, color: 'ddd2b8' }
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

// Rothesay Castle: Thirteenth-century castle of the Stewarts: a round curtain wall with four drum towers inside a water-filled moat, a gatehouse running out to the north, and a roofless chapel in the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rothesay_castle',
  title: 'Rothesay Castle',
  anchor: [-5.0551057,55.836497],
  heading: 0,
  description: 'Thirteenth-century castle of the Stewarts: a round curtain wall with four drum towers inside a water-filled moat, a gatehouse running out to the north, and a roofless chapel in the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.8,
    z: -43.8,
    step: 6,
    nx: 12,
    h: [-1,-1,-0.9,-0.8,-0.8,-0.8,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-1,-0.9,-0.8,-0.7,-0.7,-0.6,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.9,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,-0.6,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0,0,0,0,0.1,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0.1,0.2,0.2,-0.4,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0.2,0.3,0.3,0.3,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0.2,0.3,0.4,0.4,0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0.2,0.3,0.4,0.5,0.5,0.5,-0.2,-0.1,0,0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.6,0.6,-0.1,0,0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.6,0.6,0.6,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.6,0.6,0.7,0.7,0.7,-0.1,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.7,0.7,0.8,0.8]
  }
};

const design = {
  tone: { wall: '9b9184', wall2: 'a88b7d', trim: 'a79a8a', roof: '6d6a62', base: '8b8176', glass: '2f3336', door: '4a3526' },
  mat: { wall: 'stone_drywall', wall2: 'stone_ashlar', trim: 'stone_ashlar', roof: 'membrane', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-3.4,-29.6,10,18.6,0] },
      y: 4.8,
      h: 6.4,
      floors: [2.8,3.6],
      face: { style: 'cottage', bay: 3.3, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'b98a78' },
      faces: { "0": 'blank' },
      color: '8b8176',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, coping: '9b9184' }
    },
    {
      of: { circle: [-7.2,-37.2,2.2,12] },
      h: 12.6,
      floors: 3,
      face: 'blank',
      color: '8b8176',
      base: { h: 2, out: 0.35 },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-3.4,-29.6],
      w: 10,
      h: 4.8,
      thick: 18.6,
      color: '8b8176',
      cornice: 'none',
      arches: [{"w":3,"h":3.6}]
    },
    { t: 'box', slot: 'wall2', color: 'a3745f', at: [-3,4.9,-20.28], size: [6.4,4.6,0.3] },
    {
      t: 'wall',
      path: [[1.912,-21.096],[8.675,-19.983],[14.833,-16.973],[19.867,-12.32],[23.351,-6.417],[24.991,0.238],[24.651,7.084],[22.357,13.543],[18.304,19.071],[12.833,23.201],[6.407,25.584],[-0.434,26.021],[-7.111,24.473],[-13.062,21.072],[-17.785,16.104],[-20.88,9.988],[-22.088,3.241],[-21.306,-3.568],[-18.601,-9.866],[-14.199,-15.121],[-8.474,-18.889]],
      thick: 2.7,
      h: 9.6,
      ragged: 0.2,
      step: 3.2,
      color: '9b9184'
    },
    {
      t: 'wall',
      near: 1,
      slot: 'wall2',
      path: [[2.324,-21.086],[9.027,-19.867],[15.104,-16.785],[20.046,-12.094],[23.443,-6.188],[25.01,0.443],[24.618,7.245],[22.299,13.652],[18.246,19.129],[12.797,23.22],[6.407,25.584],[-0.393,26.024],[-7.034,24.503],[-12.965,21.148],[-17.689,16.238],[-20.814,10.183],[-22.079,3.488],[-21.379,-3.289],[-18.771,-9.584],[-14.474,-14.872],[-8.846,-18.712]],
      thick: 3.05,
      h: 4.6,
      ragged: 0.12,
      step: 3.2,
      color: 'a88b7d'
    },
    {
      t: 'wall',
      path: [[27.003,-13.753],[26.105,-10.99],[23.755,-9.283],[20.851,-9.283],[18.501,-10.99],[17.603,-13.753],[18.501,-16.516],[20.851,-18.223],[23.755,-18.223],[26.105,-16.516]],
      closed: true,
      thick: 1.7,
      h: 7.6,
      ragged: 0.42,
      step: 2.4,
      color: '9b9184'
    },
    {
      t: 'turned',
      near: 1,
      slot: 'wall2',
      color: 'a88b7d',
      at: [22.303,-13.753],
      n: 14,
      layers: [[-2,6.5],[0,6.4],[2.4,5.6]]
    },
    {
      t: 'wall',
      path: [[26.968,19.326],[25.74,21.958],[23.2,23.367],[20.317,23.013],[18.192,21.032],[17.638,18.18],[18.866,15.548],[21.406,14.139],[24.289,14.493],[26.414,16.474]],
      closed: true,
      thick: 1.7,
      h: 6.8,
      ragged: 0.5,
      step: 2.4,
      color: '958b7e'
    },
    {
      t: 'turned',
      near: 1,
      slot: 'wall2',
      color: 'a88b7d',
      at: [22.303,18.753],
      n: 14,
      layers: [[-2,6.5],[0,6.4],[2.4,5.6]]
    },
    {
      t: 'wall',
      path: [[-14.743,19.89],[-16.282,22.353],[-18.975,23.442],[-21.794,22.739],[-23.661,20.514],[-23.863,17.616],[-22.324,15.153],[-19.631,14.064],[-16.812,14.767],[-14.945,16.992]],
      closed: true,
      thick: 1.7,
      h: 8.6,
      ragged: 0.4,
      step: 2.4,
      color: '9b9184'
    },
    {
      t: 'turned',
      near: 1,
      slot: 'wall2',
      color: 'a88b7d',
      at: [-19.303,18.753],
      n: 14,
      layers: [[-2,6.5],[0,6.4],[2.4,5.6]]
    },
    {
      t: 'wall',
      path: [[-14.915,-12.069],[-16.743,-9.811],[-19.549,-9.059],[-22.261,-10.1],[-23.843,-12.537],[-23.691,-15.437],[-21.863,-17.695],[-19.057,-18.447],[-16.345,-17.406],[-14.763,-14.969]],
      closed: true,
      thick: 1.7,
      h: 11.4,
      ragged: 0.22,
      step: 2.4,
      color: '958b7e'
    },
    {
      t: 'turned',
      near: 1,
      slot: 'wall2',
      color: 'a88b7d',
      at: [-19.303,-13.753],
      n: 14,
      layers: [[-2,6.5],[0,6.4],[2.4,5.6]]
    },
    {
      t: 'wall',
      path: [[-8.2,-26],[-8.4,-19.4],[-4.6,-18.7]],
      thick: 1.9,
      h: [14,13,11],
      ragged: 0.3,
      step: 2,
      color: '9b9184'
    },
    {
      t: 'wall',
      path: [[1.5,-26],[1.7,-19.4],[6,-18.6]],
      thick: 1.9,
      h: [12,13.4,11],
      ragged: 0.34,
      step: 2,
      color: '9b9184'
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall2',
      color: 'a08c7c',
      at: [[6.6,0,-17.4,0.44,0.5,1.8,0],[6.18,0,-17.4,0.44,0.94,1.8,0],[5.76,0,-17.4,0.44,1.38,1.8,0],[5.34,0,-17.4,0.44,1.82,1.8,0],[4.92,0,-17.4,0.44,2.26,1.8,0],[4.5,0,-17.4,0.44,2.7,1.8,0],[4.08,0,-17.4,0.44,3.14,1.8,0],[3.66,0,-17.4,0.44,3.58,1.8,0],[3.24,0,-17.4,0.44,4.02,1.8,0]]
    },
    {
      t: 'wall',
      path: [[8.7,4.2],[8.3,1.9],[21.4,-0.3],[22.5,6.8],[9.5,8.8],[9.2,7]],
      thick: 1,
      h: [4.4,5.6,6.2,7.4,5.8,4.2],
      ragged: 0.24,
      step: 1.8,
      color: 'a39889',
      holes: [
        { edge: 1, n: 3, bay: 3.2, w: 1.1, h: 3, sill: 1.7, head: 'pointed' },
        { edge: 3, n: 3, bay: 3.2, w: 1.1, h: 3, sill: 1.7, head: 'pointed' },
        { edge: 2, w: 1.9, h: 3.6, sill: 1.8, head: 'pointed' }
      ]
    },
    {
      near: 1,
      t: 'wall',
      path: [[-8.2,5.2],[-7.9,9.1],[-15,10],[-15.2,12.6]],
      thick: 0.9,
      h: [1.2,2.2,1.6,0.9],
      ragged: 0.4,
      step: 1.8,
      color: 'a39889'
    },
    {
      near: 1,
      t: 'wall',
      path: [[-7.9,9.1],[-6.9,14.2],[-13.4,15]],
      thick: 0.9,
      h: [1.6,1.2,0.7],
      ragged: 0.4,
      step: 1.8,
      color: 'a39889'
    },
    {
      near: 1,
      t: 'wall',
      path: [[15.2,11],[15.8,20.1],[13.1,20.4]],
      thick: 0.9,
      h: [1.8,1.4,0.8],
      ragged: 0.4,
      step: 1.8,
      color: 'a39889'
    },
    { near: 1, t: 'turned', slot: 'wall2', color: 'a39889', at: [3.4,11.4], n: 12, layers: [[-0.6,1.2],[0.6,1.2]] },
    { t: 'flag', at: [-6.8,13.1,-36.8], h: 5.4, color: '2f63a8' }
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

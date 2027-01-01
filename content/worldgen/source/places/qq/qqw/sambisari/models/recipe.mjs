// Sambisari: Candi Sambisari near Yogyakarta: a dark andesite Hindu temple on a broad square terrace with a balustrade of small finials, a west stair with curved sides up to a framed gate, a stepped pyramidal roof over the cella, three small shrine bases in front and a low square compound wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sambisari',
  title: 'Sambisari',
  anchor: [110.4469512,-7.7623712],
  heading: 102,
  description: 'Candi Sambisari near Yogyakarta: a dark andesite Hindu temple on a broad square terrace with a balustrade of small finials, a west stair with curved sides up to a framed gate, a stepped pyramidal roof over the cella, three small shrine bases in front and a low square compound wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.5,
    z: -26.5,
    step: 6,
    nx: 10,
    h: [1.2,0.6,-0.1,-0.7,-1,-1.2,-1.2,-1.2,-1.1,-1,1.3,0.7,0.1,-0.6,-1,-1,-1,-0.9,-0.9,-0.8,1.3,0.9,0.2,-0.4,-0.8,-0.8,-0.7,-0.6,-0.5,-0.5,1.4,1,0.5,-0.1,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,1.5,1.2,0.7,0.3,-0.1,-0.1,0,0,0.1,0.2,1.5,1.2,0.9,0.6,0.3,0.1,0.1,0.1,0.2,0.3,1.6,1.3,1,0.7,0.3,0.1,0.1,0.1,0.2,0.4,1.8,1.4,1.1,0.7,0.4,0.1,0.1,0.1,0.1,0.5,2.1,1.6,1.1,0.8,0.5,0.2,0.2,0.3,0.4,0.7,2.4,1.9,1.3,1.1,0.8,0.6,0.6,0.6,0.7,0.9,3.1,2.4,1.8,1.4,1.2,0.9,0.9,1,1,1.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '6c675e', trim: '7c766a', base: '57534c', roof: '6c675e', glass: '201e1b', door: '201e1b' },
  mat: { wall: 'stone_ashlar', base: 'stone_ashlar', roof: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,0,15.6,15.6,0] },
      y: 0,
      h: 0.6,
      floors: 1,
      face: 'blank',
      color: '57534c',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,14.4,14.4,0] },
      y: 0.6,
      h: 0.5,
      floors: 1,
      face: 'blank',
      color: '6c675e',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,13.6,13.6,0] },
      y: 1.1,
      h: 2,
      floors: 1,
      face: 'blank',
      color: '6c675e',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,14.2,14.2,0] },
      y: 3.1,
      h: 0.35,
      floors: 1,
      face: 'blank',
      color: '7c766a',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.6,7.4,7.4,0] },
      y: 3.45,
      h: 0.5,
      floors: 1,
      face: 'blank',
      color: '57534c',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.6,6.4,6.4,0] },
      y: 3.95,
      h: 2.8,
      floors: 1,
      face: 'blank',
      color: '6c675e',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.6,7.2,7.2,0] },
      y: 6.75,
      h: 0.45,
      floors: 1,
      face: 'blank',
      color: '7c766a',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.6,5.4,5.4,0] },
      y: 7.2,
      h: 0.9,
      floors: 1,
      face: 'blank',
      color: '6c675e',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.6,3.8,3.8,0] },
      y: 8.1,
      h: 0.8,
      floors: 1,
      face: 'blank',
      color: '6c675e',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.6,2.4,2.4,0] },
      y: 8.9,
      h: 0.7,
      floors: 1,
      face: 'blank',
      color: '6c675e',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-1.6,6.6],[-6.6,6.6],[-6.6,-6.6],[6.6,-6.6],[6.6,6.6],[1.6,6.6]],
      h: 1.1,
      thick: 0.55,
      y: 3.45,
      color: '6c675e',
      ragged: 0.001
    },
    {
      t: 'turned',
      at: [-6.6,-6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-3.96,-6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-3.96,6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,-3.96],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-3.96],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-1.3200000000000003,-6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-1.3200000000000003,6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,-1.3200000000000003],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-1.3200000000000003],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [1.3199999999999994,-6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [1.3199999999999994,6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,1.3199999999999994],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,1.3199999999999994],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [3.959999999999999,-6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [3.959999999999999,6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.6,3.959999999999999],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,3.959999999999999],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,6.6],
      layers: [[4.55,0.3024],[4.7299999999999995,0.2016],[4.874,0.3024],[5.1259999999999994,0.216],[5.486,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-3.2,-3.8],
      layers: [[7.2,0.336],[7.4,0.22400000000000003],[7.5600000000000005,0.336],[7.84,0.24],[8.24,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [3.2,-3.8],
      layers: [[7.2,0.336],[7.4,0.22400000000000003],[7.5600000000000005,0.336],[7.84,0.24],[8.24,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-3.2,2.6],
      layers: [[7.2,0.336],[7.4,0.22400000000000003],[7.5600000000000005,0.336],[7.84,0.24],[8.24,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [3.2,2.6],
      layers: [[7.2,0.336],[7.4,0.22400000000000003],[7.5600000000000005,0.336],[7.84,0.24],[8.24,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [0,-3.8],
      layers: [[7.2,0.336],[7.4,0.22400000000000003],[7.5600000000000005,0.336],[7.84,0.24],[8.24,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-3.2,-0.6],
      layers: [[7.2,0.336],[7.4,0.22400000000000003],[7.5600000000000005,0.336],[7.84,0.24],[8.24,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [3.2,-0.6],
      layers: [[7.2,0.336],[7.4,0.22400000000000003],[7.5600000000000005,0.336],[7.84,0.24],[8.24,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-2.3,-2.9],
      layers: [[8.1,0.315],[8.2875,0.21000000000000002],[8.4375,0.315],[8.7,0.22499999999999998],[9.075,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [2.3,-2.9],
      layers: [[8.1,0.315],[8.2875,0.21000000000000002],[8.4375,0.315],[8.7,0.22499999999999998],[9.075,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [-2.3,1.7],
      layers: [[8.1,0.315],[8.2875,0.21000000000000002],[8.4375,0.315],[8.7,0.22499999999999998],[9.075,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [2.3,1.7],
      layers: [[8.1,0.315],[8.2875,0.21000000000000002],[8.4375,0.315],[8.7,0.22499999999999998],[9.075,0.05]],
      color: '6c675e',
      near: 1
    },
    {
      t: 'turned',
      at: [0,-0.6],
      layers: [[9.6,0.672],[10,0.44800000000000006],[10.32,0.672],[10.879999999999999,0.48],[11.68,0.05]],
      color: '6c675e',
      near: 1
    },
    { t: 'box', at: [-3.25,4.3,-0.6], size: [1.5,2.1,0.25], color: '7c766a', deg: 90, near: 1 },
    { t: 'box', at: [-3.25,4.5,-0.6], size: [0.9,1.5,0.45], color: '2c2925', deg: 90, near: 1 },
    { t: 'box', at: [3.25,4.3,-0.6], size: [1.5,2.1,0.25], color: '7c766a', deg: 90, near: 1 },
    { t: 'box', at: [3.25,4.5,-0.6], size: [0.9,1.5,0.45], color: '2c2925', deg: 90, near: 1 },
    { t: 'box', at: [0,4.3,-3.85], size: [1.5,2.1,0.25], color: '7c766a', deg: 0, near: 1 },
    { t: 'box', at: [0,4.5,-3.85], size: [0.9,1.5,0.45], color: '2c2925', deg: 0, near: 1 },
    { t: 'box', at: [0,3.45,2.7], size: [2.4,2.9,0.5], color: '7c766a', deg: 0 },
    { t: 'box', at: [0,3.45,2.85], size: [1.1,2.1,0.4], color: '201e1b', deg: 0, near: 1 },
    { t: 'box', at: [0,6.35,2.75], size: [3,0.45,0.8], color: '7c766a', deg: 0, near: 1 },
    { t: 'box', at: [-1.25,3.45,6.8], size: [0.7,2.3,1], color: '7c766a', deg: 0 },
    { t: 'box', at: [1.25,3.45,6.8], size: [0.7,2.3,1], color: '7c766a', deg: 0 },
    { t: 'box', at: [0,5.75,6.8], size: [3.6,0.55,1.2], color: '57534c', deg: 0, near: 1 },
    { t: 'box', at: [0,6.3,6.8], size: [2.2,0.45,0.9], color: '6c675e', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,6.8],
      layers: [[6.75,0.378],[6.975,0.25200000000000006],[7.155,0.378],[7.47,0.27],[7.92,0.05]],
      color: '6c675e',
      near: 1
    },
    { t: 'box', at: [0,0,7.2], size: [1.8,3.4,0.44], color: '6c675e', deg: 0 },
    { t: 'box', at: [0,0,7.62], size: [1.8,3.1,0.44], color: '6c675e', deg: 0 },
    { t: 'box', at: [0,0,8.04], size: [1.8,2.8,0.44], color: '6c675e', deg: 0 },
    { t: 'box', at: [0,0,8.46], size: [1.8,2.5,0.44], color: '6c675e', deg: 0 },
    { t: 'box', at: [0,0,8.88], size: [1.8,2.2,0.44], color: '6c675e', deg: 0 },
    { t: 'box', at: [0,0,9.3], size: [1.8,1.9,0.44], color: '6c675e', deg: 0, near: 1 },
    { t: 'box', at: [0,0,9.72], size: [1.8,1.6,0.44], color: '6c675e', deg: 0, near: 1 },
    { t: 'box', at: [0,0,10.14], size: [1.8,1.3,0.44], color: '6c675e', deg: 0, near: 1 },
    { t: 'box', at: [0,0,10.56], size: [1.8,1,0.44], color: '6c675e', deg: 0, near: 1 },
    { t: 'box', at: [0,0,10.98], size: [1.8,0.7,0.44], color: '6c675e', deg: 0, near: 1 },
    { t: 'box', at: [0,0,11.4], size: [1.8,0.4,0.44], color: '6c675e', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '7c766a',
      lines: [
        [[-1.15,4.1,7.1],[-1.15,3.3,8.6],0.24],
        [[-1.15,3.3,8.6],[-1.15,1.6,10.2],0.24],
        [[-1.15,1.6,10.2],[-1.15,0.9,11.6],0.3]
      ]
    },
    { t: 'box', at: [-1.15,0,9], size: [0.45,2,3], color: '57534c', deg: 0, near: 1 },
    { t: 'box', at: [-1.15,0,11.4], size: [0.7,0.9,1], color: '7c766a', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '7c766a',
      lines: [
        [[1.15,4.1,7.1],[1.15,3.3,8.6],0.24],
        [[1.15,3.3,8.6],[1.15,1.6,10.2],0.24],
        [[1.15,1.6,10.2],[1.15,0.9,11.6],0.3]
      ]
    },
    { t: 'box', at: [1.15,0,9], size: [0.45,2,3], color: '57534c', deg: 0, near: 1 },
    { t: 'box', at: [1.15,0,11.4], size: [0.7,0.9,1], color: '7c766a', deg: 0, near: 1 },
    { t: 'box', at: [-8,0,18], size: [4.8,0.7,4.8], color: '57534c', deg: 0, near: 1 },
    { t: 'box', at: [-8,0.7,18], size: [4,0.9,4], color: '6c675e', deg: 0, near: 1 },
    { t: 'box', at: [-8,1.6,18], size: [4.4,0.3,4.4], color: '7c766a', deg: 0, near: 1 },
    { t: 'box', at: [0,0,18], size: [4.8,0.7,4.8], color: '57534c', deg: 0, near: 1 },
    { t: 'box', at: [0,0.7,18], size: [4,0.9,4], color: '6c675e', deg: 0, near: 1 },
    { t: 'box', at: [0,1.6,18], size: [4.4,0.3,4.4], color: '7c766a', deg: 0, near: 1 },
    { t: 'box', at: [8,0,18], size: [4.8,0.7,4.8], color: '57534c', deg: 0, near: 1 },
    { t: 'box', at: [8,0.7,18], size: [4,0.9,4], color: '6c675e', deg: 0, near: 1 },
    { t: 'box', at: [8,1.6,18], size: [4.4,0.3,4.4], color: '7c766a', deg: 0, near: 1 },
    {
      t: 'wall',
      path: [[-2,25],[-22,25],[-22,-22],[22,-22],[22,25],[2,25]],
      h: 1.6,
      thick: 1,
      color: '6c675e',
      ragged: 0.04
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

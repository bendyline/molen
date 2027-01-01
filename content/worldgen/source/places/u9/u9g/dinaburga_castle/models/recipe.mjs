// Dinaburga Castle: The site of Dinaburga Castle above the Daugava: low heaps of boulder footings, a timber walkway and a stone scale model of the castle with red roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dinaburga_castle',
  title: 'Dinaburga Castle',
  anchor: [26.7248878,55.9123832],
  heading: 41,
  description: 'The site of Dinaburga Castle above the Daugava: low heaps of boulder footings, a timber walkway and a stone scale model of the castle with red roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.6,
    z: -29.6,
    step: 6,
    nx: 9,
    h: [0.4,0.6,0.8,1,1,1.1,1.2,1.2,1.4,0,0.3,0.5,0.7,0.8,0.9,1,1.1,1.3,-0.4,0,0.2,0.5,0.7,0.8,0.9,1,1.1,-0.8,-0.4,0,0.3,0.4,0.6,0.8,0.9,1,-1.3,-0.7,-0.3,0,0.3,0.5,0.7,0.8,0.9,-1.8,-1.2,-0.6,-0.3,0.1,0.3,0.6,0.8,0.9,-2.3,-1.7,-1.1,-0.5,-0.3,0.1,0.4,0.6,0.8,-3,-2.2,-1.6,-1.1,-0.6,-0.3,0.1,0.4,0.7,-3.6,-2.9,-2.2,-1.6,-1.1,-0.6,-0.2,0.2,0.4,-4.3,-3.6,-2.8,-2.1,-1.6,-1,-0.6,-0.2,0.2,-5.1,-4.3,-3.6,-2.8,-2.1,-1.6,-1.1,-0.6,-0.2,-5.9,-5.1,-4.3,-3.6,-2.9,-2.2,-1.6,-1,-0.5]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: { wall: '908a7e', trim: 'a39d90', roof: '93453a', base: '857e72', glass: '1d1812' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-10.8,12,5.2,2.2,0] },
      y: 0.7,
      h: 1.5,
      floors: 2,
      face: { style: 'slits', bay: 0.8, w: 0.24, h: 0.4, edge: 0.2 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, over: 0.15 }
    },
    {
      of: { rect: [-8.9,10.4,1.4,2,0] },
      y: 0.7,
      h: 1.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.1 }
    },
    {
      of: { circle: [-13.5,13,0.65,8,22.5] },
      y: 0.7,
      h: 3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'cone', rise: 0.9750000000000001, over: 0.1 }
    },
    {
      of: { circle: [-8,13,0.55,8,22.5] },
      y: 0.7,
      h: 2.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'cone', rise: 0.8250000000000001, over: 0.1 }
    },
    {
      of: { circle: [-13.3,10.7,0.45,8,22.5] },
      y: 0.7,
      h: 1.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'cone', rise: 0.675, over: 0.1 }
    },
    {
      of: { circle: [-10.5,13.2,0.4,8,22.5] },
      y: 0.7,
      h: 2.1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'cone', rise: 0.6000000000000001, over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'rock',
      at: [-10.8,12],
      w: 8.4,
      d: 5.4,
      h: 0.95,
      shape: [[0,1],[0.7,0.92],[1,0.78]],
      seed: 4,
      color: '8d867a',
      rough: 0.1
    },
    {
      t: 'wall',
      path: [[-13.5,10.7],[-14.600000000000001,9.8],[-7.200000000000001,9.6],[-8.200000000000001,11.4]],
      closed: false,
      h: 1.3,
      thick: 0.22,
      color: '908a7e'
    },
    {
      t: 'wall',
      path: [[-16,-25],[16,-24]],
      closed: false,
      thick: 1.3,
      h: 1.3,
      ragged: 0.6,
      step: 1.7,
      color: '8b857a',
      near: 2
    },
    { t: 'wall', path: [[-16,-25],[16,-24]], closed: false, thick: 1.3, h: 1.04, color: '8b857a', far: 1 },
    {
      t: 'wall',
      path: [[16,-24],[15,8]],
      closed: false,
      thick: 1.3,
      h: 1,
      ragged: 0.6,
      step: 1.7,
      color: '8b857a',
      near: 2
    },
    { t: 'wall', path: [[16,-24],[15,8]], closed: false, thick: 1.3, h: 0.8, color: '8b857a', far: 1 },
    {
      t: 'wall',
      path: [[15,14],[13,28]],
      closed: false,
      thick: 1.3,
      h: 0.9,
      ragged: 0.6,
      step: 1.7,
      color: '8b857a',
      near: 2
    },
    { t: 'wall', path: [[15,14],[13,28]], closed: false, thick: 1.3, h: 0.7200000000000001, color: '8b857a', far: 1 },
    {
      t: 'wall',
      path: [[13,28],[-6,29]],
      closed: false,
      thick: 1.3,
      h: 0.8,
      ragged: 0.6,
      step: 1.7,
      color: '8b857a',
      near: 2
    },
    { t: 'wall', path: [[13,28],[-6,29]], closed: false, thick: 1.3, h: 0.6400000000000001, color: '8b857a', far: 1 },
    {
      t: 'wall',
      path: [[-18,24],[-18,2]],
      closed: false,
      thick: 1.3,
      h: 1.1,
      ragged: 0.6,
      step: 1.7,
      color: '8b857a',
      near: 2
    },
    { t: 'wall', path: [[-18,24],[-18,2]], closed: false, thick: 1.3, h: 0.8800000000000001, color: '8b857a', far: 1 },
    {
      t: 'wall',
      path: [[-18,-6],[-16,-25]],
      closed: false,
      thick: 1.3,
      h: 1.5,
      ragged: 0.6,
      step: 1.7,
      color: '8b857a',
      near: 2
    },
    { t: 'wall', path: [[-18,-6],[-16,-25]], closed: false, thick: 1.3, h: 1.2000000000000002, color: '8b857a', far: 1 },
    {
      t: 'wall',
      path: [[-16,-6],[6,-9]],
      closed: false,
      thick: 1.3,
      h: 1,
      ragged: 0.6,
      step: 1.7,
      color: '8b857a',
      near: 2
    },
    { t: 'wall', path: [[-16,-6],[6,-9]], closed: false, thick: 1.3, h: 0.8, color: '8b857a', far: 1 },
    {
      t: 'wall',
      path: [[6,-9],[7,-23]],
      closed: false,
      thick: 1.3,
      h: 1.2,
      ragged: 0.6,
      step: 1.7,
      color: '8b857a',
      near: 2
    },
    { t: 'wall', path: [[6,-9],[7,-23]], closed: false, thick: 1.3, h: 0.96, color: '8b857a', far: 1 },
    {
      t: 'wall',
      path: [[-5,3],[-3,-8]],
      closed: false,
      thick: 1.3,
      h: 0.8,
      ragged: 0.6,
      step: 1.7,
      color: '8b857a',
      near: 2
    },
    { t: 'wall', path: [[-5,3],[-3,-8]], closed: false, thick: 1.3, h: 0.6400000000000001, color: '8b857a', far: 1 },
    {
      t: 'rock',
      at: [-14.5,-24],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 0,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [-15.34,-23.01],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 1,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-16.27,-24.38],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 2,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-5.73,-24.55],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 7,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [-7.02,-25.53],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 8,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-5.86,-26.16],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 9,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [8.79,-22.38],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 14,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [8.24,-22.55],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 15,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [10.42,-20.65],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 16,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [13.51,-8.14],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 21,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [14.2,-7.01],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 22,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [15.39,-7.96],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 23,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [14.67,7.49],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 28,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [15.97,6.73],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 29,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [15.09,5.62],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 30,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [12.14,23.73],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 35,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [12.86,23.24],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 36,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [10.7,25.11],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 37,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-1.52,27.73],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 42,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [-2.05,28.91],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 43,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-3.49,28.45],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 44,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-15.62,22.5],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 49,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [-16.91,22.01],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 50,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-16.31,20.51],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 51,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-17.07,-2.14],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 56,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [-17.93,-2.91],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 57,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-15.85,-1.22],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 58,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [2.54,-9.38],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 63,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [2.9,-8.25],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 64,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [4.56,-8.16],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 65,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-4.42,4.46],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 70,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [-3.17,4.29],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 71,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [-3.47,2.52],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 72,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    { t: 'rock', at: [7,15], w: 1.5, d: 1.2, h: 0.8, shape: 'boulder', seed: 77, color: '9a9388', detail: 0.12, near: 1 },
    {
      t: 'rock',
      at: [7.99,14.01],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 78,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [6.02,15.4],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 79,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [2.42,-24.45],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 84,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [2.25,-23.46],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 85,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [0.41,-22.85],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 86,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [15.45,-17.62],
      w: 1.5,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      seed: 91,
      color: '9a9388',
      detail: 0.12,
      near: 1
    },
    {
      t: 'rock',
      at: [14.27,-17.46],
      w: 1.28,
      d: 1.05,
      h: 0.68,
      shape: 'boulder',
      seed: 92,
      color: '8a8378',
      detail: 0.12,
      near: 2
    },
    {
      t: 'rock',
      at: [14.26,-19.35],
      w: 1.06,
      d: 0.8999999999999999,
      h: 0.56,
      shape: 'boulder',
      seed: 93,
      color: '9a9388',
      detail: 0.12,
      near: 2
    },
    {
      t: 'boxes',
      at: [[3,0,-4,1.9,0.22,0.95,-6],[3.12,0,-2.95,1.9,0.22,0.95,-6],[3.24,0,-1.9,1.9,0.22,0.95,-6],[3.36,0,-0.85,1.9,0.22,0.95,-6],[3.48,0,0.2,1.9,0.22,0.95,-6],[3.6,0,1.25,1.9,0.22,0.95,-6],[3.72,0,2.3,1.9,0.22,0.95,-6],[3.84,0,3.35,1.9,0.22,0.95,-6],[3.96,0,4.4,1.9,0.22,0.95,-6],[4.08,0,5.45,1.9,0.22,0.95,-6],[4.2,0,6.5,1.9,0.22,0.95,-6],[4.32,0,7.55,1.9,0.22,0.95,-6],[4.44,0,8.6,1.9,0.22,0.95,-6],[4.56,0,9.65,1.9,0.22,0.95,-6],[4.68,0,10.7,1.9,0.22,0.95,-6],[4.8,0,11.75,1.9,0.22,0.95,-6],[4.92,0,12.8,1.9,0.22,0.95,-6],[5.04,0,13.85,1.9,0.22,0.95,-6],[5.16,0,14.9,1.9,0.22,0.95,-6],[5.28,0,15.95,1.9,0.22,0.95,-6],[5.4,0,17,1.9,0.22,0.95,-6],[5.52,0,18.05,1.9,0.22,0.95,-6],[5.64,0,19.1,1.9,0.22,0.95,-6],[5.76,0,20.15,1.9,0.22,0.95,-6],[5.88,0,21.2,1.9,0.22,0.95,-6],[6,0,22.25,1.9,0.22,0.95,-6],[6.12,0,23.3,1.9,0.22,0.95,-6],[6.24,0,24.35,1.9,0.22,0.95,-6],[6.36,0,25.4,1.9,0.22,0.95,-6],[6.48,0,26.45,1.9,0.22,0.95,-6]],
      color: '7a5c42'
    },
    {
      t: 'rods',
      color: '6a4e38',
      lines: [
        [[4.1,0,-4],[4.1,1.15,-4],0.07],
        [[4.46,0,-0.9],[4.46,1.15,-0.9],0.07],
        [[4.82,0,2.2],[4.82,1.15,2.2],0.07],
        [[5.18,0,5.3],[5.18,1.15,5.3],0.07],
        [[5.54,0,8.4],[5.54,1.15,8.4],0.07],
        [[5.9,0,11.5],[5.9,1.15,11.5],0.07],
        [[6.26,0,14.6],[6.26,1.15,14.6],0.07],
        [[6.62,0,17.7],[6.62,1.15,17.7],0.07],
        [[6.98,0,20.8],[6.98,1.15,20.8],0.07],
        [[7.34,0,23.9],[7.34,1.15,23.9],0.07],
        [[7.7,0,27],[7.7,1.15,27],0.07],
        [[4.1,1.1,-4],[7.7,1.1,27],0.06]
      ]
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

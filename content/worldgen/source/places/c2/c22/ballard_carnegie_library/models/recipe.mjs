// Ballard Carnegie Library: The 1904 Ballard Carnegie Library in Seattle: a square dark-red brick block on a stone basement with a deep-eaved hip roof, and a projecting entrance bay with a pediment and round window, a lettered frieze and an open round arch above the recessed door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballard_carnegie_library',
  title: 'Ballard Carnegie Library',
  anchor: [-122.38344021,47.6689539],
  heading: 0,
  description: 'The 1904 Ballard Carnegie Library in Seattle: a square dark-red brick block on a stone basement with a deep-eaved hip roof, and a projecting entrance bay with a pediment and round window, a lettered frieze and an open round arch above the recessed door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: '825247', trim: 'c3b39c', roof: '54545a', base: '948a7a', glass: '303b45', door: '3d2a22' },
  mat: { wall: 'brick', roof: 'shingle_asphalt', base: 'stone_sandstone', trim: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-10.8,-4.3],[-10.9,8.1],[10.6,7.6],[10.6,-4.1],[7.6,-4.3],[6.5,-6.7],[5.3,-8.1],[3.5,-9.3],[1.3,-10.3],[-1.1,-10.3],[-2.9,-9.8],[-5.5,-8.1],[-6.9,-5.7],[-7.3,-4.3]]
      },
      h: 10.2,
      floors: [1.5,4.4,4.3],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.35,
        h: 0.66,
        frame: 'e8e2d2',
        surround: 'lintel',
        edge: 0.7,
        rows: { "0": { style: 'georgian', h: 0.5, w: 1.1, surround: 'none' } }
      },
      base: { h: 1.6, out: 0.14 },
      courses: [2],
      cornice: 'classical',
      corniceScale: 1.5,
      corniceColor: '6b5248',
      dentils: true,
      roof: { type: 'hip', pitch: 24, over: 0.9 }
    },
    {
      of: { rect: [0,9.1,11,3.2,0] },
      y: 9.2,
      h: 1.1,
      color: '825247',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'c3b39c',
      dentils: true,
      roof: { type: 'gable', pitch: 25, dir: 90, over: 0.55, gableColor: 'c3b39c' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0,10.1],
      w: 10.6,
      h: 5,
      thick: 0.7,
      color: '825247',
      arches: [{"w":3.8,"h":4.4,"head":"flat"}],
      cornice: 'band'
    },
    {
      t: 'gate',
      at: [0,10.08],
      y: 5,
      w: 10.54,
      h: 4.2,
      thick: 0.64,
      color: '825247',
      arches: [{"w":3.5,"h":3.7,"head":"round"}]
    },
    { t: 'box', at: [-5.05,0,8.8], size: [0.45,9.18,1.9], color: '825247' },
    { t: 'box', at: [5.05,0,8.8], size: [0.45,9.18,1.9], color: '825247' },
    { t: 'door', edge: 1, u: 0.5, y: 1.6, w: 2.2, h: 2.8, lights: [2,3] },
    { t: 'window', edge: 1, u: 0.5, y: 6.2, w: 2.4, h: 2.6, head: 'round', frame: 'e8e2d2', lights: [3,2] },
    { t: 'box', at: [0,0,8.9], size: [3.8,1.55,1.9], color: '948a7a' },
    { t: 'column', at: [-1.65,10.35], y: 1.6, h: 3, r: 0.2, color: 'ece7da' },
    { t: 'column', at: [1.65,10.35], y: 1.6, h: 3, r: 0.2, color: 'ece7da' },
    { t: 'box', at: [0,4.5,10.7], size: [5.4,0.45,1.1], color: 'd3c7b0' },
    { t: 'box', at: [0,4.95,11.15], size: [5.2,0.65,0.2], color: 'c3b39c' },
    {
      t: 'rods',
      color: 'd3c7b0',
      lines: [
        [[-1.97,6.95,10.48],[-1.8735813371014525,7.558763478918647,10.48],0.2],
        [[-1.8735813371014525,7.558763478918647,10.48],[-1.5937634789186466,8.107936947016173,10.48],0.2],
        [[-1.5937634789186466,8.107936947016173,10.48],[-1.157936947016172,8.543763478918647,10.48],0.2],
        [[-1.157936947016172,8.543763478918647,10.48],[-0.6087634789186465,8.823581337101453,10.48],0.2],
        [[-0.6087634789186465,8.823581337101453,10.48],[-1.2062770971601428e-16,8.92,10.48],0.2],
        [[-1.2062770971601428e-16,8.92,10.48],[0.6087634789186462,8.823581337101453,10.48],0.2],
        [[0.6087634789186462,8.823581337101453,10.48],[1.1579369470161718,8.543763478918647,10.48],0.2],
        [[1.1579369470161718,8.543763478918647,10.48],[1.5937634789186463,8.107936947016173,10.48],0.2],
        [[1.5937634789186463,8.107936947016173,10.48],[1.8735813371014525,7.558763478918647,10.48],0.2],
        [[1.8735813371014525,7.558763478918647,10.48],[1.97,6.95,10.48],0.2]
      ]
    },
    { t: 'box', at: [-3.55,6.6,10.46], size: [1.2,1.2,0.1], color: 'c3b39c' },
    { t: 'box', at: [-3.55,6.82,10.53], size: [0.76,0.76,0.1], slot: 'glass', bars: false },
    { t: 'box', at: [-3.55,2.3,10.47], size: [1,1.7,0.1], color: 'c3b39c' },
    { t: 'box', at: [-3.55,2.42,10.54], size: [0.7,1.4,0.1], slot: 'glass' },
    { t: 'box', at: [3.55,6.6,10.46], size: [1.2,1.2,0.1], color: 'c3b39c' },
    { t: 'box', at: [3.55,6.82,10.53], size: [0.76,0.76,0.1], slot: 'glass', bars: false },
    { t: 'box', at: [3.55,2.3,10.47], size: [1,1.7,0.1], color: 'c3b39c' },
    { t: 'box', at: [3.55,2.42,10.54], size: [0.7,1.4,0.1], slot: 'glass' },
    { t: 'box', at: [-4.6,5.1,10.5], size: [0.5,3.6,0.14], color: '8f5c50' },
    { t: 'box', at: [-2.45,5.1,10.5], size: [0.5,3.6,0.14], color: '8f5c50' },
    { t: 'box', at: [2.45,5.1,10.5], size: [0.5,3.6,0.14], color: '8f5c50' },
    { t: 'box', at: [4.6,5.1,10.5], size: [0.5,3.6,0.14], color: '8f5c50' },
    { t: 'box', at: [0,9.25,10.75], size: [10.6,0.75,0.14], color: 'c3b39c' },
    { t: 'box', at: [-3.6,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-3.255,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-2.91,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-2.5650000000000004,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-2.22,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-1.8750000000000002,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-1.5300000000000002,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-1.185,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-0.8400000000000003,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-0.49500000000000055,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [-0.15000000000000036,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [0.19499999999999984,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [0.5399999999999996,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [0.8849999999999993,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [1.23,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [1.5749999999999997,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [1.9199999999999995,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [2.2649999999999992,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [2.609999999999999,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [2.9549999999999996,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [3.2999999999999994,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'box', at: [3.644999999999999,9.45,10.85], size: [0.2,0.36,0.04], color: '5a4a40' },
    { t: 'rose', mass: 1, edge: 0, y: 1.85, r: 0.55, petals: 6, trim: 'e8e2d2' },
    { t: 'steps', edge: 1, w: 3.8, n: 8, h: 1.6, out: 0.3, x: 10.75 },
    { t: 'rods', color: '33322f', lines: [[[-1.9,2.5,10.9],[-1.9,1,13.6],0.06],[[1.9,2.5,10.9],[1.9,1,13.6],0.06]] },
    { t: 'chimneys', at: [[-7,2,14,0.8,1],[7,2,14,0.8,1]], color: '7a4a40' }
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

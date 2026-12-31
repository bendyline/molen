// Mouse Museum: The Mouse Museum in Myshkin: a pale yellow wooden house with blue window frames, a dark timber gabled attic, a porch on white balusters and posts, a painted picket fence and mouse figures by the steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mouse_museum',
  title: 'Mouse Museum',
  anchor: [38.4506812,57.7837746],
  heading: 0.644995,
  description: 'The Mouse Museum in Myshkin: a pale yellow wooden house with blue window frames, a dark timber gabled attic, a porch on white balusters and posts, a painted picket fence and mouse figures by the steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-7.67,4.38],[7.67,4.37],[7.56,-4.47],[-7.66,-4.37]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'd8cc8e', trim: '2f78a8', roof: '7b8084', base: '4c4036', glass: '35404a', wall2: '6a4a34', door: '6a4a34' },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'wood_log',
    roof: 'metal_standing_seam',
    trim: 'wood_painted_lap',
    base: 'wood_vertical'
  },
  masses: [
    {
      of: 'plan',
      h: 4.4,
      floors: [1.2,3.2],
      face: {
        style: 'cottage',
        bay: 2.2,
        w: 1.05,
        h: 0.54,
        sillAt: 0.26,
        lights: [2,2],
        surround: 'pediment',
        trim: '2f78a8',
        frame: 'f4f2ec',
        rows: { "0": 'blank' }
      },
      base: { h: 1.2, out: 0.08 },
      cornice: 'eaves',
      corniceColor: '2f78a8',
      roof: { type: 'hip', pitch: 30, over: 0.6, top: 1.5 }
    },
    {
      of: { rect: [-1.4,-0.2,5.6,6.4,0] },
      y: 5.2,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: {
        style: 'cottage',
        bay: 1.3,
        w: 0.8,
        h: 0.5,
        sillAt: 0.26,
        lights: [2,2],
        surround: 'pediment',
        trim: '2f78a8',
        frame: 'f4f2ec'
      },
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.8, verge: 'board', gableColor: '7a5a40', trim: '2f78a8' }
    }
  ],
  parts: [
    { t: 'box', at: [1.6,0,5.5], size: [4.4,1.2,1.8], color: '4c4036', deg: 0 },
    { t: 'box', at: [-0.45,1.2,6.2], size: [0.2,2.8,0.2], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [3.65,1.2,6.2], size: [0.2,2.8,0.2], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [1.6,2.05,6.3], size: [4.1,0.12,0.14], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [-0.2,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [0.08000000000000002,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [0.36000000000000004,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [0.6400000000000001,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [0.9200000000000002,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [1.2000000000000002,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [1.4800000000000002,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [1.7600000000000002,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [2.04,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [2.3200000000000003,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [2.6,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [2.88,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [3.16,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'box', at: [3.4400000000000004,1.2,6.3], size: [0.1,0.85,0.08], color: 'f0ead8', deg: 0 },
    { t: 'sheet', color: 'f0ead8', faces: [[[-0.9,4,6.6],[4.1,4,6.6],[1.6,5.5,6.6]]] },
    {
      t: 'rods',
      color: '2f78a8',
      lines: [
        [[-0.95,4,6.62],[1.6,5.56,6.62],0.12],
        [[4.15,4,6.62],[1.6,5.56,6.62],0.12],
        [[-0.95,4,6.62],[4.15,4,6.62],0.1]
      ]
    },
    { t: 'rods', color: '7b8084', lines: [[[-0.8,4.05,5.5],[1.6,5.52,5.5],0.5],[[4,4.05,5.5],[1.6,5.52,5.5],0.5]] },
    { t: 'box', at: [1.6,4.35,6.66], size: [1.9,0.2,0.05], color: 'b4322c', deg: 0 },
    { t: 'box', at: [1.6,4.7,6.66], size: [1.1,0.18,0.05], color: 'b4322c', deg: 0 },
    { t: 'door', edge: 0, u: 0.63, y: 1.2, w: 1.1, h: 2.3 },
    { t: 'steps', edge: 0, u: 0.63, n: 6, w: 1.6, h: 1.2, out: 3.8, color: '6a5240' },
    { t: 'chimneys', at: [[3.5,-1,8,0.6,0.6]], color: 'a8604a' },
    { t: 'box', at: [-3.4,1.4,4.9], size: [1.6,2.4,0.12], color: '23549c', deg: 0 },
    { t: 'box', at: [-3.4,2.4,4.99], size: [1.1,0.9,0.05], color: 'e8c02c', deg: 0 },
    { t: 'box', at: [-4.6,0,7.2], size: [0.8,0.9,0.12], color: 'b8342c', deg: 0 },
    { t: 'box', at: [-4.6,0.9,7.2], size: [0.6,0.55,0.12], color: '8a8e92', deg: 0 },
    { t: 'box', at: [-4.9399999999999995,1.4,7.2], size: [0.28,0.28,0.1], color: 'd8969c', deg: 0 },
    { t: 'box', at: [-4.26,1.4,7.2], size: [0.28,0.28,0.1], color: 'd8969c', deg: 0 },
    { t: 'box', at: [-3.4,0,7.2], size: [0.8,0.9,0.12], color: 'b8342c', deg: 0 },
    { t: 'box', at: [-3.4,0.9,7.2], size: [0.6,0.55,0.12], color: '8a8e92', deg: 0 },
    { t: 'box', at: [-3.7399999999999998,1.4,7.2], size: [0.28,0.28,0.1], color: 'd8969c', deg: 0 },
    { t: 'box', at: [-3.06,1.4,7.2], size: [0.28,0.28,0.1], color: 'd8969c', deg: 0 },
    { t: 'box', at: [-6.4,0,8], size: [0.12,0.8,0.05], color: 'b83a30', deg: 0 },
    { t: 'box', at: [-6.180000000000001,0,8], size: [0.12,0.8,0.05], color: '2f78a8', deg: 0 },
    { t: 'box', at: [-5.96,0,8], size: [0.12,0.8,0.05], color: '3f8a4a', deg: 0 },
    { t: 'box', at: [-5.74,0,8], size: [0.12,0.8,0.05], color: 'd8b02c', deg: 0 },
    { t: 'box', at: [-5.5200000000000005,0,8], size: [0.12,0.8,0.05], color: 'b83a30', deg: 0 },
    { t: 'box', at: [-5.300000000000001,0,8], size: [0.12,0.8,0.05], color: '2f78a8', deg: 0 },
    { t: 'box', at: [-5.08,0,8], size: [0.12,0.8,0.05], color: '3f8a4a', deg: 0 },
    { t: 'box', at: [-4.86,0,8], size: [0.12,0.8,0.05], color: 'd8b02c', deg: 0 },
    { t: 'box', at: [-4.640000000000001,0,8], size: [0.12,0.8,0.05], color: 'b83a30', deg: 0 },
    { t: 'box', at: [-4.42,0,8], size: [0.12,0.8,0.05], color: '2f78a8', deg: 0 },
    { t: 'box', at: [-4.2,0,8], size: [0.12,0.8,0.05], color: '3f8a4a', deg: 0 },
    { t: 'box', at: [-3.9800000000000004,0,8], size: [0.12,0.8,0.05], color: 'd8b02c', deg: 0 },
    { t: 'box', at: [-3.7600000000000002,0,8], size: [0.12,0.8,0.05], color: 'b83a30', deg: 0 },
    { t: 'box', at: [-3.5400000000000005,0,8], size: [0.12,0.8,0.05], color: '2f78a8', deg: 0 },
    { t: 'box', at: [-3.3200000000000003,0,8], size: [0.12,0.8,0.05], color: '3f8a4a', deg: 0 },
    { t: 'box', at: [-3.1000000000000005,0,8], size: [0.12,0.8,0.05], color: 'd8b02c', deg: 0 },
    { t: 'box', at: [-2.8800000000000003,0,8], size: [0.12,0.8,0.05], color: 'b83a30', deg: 0 },
    { t: 'box', at: [-2.66,0,8], size: [0.12,0.8,0.05], color: '2f78a8', deg: 0 },
    { t: 'box', at: [-2.4400000000000004,0,8], size: [0.12,0.8,0.05], color: '3f8a4a', deg: 0 },
    { t: 'box', at: [-2.2200000000000006,0,8], size: [0.12,0.8,0.05], color: 'd8b02c', deg: 0 },
    { t: 'box', at: [-2,0,8], size: [0.12,0.8,0.05], color: 'b83a30', deg: 0 },
    { t: 'box', at: [-1.7800000000000002,0,8], size: [0.12,0.8,0.05], color: '2f78a8', deg: 0 },
    { t: 'box', at: [-1.5600000000000005,0,8], size: [0.12,0.8,0.05], color: '3f8a4a', deg: 0 },
    { t: 'box', at: [-1.3400000000000007,0,8], size: [0.12,0.8,0.05], color: 'd8b02c', deg: 0 },
    { t: 'box', at: [-1.12,0,8], size: [0.12,0.8,0.05], color: 'b83a30', deg: 0 },
    { t: 'box', at: [-0.9000000000000004,0,8], size: [0.12,0.8,0.05], color: '2f78a8', deg: 0 },
    { t: 'box', at: [-0.6800000000000006,0,8], size: [0.12,0.8,0.05], color: '3f8a4a', deg: 0 },
    { t: 'box', at: [-0.45999999999999996,0,8], size: [0.12,0.8,0.05], color: 'd8b02c', deg: 0 },
    { t: 'box', at: [-0.2400000000000002,0,8], size: [0.12,0.8,0.05], color: 'b83a30', deg: 0 },
    { t: 'box', at: [-0.020000000000000462,0,8], size: [0.12,0.8,0.05], color: '2f78a8', deg: 0 }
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

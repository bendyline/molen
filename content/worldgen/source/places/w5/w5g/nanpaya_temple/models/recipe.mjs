// Nanpaya Temple: Nanpaya in Bagan: a low square sandstone temple on a heavily moulded base with corner piers, pedimented windows and a toothed parapet, an entrance porch with a red brick arch and flanking stairs to the east, and a curved tower above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nanpaya_temple',
  title: 'Nanpaya Temple',
  anchor: [94.8588444,21.1525111],
  heading: 92,
  description: 'Nanpaya in Bagan: a low square sandstone temple on a heavily moulded base with corner piers, pedimented windows and a toothed parapet, an entrance porch with a red brick arch and flanking stairs to the east, and a curved tower above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'a58e68', trim: 'b59c74', roof: '7d6b50', base: '8a7558', glass: '3a332a', door: '251c16' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,1.8,10.4,10.4,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1, h: 0.36, sillAt: 0.34, head: 'flat', surround: 'pediment', glass: '4a4034' },
      base: { h: 1.5, out: 0.55 },
      courses: false,
      cornice: 'classical',
      quoins: false,
      pilasters: { bay: 10, w: 0.9, d: 0.22 },
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [0,-5.4,7,4,0] },
      h: 6.5,
      floors: 1,
      face: 'blank',
      base: { h: 1.5, out: 0.45 },
      cornice: 'classical',
      pilasters: { bay: 7, w: 0.8, d: 0.2 },
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [0,1.8,5.6,5.6,0] },
      y: 7,
      h: 1.2,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,1.8,4.4,4.4,0] },
      y: 8.2,
      h: 1,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [0.45,1.05], h: 0.22, out: 0.42, color: '7d6b50' },
    { t: 'bands', mass: 1, ys: [0.45,1.05], h: 0.22, out: 0.36, color: '7d6b50' },
    {
      t: 'turned',
      at: [0,1.8],
      slot: 'wall',
      color: 'a58e68',
      n: 8,
      deg: 22.5,
      layers: [[9.2,1.95],[9.6,1.95],[9.6,1.6],[10.8,1.66],[12,1.5],[13,1.12],[13.6,0.6],[13.8,0.3]]
    },
    {
      t: 'turned',
      at: [0,1.8],
      slot: 'wall',
      color: '7d6b50',
      n: 8,
      deg: 22.5,
      layers: [[10.1,1.73],[10.24,1.73]],
      near: 1
    },
    {
      t: 'turned',
      at: [0,1.8],
      slot: 'wall',
      color: '7d6b50',
      n: 8,
      deg: 22.5,
      layers: [[10.8,1.73],[10.940000000000001,1.73]],
      near: 1
    },
    {
      t: 'turned',
      at: [0,1.8],
      slot: 'wall',
      color: '7d6b50',
      n: 8,
      deg: 22.5,
      layers: [[11.5,1.73],[11.64,1.73]],
      near: 1
    },
    {
      t: 'turned',
      at: [0,1.8],
      slot: 'wall',
      color: '7d6b50',
      n: 8,
      deg: 22.5,
      layers: [[12.2,1.5],[12.34,1.46]],
      near: 1
    },
    {
      t: 'turned',
      at: [0,1.8],
      slot: 'wall',
      color: '7d6b50',
      n: 8,
      layers: [[13.75,0.55],[14,0.6],[14.3,0.25],[14.9,0.05]]
    },
    { t: 'box', at: [-4.9,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-4.9,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-4.050000000000001,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-4.050000000000001,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-3.2000000000000006,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-3.2000000000000006,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-2.3500000000000005,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-2.3500000000000005,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-1.5000000000000004,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-1.5000000000000004,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-0.6500000000000005,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-0.6500000000000005,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [0.1999999999999995,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [0.1999999999999995,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [1.0499999999999994,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [1.0499999999999994,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [1.8999999999999995,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [1.8999999999999995,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [2.7499999999999996,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [2.7499999999999996,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [3.5999999999999996,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [3.5999999999999996,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [4.449999999999999,7.35,-3.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [4.449999999999999,7.35,6.8], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,-2.3500000000000005], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,-2.3500000000000005], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,-1.5000000000000002], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,-1.5000000000000002], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,-0.6500000000000001], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,-0.6500000000000001], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,0.19999999999999996], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,0.19999999999999996], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,1.0499999999999998], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,1.0499999999999998], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,1.9], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,1.9], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,2.75], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,2.75], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,3.5999999999999996], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,3.5999999999999996], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,4.45], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,4.45], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-5,7.35,5.3], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [5,7.35,5.3], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-3.2,6.85,-7.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-3.2,6.85,-3.6000000000000005], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-2.35,6.85,-7.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-2.35,6.85,-3.6000000000000005], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-1.5,6.85,-7.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-1.5,6.85,-3.6000000000000005], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-0.65,6.85,-7.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-0.65,6.85,-3.6000000000000005], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [0.19999999999999996,6.85,-7.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    {
      t: 'box',
      at: [0.19999999999999996,6.85,-3.6000000000000005],
      size: [0.45,0.45,0.32],
      color: '7d6b50',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [1.0499999999999998,6.85,-7.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    {
      t: 'box',
      at: [1.0499999999999998,6.85,-3.6000000000000005],
      size: [0.45,0.45,0.32],
      color: '7d6b50',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [1.9,6.85,-7.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [1.9,6.85,-3.6000000000000005], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [2.75,6.85,-7.2], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [2.75,6.85,-3.6000000000000005], size: [0.45,0.45,0.32], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-3.3,6.85,-6.3500000000000005], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [3.3,6.85,-6.3500000000000005], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-3.3,6.85,-5.5], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [3.3,6.85,-5.5], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [-3.3,6.85,-4.65], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [3.3,6.85,-4.65], size: [0.32,0.45,0.45], color: '7d6b50', deg: 0, near: 1 },
    { t: 'box', at: [0,1.4,-7.45], size: [3.6,3,0.2], color: 'a46a50', deg: 0 },
    { t: 'turned', at: [0,-7.4], slot: 'wall', color: 'a46a50', n: 4, deg: 0, layers: [[4.4,0.1],[4.5,0.1]] },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a46a50',
      faces: [[[-1.8,4.4,-7.56],[-1.3,5.3,-7.56],[0,5.9,-7.56],[1.3,5.3,-7.56],[1.8,4.4,-7.56]]]
    },
    {
      t: 'sheet',
      slot: 'door',
      color: '241b14',
      faces: [
        [[-1.1,1.5,-7.62],[-1.1,4.1,-7.62],[-0.65,4.8,-7.62],[0,5.05,-7.62],[0.65,4.8,-7.62],[1.1,4.1,-7.62],[1.1,1.5,-7.62]]
      ]
    },
    { t: 'box', at: [0,0,-7.75], size: [2.4,1.5,0.36], color: '8f7a5a', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-8.11], size: [2.4,1.2,0.36], color: '8f7a5a', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-8.47], size: [2.4,0.9,0.36], color: '8f7a5a', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-8.83], size: [2.4,0.6000000000000001,0.36], color: '8f7a5a', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-9.19], size: [2.4,0.30000000000000004,0.36], color: '8f7a5a', deg: 0, near: 1 },
    { t: 'box', at: [-2.3,0,-7.75], size: [1.3,2.4,0.55], color: 'a58e68', deg: 0 },
    { t: 'box', at: [-2.3,0,-8.3], size: [1.3,1.8499999999999999,0.55], color: 'a58e68', deg: 0 },
    { t: 'box', at: [-2.3,0,-8.85], size: [1.3,1.2999999999999998,0.55], color: 'a58e68', deg: 0 },
    { t: 'box', at: [-2.3,0,-9.4], size: [1.3,0.7499999999999998,0.55], color: 'a58e68', deg: 0 },
    { t: 'box', at: [2.3,0,-7.75], size: [1.3,2.4,0.55], color: 'a58e68', deg: 0 },
    { t: 'box', at: [2.3,0,-8.3], size: [1.3,1.8499999999999999,0.55], color: 'a58e68', deg: 0 },
    { t: 'box', at: [2.3,0,-8.85], size: [1.3,1.2999999999999998,0.55], color: 'a58e68', deg: 0 },
    { t: 'box', at: [2.3,0,-9.4], size: [1.3,0.7499999999999998,0.55], color: 'a58e68', deg: 0 }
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

// Samay Huasi: The country house of Joaquín V. González near Chilecito, now a museum: white cubic buildings with ochre bands, a square two-storey block and low wings with a porch, around a paved yard with a low wall of round stones.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'samay_huasi',
  title: 'Samay Huasi',
  anchor: [-67.4795103,-29.1739647],
  heading: 0,
  description: 'The country house of Joaquín V. González near Chilecito, now a museum: white cubic buildings with ochre bands, a square two-storey block and low wings with a porch, around a paved yard with a low wall of round stones.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.3,
    z: -11.5,
    step: 6,
    nx: 10,
    h: [-0.3,0,0.3,0.5,0.5,0.5,0.5,0.5,0.5,0.3,-0.6,-0.2,0.1,0.4,0.4,0.4,0.4,0.4,0.4,0.1,-0.6,-0.4,-0.2,0,0,0,0,0,0,-0.2,-0.6,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.8,-0.8,-0.8,-0.8,-0.7,-0.6,-0.6,-0.7,-0.8,-0.8,-1.1,-1.1,-1.1,-1,-0.9,-0.7,-0.7,-0.9,-1,-1.1,-1.4,-1.4,-1.4,-1.3,-1,-0.7,-0.7,-1,-1.3,-1.4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'f3f1ea', wall2: 'a89a86', trim: 'c98a3c', roof: 'b7a88f', base: 'c08238', glass: '2e3438', door: '4a3524' },
  mat: { wall: 'plaster_lime', wall2: 'stone_drywall', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: { rect: [2.4000000000000004,-2.9000000000000004,10,9,0] },
      h: 7.1,
      floors: [3.7,3],
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 0.85,
        h: 0.26,
        sillAt: 0.42,
        lights: [2,2],
        surround: 'none',
        rows: { "0": { bay: 4.6, w: 1, h: 0.5, sillAt: 0.2 } }
      },
      faces: { "0": 'blank' },
      base: { h: 0.75, out: 0.04 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [-10.2,-4.2,15.6,5.6,0] },
      h: 3.7,
      floors: 1,
      face: { style: 'cottage', bay: 3.7, w: 1.15, h: 0.62, sillAt: 0.02, lights: [2,3], surround: 'none', glass: '3a2c22' },
      base: { h: 0.7, out: 0.04 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [-10.25,0,15.5,3,0] },
      y: 2.95,
      h: 0.32,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 5, over: 0.3, color: 'a5714f' }
    },
    {
      of: { rect: [18.5,3.4,8.4,15,14] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 3.9, w: 1.1, h: 0.46, sillAt: 0.22, lights: [2,3], surround: 'flat', trim: '8a5a34' },
      base: { h: 0.75, out: 0.04 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [10.65,-4.5,6.7,5.4,0] },
      h: 3.7,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.46, sillAt: 0.22, lights: [2,3], surround: 'none' },
      base: { h: 0.7, out: 0.04 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, edges: 'all', ys: [6.35], h: 0.34, d: 0.09, color: 'c98a3c' },
    { t: 'bands', mass: 1, edges: 'all', ys: [3.1], h: 0.3, d: 0.08, color: 'c98a3c' },
    { t: 'bands', mass: 3, edges: 'all', ys: [3.35], h: 0.3, d: 0.08, color: 'c98a3c' },
    { t: 'bands', mass: 4, edges: 'all', ys: [3.1], h: 0.3, d: 0.08, color: 'c98a3c' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.4,
      y: 4.6,
      w: 0.75,
      h: 0.75,
      head: 'flat',
      surround: 'none',
      trim: 'e6e2d6',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.2,
      y: 4.6,
      w: 0.75,
      h: 0.75,
      head: 'flat',
      surround: 'none',
      trim: 'e6e2d6',
      lights: [1,1]
    },
    { t: 'door', mass: 0, edge: 0, x: 1.6, w: 1.1, h: 2.3, surround: 'none', color: '3a2c22' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 7.6,
      y: 1.1,
      w: 1.1,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      trim: '8a5a34',
      lights: [2,3]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'f3f1ea',
      at: [[-17.7,0,1.2,0.5,2.95,0.5,0],[-14,0,1.2,0.5,2.95,0.5,0],[-10.3,0,1.2,0.5,2.95,0.5,0],[-6.6,0,1.2,0.5,2.95,0.5,0],[-2.95,0,1.2,0.5,2.95,0.5,0]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'c08238',
      at: [[-17.7,0,1.2,0.56,0.7,0.56,0],[-14,0,1.2,0.56,0.7,0.56,0],[-10.3,0,1.2,0.56,0.7,0.56,0],[-6.6,0,1.2,0.56,0.7,0.56,0],[-2.95,0,1.2,0.56,0.7,0.56,0]]
    },
    { t: 'door', mass: 3, edge: 3, x: 6, w: 1.2, h: 2.4, surround: 'flat', color: '4a3524' },
    { t: 'wall', slot: 'wall2', color: 'a89a86', path: [[-18,17.5],[8,17.5]], h: 0.85, thick: 0.5 },
    { t: 'turned', at: [-7,9], slot: 'wall2', color: 'a89a86', n: 20, layers: [[0,2.3],[0.8,2.3],[0.8,1.9],[0.6,1.85]] },
    {
      t: 'turned',
      at: [-1.6,3.4],
      slot: 'trim',
      color: 'a8553a',
      near: 1,
      layers: [[0,0.28],[0.35,0.55],[0.75,0.6],[1.1,0.42],[1.25,0.36],[1.35,0.45]]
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

// Durlston Castle: Durlston Castle above Swanage: a stone entrance block with a great arched door, red panels and a red-and-white parapet with ball finials, two octagonal battlemented turrets behind it, and rubble-stone towers with a corner bartizan.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'durlston_castle',
  title: 'Durlston Castle',
  anchor: [-1.95278044,50.59509933],
  heading: -19.65382406,
  description: 'Durlston Castle above Swanage: a stone entrance block with a great arched door, red panels and a red-and-white parapet with ball finials, two octagonal battlemented turrets behind it, and rubble-stone towers with a corner bartizan.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.5,
    z: -10.2,
    step: 6,
    nx: 10,
    h: [8.4,7,5.5,4,2.5,1,-0.4,-1.9,-3.2,-4.6,6.6,5.4,4.1,2.8,1.4,0,-1.4,-2.6,-3.8,-5,4.9,3.7,2.5,1.3,0.1,-1.1,-2.3,-3.4,-4.5,-5.7,2.9,1.9,0.9,-0.1,-1.2,-2.3,-3.3,-4.3,-5.3,-6.3,1,0,-0.9,-1.8,-2.7,-3.5,-4.4,-5.3,-6.3,-7.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a89c84', trim: 'cabfa6', roof: '6d7278', base: '877c68', glass: '3a4650', door: '3a3430' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [10,1.6,15.4,11,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'classical', bay: 3.2, w: 2.1, h: 0.5, lights: [3,2], surround: 'flat', trim: 'cabfa6', frame: 'e8e4d8' },
      base: { h: 0.8 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4,0,13,9.6,0] },
      h: 5,
      floors: 1,
      face: { style: 'classical', bay: 3.6, w: 2.1, h: 0.56, lights: [3,2], surround: 'flat', trim: 'cabfa6', frame: 'e8e4d8' },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-15.8,-1.6,10.6,8,0] },
      y: 0.02,
      h: 8.4,
      floors: 2,
      face: { style: 'slits', bay: 3.6 },
      cornice: 'corbel',
      color: '958a74',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [9.4,-2.2,6.4,5.6,0] },
      y: 6.4,
      h: 5,
      floors: [2.4,2.6],
      face: { style: 'classical', bay: 2, w: 1.4, h: 0.6, frame: 'e8e4d8' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 3.6, h: 4.2, head: 'round', surround: 'arch' },
    { t: 'relief', mass: 0, edge: 0, x: 0.25, y: 0.9, w: 0.45, h: 5.2, d: 0.2, color: 'cabfa6' },
    { t: 'relief', mass: 0, edge: 0, x: 2.3500000000000005, y: 0.9, w: 0.45, h: 5.2, d: 0.2, color: 'cabfa6' },
    { t: 'relief', mass: 0, edge: 0, x: 4.800000000000001, y: 0.9, w: 0.45, h: 5.2, d: 0.2, color: 'cabfa6' },
    { t: 'relief', mass: 0, edge: 0, x: 10.6, y: 0.9, w: 0.45, h: 5.2, d: 0.2, color: 'cabfa6' },
    { t: 'relief', mass: 0, edge: 0, x: 13.05, y: 0.9, w: 0.45, h: 5.2, d: 0.2, color: 'cabfa6' },
    { t: 'relief', mass: 0, edge: 0, x: 15.15, y: 0.9, w: 0.45, h: 5.2, d: 0.2, color: 'cabfa6' },
    { t: 'relief', mass: 0, edge: 0, x: 1.2999999999999998, y: 4.6, w: 0.9, h: 1.2, d: 0.08, color: '8f4a3c' },
    { t: 'relief', mass: 0, edge: 0, x: 5.35, y: 4.6, w: 0.9, h: 1.2, d: 0.08, color: '8f4a3c' },
    { t: 'relief', mass: 0, edge: 0, x: 10.05, y: 4.6, w: 0.9, h: 1.2, d: 0.08, color: '8f4a3c' },
    { t: 'relief', mass: 0, edge: 0, x: 14.100000000000001, y: 4.6, w: 0.9, h: 1.2, d: 0.08, color: '8f4a3c' },
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 6.4, color: '8f4a3c' },
    { t: 'box', at: [2.5,6.4,6.9], size: [0.55,1.4,0.55], color: 'cabfa6', deg: 0 },
    { t: 'turned', at: [2.5,6.9], slot: 'trim', color: 'cabfa6', layers: [[7.8,0.12],[8.1,0.34],[8.4,0.1]] },
    { t: 'box', at: [7,6.4,6.9], size: [0.55,1.4,0.55], color: 'cabfa6', deg: 0 },
    { t: 'turned', at: [7,6.9], slot: 'trim', color: 'cabfa6', layers: [[7.8,0.12],[8.1,0.34],[8.4,0.1]] },
    { t: 'box', at: [13,6.4,6.9], size: [0.55,1.4,0.55], color: 'cabfa6', deg: 0 },
    { t: 'turned', at: [13,6.9], slot: 'trim', color: 'cabfa6', layers: [[7.8,0.12],[8.1,0.34],[8.4,0.1]] },
    { t: 'box', at: [17.5,6.4,6.9], size: [0.55,1.4,0.55], color: 'cabfa6', deg: 0 },
    { t: 'turned', at: [17.5,6.9], slot: 'trim', color: 'cabfa6', layers: [[7.8,0.12],[8.1,0.34],[8.4,0.1]] },
    { t: 'tower', at: [6.2,0.4], w: 2.2, n: 8, h: 13, stages: [1], belfry: false, cornice: 'corbel', top: 'crenel' },
    { t: 'tower', at: [12.6,0.4], w: 2.2, n: 8, h: 13, stages: [1], belfry: false, cornice: 'corbel', top: 'crenel' },
    { t: 'tower', at: [6.2,-4.8], w: 2.2, n: 8, h: 12.2, stages: [1], belfry: false, cornice: 'corbel', top: 'crenel' },
    { t: 'tower', at: [12.6,-4.8], w: 2.2, n: 8, h: 12.2, stages: [1], belfry: false, cornice: 'corbel', top: 'crenel' },
    {
      t: 'turned',
      at: [-21,2.4],
      slot: 'wall',
      color: '9c917a',
      layers: [[5.6,0.2],[7.2,1.3],[10.4,1.3],[10.6,1.55],[10.9,1.45]]
    },
    {
      t: 'turned',
      at: [-21,2.4],
      slot: 'roof',
      color: '70767c',
      layers: [[10.9,1.35],[11.7,1.05],[12.3,0.45],[12.6,0.1]]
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

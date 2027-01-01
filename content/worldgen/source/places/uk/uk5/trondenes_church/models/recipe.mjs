// Trondenes Church: Trondenes Church near Harstad: a whitewashed medieval stone church with very tall, steep red tile roofs, plain gable ends with small windows, a lower narrower chancel and a pointed stone doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trondenes_church',
  title: 'Trondenes Church',
  anchor: [16.56294747,68.8219279],
  heading: 113.19859051,
  description: 'Trondenes Church near Harstad: a whitewashed medieval stone church with very tall, steep red tile roofs, plain gable ends with small windows, a lower narrower chancel and a pointed stone doorway.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.4,
    z: -24.4,
    step: 6,
    nx: 7,
    h: [-2.6,-2.5,-2.4,-2.4,-2.5,-2.6,-2.8,-2,-1.9,-1.8,-1.8,-1.9,-2,-2.2,-1.3,-1.2,-1.2,-1.2,-1.3,-1.5,-1.7,-0.7,-0.6,-0.6,-0.6,-0.7,-0.9,-1.1,-0.1,0,0,0,-0.1,-0.4,-0.6,0.4,0.5,0.5,0.5,0.4,0.2,-0.1,0.9,1,1,0.9,0.8,0.7,0.3,1.4,1.4,1.4,1.4,1.2,1,0.7,1.9,1.9,1.8,1.7,1.5,1.3,1,2.2,2.3,2.2,2.1,1.9,1.6,1.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e4e1d9', trim: 'd0ccc2', roof: 'a5533f', base: '8e8a82', glass: '2b323a', door: '6a3f26' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.4,6.4,15.4,24,0] },
      h: 7.2,
      floors: 1,
      face: { style: 'arched', bay: 7.5, w: 1.1, h: 0.36, sillAt: 0.42, lights: [2,3], surround: 'arch', trim: 'b9b5ab' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 55, over: 0.3, dir: 90, maxGable: 22, verge: 'board', gableColor: 'e4e1d9' }
    },
    {
      of: { rect: [-0.5,-11.4,11,12,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.1, h: 0.36, sillAt: 0.42, lights: [2,3], surround: 'arch', trim: 'b9b5ab' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 54, over: 0.3, dir: 90, verge: 'board', gableColor: 'e4e1d9' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, y: 7.5, w: 0.9, h: 1.8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 5.300000000000001, y: 3.4, w: 0.9, h: 1.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 10.1, y: 3.4, w: 0.9, h: 1.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, y: 12.6, w: 0.6, h: 1.1, head: 'round' },
    { t: 'window', mass: 1, edge: 2, y: 2.6, w: 2.2, h: 3.4, head: 'pointed' },
    {
      t: 'portal',
      mass: 0,
      edge: 1,
      u: 0.3,
      w: 2.8,
      h: 3.6,
      d: 0.3,
      rise: 0.8,
      doorW: 1.7,
      doorH: 2.9,
      head: 'pointed',
      roofColor: 'b9b5ab'
    },
    { t: 'door', mass: 0, edge: 0, w: 2, h: 3.2, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [3], n: 3, w: 1.1, d: 0.8, h: 4.6 },
    {
      t: 'rods',
      color: '3f3a34',
      lines: [
        [[0.4,18.1,18.2],[0.4,19.400000000000002,18.2],0.12],
        [[0.035999999999999976,18.984,18.2],[0.764,18.984,18.2],0.11]
      ]
    },
    { t: 'wall', path: [[13.5,-20],[13.5,22],[-13,22],[-13,-20],[13.5,-20]], h: 1.2, thick: 0.8, color: '77726a' }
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

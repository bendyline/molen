// Grave of David Lloyd George: Lloyd George’s grave above the river Dwyfor: a rough stone gateway with a small gable, round opening and iron gate, curved low walls and a single boulder in the ring.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grave_of_david_lloyd_george',
  title: 'Grave of David Lloyd George',
  anchor: [-4.269,52.92293593],
  heading: 0,
  description: 'Lloyd George’s grave above the river Dwyfor: a rough stone gateway with a small gable, round opening and iron gate, curved low walls and a single boulder in the ring.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8d877a', trim: 'a9a395', roof: '6e695e', base: '777166', glass: '14181a', door: '1c2020' },
  mat: { wall: 'stone_drywall', roof: 'stone_granite', trim: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-1.5,5.2],[1.5,5.2],[1.5,4.4],[-1.5,4.4]] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 2,
      shape: [[0,1],[0.5,0.72],[0.55,0.4],[0.75,0.15],[1,0.05],[1,0]],
      h: 1.9,
      thick: 0.8,
      out: 0
    },
    { t: 'relief', mass: 0, edge: 2, w: 1.15, y: 0.35, h: 2, d: 0.08, slot: 'glass' },
    { t: 'rose', mass: 0, edge: 2, y: 4.1, r: 0.36, petals: 4 },
    {
      t: 'rods',
      color: '1a1e1e',
      lines: [
        [[-0.45,0.35,4.27],[-0.45,2.45,4.27],0.035],
        [[-0.15,0.35,4.27],[-0.15,2.45,4.27],0.035],
        [[0.15,0.35,4.27],[0.15,2.45,4.27],0.035],
        [[0.45,0.35,4.27],[0.45,2.45,4.27],0.035],
        [[-0.57,1.5,4.27],[0.57,1.5,4.27],0.035]
      ]
    },
    {
      t: 'rods',
      color: 'a9a395',
      lines: [
        [[0.66,2.35,4.32],[0.6097604914574493,2.6025710653609595,4.32],0.1],
        [[0.6097604914574493,2.6025710653609595,4.32],[0.46669047558312143,2.8166904755831212,4.32],0.1],
        [[0.46669047558312143,2.8166904755831212,4.32],[0.2525710653609593,2.959760491457449,4.32],0.1],
        [[0.2525710653609593,2.959760491457449,4.32],[4.041334437186266e-17,3.0100000000000002,4.32],0.1],
        [[4.041334437186266e-17,3.0100000000000002,4.32],[-0.25257106536095925,2.959760491457449,4.32],0.1],
        [[-0.25257106536095925,2.959760491457449,4.32],[-0.4666904755831213,2.8166904755831217,4.32],0.1],
        [[-0.4666904755831213,2.8166904755831217,4.32],[-0.6097604914574493,2.6025710653609595,4.32],0.1],
        [[-0.6097604914574493,2.6025710653609595,4.32],[-0.66,2.35,4.32],0.1]
      ]
    },
    { t: 'box', at: [-1.05,2.05,4.34], size: [0.45,0.45,0.1], slot: 'base' },
    { t: 'box', at: [1.05,2.05,4.34], size: [0.45,0.45,0.1], slot: 'base' },
    {
      t: 'wall',
      path: [[-1.45,4.7],[-3.6,4.1],[-5.1,2.4],[-5.6,0],[-5,-2.4],[-3.4,-4.1],[-1.4,-4.8]],
      thick: 0.6,
      h: 1.25
    },
    { t: 'wall', path: [[1.45,4.7],[3.6,4.1],[5.1,2.4],[5.6,0],[5,-2.4],[3.4,-4.1],[1.4,-4.8]], thick: 0.6, h: 1.25 },
    { t: 'turned', at: [0,0], layers: [[0,1.7],[0.18,1.65],[0.2,0]], n: 16, color: '6f6a62' },
    { t: 'rock', at: [0,0], w: 1.7, d: 1.2, h: 0.95, shape: 'boulder', rough: 0.1, seed: 4, color: '8a877e' },
    { t: 'box', at: [0,0,3.7], size: [2.2,0.2,0.7], slot: 'base' }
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

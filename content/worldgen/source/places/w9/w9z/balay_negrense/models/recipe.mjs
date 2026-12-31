// Balay Negrense: An 1890s-style Silay ancestral house: a pale stone ground floor under an ochre timber upper floor with arched windows, a projecting central gabled bay on posts and a red corrugated hip roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'balay_negrense',
  title: 'Balay Negrense',
  anchor: [122.97319258,10.80006297],
  heading: 26.565,
  description: 'An 1890s-style Silay ancestral house: a pale stone ground floor under an ochre timber upper floor with arched windows, a projecting central gabled bay on posts and a red corrugated hip roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'bf8f3f', trim: 'd9b56a', roof: '8d463d', base: 'bdb8a8', glass: '3d4a55', door: '6b2f28' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', wall2: 'stucco' },
  masses: [
    {
      of: { rect: [-0.9,0.4,16.2,14.6,0] },
      h: 3.7,
      slot: 'wall2',
      color: 'd6d1c0',
      face: { style: 'arched', bay: 2.9, w: 1.25, h: 0.72, sillAt: 0.18, frame: '7c342c' },
      cornice: 'none',
      base: { h: 0.5, out: 0.1 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.3,0.4,18,16,0] },
      y: 3.7,
      h: 3.8,
      face: { style: 'arched', bay: 2.5, w: 1.55, h: 0.7, sillAt: 0.2, frame: 'ece6d4' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'hip', pitch: 25, over: 1.1 }
    },
    {
      of: { rect: [9.6,0.4,2.6,8.4,0] },
      y: 3.7,
      h: 4.1,
      face: 'blank',
      faces: { "1": { style: 'arched', n: 3, w: 2.05, h: 0.74, sillAt: 0.2, frame: 'ece6d4', edge: 0.2 } },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.9, verge: 'board', gableColor: 'bf8f3f' }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [0], h: 0.35, out: 0.18, color: '7c342c' },
    { t: 'balustrade', mass: 2, edges: [1], y: 0.1, h: 0.85, color: '8a352c' },
    { t: 'balustrade', mass: 1, edges: [1], y: 0.1, h: 0.8, color: '8a352c' },
    {
      t: 'rods',
      color: 'ece9df',
      lines: [
        [[10.7,0,-3.5],[10.7,3.7,-3.5],0.14],
        [[10.7,0,-0.9],[10.7,3.7,-0.9],0.14],
        [[10.7,0,1.7],[10.7,3.7,1.7],0.14],
        [[10.7,0,4.3],[10.7,3.7,4.3],0.14]
      ]
    },
    { t: 'box', at: [9.6,3.42,0.4], size: [2.9,0.3,8.7], color: '9a7032' },
    { t: 'box', at: [10.95,8.3,0.4], size: [0.12,0.9,1.8], color: '7a5a2c' },
    { t: 'door', mass: 0, edge: 1, w: 2.2, h: 2.8, head: 'round', steps: 2 }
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

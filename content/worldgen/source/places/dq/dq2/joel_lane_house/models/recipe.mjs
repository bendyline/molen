// Joel Lane House: Wooden house of the 1760s in Raleigh, now a museum: deep red weatherboards, a wood-shingled gambrel roof with three dormers, a brick chimney at each end and a small pedimented porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'joel_lane_house',
  title: 'Joel Lane House',
  anchor: [-78.6508133,35.7788251],
  heading: -0.059797,
  description: 'Wooden house of the 1760s in Raleigh, now a museum: deep red weatherboards, a wood-shingled gambrel roof with three dormers, a brick chimney at each end and a small pedimented porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8a3c34', trim: 'e8dcb0', roof: '62574a', base: '9a5844', glass: '303840', door: 'ddd6c2' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar', base: 'brick', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-0.02499999999999991,-0.9750000000000001,10.850000000000001,8.55,0] },
      y: 0.8,
      h: 3.3,
      floors: 1,
      face: {
        style: 'georgian',
        n: 2,
        w: 0.95,
        h: 0.6,
        bay: 4,
        lights: [3,4],
        trim: 'e8dcb0',
        frame: 'e8dcb0',
        surround: 'flat'
      },
      faces: {
        "0": 'blank',
        "2": { style: 'georgian', n: 4, w: 0.9, h: 0.6, lights: [3,4], frame: 'e8dcb0', trim: 'e8dcb0', surround: 'flat' }
      },
      base: false,
      cornice: 'eaves',
      corniceColor: 'e8dcb0',
      roof: { type: 'gambrel', lower: 1.7, lowerRise: 2.9, upper: 26, over: 0.25 }
    },
    {
      of: { rect: [-0.02499999999999991,-0.9749999999999999,10.95,8.65,0] },
      h: 0.8,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.2,
      y: 0.8,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      lights: [3,4],
      frame: 'e8dcb0',
      surround: 'flat',
      trim: 'e8dcb0',
      shutters: { color: 'e8dcb0', kind: 'panel', w: 0.55 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.8,
      y: 0.8,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      lights: [3,4],
      frame: 'e8dcb0',
      surround: 'flat',
      trim: 'e8dcb0',
      shutters: { color: 'e8dcb0', kind: 'panel', w: 0.55 }
    },
    { t: 'dormers', mass: 0, edges: [0], n: 3, w: 1.05, h: 1.35, roof: 'gable', in: 0.55 },
    { t: 'door', mass: 0, edge: 0, w: 1.15, h: 2.4, steps: 0 },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 4.1,
      depth: 2.05,
      n: 4,
      h: 3.15,
      r: 0.08,
      order: 'square',
      ped: 0.95,
      rows: 2,
      y: 0,
      steps: 0,
      color: 'e8dcb0',
      roofColor: '62574a'
    },
    { t: 'box', at: [-0.05,0,5.55], size: [1.8,0.55,0.5], color: '8a8478' },
    { t: 'box', at: [-0.05,0,6.05], size: [1.8,0.28,0.5], color: '8a8478' },
    { t: 'box', at: [-5.95,0,-0.9], size: [1.05,5.2,2], color: '9a5844', slot: 'base' },
    { t: 'box', at: [-5.95,5.2,-0.9], size: [0.95,0.4,1.5], color: '9a5844', slot: 'base' },
    { t: 'box', at: [-5.95,5.6,-0.9], size: [0.75,4,1.05], color: '9a5844', slot: 'base' },
    { t: 'box', at: [-5.95,9.6,-0.9], size: [0.9,0.25,1.2], color: '9a5844', slot: 'base' },
    { t: 'box', at: [5.9,0,-0.9], size: [1.05,5.2,2], color: '9a5844', slot: 'base' },
    { t: 'box', at: [5.9,5.2,-0.9], size: [0.95,0.4,1.5], color: '9a5844', slot: 'base' },
    { t: 'box', at: [5.9,5.6,-0.9], size: [0.75,4,1.05], color: '9a5844', slot: 'base' },
    { t: 'box', at: [5.9,9.6,-0.9], size: [0.9,0.25,1.2], color: '9a5844', slot: 'base' }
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

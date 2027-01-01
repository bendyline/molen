// Edgar Allan Poe Cottage: Small white wooden farmhouse of one and a half storeys where Edgar Allan Poe lived: dark shingle gable roof, a porch across the front, brick chimneys and a low side wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'edgar_allan_poe_cottage',
  title: 'Edgar Allan Poe Cottage',
  anchor: [-73.89423951,40.86549698],
  heading: 29.745,
  description: 'Small white wooden farmhouse of one and a half storeys where Edgar Allan Poe lived: dark shingle gable roof, a porch across the front, brick chimneys and a low side wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e8e4d6', trim: 'f1eee4', base: '8a857a', roof: '5a5148', glass: '333a40', door: 'd8d4c6' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[1.3,-3.7],[-8.1,-3.7],[-8.1,1.7],[1.3,1.7]] },
      h: 4.3,
      floors: [2.9,1.4],
      base: { h: 0.55, out: 0.06 },
      cornice: 'eaves',
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 0.95,
        h: 0.55,
        rows: { "1": { h: 0.4, w: 0.9, sillAt: 0.2, surround: 'none' } },
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      faces: {
        "2": {
          style: 'georgian',
          bay: 2.2,
          w: 0.9,
          h: 0.58,
          sillAt: 0.22,
          rows: { "1": { h: 0.34, w: 0.9, sillAt: 0.2, surround: 'none' } },
          shutters: { color: '2f5240', kind: 'louvre' }
        }
      },
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3, verge: 'board' }
    },
    {
      of: { ring: [[8.3,-2.9],[1.3,-2.9],[1.3,1.6],[8.3,1.6]] },
      h: 2.9,
      floors: 1,
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      face: { style: 'georgian', bay: 2.4, w: 0.9, h: 0.55, shutters: { color: '2f5240', kind: 'louvre' } },
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.25, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edge: 2,
      depth: 2,
      h: 2.4,
      y: 0.6,
      bay: 2.3,
      r: 0.08,
      rail: 0.9,
      color: 'f1eee4',
      roofColor: '5a5148',
      rise: 0.4
    },
    { t: 'door', mass: 0, edge: 2, u: 0.14, w: 1, h: 2.1, y: 0.6, steps: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a6a5a',
      at: [[-5.22,1.45,1.76,0.28,1.3,0.07],[-3.9799999999999995,1.45,1.76,0.28,1.3,0.07],[-3.02,1.45,1.76,0.28,1.3,0.07],[-1.7799999999999998,1.45,1.76,0.28,1.3,0.07],[-1.52,1.45,1.76,0.28,1.3,0.07],[-0.28,1.45,1.76,0.28,1.3,0.07]],
      near: 2
    },
    { t: 'steps', mass: 0, edge: 2, u: 0.93, w: 1.2, n: 3, out: 3.1, h: 0.6 },
    { t: 'chimneys', at: [[0.2,-1,7,0.8,0.8],[2.1,-0.6,4.8,0.7,0.7]], pots: 1, color: '8e5240' }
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

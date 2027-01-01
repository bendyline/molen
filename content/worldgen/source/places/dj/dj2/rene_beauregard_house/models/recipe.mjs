// Rene Beauregard House: The Malus-Beauregard House on the Chalmette battlefield: a salmon pink two-storey house with two levels of galleries behind eight tall white columns on each long side, white lattice railings, green doors and a hipped slate roof with two white dormers per side and a brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rene_beauregard_house',
  title: 'Rene Beauregard House',
  anchor: [-89.99416445,29.94064],
  heading: 26.565,
  description: 'The Malus-Beauregard House on the Chalmette battlefield: a salmon pink two-storey house with two levels of galleries behind eight tall white columns on each long side, white lattice railings, green doors and a hipped slate roof with two white dormers per side and a brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'dca48a', trim: 'eeebe2', base: '8f6a58', roof: '5c5f62', glass: '2b3330', door: '2f4a3c' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-9.9,3.7],[9.6,3.6],[9.6,-3.6],[-9.9,-3.5]] },
      h: 6.9,
      floors: [3.6,3.3],
      face: {
        style: 'georgian',
        bay: 2.77,
        w: 1.1,
        h: 2.4,
        lights: [2,4],
        trim: 'eeebe2',
        frame: '33503f',
        surround: 'flat',
        sillAt: 0.05,
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-10.1,6.3],[9.8,6.2],[9.7,-6.2],[-10.2,-6.1]] },
      y: 6.9,
      h: 0.55,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceColor: 'eeebe2',
      dentils: true,
      roof: { type: 'hip', pitch: 27, over: 0.25 }
    }
  ],
  parts: [
    { t: 'column', at: [-9.75,5.85], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [-9.75,-5.75], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [-6.98,5.85], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [-6.98,-5.75], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [-4.2,5.85], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [-4.2,-5.75], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [-1.43,5.85], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [-1.43,-5.75], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [1.35,5.85], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [1.35,-5.75], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [4.12,5.85], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [4.12,-5.75], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [6.9,5.85], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [6.9,-5.75], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [9.45,5.85], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'column', at: [9.45,-5.75], h: 6.9, r: 0.29, order: 'doric', color: 'eeebe2' },
    { t: 'boxes', at: [[-0.15,3.45,4.95,19.8,0.25,2.5],[-0.15,3.45,-4.85,19.8,0.25,2.5]], color: 'eeebe2' },
    { t: 'boxes', at: [[-0.15,0,4.95,19.9,0.15,2.6],[-0.15,0,-4.85,19.9,0.15,2.6]], color: '8f6a58' },
    {
      t: 'boxes',
      at: [[-0.15,4.55,5.85,19.2,0.1,0.08],[-0.15,3.75,5.85,19.2,0.1,0.08],[-0.15,4.55,-5.75,19.2,0.1,0.08],[-0.15,3.75,-5.75,19.2,0.1,0.08]],
      color: 'eeebe2'
    },
    {
      t: 'boxes',
      at: [[-9.5,3.8,5.85,0.06,0.8,0.05],[-9.08,3.8,5.85,0.06,0.8,0.05],[-8.66,3.8,5.85,0.06,0.8,0.05],[-8.24,3.8,5.85,0.06,0.8,0.05],[-7.82,3.8,5.85,0.06,0.8,0.05],[-7.4,3.8,5.85,0.06,0.8,0.05],[-6.98,3.8,5.85,0.06,0.8,0.05],[-6.56,3.8,5.85,0.06,0.8,0.05],[-6.14,3.8,5.85,0.06,0.8,0.05],[-5.72,3.8,5.85,0.06,0.8,0.05],[-5.3,3.8,5.85,0.06,0.8,0.05],[-4.88,3.8,5.85,0.06,0.8,0.05],[-4.46,3.8,5.85,0.06,0.8,0.05],[-4.04,3.8,5.85,0.06,0.8,0.05],[-3.62,3.8,5.85,0.06,0.8,0.05],[-3.2,3.8,5.85,0.06,0.8,0.05],[-2.78,3.8,5.85,0.06,0.8,0.05],[-2.36,3.8,5.85,0.06,0.8,0.05],[-1.94,3.8,5.85,0.06,0.8,0.05],[-1.52,3.8,5.85,0.06,0.8,0.05],[-1.1,3.8,5.85,0.06,0.8,0.05],[-0.68,3.8,5.85,0.06,0.8,0.05],[-0.26,3.8,5.85,0.06,0.8,0.05],[0.16,3.8,5.85,0.06,0.8,0.05],[0.58,3.8,5.85,0.06,0.8,0.05],[1,3.8,5.85,0.06,0.8,0.05],[1.42,3.8,5.85,0.06,0.8,0.05],[1.84,3.8,5.85,0.06,0.8,0.05],[2.26,3.8,5.85,0.06,0.8,0.05],[2.68,3.8,5.85,0.06,0.8,0.05],[3.1,3.8,5.85,0.06,0.8,0.05],[3.52,3.8,5.85,0.06,0.8,0.05],[3.94,3.8,5.85,0.06,0.8,0.05],[4.36,3.8,5.85,0.06,0.8,0.05],[4.78,3.8,5.85,0.06,0.8,0.05],[5.2,3.8,5.85,0.06,0.8,0.05],[5.62,3.8,5.85,0.06,0.8,0.05],[6.04,3.8,5.85,0.06,0.8,0.05],[6.46,3.8,5.85,0.06,0.8,0.05],[6.88,3.8,5.85,0.06,0.8,0.05],[7.3,3.8,5.85,0.06,0.8,0.05],[7.72,3.8,5.85,0.06,0.8,0.05],[8.14,3.8,5.85,0.06,0.8,0.05],[8.56,3.8,5.85,0.06,0.8,0.05],[8.98,3.8,5.85,0.06,0.8,0.05],[-9.5,3.8,-5.75,0.06,0.8,0.05],[-9.08,3.8,-5.75,0.06,0.8,0.05],[-8.66,3.8,-5.75,0.06,0.8,0.05],[-8.24,3.8,-5.75,0.06,0.8,0.05],[-7.82,3.8,-5.75,0.06,0.8,0.05],[-7.4,3.8,-5.75,0.06,0.8,0.05],[-6.98,3.8,-5.75,0.06,0.8,0.05],[-6.56,3.8,-5.75,0.06,0.8,0.05],[-6.14,3.8,-5.75,0.06,0.8,0.05],[-5.72,3.8,-5.75,0.06,0.8,0.05],[-5.3,3.8,-5.75,0.06,0.8,0.05],[-4.88,3.8,-5.75,0.06,0.8,0.05],[-4.46,3.8,-5.75,0.06,0.8,0.05],[-4.04,3.8,-5.75,0.06,0.8,0.05],[-3.62,3.8,-5.75,0.06,0.8,0.05],[-3.2,3.8,-5.75,0.06,0.8,0.05],[-2.78,3.8,-5.75,0.06,0.8,0.05],[-2.36,3.8,-5.75,0.06,0.8,0.05],[-1.94,3.8,-5.75,0.06,0.8,0.05],[-1.52,3.8,-5.75,0.06,0.8,0.05],[-1.1,3.8,-5.75,0.06,0.8,0.05],[-0.68,3.8,-5.75,0.06,0.8,0.05],[-0.26,3.8,-5.75,0.06,0.8,0.05],[0.16,3.8,-5.75,0.06,0.8,0.05],[0.58,3.8,-5.75,0.06,0.8,0.05],[1,3.8,-5.75,0.06,0.8,0.05],[1.42,3.8,-5.75,0.06,0.8,0.05],[1.84,3.8,-5.75,0.06,0.8,0.05],[2.26,3.8,-5.75,0.06,0.8,0.05],[2.68,3.8,-5.75,0.06,0.8,0.05],[3.1,3.8,-5.75,0.06,0.8,0.05],[3.52,3.8,-5.75,0.06,0.8,0.05],[3.94,3.8,-5.75,0.06,0.8,0.05],[4.36,3.8,-5.75,0.06,0.8,0.05],[4.78,3.8,-5.75,0.06,0.8,0.05],[5.2,3.8,-5.75,0.06,0.8,0.05],[5.62,3.8,-5.75,0.06,0.8,0.05],[6.04,3.8,-5.75,0.06,0.8,0.05],[6.46,3.8,-5.75,0.06,0.8,0.05],[6.88,3.8,-5.75,0.06,0.8,0.05],[7.3,3.8,-5.75,0.06,0.8,0.05],[7.72,3.8,-5.75,0.06,0.8,0.05],[8.14,3.8,-5.75,0.06,0.8,0.05],[8.56,3.8,-5.75,0.06,0.8,0.05],[8.98,3.8,-5.75,0.06,0.8,0.05]],
      color: 'eeebe2',
      near: 2
    },
    { t: 'dormers', mass: 1, edges: [0,2], n: 2, w: 1.5, h: 1.7, in: 1.5, roof: 'gable', y: 0.1 },
    { t: 'chimneys', at: [[-0.2,0,12,1.3,0.9,0]], color: '8c4c3c', pots: false },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 1.5, h: 3, color: '2f4a3c' }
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

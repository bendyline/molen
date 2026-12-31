// Martha Washington Inn: Red brick 1830s mansion turned inn: a center block with green mansard, white dormers and a two-level veranda between two wings with white pedimented giant porticos.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'martha_washington_inn',
  title: 'Martha Washington Inn',
  anchor: [-81.97546232,36.70954881],
  heading: -24.444,
  description: 'Red brick 1830s mansion turned inn: a center block with green mansard, white dormers and a two-level veranda between two wings with white pedimented giant porticos.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -46,
    z: -48.4,
    step: 6,
    nx: 16,
    h: [1.9,1.9,2,2,2,2.1,2.1,2.1,2.1,2.1,2,2.1,2.1,2.1,2.1,2.1,1.7,1.8,1.8,1.8,1.9,1.9,1.9,1.9,1.9,1.9,1.9,1.9,2,2,2,2,1.4,1.6,1.6,1.6,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.8,1.8,1.8,1.9,1.9,1.2,1.3,1.4,1.4,1.5,1.5,1.5,1.5,1.5,1.6,1.6,1.6,1.6,1.7,1.7,1.7,0.9,1,1.1,1.2,1.2,1.3,1.3,1.3,1.3,1.3,1.3,1.4,1.4,1.5,1.5,1.5,0.5,0.7,0.9,1,1,1,1,1,1,1,1,1.1,1.1,1.2,1.3,1.3,0.1,0.3,0.5,0.6,0.7,0.8,0.7,0.7,0.7,0.7,0.7,0.8,0.8,0.9,0.9,1,-0.2,-0.1,0.1,0.2,0.3,0.4,0.4,0.4,0.4,0.4,0.4,0.5,0.5,0.6,0.6,0.6,-0.6,-0.4,-0.3,-0.2,-0.1,0,0,0,0,0.1,0.1,0.1,0.2,0.2,0.3,0.3,-0.9,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-0.2,-0.2,-0.2,-0.2,-0.1,-1.2,-1.1,-1.1,-1,-0.9,-0.9,-0.8,-0.8,-0.7,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-1.6,-1.5,-1.5,-1.4,-1.3,-1.2,-1.2,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.9,-1.9,-1.9,-1.8,-1.7,-1.6,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.6,-2.3,-2.3,-2.2,-2.1,-2,-2,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-2,-2,-2.1,-2.7,-2.7,-2.6,-2.5,-2.4,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.3,-2.4,-2.5,-2.5,-3.1,-3,-3,-2.9,-2.8,-2.7,-2.7,-2.6,-2.6,-2.6,-2.7,-2.7,-2.7,-2.8,-2.9,-3,-3.5,-3.4,-3.4,-3.3,-3.2,-3.1,-3.1,-3,-3,-3,-3,-3.1,-3.1,-3.2,-3.3,-3.4]
  }
};

const design = {
  front: 2,
  tone: { wall: '8e4434', wall2: 'ece8de', trim: 'eeebe2', roof: '47685a', base: '8b7a6c', glass: '323b46', door: '3a2a20' },
  mat: { wall: 'brick', wall2: 'wood_painted_lap', roof: 'slate', roof2: 'membrane' },
  masses: [
    {
      of: { rect: [-2,-27,42,17,0] },
      h: 10.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.66, trim: 'eeebe2', frame: 'eeebe2' },
      cornice: 'classical',
      corniceColor: 'eeebe2',
      roof: { type: 'mansard', lower: 1.6, lowerRise: 3.4, upper: 8, deck: true }
    },
    {
      of: { rect: [-32.6,-26,17.6,27.6,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.5, w: 1.3, trim: 'eeebe2', frame: 'eeebe2' },
      cornice: 'classical',
      corniceColor: 'eeebe2',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.5, gableColor: 'eeebe2' }
    },
    {
      of: { rect: [28.6,-23.5,18,32,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3.5, w: 1.3, trim: 'eeebe2', frame: 'eeebe2' },
      cornice: 'classical',
      corniceColor: 'eeebe2',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.5, gableColor: 'eeebe2' }
    },
    {
      of: { rect: [-2,-12,24,13,0] },
      h: 7.4,
      floors: 2,
      face: 'georgian',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25 }
    },
    {
      of: { rect: [-2,6,19.5,24,0] },
      h: 8.6,
      floors: 2,
      face: 'georgian',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25 }
    },
    {
      of: { rect: [-2,29.5,12,23,0] },
      h: 7,
      floors: 2,
      face: 'georgian',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, bay: 3.4, w: 1.5, h: 1.8, roof: 'round', in: 0.2 },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'eeeae0',
      at: [[21.055,0,-39.85,0.22,3.78,0.22,180],[17.94,0,-39.85,0.22,3.78,0.22,180],[14.825,0,-39.85,0.22,3.78,0.22,180],[11.709999999999999,0,-39.85,0.22,3.78,0.22,180],[8.595,0,-39.85,0.22,3.78,0.22,180],[5.479999999999997,0,-39.85,0.22,3.78,0.22,180],[2.365000000000002,0,-39.85,0.22,3.78,0.22,180],[-0.7499999999999964,0,-39.85,0.22,3.78,0.22,180],[-3.8649999999999984,0,-39.85,0.22,3.78,0.22,180],[-6.98,0,-39.85,0.22,3.78,0.22,180],[-10.095000000000002,0,-39.85,0.22,3.78,0.22,180],[-13.209999999999994,0,-39.85,0.22,3.78,0.22,180],[-16.324999999999996,0,-39.85,0.22,3.78,0.22,180],[-19.440000000000005,0,-39.85,0.22,3.78,0.22,180],[-22.554999999999993,0,-39.85,0.22,3.78,0.22,180],[-0.75,3.76,-38.300000000000004,44.5,0.24,3.4,180],[21.055,4,-39.85,0.22,3.78,0.22,180],[17.94,4,-39.85,0.22,3.78,0.22,180],[14.825,4,-39.85,0.22,3.78,0.22,180],[11.709999999999999,4,-39.85,0.22,3.78,0.22,180],[8.595,4,-39.85,0.22,3.78,0.22,180],[5.479999999999997,4,-39.85,0.22,3.78,0.22,180],[2.365000000000002,4,-39.85,0.22,3.78,0.22,180],[-0.7499999999999964,4,-39.85,0.22,3.78,0.22,180],[-3.8649999999999984,4,-39.85,0.22,3.78,0.22,180],[-6.98,4,-39.85,0.22,3.78,0.22,180],[-10.095000000000002,4,-39.85,0.22,3.78,0.22,180],[-13.209999999999994,4,-39.85,0.22,3.78,0.22,180],[-16.324999999999996,4,-39.85,0.22,3.78,0.22,180],[-19.440000000000005,4,-39.85,0.22,3.78,0.22,180],[-22.554999999999993,4,-39.85,0.22,3.78,0.22,180],[-0.75,7.76,-38.300000000000004,44.5,0.24,3.4,180]]
    },
    {
      near: 1,
      t: 'rods',
      color: 'eeeae0',
      lines: [[[21.055,4.55,-39.88],[-22.555,4.55,-39.88],0.06],[[21.055,5,-39.88],[-22.555,5,-39.88],0.06]]
    },
    { t: 'door', mass: 0, edge: 2, w: 2.2, h: 3.4, head: 'round', steps: 0, color: 'eeebe2' },
    {
      t: 'portico',
      mass: 1,
      edge: 2,
      w: 14,
      depth: 2.6,
      cols: 4,
      h: 10.4,
      r: 0.45,
      order: 'ionic',
      ped: 0,
      steps: 4,
      color: 'eeebe2'
    },
    {
      t: 'portico',
      mass: 2,
      edge: 2,
      w: 14,
      depth: 2.6,
      cols: 4,
      h: 10.4,
      r: 0.45,
      order: 'ionic',
      ped: 0,
      steps: 4,
      color: 'eeebe2'
    },
    {
      t: 'chimneys',
      at: [[-16,-27,18.5,1.2,0.9,0],[-7,-27,18.5,1.2,0.9,0],[4,-27,18.5,1.2,0.9,0],[13,-27,18.5,1.2,0.9,0]]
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

// Cartmel Racecourse: The pale blue-grey grandstand of a small country course, with a slate roof, terraces and a square glazed judges’ tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cartmel_racecourse',
  title: 'Cartmel Racecourse',
  anchor: [-2.95707896,54.20328467],
  heading: 55.176,
  description: 'The pale blue-grey grandstand of a small country course, with a slate roof, terraces and a square glazed judges’ tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b9c6cc', trim: 'eef1f2', roof: '565c62', base: '7c8184', glass: '3c5360', door: '3c4850', wall2: 'cfd8dc' },
  mat: { wall: 'wood_painted_lap', roof: 'slate', wall2: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-0.2,0.4,27.6,15,0] },
      h: 6.2,
      floors: 2,
      face: { style: 'modern', bay: 3, w: 1.6 },
      faces: { "0": { style: 'curtain', bay: 2.3, frame: 'eef1f2' } },
      base: { h: 0.4, out: 0.05 },
      courses: [1],
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.5, gableColor: 'b9c6cc' }
    },
    {
      of: { rect: [-0.7,-7.8,7,7.6,0] },
      y: 0.02,
      h: 10.8,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 2.3, w: 1.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.7,-7.8,6,6.6,0] },
      y: 10.8,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 1.5, frame: 'eef1f2' },
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 2, edges: 'all', kind: 'iron', y: 3, h: 1, color: 'eef1f2' },
    { t: 'balustrade', mass: 1, edges: 'all', kind: 'iron', y: 10.8, h: 0.9, color: 'eef1f2' },
    {
      t: 'colonnade',
      mass: 0,
      edges: [0],
      depth: 3.4,
      h: 3,
      bay: 3.4,
      r: 0.09,
      order: 'square',
      rise: 0.1,
      roof: 0.1,
      color: 'eef1f2',
      roofColor: '8a9296'
    },
    { t: 'balustrade', mass: 0, edges: [0], kind: 'iron', y: 3.25, h: 1, d: 3.3, color: 'eef1f2' },
    { t: 'rods', color: 'aab0b4', lines: [[[-17,0,9],[-17,13,9],0.14],[[-17.6,13,9],[-16.4,13,9],0.2]] },
    {
      t: 'rods',
      color: 'f2f4f4',
      lines: [
        [[-19,1.1,15.5],[19,1.1,15.5],0.09],
        [[-19,0,15.9],[-19,1.1,15.5],0.06],
        [[-16.08,0,15.9],[-16.08,1.1,15.5],0.06],
        [[-13.16,0,15.9],[-13.16,1.1,15.5],0.06],
        [[-10.24,0,15.9],[-10.24,1.1,15.5],0.06],
        [[-7.32,0,15.9],[-7.32,1.1,15.5],0.06],
        [[-4.4,0,15.9],[-4.4,1.1,15.5],0.06],
        [[-1.4800000000000004,0,15.9],[-1.4800000000000004,1.1,15.5],0.06],
        [[1.4399999999999977,0,15.9],[1.4399999999999977,1.1,15.5],0.06],
        [[4.359999999999999,0,15.9],[4.359999999999999,1.1,15.5],0.06],
        [[7.280000000000001,0,15.9],[7.280000000000001,1.1,15.5],0.06],
        [[10.2,0,15.9],[10.2,1.1,15.5],0.06],
        [[13.119999999999997,0,15.9],[13.119999999999997,1.1,15.5],0.06],
        [[16.04,0,15.9],[16.04,1.1,15.5],0.06],
        [[18.96,0,15.9],[18.96,1.1,15.5],0.06]
      ]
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

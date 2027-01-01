// Johnston–Felton–Hay House: Italian Renaissance Revival mansion of red brick with white trim: two tall floors of round-headed windows over a raised basement, a columned porch with a curved middle balcony, a heavy bracketed cornice with round attic windows and a two-stage cupola.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'johnston_felton_hay_house',
  title: 'Johnston–Felton–Hay House',
  anchor: [-83.63357861,32.84031768],
  heading: 40.236,
  description: 'Italian Renaissance Revival mansion of red brick with white trim: two tall floors of round-headed windows over a raised basement, a columned porch with a curved middle balcony, a heavy bracketed cornice with round attic windows and a two-stage cupola.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[5.34,9.78],[6.48,15.4],[17.2,14.87],[16.76,-1.19],[10.48,-0.47],[9.01,-15],[-10.56,-12.9],[-8.81,2.37],[-17.05,3.11],[-16.19,11.91]]
    }
  ],
  parts: [],
  ground: {
    x: -22,
    z: -26.1,
    step: 6,
    nx: 9,
    h: [1.5,1.1,0.9,0.7,0.4,0,-0.4,-0.9,-1.8,1.5,1.3,1.1,0.8,0.6,0.2,-0.1,-0.8,-1.7,1.3,1.2,1,0.7,0.6,0.5,-0.2,-0.9,-1.7,0.9,0.8,0.8,0.6,0.4,0.2,-0.2,-1,-1.8,0.4,0.3,0.3,0.3,0.1,-0.2,-0.4,-1,-2,-0.1,-0.3,-0.3,-0.3,-0.3,-0.6,-0.9,-1.4,-2.2,-0.5,-0.8,-0.7,-0.7,-0.8,-1,-1.4,-1.9,-2.5,-0.8,-1,-1.1,-1.1,-1.2,-1.4,-1.8,-2.3,-3,-1.1,-1.2,-1.3,-1.5,-1.6,-1.8,-2.1,-2.7,-3.5]
  }
};

const design = {
  front: 5,
  tone: { wall: '9d4f3c', trim: 'eeeae0', roof: '74736e', base: 'd8d2c4', glass: '303942', door: '3a2a22' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', base: 'stone_limestone', trim: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 14.2,
      floors: [2.2,5.4,5,1.7],
      face: {
        style: 'arched',
        bay: 3.9,
        w: 1.35,
        h: 0.7,
        trim: 'eeeae0',
        frame: 'eeeae0',
        surround: 'arch',
        rows: {
          "0": { style: 'georgian', w: 1, h: 0.5 },
          "3": { head: 'round', w: 0.85, h: 0.6, surround: 'arch', lights: [1,1] }
        }
      },
      base: { h: 2.2, out: 0.15 },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'eeeae0',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 15, over: 0.5, top: 1.8 }
    },
    {
      of: { circle: [0.2,-3.5,2.9,8,22.5] },
      y: 15,
      h: 3.8,
      floors: 1,
      slot: 'trim',
      face: { style: 'arched', n: 1, w: 0.9, h: 0.6 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0.2,-3.5,2,8,22.5] },
      y: 18.8,
      h: 1.8,
      floors: 1,
      slot: 'trim',
      face: { style: 'arched', n: 1, w: 0.7, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 1.6, finial: 'ball', color: '8a8a86' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edge: 5,
      y: 2.2,
      h: 4.5,
      depth: 3.2,
      bay: 3.2,
      r: 0.17,
      order: 'corinthian',
      roof: 0,
      inset: 0.6,
      color: 'eeeae0'
    },
    { t: 'balustrade', mass: 0, edge: 5, y: 7.05, d: 3.1, kind: 'stone', color: 'eeeae0' },
    { t: 'balustrade', mass: 0, edge: 5, y: 2.2, d: 3.1, kind: 'stone', color: 'eeeae0' },
    { t: 'turned', at: [-0.9,-17.1], slot: 'trim', layers: [[6.55,2.1],[7.05,2.5],[7.25,2.5]] },
    { t: 'column', at: [0.8,-18.4], y: 2.2, h: 4.4, r: 0.18, order: 'corinthian', color: 'eeeae0' },
    { t: 'column', at: [-2.8,-18.1], y: 2.2, h: 4.4, r: 0.18, order: 'corinthian', color: 'eeeae0' },
    {
      t: 'rods',
      color: 'eeeae0',
      lines: [
        [[-3.4,8.2,-17.6],[-1.9,8.2,-19.3],0.09],
        [[-1.9,8.2,-19.3],[0.2,8.2,-19.5],0.09],
        [[0.2,8.2,-19.5],[1.5,8.2,-17.9],0.09],
        [[-3.4,7.25,-17.6],[-3.4,8.2,-17.6],0.1],
        [[-1.9,7.25,-19.3],[-1.9,8.2,-19.3],0.1],
        [[0.2,7.25,-19.5],[0.2,8.2,-19.5],0.1],
        [[1.5,7.25,-17.9],[1.5,8.2,-17.9],0.1],
        [[-0.85,7.25,-19.4],[-0.85,8.2,-19.4],0.1]
      ]
    },
    { t: 'door', mass: 0, edge: 5, u: 0.5, y: 2.2, w: 2.2, h: 3.8, head: 'round', surround: 'arch', steps: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'dcd8ce',
      at: [[-0.7,0,-18,4.4,2.16,0.45,6],[-0.7,0,-18.45,4.62,1.9200000000000002,0.45,6],[-0.7,0,-18.9,4.840000000000001,1.6800000000000002,0.45,6],[-0.7,0,-19.35,5.0600000000000005,1.4400000000000002,0.45,6],[-0.7,0,-19.8,5.28,1.2000000000000002,0.45,6],[-0.7,0,-20.25,5.5,0.9600000000000002,0.45,6],[-0.7,0,-20.7,5.720000000000001,0.7200000000000002,0.45,6],[-0.7,0,-21.15,5.94,0.4800000000000002,0.45,6],[-0.7,0,-21.6,6.16,0.2400000000000002,0.45,6]]
    },
    {
      t: 'chimneys',
      at: [[-7.6,-5,20.6,1.5,0.9,-6],[8,-8,20.6,1.5,0.9,-6],[-6.5,7,19.4,1.4,0.9,-6],[9,9,19.4,1.4,0.9,-6]]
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

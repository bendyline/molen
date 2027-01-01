// Brick Academy: Three-storey red brick schoolhouse of 1809 on a brownstone basement, its white-trimmed gable end with an arched door reached by a double stair; a lower brick wing behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brick_academy',
  title: 'Brick Academy',
  anchor: [-74.55007169,40.70668435],
  heading: -6.009,
  description: 'Three-storey red brick schoolhouse of 1809 on a brownstone basement, its white-trimmed gable end with an arched door reached by a double stair; a lower brick wing behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.1,
    z: -14.1,
    step: 6,
    nx: 7,
    h: [-1.4,-1.1,-0.8,-0.6,-0.4,-0.5,-0.6,-1,-0.8,-0.5,-0.3,0,-0.1,-0.1,-0.7,-0.5,-0.2,0,0.3,0.3,0.2,-0.4,-0.2,0,0.3,0.6,0.6,0.6,-0.2,0.1,0.3,0.6,0.8,0.8,0.8,0.1,0.3,0.6,0.8,1,1,1.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '9c5743', trim: 'efece3', roof: '5d5f63', base: '8a5c48', glass: '343b44', door: 'e8e5da' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-3.9,0.3,13.2,19.6,0] },
      h: 11.4,
      floors: [2,3,3,2.8],
      face: { style: 'georgian', bay: 3.8, w: 1.1, h: 0.62, trim: 'eeebe2', frame: 'eeebe2' },
      faces: { "0": 'blank', "1": 'blank' },
      base: { h: 1.9, out: 0.1, color: '8a5c48' },
      cornice: 'classical',
      corniceColor: 'eeebe2',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.45 }
    },
    {
      of: { rect: [6.6,-0.6,8,15,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1, trim: 'eeebe2', frame: 'eeebe2' },
      cornice: 'eaves',
      corniceColor: 'eeebe2',
      roof: { type: 'gable', pitch: 32, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', edge: 0, y: 1.9, w: 1.7, h: 3.2, head: 'round', surround: 'arch', steps: 0, color: 'eeebe2' },
    { t: 'boxes', slot: 'trim', at: [[-3.9,1.7,11,3.4,0.22,1.8]] },
    {
      t: 'boxes',
      slot: 'base',
      color: 'a8a49a',
      at: [[-3.9,0,11,2.6,1.7,1.6],[-6.2,0,11,1.2,1.3,1.6],[-7.4,0,11,1.2,0.9,1.6],[-8.6,0,11,1.2,0.45,1.6],[-1.6,0,11,1.2,1.3,1.6],[-0.4,0,11,1.2,0.9,1.6],[0.8,0,11,1.2,0.45,1.6]]
    },
    {
      t: 'rods',
      color: 'eeebe2',
      lines: [
        [[-9.2,1.2,11.75],[-5.6,2.95,11.75],0.08],
        [[-5.6,2.95,11.75],[-2.2,2.95,11.75],0.08],
        [[-2.2,2.95,11.75],[1.4,1.2,11.75],0.08],
        [[-9.2,0,11.75],[-9.2,1.2,11.75],0.06],
        [[-7.9,0,11.75],[-7.9,1.8317999999999994,11.75],0.06],
        [[-6.6,0,11.75],[-6.6,2.4635999999999996,11.75],0.06],
        [[-5.6,1.9,11.75],[-5.6,2.95,11.75],0.06],
        [[-4.5,1.9,11.75],[-4.5,2.95,11.75],0.06],
        [[-3.3,1.9,11.75],[-3.3,2.95,11.75],0.06],
        [[-2.2,1.9,11.75],[-2.2,2.95,11.75],0.06],
        [[-1.2,0,11.75],[-1.2,2.464,11.75],0.06],
        [[0.1,0,11.75],[0.1,1.8322,11.75],0.06],
        [[1.4,0,11.75],[1.4,1.2004000000000001,11.75],0.06]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e8e5da', at: [[-5.4,3.4,10.25,0.25,0.55,0.3],[-2.4,3.4,10.25,0.25,0.55,0.3]] },
    { t: 'chimneys', at: [[-7.4,-7.5,16,1.2,0.8]] }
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

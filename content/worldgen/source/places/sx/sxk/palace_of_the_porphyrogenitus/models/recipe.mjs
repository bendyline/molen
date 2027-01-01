// Palace of the Porphyrogenitus: A late Byzantine palace of three storeys built into the land walls: bands of red brick in pale stone, rows of arched windows, a four-arched ground floor on the courtyard side and rough wall remains round it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_the_porphyrogenitus',
  title: 'Palace of the Porphyrogenitus',
  anchor: [28.9405351,41.0339551],
  heading: -0.093553,
  description: 'A late Byzantine palace of three storeys built into the land walls: bands of red brick in pale stone, rows of arched windows, a four-arched ground floor on the courtyard side and rough wall remains round it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19,
    z: -38.5,
    step: 6,
    nx: 8,
    h: [-2.7,-2.7,-2.7,-2.8,-3,-3.2,-3.5,-3.8,-2.1,-2.1,-2.2,-2.2,-2.4,-2.6,-2.9,-3.2,-1.6,-1.5,-1.6,-1.6,-1.8,-2,-2.3,-2.6,-1.1,-1,-1.1,-1.2,-1.4,-1.6,-1.8,-2.1,-0.7,-0.6,-0.7,-0.8,-1,-1.1,-1.3,-1.7,-0.3,-0.2,-0.3,-0.4,-0.6,-0.7,-0.9,-1.2,-0.1,0,-0.1,-0.1,-0.2,-0.4,-0.6,-0.9,0.2,0.3,0.2,0.2,0.1,-0.1,-0.2,-0.5,0.4,0.4,0.4,0.3,0.3,0.1,0,-0.3,0.5,0.6,0.5,0.5,0.4,0.3,0.2,0,0.7,0.7,0.6,0.6,0.5,0.4,0.4,0.2,0.7,0.7,0.7,0.7,0.6,0.6,0.5,0.4,0.8,0.8,0.8,0.7,0.7,0.7,0.7,0.6,0.8,0.8,0.8,0.8,0.7,0.7,0.7,0.7,0.9,0.8,0.8,0.8,0.8,0.8,0.8,0.8]
  }
};

const design = {
  tone: { wall: 'bca58a', wall2: 'ab957c', trim: 'd8ccb6', base: '9d8a72', glass: '2b2e30', door: '3a2c20', roof: 'a2917c' },
  mat: { wall: 'stone_limestone', wall2: 'stone_drywall', base: 'stone_drywall', trim: 'stone_marble' },
  masses: [
    {
      of: { ring: [[-10,35.8],[10.7,32.9],[9.1,21.1],[3.3,21.9],[-10,23.9]] },
      h: 16.4,
      floors: [5.6,5.2,5.6],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.25,
        h: 0.55,
        surround: 'arch',
        trim: '9a5e48',
        lights: [2,3],
        rows: { "0": 'blank', "1": 'blank' }
      },
      faces: {
        "1": 'blank',
        "2": 'blank',
        "3": {
          style: 'arched',
          bay: 2.3,
          w: 1.25,
          h: 0.6,
          surround: 'arch',
          trim: '9a5e48',
          rows: { "0": { bay: 3.1, w: 2.4, h: 0.8, sillAt: 0, glass: '1c1612', lights: [1,1] }, "1": { bay: 3, w: 1.5, h: 0.66 } }
        }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[-13.4,36.3],[-10,35.8],[-10,23.9],[-13.9,24.4],[-14.9,25.6],[-14.4,26]] },
      h: 12,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [11.8,2.1,10.8,8.4,0] },
      h: 10.5,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'wall', path: [[4.8,-34.5],[4.8,-2],[4.8,19.6]], thick: 3, h: [7,9.5,11], ragged: 0.25, step: 1.5 },
    {
      t: 'wall',
      closed: true,
      path: [[-13,35.4],[-10.6,35],[-10.6,24.5],[-13.4,24.8]],
      thick: 0.8,
      y: 12,
      h: 2.2,
      ragged: 0.7,
      step: 1,
      color: 'ab957c'
    },
    { t: 'bands', mass: 0, ys: [2.4], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 0, ys: [5.5], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 0, ys: [10.7], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 0, ys: [15.5], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 1, ys: [2.4], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 1, ys: [5.4], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 1, ys: [8.4], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 1, ys: [11], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 2, ys: [3], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 2, ys: [6], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bands', mass: 2, ys: [9], h: 0.34, out: 0.06, color: '9a5e48' },
    { t: 'bay', mass: 0, edge: 0, u: 0.6, w: 3, depth: 1.1, y: 10.4, h: 5.2, shape: 'box', floors: 1, roof: 'flat' },
    { t: 'boxes', color: 'd8ccb6', at: [[1.6,9.6,34.9,0.35,0.8,1,-8],[3.2,9.6,34.7,0.35,0.8,1,-8]] }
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

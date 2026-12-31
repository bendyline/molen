// Bellingham Cruise Terminal: Red brick ferry hall with a wide low gable, a great half-round window, the name across the gable, a green entrance canopy and a round glass bay on the plaza side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bellingham_cruise_terminal',
  title: 'Bellingham Cruise Terminal',
  anchor: [-122.51267702,48.72172057],
  heading: 1,
  description: 'Red brick ferry hall with a wide low gable, a great half-round window, the name across the gable, a green entrance canopy and a round glass bay on the plaza side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[15.84,20.86],[15.51,-20.9],[-16.4,-20.75],[-16.08,21.01]]}], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'a3604a', trim: 'd8c8b0', roof: '55585c', base: '8a7a6c', glass: '41605e', door: '2e4a42', metal: '355a50' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: [4,4],
      face: { bay: 4.4, w: 2.2, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd8c8b0', frame: '355a50', glass: '40585c' },
      faces: {
        "3": {
          bay: 4.4,
          w: 2.2,
          h: 0.5,
          lights: [3,2],
          surround: 'flat',
          trim: 'd8c8b0',
          frame: '355a50',
          glass: '40585c',
          rows: { "0": 'blank' }
        }
      },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'gable', pitch: 17, dir: 90, over: 0.4, verge: 'coped', trim: 'd8c8b0' }
    },
    {
      of: { rect: [-12.4,4,9,17,0] },
      h: 9,
      floors: [4.5,4.5],
      face: { bay: 4.4, w: 2.2, h: 0.5, lights: [3,2], surround: 'flat', trim: 'd8c8b0', frame: '355a50', glass: '40585c' },
      faces: { "1": 'blank' },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.3, verge: 'coped', trim: 'd8c8b0' },
      y: 0.02
    },
    {
      of: { apse: [-16.9,4,4.6,180,14,0.6] },
      h: 7.6,
      floors: 2,
      face: { style: 'curtain', bay: 1.3, frame: '355a50', glass: '41605e' },
      cornice: 'band',
      corniceColor: '355a50',
      roof: { type: 'saucer', rise: 2.6, color: '5d8078' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 3, y: 4.7, w: 9.6, h: 4.8, head: 'round', lights: [8,3], color: '41605e' },
    { t: 'door', mass: 0, edge: 3, w: 4.2, h: 3.1, lights: [4,1] },
    {
      t: 'canopy',
      mass: 0,
      edge: 3,
      w: 27,
      depth: 3,
      y: 3.5,
      thick: 0.7,
      color: '355a50',
      posts: 8,
      postColor: '355a50',
      r: 0.14
    },
    { t: 'relief', mass: 0, edge: 3, w: 12, y: 9.95, h: 0.6, d: 0.1, color: 'e4d6c0' },
    { t: 'clock', mass: 0, edge: 3, x: 6.949999999999999, y: 7.6, r: 0.85 },
    { t: 'clock', mass: 0, edge: 3, x: 24.95, y: 7.6, r: 0.85 },
    { t: 'window', mass: 0, edge: 3, x: 4.449999999999999, y: 1, w: 3.4, h: 4.6, head: 'round', lights: [3,3] },
    { t: 'window', mass: 0, edge: 3, x: 27.45, y: 1, w: 3.4, h: 4.6, head: 'round', lights: [3,3] }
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

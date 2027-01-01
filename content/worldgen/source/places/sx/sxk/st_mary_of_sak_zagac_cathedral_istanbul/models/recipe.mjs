// St. Mary of Sakızağaç Cathedral, Istanbul: The Armenian Catholic cathedral of Saint Mary off Sakizagaci: a tall cream and peach church front divided by reddish-brown pilasters and cornices, with a triangular pediment, a gabled door frame and white marble monuments beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_of_sak_zagac_cathedral_istanbul',
  title: 'St. Mary of Sakızağaç Cathedral, Istanbul',
  anchor: [28.97970017,41.03555618],
  heading: 67.24902366,
  description: 'The Armenian Catholic cathedral of Saint Mary off Sakizagaci: a tall cream and peach church front divided by reddish-brown pilasters and cornices, with a triangular pediment, a gabled door frame and white marble monuments beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-8.46,16.31],[7.9,16.34],[7.73,-16.46],[-8.43,-16.39]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dfc3a2', trim: '8c5a42', roof: '96604a', base: '9a8a7a', glass: '333a42', door: '5a3a26' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [7,6],
      face: { style: 'arched', bay: 4.6, w: 1.3, h: 0.55 },
      faces: { "0": 'blank' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.45 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 0, x: 0.6, w: 0.85, y: 0.1, h: 6.6, d: 0.2, color: '8c5a42' },
    { t: 'relief', mass: 0, edge: 0, x: 0.6, w: 0.75, y: 7.5, h: 5, d: 0.18, color: '8c5a42' },
    { t: 'relief', mass: 0, edge: 0, x: 4.4, w: 0.85, y: 0.1, h: 6.6, d: 0.2, color: '8c5a42' },
    { t: 'relief', mass: 0, edge: 0, x: 4.4, w: 0.75, y: 7.5, h: 5, d: 0.18, color: '8c5a42' },
    { t: 'relief', mass: 0, edge: 0, x: 11.9, w: 0.85, y: 0.1, h: 6.6, d: 0.2, color: '8c5a42' },
    { t: 'relief', mass: 0, edge: 0, x: 11.9, w: 0.75, y: 7.5, h: 5, d: 0.18, color: '8c5a42' },
    { t: 'relief', mass: 0, edge: 0, x: 15.7, w: 0.85, y: 0.1, h: 6.6, d: 0.2, color: '8c5a42' },
    { t: 'relief', mass: 0, edge: 0, x: 15.7, w: 0.75, y: 7.5, h: 5, d: 0.18, color: '8c5a42' },
    { t: 'bands', mass: 0, edges: [0], ys: [6.8,12.45], h: 0.6, d: 0.32, color: '8c5a42' },
    { t: 'door', mass: 0, edge: 0, w: 1.9, h: 3.6, hood: 'pediment', surround: true },
    { t: 'window', mass: 0, edge: 0, y: 8.4, w: 1.5, h: 2, surround: 'pediment' },
    { t: 'window', mass: 0, edge: 0, x: 2.5, y: 8.6, w: 1.4, h: 2.8, head: 'round', glass: 'c9a888' },
    { t: 'relief', mass: 0, edge: 0, x: 2.5, w: 1.8, y: 2.4, h: 2.8, d: 0.08, color: 'cfae8c' },
    { t: 'window', mass: 0, edge: 0, x: 13.8, y: 8.6, w: 1.4, h: 2.8, head: 'round', glass: 'c9a888' },
    { t: 'relief', mass: 0, edge: 0, x: 13.8, w: 1.8, y: 2.4, h: 2.8, d: 0.08, color: 'cfae8c' },
    { t: 'relief', mass: 0, edge: 0, x: 2.3, w: 2, y: 0.1, h: 1.5, d: 0.75, color: 'e6e3da' },
    { t: 'relief', mass: 0, edge: 0, x: 2.3, w: 2.3, y: 1.6, h: 0.22, d: 0.9, color: 'f0ede6' },
    { t: 'relief', mass: 0, edge: 0, x: 14, w: 2, y: 0.1, h: 1.5, d: 0.75, color: 'e6e3da' },
    { t: 'relief', mass: 0, edge: 0, x: 14, w: 2.3, y: 1.6, h: 0.22, d: 0.9, color: 'f0ede6' },
    {
      t: 'rods',
      color: 'e8e4da',
      lines: [[[-0.28,16.25,16.6],[-0.28,17.5,16.6],0.06],[[-0.66,17.1,16.6],[0.1,17.1,16.6],0.06]]
    },
    { t: 'steps', mass: 0, edge: 0, n: 2, w: 3, h: 0.3, out: 0.7 }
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

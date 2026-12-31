// Broken Hill Post Office: The Broken Hill Post Office: a two storey red brick corner building with green posted verandas that wrap the cut corner, and a tall square clock tower with a pale pyramid roof behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'broken_hill_post_office',
  title: 'Broken Hill Post Office',
  anchor: [141.46530645,-31.95813651],
  heading: -35.2176,
  description: 'The Broken Hill Post Office: a two storey red brick corner building with green posted verandas that wrap the cut corner, and a tall square clock tower with a pale pyramid roof behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '9c4a38', trim: 'd9cda9', roof: 'a3987c', base: '8d7f70', glass: '2e383d', door: '4a3028' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-21,-1.9],[-21,9],[-16,14],[20.9,14.4],[21.3,-13.5],[0.8,-13.8],[0.8,-8.2],[-11.8,-8.4],[-12.1,-1.8]] },
      h: 9.6,
      floors: 2,
      face: { style: 'victorian', bay: 3.3, w: 1.4, h: 0.6, head: 'segment', surround: 'hood', trim: 'd9cda9', frame: 'e8e0c6' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.6 }
    },
    {
      of: { rect: [-13.5,6.2,6.4,6.4,0] },
      y: 0.02,
      h: 24,
      face: 'blank',
      quoins: false,
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 6.2, color: 'b9ad8c' }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [13.6,17.4,22.4], h: 0.4, out: 0.3, color: 'd9cda9' },
    { t: 'window', mass: 1, edge: 0, y: 14.4, w: 1.1, h: 2.5, head: 'round' },
    { t: 'window', mass: 1, edge: 1, y: 14.4, w: 1.1, h: 2.5, head: 'round' },
    { t: 'window', mass: 1, edge: 2, y: 14.4, w: 1.1, h: 2.5, head: 'round' },
    { t: 'window', mass: 1, edge: 3, y: 14.4, w: 1.1, h: 2.5, head: 'round' },
    { t: 'clock', mass: 1, edge: 0, y: 18.6, r: 1.25 },
    { t: 'clock', mass: 1, edge: 1, y: 18.6, r: 1.25 },
    { t: 'clock', mass: 1, edge: 2, y: 18.6, r: 1.25 },
    { t: 'clock', mass: 1, edge: 3, y: 18.6, r: 1.25 },
    { t: 'gable', mass: 1, edge: 0, w: 2.2, h: 0.4, rise: 1.7, out: 0.3 },
    { t: 'gable', mass: 1, edge: 1, w: 2.2, h: 0.4, rise: 1.7, out: 0.3 },
    { t: 'gable', mass: 1, edge: 2, w: 2.2, h: 0.4, rise: 1.7, out: 0.3 },
    { t: 'gable', mass: 1, edge: 3, w: 2.2, h: 0.4, rise: 1.7, out: 0.3 },
    { t: 'finial', at: [-13.5,6.2], y: 30.1, h: 2.2, kind: 'spire', color: '4c4a46' },
    {
      t: 'veranda',
      mass: 0,
      edges: [0,1,2],
      depth: 3.2,
      h: 4.4,
      bay: 3.2,
      r: 0.11,
      color: '34493a',
      beam: 'd9cda9',
      rise: 0.55,
      rail: false,
      open: true
    },
    {
      t: 'veranda',
      mass: 0,
      edges: [0,1],
      y: 4.95,
      depth: 2.6,
      h: 3.5,
      bay: 2.6,
      r: 0.09,
      color: 'd9cda9',
      rise: 0.6,
      rail: true,
      open: true
    },
    { t: 'door', mass: 0, edge: 1, w: 2.2, h: 3.2, head: 'round' },
    { t: 'sign', text: 'POST OFFICE', mass: 0, edge: 2, u: 0.25, y: 4.55, h: 0.55, color: 'f2ead0', board: 'a83328' },
    { t: 'chimneys', at: [[-4,4,14,1.2,0.8],[8,4,14,1.2,0.8],[12,-7,13,1.2,0.8]] },
    { t: 'flag', at: [-17,14.5], y: 9.6, h: 7, color: '23386b' }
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

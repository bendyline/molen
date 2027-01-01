// Ksar Saïd Palace: Ksar Saïd palace in Tunis: a broad buff plastered block with rows of small green-shuttered windows, a wavy parapet rising over the middle of the front, a projecting green timber balcony under a small pediment and a flagpole.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ksar_said_palace',
  title: 'Ksar Saïd Palace',
  anchor: [10.1292868,36.8114269],
  heading: 0,
  description: 'Ksar Saïd palace in Tunis: a broad buff plastered block with rows of small green-shuttered windows, a wavy parapet rising over the middle of the front, a projecting green timber balcony under a small pediment and a flagpole.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[41.39,42.92],[63.15,-23.53],[17.97,-38.35],[14.14,-26.16],[1.95,-30.23],[-0.44,-23.05],[-5.7,-24.97],[-5.7,-24.81],[-9.76,-26.16],[-25.3,21.41]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'd8bf90', trim: 'eadfc0', roof: '9a8f7c', base: 'a8906c', glass: '2c3836', door: '33443a' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.4,
      floors: [4.6,4.8,4],
      face: { bay: 3.8, w: 1.25, h: 0.56, lights: [2,3], surround: 'flat', trim: 'e8dcbc', frame: '4f7a5c', glass: '2c3a34' },
      faces: {
        "8": {
          bay: 3.8,
          w: 1.25,
          h: 0.56,
          lights: [2,3],
          surround: 'flat',
          trim: 'e8dcbc',
          frame: '4f7a5c',
          glass: '2c3a34',
          rows: { "0": { h: 0.42 }, "1": { h: 0.56 }, "2": { h: 0.5 } }
        }
      },
      base: { h: 0.5 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 8,
      shape: [[0,1],[0.34,0.95],[0.44,0.62],[0.56,0.42],[0.72,0.36],[0.86,0.52],[1,0.2]],
      h: 3.4,
      thick: 0.6,
      out: 0.06
    },
    { t: 'relief', mass: 0, edge: 8, w: 37, y: 9.1, h: 0.4, d: 0.22, color: 'eadfc0' },
    { t: 'relief', mass: 0, edge: 8, x: 6.5, w: 0.8, y: 0.5, h: 8.6, d: 0.2, color: 'eadfc0' },
    { t: 'relief', mass: 0, edge: 8, x: 43.5, w: 0.8, y: 0.5, h: 8.6, d: 0.2, color: 'eadfc0' },
    { t: 'relief', mass: 0, edge: 8, x: 12, w: 11, y: 0.5, h: 0.9, d: 0.3, color: 'a8906c' },
    { t: 'relief', mass: 0, edge: 8, x: 38, w: 11, y: 0.5, h: 0.9, d: 0.3, color: 'a8906c' },
    { t: 'balcony', mass: 0, edge: 8, w: 8.2, depth: 1.5, y: 5.1, color: 'd9ccaa' },
    {
      t: 'bay',
      mass: 0,
      edge: 8,
      w: 7,
      depth: 1.3,
      y: 5.4,
      h: 3.2,
      shape: 'box',
      floors: 1,
      color: '56806a',
      roof: 'flat'
    },
    { t: 'gable', mass: 0, edge: 8, w: 6.6, y: 8.6, h: 0.1, rise: 1.6, out: 1.5, window: false },
    { t: 'door', mass: 0, edge: 8, w: 4, h: 3.8, head: 'flat' },
    { t: 'flag', at: [-19.4,-2.3], y: 13.4, h: 9 }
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

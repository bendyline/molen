// Art & Project: The house on Richard Wagnerstraat in Amsterdam where the Art & Project gallery began: a brown brick house pair of two storeys with white-framed windows under one tall steep dark tiled roof with dormers and a chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'art_project',
  title: 'Art & Project',
  anchor: [4.88015666,52.34616407],
  heading: 53.13,
  description: 'The house on Richard Wagnerstraat in Amsterdam where the Art & Project gallery began: a brown brick house pair of two storeys with white-framed windows under one tall steep dark tiled roof with dormers and a chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-0.55,-6.05],[-2.48,-5.9],[-2.52,-6.16],[-10.43,-5.94],[-10.25,-1.93],[-4.26,-2],[-4.3,6.87],[10.22,6.36],[10,1.17],[8.57,1.25],[8.5,-2.91],[7.33,-2.88],[7.19,-6.63],[-0.59,-6.3]]
    },
    {
      ring: [[-3.68,15.76],[-9.37,16.06],[-9.33,19.96],[-1.28,19.85],[-1.31,19.6],[0.62,19.45],[0.66,19.71],[8.17,19.42],[8.03,15.66],[9.2,15.62],[9.01,11.61],[10.29,11.43],[10.22,6.36],[-4.3,6.87]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '96664c', trim: 'e6e2d6', roof: '464644', base: '6e4c3c', glass: '34424a', door: '3a4a42' },
  mat: { wall: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      y: 0,
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 2.7, w: 1.6, h: 0.56, lights: [3,2], surround: 'flat', trim: 'e6e2d6', frame: 'ece8de' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      corniceColor: 'e6e2d6',
      roof: { type: 'hip', pitch: 50, over: 0.6 }
    },
    {
      of: 'plan:1',
      y: 0.02,
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 2.7, w: 1.6, h: 0.56, lights: [3,2], surround: 'flat', trim: 'e6e2d6', frame: 'ece8de' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      corniceColor: 'e6e2d6',
      roof: { type: 'hip', pitch: 50, over: 0.6 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 5, n: 1, w: 3.6, h: 1.4, roof: 'flat' },
    { t: 'dormers', mass: 1, edge: 0, n: 1, w: 3, h: 1.4, roof: 'flat' },
    { t: 'chimneys', at: [[2,0,14.2,1.3,0.9,0],[3,13,14,1.3,0.9,0]], color: '96664c' },
    { t: 'door', mass: 0, edge: 5, u: 0.7, w: 1.2, h: 2.4, hood: true }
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

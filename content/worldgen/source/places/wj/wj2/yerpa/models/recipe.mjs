// Yerpa: Small monastery against a limestone cliff: whitewashed Tibetan buildings stepped at different heights, with dark red parapet bands, black-framed windows, a red-painted shrine and a white chorten above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yerpa',
  title: 'Yerpa',
  anchor: [91.27843093,29.74580426],
  heading: 16.85839877,
  description: 'Small monastery against a limestone cliff: whitewashed Tibetan buildings stepped at different heights, with dark red parapet bands, black-framed windows, a red-painted shrine and a white chorten above.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23,
    z: -17.7,
    step: 6,
    nx: 9,
    h: [5.5,5.2,5,5.4,5.7,5.9,6,6,6.4,3.9,3.5,3.1,3.3,3.5,3.7,3.8,4,4.2,2.3,1.9,1.5,1.5,1.6,1.7,1.9,2,2.2,0.9,0.5,0.1,-0.1,-0.1,-0.1,-0.1,0.1,0.3,-0.5,-0.9,-1.3,-1.7,-1.7,-1.7,-1.6,-1.3,-1.1,-2.2,-2.2,-2.6,-2.8,-2.8,-2.8,-2.8,-2.7,-2.6]
  }
};

const design = {
  front: 1,
  tone: { wall: 'e9e4d8', trim: '2a2320', base: 'a3988a', roof: 'b7ac98', glass: '26231f', door: '5a2a20', wall2: '7a2a26' },
  mat: { wall: 'plaster_lime', roof: 'gravel', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-9.5,-4],[-17,-4],[-17,3],[-9.5,3]] },
      y: 0,
      h: 8.4,
      floors: 3,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, surround: 'flat', trim: '1c1a18', frame: '1c1a18', lights: [2,2] },
      base: false,
      cornice: 'band',
      corniceColor: '7a2a26',
      roof: { type: 'flat', parapet: 0.8, coping: '7a2a26' }
    },
    {
      of: { ring: [[7,1],[-3.5,1],[-3.5,7.5],[7,7.5]] },
      y: 0,
      h: 4.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, surround: 'flat', trim: '1c1a18', frame: '1c1a18', lights: [2,2] },
      base: false,
      cornice: 'band',
      corniceColor: '7a2a26',
      roof: { type: 'flat', parapet: 0.8, coping: '7a2a26' }
    },
    {
      of: { ring: [[17,-5],[8.5,-5],[8.5,4],[17,4]] },
      y: 0,
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, surround: 'flat', trim: '1c1a18', frame: '1c1a18', lights: [2,2] },
      base: false,
      cornice: 'band',
      corniceColor: '7a2a26',
      roof: { type: 'flat', parapet: 0.8, coping: '7a2a26' }
    },
    {
      of: { ring: [[0.5,-7],[-7,-7],[-7,-2],[0.5,-2]] },
      y: 0,
      h: 9.4,
      floors: 3,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, surround: 'flat', trim: '1c1a18', frame: '1c1a18', lights: [2,2] },
      base: false,
      cornice: 'band',
      corniceColor: '7a2a26',
      roof: { type: 'flat', parapet: 0.8, coping: '7a2a26' }
    },
    {
      of: { ring: [[-3.5,2],[-10,2],[-10,6.5],[-3.5,6.5]] },
      y: 0,
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, surround: 'flat', trim: '1c1a18', frame: '1c1a18', lights: [2,2] },
      base: false,
      cornice: 'band',
      corniceColor: '7a2a26',
      roof: { type: 'flat', parapet: 0.8, coping: '7a2a26' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [7.4], h: 0.75, out: 0.08, color: '7a2a26' },
    { t: 'bands', mass: 2, ys: [9], h: 0.75, out: 0.08, color: '7a2a26' },
    { t: 'bands', mass: 3, ys: [8.4], h: 0.75, out: 0.08, color: '7a2a26' },
    { t: 'bands', mass: 1, ys: [3.7], h: 0.65, out: 0.08, color: '7a2a26' },
    { t: 'boxes', slot: 'wall2', color: '7a2a26', at: [[3,0,-3.4,8,7.6,2.4]] },
    { t: 'boxes', slot: 'wall', color: 'e9e4d8', at: [[3,7.6,-3.2,4.6,1.6,2.2]] },
    { t: 'boxes', slot: 'wall2', color: '7a2a26', at: [[3,9.2,-3.2,5,0.5,2.6]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '1c1a18',
      near: 2,
      at: [[1.6,7.8,-2.04,0.8,1,0.1],[3,7.8,-2.04,0.8,1,0.1],[4.4,7.8,-2.04,0.8,1,0.1],[2,3.6,-2.14,1.1,1.3,0.1],[4.4,3.6,-2.14,1.1,1.3,0.1]]
    },
    { t: 'boxes', slot: 'trim', color: 'e8b93a', near: 1, at: [[3,9.7,-3.2,0.5,0.9,0.5]] },
    {
      t: 'rock',
      at: [0,-10],
      w: 36,
      d: 8,
      h: 12,
      shape: [[0,1],[0.35,0.85],[0.7,0.62],[1,0.22]],
      rough: 0.11,
      seed: 11,
      color: '8d8275'
    },
    {
      t: 'turned',
      at: [-12,-8.6],
      n: 12,
      color: 'f1ede3',
      slot: 'trim',
      layers: [[9,1.5],[9.6,1.5],[9.6,1.1],[10.4,1],[10.5,0.6],[11.2,1],[12,0.9],[12.3,0.3],[13.6,0.08]]
    },
    { t: 'door', mass: 1, edge: 2, w: 1.3, h: 2.2, head: 'flat', surround: 'flat' }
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

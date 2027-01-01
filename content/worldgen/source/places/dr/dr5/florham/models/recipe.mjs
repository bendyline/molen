// Florham: Florham, the Vanderbilt-Twombly mansion: red brick with white stone quoins and courses, a portico of giant paired columns under a balustraded attic, projecting end pavilions and many chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'florham',
  title: 'Florham',
  anchor: [-74.4310546,40.77593088],
  heading: 71.565,
  description: 'Florham, the Vanderbilt-Twombly mansion: red brick with white stone quoins and courses, a portico of giant paired columns under a balustraded attic, projecting end pavilions and many chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '935444', trim: 'd8d0bc', base: 'b9b09c', roof: '5d6066', glass: '2b3238', door: '33261e' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[0.9,7.1],[39.2,7.1],[39.2,-12.1],[0.9,-12.1]] },
      h: 12.6,
      floors: [5,4.4,3.2],
      face: {
        bay: 3.6,
        w: 1.35,
        h: 0.66,
        surround: 'flat',
        trim: 'd8d0bc',
        rows: { "1": { surround: 'hood' }, "2": { h: 0.5 } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-15.4,13.3],[0.9,13.3],[0.9,-13.3],[-15.4,-13.3]] },
      y: 0.02,
      h: 12.62,
      floors: [5,4.4,3.2],
      face: {
        bay: 3.4,
        w: 1.35,
        h: 0.66,
        surround: 'flat',
        trim: 'd8d0bc',
        rows: { "1": { surround: 'hood' }, "2": { h: 0.5 } }
      },
      quoins: 'd8d0bc',
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[39.2,13.3],[55.7,13.3],[55.7,-13.5],[39.2,-13.5]] },
      y: 0.02,
      h: 12.64,
      floors: [5,4.4,3.2],
      face: {
        bay: 3.4,
        w: 1.35,
        h: 0.66,
        surround: 'flat',
        trim: 'd8d0bc',
        rows: { "1": { surround: 'hood' }, "2": { h: 0.5 } }
      },
      quoins: 'd8d0bc',
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-39.1,7],[-15.4,7],[-15.4,-12.1],[-39.1,-12.1]] },
      y: 0.02,
      h: 9,
      floors: 2,
      face: { bay: 3.6, w: 1.2, h: 0.6, surround: 'flat', trim: 'd8d0bc' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { ring: [[-55.1,11.6],[-39.1,11.6],[-39.1,2.9],[-55.1,2.9]] },
      y: 0.02,
      h: 7.6,
      floors: 2,
      face: { bay: 3.4, w: 1.2, h: 0.6 },
      courses: [1],
      roof: { type: 'hip', pitch: 28 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 15.5,
      depth: 3.4,
      y: 0.5,
      h: 9.6,
      n: 6,
      r: 0.5,
      order: 'ionic',
      ped: 0,
      rail: 1
    },
    { t: 'door', mass: 0, edge: 0, w: 2, h: 3.6, y: 0.5, hood: 'pediment' },
    { t: 'steps', mass: 0, edge: 0, n: 3, w: 16, h: 0.5, out: 4.6 },
    { t: 'balustrade', mass: 0, edges: [0,2], y: 13, h: 1.1 },
    { t: 'balustrade', mass: 1, edges: 'all', y: 13, h: 1.1 },
    { t: 'balustrade', mass: 2, edges: 'all', y: 13, h: 1.1 },
    {
      t: 'chimneys',
      at: [[4,-3,17,2,1],[13,-3,17,2,1],[27,-3,17,2,1],[36,-3,17,2,1],[-10,-4,17,2,1],[-10,6,17,2,1],[49,-4,17,2,1],[49,6,17,2,1],[-28,-3,14,1.6,0.9]],
      color: '935444'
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

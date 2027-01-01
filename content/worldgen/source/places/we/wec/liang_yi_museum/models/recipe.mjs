// Liang Yi Museum: The Liang Yi Museum on Hollywood Road: a long white low-rise with rows of black-framed windows under thin hoods, a glazed corner at one end and small shops along the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'liang_yi_museum',
  title: 'Liang Yi Museum',
  anchor: [114.14954525,22.28480432],
  heading: 41.532,
  description: 'The Liang Yi Museum on Hollywood Road: a long white low-rise with rows of black-framed windows under thin hoods, a glazed corner at one end and small shops along the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e8e8e4', trim: '2a2b2e', roof: '8a8c8a', base: '3a3734', wall2: '4a423c', glass: '39454c', door: '2a2624' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[23.5,7.8],[23.5,-8.4],[-23.3,-8.3],[-23.3,7.9]] },
      h: 3.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shop', bay: 4.6, w: 3.4, head: 'flat' },
      cornice: 'band',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-23.3,7.9],[-3.4,7.85],[-3.4,-8.3],[-23.3,-8.3]] },
      y: 3.8,
      h: 10.2,
      floors: 3,
      face: {
        bay: 3.9,
        w: 2.9,
        h: 1.9,
        sillAt: 0.26,
        surround: 'none',
        head: 'flat',
        lights: [5,2],
        frame: '18191b',
        glass: '39454c'
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.6 }
    },
    {
      of: { ring: [[-3.4,6.9],[-0.2,6.9],[-0.2,-8.3],[-3.4,-8.3]] },
      y: 3.8,
      h: 10.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { ring: [[-0.2,7.85],[17.8,7.8],[17.8,-8.4],[-0.2,-8.3]] },
      y: 3.8,
      h: 10.8,
      floors: 3,
      face: {
        bay: 5.9,
        w: 4.2,
        h: 1.9,
        sillAt: 0.26,
        surround: 'none',
        head: 'flat',
        lights: [5,2],
        frame: '18191b',
        glass: '39454c'
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 2.4 }
    },
    {
      of: { ring: [[17.8,7.6],[23.3,7.6],[23.3,-8.4],[17.8,-8.4]] },
      y: 3.8,
      h: 10.8,
      floors: 3,
      face: { style: 'curtain', bay: 2.6, glass: '6a7c80', frame: '18191b' },
      faces: {  },
      color: '2a2b2e',
      courses: [1,2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 2 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [2.8499999999999996], h: 0.14, d: 0.45, edges: [0], color: '222326' },
    { t: 'bands', mass: 1, ys: [6.25], h: 0.14, d: 0.45, edges: [0], color: '222326' },
    { t: 'bands', mass: 1, ys: [9.649999999999999], h: 0.14, d: 0.45, edges: [0], color: '222326' },
    { t: 'bands', mass: 3, ys: [2.8499999999999996], h: 0.14, d: 0.45, edges: [0], color: '222326' },
    { t: 'bands', mass: 3, ys: [6.25], h: 0.14, d: 0.45, edges: [0], color: '222326' },
    { t: 'bands', mass: 3, ys: [9.649999999999999], h: 0.14, d: 0.45, edges: [0], color: '222326' },
    { t: 'door', mass: 0, edge: 3, x: 44, w: 2.4, h: 3, lights: [2,1], color: '2a2624' }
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

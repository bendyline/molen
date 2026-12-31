// ABBA The Museum: Stepped block clad in orange-brown wood with wide windows and glazed top floors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abba_the_museum',
  title: 'ABBA The Museum',
  anchor: [18.09658835,59.32492875],
  heading: 66.801,
  description: 'Stepped block clad in orange-brown wood with wide windows and glazed top floors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[19.41,19.45],[19.51,0.27],[15.61,0.09],[15.33,-18.59],[-0.17,-18.77],[-0.27,-14.67],[-13.71,-14.64],[-13.83,3.05],[-19.43,2.97],[-19.33,19.75]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b47c48', trim: '8a6a44', base: '4a4642', roof: '6a6660', glass: '3e5260', door: '2a2c2e' },
  mat: { wall: 'wood_vertical', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [4,3,3,3],
      face: {
        style: 'modern',
        bay: 4.2,
        w: 3.3,
        h: 0.62,
        lights: [3,1],
        frame: '6a6e70',
        glass: '3e5260',
        head: 'flat',
        rows: { "0": { style: 'shop', bay: 4.2, h: 0.72 } }
      },
      courses: [1,2,3],
      cornice: 'band',
      corniceColor: 'c08c58',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[15.2,-18.4],[-0.2,-18.4],[-0.2,4],[15.2,4]] },
      y: 13,
      h: 3.4,
      floors: 1,
      face: { style: 'modern', bay: 4.2, w: 3.3, h: 0.62, lights: [3,1], frame: '6a6e70', glass: '3e5260', head: 'flat' },
      cornice: 'band',
      corniceColor: 'c08c58',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[13,-14],[2,-14],[2,1],[13,1]] },
      y: 16.4,
      h: 3,
      floors: 1,
      face: { style: 'curtain', bay: 2.6 },
      cornice: 'modern',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[0,6],[-16,6],[-16,17],[0,17]] },
      y: 13,
      h: 3,
      floors: 1,
      face: { style: 'curtain', bay: 2.6 },
      cornice: 'modern',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 5, w: 9, depth: 2.2, y: 3.4, color: '4a4642' },
    { t: 'door', mass: 0, edge: 5, w: 3.4, h: 3, steps: 0 },
    { t: 'sign', at: [-7,-14.74], deg: 180, y: 4.2, h: 0.6, text: 'ABBA THE MUSEUM', color: 'f4f2ee', w: 8.4 }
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

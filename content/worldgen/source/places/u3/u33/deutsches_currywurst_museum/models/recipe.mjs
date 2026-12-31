// Deutsches Currywurst Museum: The former Deutsches Currywurst Museum on Schützenstraße in Berlin, closed in 2018: the ground floor of a white brick block with rounded balconies, a glazed entrance under the white and orange museum sign, and tall red banners beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'deutsches_currywurst_museum',
  title: 'Deutsches Currywurst Museum',
  anchor: [13.39150257,52.50910093],
  heading: 83.991,
  description: 'The former Deutsches Currywurst Museum on Schützenstraße in Berlin, closed in 2018: the ground floor of a white brick block with rounded balconies, a glazed entrance under the white and orange museum sign, and tall red banners beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[38.33,26.88],[38.62,-26.26],[-37.92,-26.46],[-38.17,7.13],[-28.32,7.26],[-28.4,-11.02],[4.09,-10.71],[4.06,-6.87],[27.44,-6.79],[27.41,16.05],[0.21,15.74],[0.17,26.52]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'd8d6d0', trim: 'eceae4', roof: '77756f', base: '8a8880', glass: '3a4a52', door: '6a6e70' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 23,
      floors: [4.6,3.1,3.1,3.1,3.1,3,3],
      face: {
        style: 'modern',
        bay: 3.4,
        w: 1.9,
        h: 0.66,
        frame: 'e8e6e0',
        surround: 'none',
        rows: { "0": { style: 'shop', bay: 3.4, w: 2.8, h: 0.76, frame: '6a6e70', glass: '33424a' } }
      },
      base: { h: 0.5, out: 0.06 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.2, y: 4.6, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.5, y: 4.6, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.8, y: 4.6, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.2, y: 7.700000000000001, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.5, y: 7.700000000000001, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.8, y: 7.700000000000001, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.2, y: 10.8, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.5, y: 10.8, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.8, y: 10.8, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.2, y: 13.9, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.5, y: 13.9, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    { t: 'balcony', near: 2, mass: 0, edge: 0, u: 0.8, y: 13.9, w: 6.4, depth: 1.1, color: 'e8e6e0' },
    {
      t: 'sign',
      mass: 0,
      edge: 0,
      u: 0.5,
      y: 3.45,
      h: 0.62,
      text: 'DEUTSCHES CURRYWURST MUSEUM\nBERLIN',
      color: 'b2402c',
      board: 'f2f0ea',
      w: 12
    },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 2.6, h: 2.8, color: '6a6e70' },
    { t: 'box', at: [39.3,0,7], size: [0.12,5.4,1.1], color: 'b8402c' },
    { t: 'box', at: [39.3,0,-7], size: [0.12,5.4,1.1], color: 'b8402c' }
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

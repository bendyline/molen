// National Corvette Museum: The National Corvette Museum in Bowling Green: a yellow cone, the Skydome, with a red spire rising over its round hall, long low silver-gray and white halls with a red roof band, and a curved glazed entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_corvette_museum',
  title: 'National Corvette Museum',
  anchor: [-86.37468504,37.00422506],
  heading: 26.565,
  description: 'The National Corvette Museum in Bowling Green: a yellow cone, the Skydome, with a red spire rising over its round hall, long low silver-gray and white halls with a red roof band, and a curved glazed entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-78.37,41.79],[-74.32,46.16],[-68.57,49.14],[-61.21,50],[-54.38,48.72],[-47.99,44.45],[-43.62,38.28],[-41.81,31.77],[-42.23,25.59],[-44.15,20.14],[-24.53,14.6],[-17.7,35.71],[2.88,29.42],[8,44.99],[29.22,37.85],[30.61,43.28],[33.59,42.32],[33.91,43.5],[37.42,42.53],[37.75,43.71],[39.99,42.85],[41.26,47.02],[45.32,45.52],[44.36,41.47],[46.5,40.94],[46.28,39.97],[48.73,39.01],[48.42,37.84],[50.97,37.1],[48.84,30.16],[50.65,29.53],[48.94,23.98],[67.29,18.01],[74,14.92],[79.23,9.9],[81.79,3.83],[82.53,-1.61],[81.79,-7.37],[75.5,-26.88],[82.1,-29.12],[74.75,-33.71],[67.71,-37.66],[60.25,-40.86],[50.97,-43.41],[41.9,-45.01],[31.99,-45.66],[24.52,-45.12],[24.1,-46.51],[15.79,-48.21],[6.51,-49.71],[-3.31,-50.13],[-11.19,-49.91],[-23.82,-47.98],[-31.14,-46.61],[-41.91,-43.1],[-52.04,-38.29],[-60.67,-33.18],[-69.52,-26.89],[-75.92,-21.01],[-71.76,-10.57],[-63.67,-13.02],[-58.33,4.04],[-55.35,3.08],[-53.54,8.31],[-61.74,10.55],[-65.05,9.27],[-68.89,10.12],[-73.79,12.57],[-77.85,16.19],[-81.15,21.85],[-82.43,28.89],[-81.58,35.92]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 13,
  tone: { wall: 'c9cbca', wall2: '9a9da0', trim: 'eceae4', roof: 'bdbcb6', base: '8f908e', glass: '3d5566', door: '2f3a42' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.3 },
      faces: {
        "8": { style: 'curtain' },
        "9": { style: 'curtain' },
        "10": { style: 'curtain' },
        "11": { style: 'curtain' },
        "12": { style: 'curtain' },
        "13": { style: 'curtain' }
      },
      base: { h: 0.5, out: 0.08 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.6, coping: true }
    },
    {
      of: { ring: [[-52,-34],[-20,-46],[6,-46],[40,-41],[68,-30],[72,-8],[40,-6],[2,-10],[-24,-4],[-56,-12]] },
      y: 0.02,
      h: 11,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { circle: [-61,31.5,17,24] },
      y: 0.02,
      h: 8.6,
      face: { style: 'ribbon', h: 0.2 },
      color: 'd9d8d2',
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-61,31.5,17.6,24] },
      y: 8.6,
      h: 0.4,
      face: 'blank',
      color: 'e0b320',
      base: false,
      cornice: 'none',
      roof: { type: 'cone', rise: 24, over: 0.2, color: 'e8b81e', slot: 'roof2' }
    },
    {
      of: { circle: [44,24,14,24] },
      y: 0.02,
      h: 9.2,
      floors: 1,
      face: { style: 'curtain' },
      base: false,
      cornice: 'modern',
      corniceScale: 2,
      corniceColor: 'eceae4',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-8,11.8,-18], size: [62,1.6,6], deg: -4, color: 'b63a30' },
    {
      t: 'rods',
      color: 'b8362c',
      lines: [[[-61,31,31.5],[-61,45,31.5],0.55],[[-58.4,29,31.5],[-61,39,31.5],0.2],[[-63.6,29,31.5],[-61,39,31.5],0.2]]
    },
    { t: 'rods', color: 'b8362c', lines: [[[-48,6,4],[-48,19,4],0.3]] },
    { t: 'rods', color: 'b8362c', lines: [[[-41,6,4],[-41,16,4],0.3]] },
    { t: 'box', at: [8,7.4,-46.6], size: [34,1.5,0.4], deg: 6, color: 'eef0ee' },
    { t: 'door', edge: 13, u: 0.4, w: 4, h: 3.2 }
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

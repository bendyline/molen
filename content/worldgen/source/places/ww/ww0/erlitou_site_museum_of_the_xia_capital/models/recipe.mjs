// Erlitou Site Museum of the Xia Capital: The Erlitou Site Museum in Luoyang: a broad low museum of earth-coloured walls under a deep dark-bronze upper storey that juts out on columns, with square courtyards and a glazed lookout pavilion under a flat roof at the centre.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'erlitou_site_museum_of_the_xia_capital',
  title: 'Erlitou Site Museum of the Xia Capital',
  anchor: [112.68847342,34.68333804],
  heading: 82.03,
  description: 'The Erlitou Site Museum in Luoyang: a broad low museum of earth-coloured walls under a deep dark-bronze upper storey that juts out on columns, with square courtyards and a glazed lookout pavilion under a flat roof at the centre.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[19.25,-72.67],[19.28,-51.6],[-1.52,-51.78],[-1.34,-72.59],[-30.81,-72.74],[-30.95,-59.37],[-98.87,-59.46],[-98.93,-21.79],[-39.46,-21.64],[-39.53,0.16],[-60.58,-0.06],[-60.74,50.75],[-8.46,50.88],[-8.26,31.81],[-1.81,31.73],[-1.83,72.63],[70.26,73.06],[70.23,0.65],[99.23,0.75],[99.53,-72.35]],
      holes: [
        [[85.2,-58.48],[77.53,-58.57],[77.58,-50.13],[59.49,-50.19],[59.36,-24.42],[84.88,-24.32]],
        [[40.95,48.62],[41.02,23.34],[19.7,23.33],[19.63,48.61]],
        [[-77.85,-44.87],[-77.84,-39.67],[-27.28,-39.52],[-27.3,-44.74]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 18,
  tone: { wall: 'b89c7b', wall2: '5a4033', trim: '6b4c3b', roof: '8b8781', base: '7a6654', glass: '2c3438', door: '2b2420' },
  mat: { wall: 'earth_adobe', wall2: 'metal_painted', roof: 'gravel' },
  masses: [
    {
      of: { rect: [-70,-40,54,34,0] },
      h: 6,
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.65 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-31,25.5,56,47,0] },
      h: 6,
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.65 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [23,0,66,108,0] },
      y: 0.02,
      h: 6,
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.65 },
      faces: { "1": { style: 'curtain', bay: 3, frame: '4a3a30' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [34,55,68,32,0] },
      y: 0.02,
      h: 6,
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.65 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 6,
      h: 5.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '75513c',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-14,-4,62,66,0] },
      y: 11.5,
      h: 3.4,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '75513c',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-18,-4,38,42,0] },
      y: 14.9,
      h: 2.6,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-18,-4,24,30,0] },
      y: 17.5,
      h: 3.6,
      face: { style: 'curtain', bay: 2, frame: '3c3028' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-18,-4,34,44,0] },
      y: 21.1,
      h: 1.3,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [96,3,-68], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-61.4], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-54.8], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-48.2], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-41.6], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-35], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-28.400000000000006], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-21.800000000000004], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-15.200000000000003], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-8.600000000000001], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'box', at: [96,3,-2], size: [1.1,6,1.1], color: '4c372c' },
    { t: 'door', mass: 2, edge: 1, u: 0.15, w: 8, h: 4.8 }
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

// Great North Museum: The Great North Museum: Hancock in Newcastle: a classical museum of tan sandstone with a recessed middle range of giant pilasters between two end pavilions with raised attics, and a flagpole above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_north_museum_hancock',
  title: 'Great North Museum',
  anchor: [-1.61320734,54.98055119],
  heading: 74.055,
  description: 'The Great North Museum: Hancock in Newcastle: a classical museum of tan sandstone with a recessed middle range of giant pilasters between two end pavilions with raised attics, and a flagpole above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.46,-19.94],[-37.86,-19.42],[-37.9,20.66],[-18.49,20.69],[-18.18,26.47],[-8.58,26.54],[-8.7,23.84],[20.53,23.82],[20.42,26.09],[28.23,26.19],[28.23,17.46],[37.88,17.36],[37.92,8.46],[32.07,8.4],[32,-9.44],[36.44,-9.42],[36.52,-17.77],[26.21,-17.87],[26.23,-26.06],[19.45,-26.04],[19.45,-22.29],[-8.53,-22.27],[-8.65,-26.22],[-18.45,-25.63]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c9a777', trim: 'd9bc8d', roof: '7f7a70', base: 'a08660', glass: '333c44', door: '7a4a26' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [6,6],
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.7, surround: 'flat', head: 'flat', lights: [2,4] },
      base: { h: 1.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.1, coping: 'd9bc8d' }
    },
    {
      of: { rect: [-13.4,20.85,9.8,11.7,0] },
      h: 14,
      floors: [6,6],
      face: { style: 'classical', bay: 6, w: 1.7, h: 0.7, surround: 'flat', head: 'flat', lights: [2,4] },
      base: { h: 1.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2, coping: 'd9bc8d' },
      y: 0.02
    },
    {
      of: { rect: [24.35,20.7,8.099999999999998,11.399999999999999,0] },
      h: 14,
      floors: [6,6],
      face: { style: 'classical', bay: 6, w: 1.7, h: 0.7, surround: 'flat', head: 'flat', lights: [2,4] },
      base: { h: 1.2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2, coping: 'd9bc8d' },
      y: 0.02
    },
    {
      of: { rect: [5.5,0,35,24,0] },
      y: 13,
      h: 1.4,
      floors: 1,
      face: 'blank',
      color: '8a8478',
      roof: { type: 'hip', pitch: 12 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 6, x: 0.7, y: 1.2, w: 1.1, h: 10.8, d: 0.45, color: 'd9bc8d' },
    { t: 'relief', mass: 0, edge: 6, x: 4.67, y: 1.2, w: 1.1, h: 10.8, d: 0.45, color: 'd9bc8d' },
    { t: 'relief', mass: 0, edge: 6, x: 8.64, y: 1.2, w: 1.1, h: 10.8, d: 0.45, color: 'd9bc8d' },
    { t: 'relief', mass: 0, edge: 6, x: 12.61, y: 1.2, w: 1.1, h: 10.8, d: 0.45, color: 'd9bc8d' },
    { t: 'relief', mass: 0, edge: 6, x: 16.580000000000002, y: 1.2, w: 1.1, h: 10.8, d: 0.45, color: 'd9bc8d' },
    { t: 'relief', mass: 0, edge: 6, x: 20.55, y: 1.2, w: 1.1, h: 10.8, d: 0.45, color: 'd9bc8d' },
    { t: 'relief', mass: 0, edge: 6, x: 24.52, y: 1.2, w: 1.1, h: 10.8, d: 0.45, color: 'd9bc8d' },
    { t: 'relief', mass: 0, edge: 6, x: 28.490000000000002, y: 1.2, w: 1.1, h: 10.8, d: 0.45, color: 'd9bc8d' },
    { t: 'door', mass: 0, edge: 6, x: 6.7, y: 1.2, w: 1.6, h: 3.6 },
    { t: 'door', mass: 0, edge: 6, x: 10.7, y: 1.2, w: 1.6, h: 3.6 },
    { t: 'door', mass: 0, edge: 6, x: 14.7, y: 1.2, w: 1.6, h: 3.6 },
    { t: 'door', mass: 0, edge: 6, x: 18.7, y: 1.2, w: 1.6, h: 3.6 },
    { t: 'door', mass: 0, edge: 6, x: 22.7, y: 1.2, w: 1.6, h: 3.6 },
    { t: 'steps', mass: 0, edge: 6, n: 6, w: 24, h: 1.2, out: 3 },
    {
      t: 'boxes',
      color: 'd9bc8d',
      at: [[5.9,13.8,23.3,14,1.8,0.7,0],[-13.4,14.6,21,7,1.4,7,0],[24.3,14.6,21,6,1.4,7,0]]
    },
    { t: 'boxes', color: '8a7354', at: [[0.4,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[1.26,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[2.12,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[2.98,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[3.84,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[4.7,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[5.5600000000000005,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[6.42,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[7.28,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[8.14,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[9,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[9.86,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[10.72,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'boxes', color: '8a7354', at: [[11.58,14.3,23.68,0.5,0.75,0.06,0]] },
    { t: 'flag', at: [5.9,20], y: 15, h: 9, color: 'e8e4dc' }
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

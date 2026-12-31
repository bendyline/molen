// National Library of Colombia: The National Library of Colombia in Bogotá, finished in 1938: a cream Art Deco block with red-brown cornice lines round four courts, and a tall stepped entrance pavilion with the words Biblioteca Nacional over a deep vertical window and broad steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_library_of_colombia',
  title: 'National Library of Colombia',
  anchor: [-74.06854185,4.60954829],
  heading: 31.43,
  description: 'The National Library of Colombia in Bogotá, finished in 1938: a cream Art Deco block with red-brown cornice lines round four courts, and a tall stepped entrance pavilion with the words Biblioteca Nacional over a deep vertical window and broad steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[31.41,22.34],[31.44,-22.69],[-31.59,-22.52],[-31.79,22.24]],
      holes: [
        [[-17.73,11.56],[-7.32,11.47],[-7.38,4.53],[-18.05,4.77]],
        [[-18.08,-6.71],[-7.68,-6.79],[-7.74,-13.73],[-18.14,-13.65]],
        [[8.55,11.19],[20.13,10.74],[19.82,3.95],[8.24,4.41]],
        [[7.94,-6.93],[18.35,-7.01],[18.3,-13.95],[7.89,-13.87]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'd8ceae', trim: 'e4dcc2', roof: '8c8a86', base: 'b8ae96', glass: '33404a', door: '3a2e26' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [3.9,3.5,3.3,3.3],
      face: { bay: 3.6, w: 2, h: 0.58, lights: [3,2], surround: 'none', frame: '4a3a30' },
      base: { h: 1.6, out: 0.14 },
      courses: [1],
      cornice: 'band',
      corniceColor: '8a3c32',
      roof: { type: 'flat', parapet: 0.9, coping: '8a3c32' }
    },
    {
      of: { rect: [-25.9,21.6,11.6,3,0] },
      h: 15.6,
      floors: [3.9,3.5,3.3,3.3],
      face: { bay: 3.4, w: 1.6, h: 0.58, frame: '4a3a30' },
      base: { h: 1.6, out: 0.14 },
      cornice: 'band',
      corniceColor: '8a3c32',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [25.5,21.6,11.6,3,0] },
      h: 15.6,
      floors: [3.9,3.5,3.3,3.3],
      face: { bay: 3.4, w: 1.6, h: 0.58, frame: '4a3a30' },
      base: { h: 1.6, out: 0.14 },
      cornice: 'band',
      corniceColor: '8a3c32',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-0.2,22.6,12.6,3.6,0] },
      h: 20,
      floors: 1,
      face: 'blank',
      base: { h: 1.6, out: 0.14 },
      cornice: 'band',
      corniceColor: '8a3c32',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.2,22.5,9,3.2,0] },
      y: 20,
      h: 1.5,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.2,22.4,5.4,2.8,0] },
      y: 21.5,
      h: 1.1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '8a3c32',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.3,12,16,0] },
      y: 14,
      h: 1,
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 26, color: '5c6068' }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 0, x: 4.1, y: 6.4, w: 1.6, h: 7.8, lights: [2,6] },
    { t: 'window', mass: 3, edge: 0, x: 6.3, y: 6.4, w: 1.6, h: 7.8, lights: [2,6] },
    { t: 'window', mass: 3, edge: 0, x: 8.5, y: 6.4, w: 1.6, h: 7.8, lights: [2,6] },
    {
      t: 'boxes',
      color: 'e4dcc2',
      at: [[-3.5,6.2,24.55,0.5,8.4,0.35],[-1.4,6.2,24.55,0.5,8.4,0.35],[1,6.2,24.55,0.5,8.4,0.35],[3.0999999999999996,6.2,24.55,0.5,8.4,0.35]]
    },
    { t: 'box', at: [-0.2,14.6,24.55], size: [8,0.4,0.4], color: '8a3c32' },
    { t: 'box', at: [-0.2,5.7,24.7], size: [7.4,0.45,0.6], color: '8a3c32' },
    { t: 'sign', mass: 3, edge: 0, text: 'BIBLIOTECA\nNACIONAL', h: 1, y: 15.3, w: 9, color: '5a4a3c' },
    { t: 'box', near: 1, at: [-2.2,18.1,24.45], size: [0.38,1.1,0.08], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [-1.4000000000000001,18.1,24.45], size: [0.38,1.1,0.08], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [-0.6000000000000001,18.1,24.45], size: [0.38,1.1,0.08], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [0.20000000000000018,18.1,24.45], size: [0.38,1.1,0.08], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [1,18.1,24.45], size: [0.38,1.1,0.08], slot: 'glass', bars: false },
    { t: 'box', near: 1, at: [1.7999999999999998,18.1,24.45], size: [0.38,1.1,0.08], slot: 'glass', bars: false },
    { t: 'door', mass: 3, edge: 0, y: 2.2, w: 3.2, h: 3.2 },
    { t: 'steps', mass: 3, edge: 0, n: 11, w: 15, h: 2.2, out: 4.4 },
    { t: 'box', at: [-9.4,0,27], size: [3,3,4.4], color: 'd8ceae' },
    { t: 'box', at: [9,0,27], size: [3,3,4.4], color: 'd8ceae' },
    { t: 'box', near: 2, at: [-25.9,15.6,23.16], size: [6,0.1,0.1], color: '8a3c32' },
    { t: 'box', near: 2, at: [25.5,15.6,23.16], size: [6,0.1,0.1], color: '8a3c32' }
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

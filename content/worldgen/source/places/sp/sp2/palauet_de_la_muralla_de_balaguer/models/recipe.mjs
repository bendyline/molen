// Palauet de la muralla de Balaguer: Narrow pale stone town palace with arched ground floor openings, three floors of tall windows with iron balconies and a red hanging on the first one.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palauet_de_la_muralla_de_balaguer',
  title: 'Palauet de la muralla de Balaguer',
  anchor: [0.80593272,41.78900808],
  heading: 12.724,
  description: 'Narrow pale stone town palace with arched ground floor openings, three floors of tall windows with iron balconies and a red hanging on the first one.',
  estimates: ["Outline and wall positions follow the mapped building and 5 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[0.94,-6.48],[-1.76,-6.32],[-1.63,-2.7],[-15.06,-3.54],[-15.56,6.38],[1.34,6.44]] },
    { ring: [[12.79,6.61],[12.56,2.55],[8.45,2.56],[8.41,-2.68],[1.12,-2.63],[1.33,4.39],[5.88,4.28],[5.93,6.56]] },
    { ring: [[12.51,-2.69],[12.28,-6.75],[0.94,-6.48],[1.12,-2.63]] },
    { ring: [[12.79,6.61],[15.75,6.61],[14.99,-6.9],[12.28,-6.75]] },
    { ring: [[5.88,4.28],[1.33,4.39],[1.34,6.44],[5.93,6.56]] }
  ]
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'd8c8ae', trim: 'e6dccb', base: 'b8a68c', roof: 'a86a4c', glass: '333b42', door: '4a2c20' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'part:0',
      h: 15,
      floors: [4.6,3.8,3.5,3.1],
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      face: {
        style: 'classical',
        bay: 3.2,
        w: 1.2,
        h: 0.72,
        sillAt: 0.04,
        surround: 'flat',
        rows: { "0": { head: 'round', w: 1.5, h: 0.62, sillAt: 0.14 }, "3": { w: 1.1, h: 0.6, sillAt: 0.18 } },
        shutters: { color: '8a3a2c', kind: 'louvre' }
      },
      roof: { type: 'hip', pitch: 18, over: 0.3 }
    },
    {
      of: 'part:1',
      h: 9,
      floors: 2,
      face: { style: 'classical', bay: 3, shutters: { color: '8a3a2c', kind: 'louvre' } },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:2',
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 3, shutters: { color: '8a3a2c', kind: 'louvre' } },
      roof: { type: 'hip', pitch: 18 }
    },
    {
      of: 'part:3',
      h: 5,
      floors: 1,
      face: { style: 'classical', bay: 4, shutters: { color: '8a3a2c', kind: 'louvre' } },
      roof: { type: 'flat', parapet: 0.5 }
    },
    { of: 'part:4', h: 11, floors: 3, face: 'blank', roof: { type: 'flat', parapet: 0.4 } }
  ],
  parts: [
    { t: 'door', edge: 3, u: 0.5, w: 1.8, h: 3.3, head: 'round', surround: 'flat' },
    { t: 'balcony', edge: 3, depth: 0.7, color: '2e2b2a', u: 0.2, w: 1.9, y: 4.7 },
    { t: 'balcony', edge: 3, depth: 0.5, color: '2e2b2a', u: 0.2, w: 1.8, y: 8.5 },
    { t: 'balcony', edge: 3, depth: 0.7, color: '2e2b2a', u: 0.5, w: 1.9, y: 4.7 },
    { t: 'balcony', edge: 3, depth: 0.5, color: '2e2b2a', u: 0.5, w: 1.8, y: 8.5 },
    { t: 'balcony', edge: 3, depth: 0.7, color: '2e2b2a', u: 0.8, w: 1.9, y: 4.7 },
    { t: 'balcony', edge: 3, depth: 0.5, color: '2e2b2a', u: 0.8, w: 1.8, y: 8.5 },
    { t: 'balcony', edge: 3, depth: 0.4, color: '2e2b2a', u: 0.5, w: 2, y: 12 },
    { t: 'boxes', slot: 'trim', color: 'a8262c', at: [[-16,4.9,1.45,0.1,0.95,7.6,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8c3028',
      at: [[-15.26,8.55,-2.32,0.08,2.5,0.3,0],[-15.26,8.55,-0.7199999999999998,0.08,2.5,0.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8c3028',
      at: [[-15.35,8.55,0.6500000000000001,0.08,2.5,0.3,0],[-15.35,8.55,2.25,0.08,2.5,0.3,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8c3028',
      at: [[-15.44,8.55,3.620000000000001,0.08,2.5,0.3,0],[-15.44,8.55,5.220000000000001,0.08,2.5,0.3,0]]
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

// Tokatlıyan Hotels: The former Tokatliyan Hotel on Istiklal Avenue: a long pale stone front with shops below, tall windows with iron balconies, a heavy cornice and two plainer cream storeys on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tokatl_yan_hotels',
  title: 'Tokatlıyan Hotels',
  anchor: [28.97830011,41.03421123],
  heading: 67.479,
  description: 'The former Tokatliyan Hotel on Istiklal Avenue: a long pale stone front with shops below, tall windows with iron balconies, a heavy cornice and two plainer cream storeys on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[22.31,15.92],[20.59,-15.77],[-21.95,-16.09],[-21.89,16.11]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cbc8be', trim: 'e3ded0', roof: '77736d', base: '8d877c', door: '2f2b28', glass: '303b42' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 16.2,
      floors: [4.8,4.1,3.8,3.5],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.35,
        h: 0.72,
        sillAt: 0.08,
        lights: [2,3],
        surround: 'hood',
        rows: { "0": { style: 'shop', bay: 6, w: 4.8 } }
      },
      faces: { "2": 'blank' },
      base: false,
      courses: [1,2],
      cornice: 'classical',
      pilasters: { bay: 6, w: 0.55, d: 0.2, y: 4.9, under: 0.6, edges: [0] },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.25,
      y: 16.2,
      h: 6.4,
      floors: [3.3,3.1],
      color: 'd9cda9',
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.55, lights: [2,2], surround: 'flat' },
      faces: { "2": 'blank' },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 3.8499999999999996, y: 4.8, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 9.85, y: 4.8, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 15.85, y: 4.8, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 21.85, y: 4.8, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 27.85, y: 4.8, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 3.8499999999999996, y: 8.9, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 9.85, y: 8.9, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 15.85, y: 8.9, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 21.85, y: 8.9, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 0, x: 27.85, y: 8.9, w: 2.9, depth: 0.75, near: 1 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 3, x: 10.100000000000001, y: 8.9, w: 2.9, depth: 0.7, near: 2 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 3, x: 22.1, y: 8.9, w: 2.9, depth: 0.7, near: 2 },
    { t: 'balcony', color: '3a3836', mass: 0, edge: 3, x: 34.1, y: 8.9, w: 2.9, depth: 0.7, near: 2 },
    { t: 'balcony', color: '45423e', mass: 0, edge: 0, y: 12.7, w: 27, depth: 0.7, near: 1 },
    { t: 'canopy', mass: 0, edge: 0, y: 4.1, w: 31, depth: 1, color: '3a3836' },
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 3.6 },
    { t: 'chimneys', at: [[-14,-8,24.6,1,1.4],[8,-8,24.6,1,1.4],[-6,9,24.6,1,1.4]], color: 'b9b2a2', slot: 'wall2' }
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

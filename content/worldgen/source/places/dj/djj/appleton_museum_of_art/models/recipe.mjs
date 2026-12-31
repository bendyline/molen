// Appleton Museum of Art: Appleton Museum of Art in Ocala: low windowless wings of pale travertine and a tall entrance colonnade of slender round columns carrying a lettered beam before a dark glass hall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'appleton_museum_of_art',
  title: 'Appleton Museum of Art',
  anchor: [-82.07720542,29.20660487],
  heading: -39.806,
  description: 'Appleton Museum of Art in Ocala: low windowless wings of pale travertine and a tall entrance colonnade of slender round columns carrying a lettered beam before a dark glass hall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-27.76,-7.76],[-34.07,-7.93],[-39.41,-5.6],[-43.51,-1.9],[-46.05,2.78],[-46.01,7.21],[-44.78,12.65],[-40.98,17.87],[-36.87,20.26],[-32.67,21.74],[-33.4,34.01],[-19.49,34.41],[-11.11,36.98],[-4.01,37.82],[5.24,35.69],[31.17,37.95],[31.17,33.87],[37.33,34.61],[40.21,31.58],[40.21,27.51],[37.74,24.77],[36.84,25.04],[36.51,23.41],[44.22,22.7],[46.69,-15.27],[34.93,-16.24],[37.44,-37.57],[22.03,-38.19],[20.79,-23.28],[-14.98,-25.95],[-14.52,-22.85],[-27.39,-24.08]]
    }
  ],
  parts: []
};

const design = {
  front: 12,
  ground: false,
  tone: { wall: 'ddd3c0', trim: 'e9e2d2', roof: 'b6afa0', base: 'c3b8a2', glass: '263138', door: '263138' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10,
      floors: 2,
      face: 'blank',
      base: { h: 0.9, out: 0.3 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    { of: { rect: [2,35.5,38,9,0] }, h: 10.6, hidden: true }
  ],
  parts: [
    { t: 'box', at: [2,0,38.6], size: [34,8.6,0.5], slot: 'trim', color: '263138' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b9bcb4',
      near: 1,
      at: [[-14,0,38.9,0.18,8.6,0.1,0],[-11.1,0,38.9,0.18,8.6,0.1,0],[-8.2,0,38.9,0.18,8.6,0.1,0],[-5.300000000000001,0,38.9,0.18,8.6,0.1,0],[-2.4000000000000004,0,38.9,0.18,8.6,0.1,0],[0.5,0,38.9,0.18,8.6,0.1,0],[3.3999999999999986,0,38.9,0.18,8.6,0.1,0],[6.300000000000001,0,38.9,0.18,8.6,0.1,0],[9.2,0,38.9,0.18,8.6,0.1,0],[12.099999999999998,0,38.9,0.18,8.6,0.1,0],[15,0,38.9,0.18,8.6,0.1,0],[17.9,0,38.9,0.18,8.6,0.1,0],[2,4.2,38.92,34,0.22,0.08,0]]
    },
    { t: 'column', at: [-15.8,45], y: 0.9, h: 8.2, r: 0.55, order: 'doric', slot: 'trim' },
    { t: 'column', at: [-10.714285714285715,45], y: 0.9, h: 8.2, r: 0.55, order: 'doric', slot: 'trim' },
    { t: 'column', at: [-5.628571428571428,45], y: 0.9, h: 8.2, r: 0.55, order: 'doric', slot: 'trim' },
    { t: 'column', at: [-0.5428571428571427,45], y: 0.9, h: 8.2, r: 0.55, order: 'doric', slot: 'trim' },
    { t: 'column', at: [4.5428571428571445,45], y: 0.9, h: 8.2, r: 0.55, order: 'doric', slot: 'trim' },
    { t: 'column', at: [9.628571428571426,45], y: 0.9, h: 8.2, r: 0.55, order: 'doric', slot: 'trim' },
    { t: 'column', at: [14.714285714285715,45], y: 0.9, h: 8.2, r: 0.55, order: 'doric', slot: 'trim' },
    { t: 'column', at: [19.8,45], y: 0.9, h: 8.2, r: 0.55, order: 'doric', slot: 'trim' },
    { t: 'box', at: [2,9.1,41.6], size: [38,2.3,8], slot: 'trim' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6e675a',
      near: 1,
      at: [[-7.6,9.8,45.68,0.85,0.95,0.08,0],[-6.1499999999999995,9.8,45.68,0.85,0.95,0.08,0],[-4.699999999999999,9.8,45.68,0.85,0.95,0.08,0],[-3.25,9.8,45.68,0.85,0.95,0.08,0],[-1.7999999999999998,9.8,45.68,0.85,0.95,0.08,0],[-0.34999999999999964,9.8,45.68,0.85,0.95,0.08,0],[1.0999999999999996,9.8,45.68,0.85,0.95,0.08,0],[2.5500000000000007,9.8,45.68,0.85,0.95,0.08,0],[5.2,9.8,45.68,0.85,0.95,0.08,0],[6.6499999999999995,9.8,45.68,0.85,0.95,0.08,0],[8.1,9.8,45.68,0.85,0.95,0.08,0],[9.549999999999999,9.8,45.68,0.85,0.95,0.08,0],[10.999999999999998,9.8,45.68,0.85,0.95,0.08,0],[12.449999999999998,9.8,45.68,0.85,0.95,0.08,0]]
    },
    { t: 'boxes', slot: 'base', at: [[2,0,41.8,39,0.9,8.6,0],[2,0,46.7,20,0.6,1.2,0],[2,0,47.9,20,0.3,1.2,0]] },
    { t: 'box', at: [-24,0,40], size: [9,8.5,6], slot: 'wall' },
    { t: 'box', at: [30,0,39], size: [12,8.5,7], slot: 'wall' },
    { t: 'turned', at: [2,58], n: 20, slot: 'trim', layers: [[0,7],[1,7],[1,6.4]], color: 'e0d8c6' },
    { t: 'turned', at: [2,58], n: 20, slot: 'trim', color: '5f9aa4', layers: [[1.02,6.3],[1.08,6.3]] },
    { t: 'turned', at: [2,58], n: 8, slot: 'trim', color: '3a3630', layers: [[1,1.8],[2,1.4],[2.8,1.6],[3.4,0.6]] },
    { t: 'box', at: [2,0,72], size: [5,0.5,16], slot: 'trim', color: 'e0d8c6' },
    { t: 'box', at: [2,0.52,72], size: [4,0.05,15], slot: 'trim', color: '5f9aa4' }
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

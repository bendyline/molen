// Clay Center (Charleston, West Virginia): Clay Center for the Arts and Sciences in Charleston, West Virginia: red brick with pale stone bands, a curved roofed concert hall, a white entrance portal under a tall glass bay and a round planetarium with a blue-green dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clay_center_charleston_west_virginia',
  title: 'Clay Center (Charleston, West Virginia)',
  anchor: [-81.62934846,38.34802915],
  heading: 45,
  description: 'Clay Center for the Arts and Sciences in Charleston, West Virginia: red brick with pale stone bands, a curved roofed concert hall, a white entrance portal under a tall glass bay and a round planetarium with a blue-green dome.',
  estimates: ["Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-47.12,24.76],[-48.94,29.24],[-48.95,34.21],[-46.96,38.52],[-43.48,42],[-39.01,43.48],[-34.21,43.64],[-29.9,41.66],[-27.58,39.34],[-19.3,39],[-19.47,42.16],[-13.67,42.32],[-13.34,39.34],[18.61,40.16],[19.28,22.95],[31.2,23.28],[31.53,8.38],[45.93,8.54],[46.27,0.93],[31.37,0.59],[31.2,-14.14],[48.08,-13.48],[48.91,-32.52],[47.26,-32.85],[47.6,-42.79],[5.86,-43.78],[5.7,-40.31],[-1.09,-40.14],[-1.42,-42.79],[-32.22,-43.78],[-32.71,-39.64],[-34.7,-41.63],[-37.36,-42.29],[-39.67,-41.3],[-41,-39.64],[-44.14,-39.81],[-47.12,-32.53],[-48.61,-23.09],[-47.78,-11],[-45.63,-1.89],[-43.48,-1.72],[-43.64,0.76],[-46.13,0.59],[-46.8,14.84],[-44.14,15.17],[-44.31,21.95]]
    }
  ],
  parts: [
    {
      ring: [[-26.59,-2.72],[-26.59,-0.07],[3.71,0.76],[4.38,-36],[-10.36,-36.49],[-9.7,-40.14],[-32.55,-39.8],[-36.03,-30.7],[-37.52,-20.27],[-36.52,-12.65],[-33.21,-3.05]]
    },
    { ring: [[3.71,-5.2],[19.61,-4.87],[20.27,-35.67],[4.38,-36]] },
    {
      ring: [[-47.12,24.76],[-48.94,29.24],[-48.95,34.21],[-46.96,38.52],[-44.14,41.33],[-39.01,43.48],[-34.21,43.64],[-29.9,41.66],[-26.25,37.68],[-24.6,33.71],[-24.77,28.91],[-26.59,24.44],[-30.24,21.13],[-34.7,19.3],[-39.51,19.47],[-44.31,21.95]]
    },
    { ring: [[-46.8,14.84],[-34.21,15.5],[-33.71,1.1],[-46.13,0.59]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9d5442', wall2: 'd8d3c6', trim: 'e0dbce', roof: '8a8d8c', base: 'd8d3c6', glass: '22303c', door: '262a2e' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 3,
      face: {
        style: 'ribbon',
        h: 0.45,
        rows: { "0": { style: 'modern', bay: 4.2, w: 2.2 }, "2": { style: 'modern', bay: 3.4, w: 1, h: 0.4 } }
      },
      courses: [1,2],
      base: { h: 3.4, out: 0.15, color: 'd8d3c6' },
      cornice: 'band',
      corniceColor: 'd8d3c6',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:0',
      h: 19,
      floors: 4,
      face: { style: 'blank' },
      courses: [3],
      cornice: 'band',
      corniceColor: 'd8d3c6',
      base: false,
      roof: { type: 'saucer', rise: 4.5, color: '777b7c' }
    },
    {
      of: 'part:1',
      h: 17,
      floors: 3,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'd8d3c6',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:2',
      h: 13.5,
      floors: 3,
      face: { style: 'blank' },
      courses: [2],
      base: { h: 3.4, out: 0.2, color: 'd8d3c6' },
      cornice: 'band',
      corniceColor: 'e0dbce',
      roof: { type: 'saucer', rise: 6.5, color: '628796' }
    },
    {
      of: 'part:3',
      h: 17,
      floors: 4,
      face: { style: 'slits', bay: 4, w: 1.2 },
      courses: [3],
      base: { h: 3.4, out: 0.2, color: 'd8d3c6' },
      cornice: 'band',
      corniceColor: 'd8d3c6',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-40,8],
      y: 17,
      r: 4.6,
      drum: 0.6,
      rise: 2.4,
      shape: 'saucer',
      dome: '628796',
      lantern: false,
      wins: 0,
      columns: 0
    },
    { t: 'window', at: [-46.65,7.9], deg: 90, y: 6, w: 6, h: 9.5, lights: [4,7], frame: '55606a', head: 'segment' },
    { t: 'box', at: [-48.4,0,2.5], size: [2.6,5.4,2.2], slot: 'wall2' },
    { t: 'box', at: [-48.4,0,13.3], size: [2.6,5.4,2.2], slot: 'wall2' },
    { t: 'box', at: [-48.4,4,7.9], size: [2.8,1.8,13.2], slot: 'wall2' },
    { t: 'door', at: [-46.7,7.9], deg: 90, w: 5, h: 3.6, color: '1f262c' }
  ],
  bury: 1.12
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

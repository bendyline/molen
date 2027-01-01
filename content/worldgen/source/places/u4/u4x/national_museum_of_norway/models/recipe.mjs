// National Museum of Norway: The museum building opened in Oslo in 2022: a low, closed block of gray slate with large cut-in openings, a long pale hall for light on its roof and a taller slate wing behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_norway',
  title: 'National Museum of Norway',
  anchor: [10.72912052,59.91170882],
  heading: -47.49,
  description: 'The museum building opened in Oslo in 2022: a low, closed block of gray slate with large cut-in openings, a long pale hall for light on its roof and a taller slate wing behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-79.41,62.23],[-36.86,65.45],[-33.25,16.66],[13.01,19.94],[12.74,23.65],[56.65,27.25],[79.02,19.74],[56.39,-54.34],[-78.97,-65.1]],
      holes: [
        [[-63.87,21.58],[-66.05,49.57],[-52.95,50.56],[-50.68,22.69]],
        [[9.17,-21.01],[8.58,-12.13],[21.67,-11.14],[22.27,-20.02]],
        [[66.65,-12.57],[65.92,-2.97],[71.31,-2.62],[68.14,-12.51]],
        [[58.76,10.49],[57.95,19.36],[70.31,15.55],[68.91,11.15]]
      ]
    }
  ],
  parts: [
    { ring: [[-77.12,-36.73],[52.85,-26.52],[55.02,-54.51],[-74.95,-64.72]] },
    { ring: [[-76.12,10.67],[56.4,20.99],[58.24,-1.82],[-74.28,-12.14]] }
  ],
  ground: {
    x: -83.6,
    z: -69.2,
    step: 7,
    nx: 25,
    h: [2.6,1.8,1.2,0.7,0.5,0.5,0.5,0.7,0.9,1,1.3,1.6,1.8,2.1,2.2,2.2,2,1.6,0.9,0.3,-0.2,-0.5,-0.5,-0.4,-0.2,2.6,1.9,1.3,0.7,0.4,0.3,0.3,0.3,0.4,0.6,0.8,1,1.1,1.3,1.4,1.4,1.3,1,0.5,0.1,-0.1,-0.3,-0.3,-0.1,0.1,2.6,1.9,1.2,0.7,0.4,0.2,0.1,0,0.1,0.2,0.3,0.5,0.6,0.7,0.8,0.7,0.7,0.4,0.2,0.1,-0.1,-0.1,-0.1,0.1,0.4,2.5,1.8,1.1,0.6,0.2,0,-0.1,-0.1,-0.1,-0.1,0,0.1,0.2,0.3,0.2,0.3,0.2,0.2,0.1,0,-0.1,0,0.2,0.4,0.8,2.3,1.6,1,0.4,0.1,-0.1,-0.3,-0.3,-0.3,-0.3,-0.2,-0.1,0,0,0.1,0.1,0,-0.1,0,-0.1,0,0.1,0.4,0.7,1,1.9,1.4,0.8,0.3,-0.1,-0.2,-0.4,-0.4,-0.4,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,0.2,0.6,0.9,1.3,1.7,1.2,0.7,0.2,-0.1,-0.2,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.2,-0.1,-0.1,-0.1,-0.2,-0.2,-0.1,-0.1,0,0.3,0.7,1.1,1.6,1.4,1,0.5,0.2,-0.1,-0.2,-0.3,-0.3,-0.4,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,0,0.1,0.4,0.8,1.3,1.7,1.3,0.8,0.5,0.2,0,-0.1,-0.2,-0.2,-0.3,-0.2,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,0,0.2,0.5,0.9,1.4,1.9,1.1,0.7,0.4,0.2,0.1,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.1,-0.1,0,-0.1,-0.1,-0.1,-0.1,-0.1,0,0.2,0.5,0.9,1.5,2,1,0.7,0.5,0.3,0.2,0.1,0,0,0,0,0,-0.1,0,0,0,-0.1,-0.1,-0.1,-0.1,0,0.1,0.4,0.9,1.4,2,0.9,0.7,0.5,0.4,0.2,0.2,0.1,0,0.1,0,0.1,0,0.1,0.1,0,0,0,-0.1,-0.1,0,0.1,0.4,0.8,1.3,1.8,0.8,0.6,0.4,0.3,0.2,0.2,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0,-0.1,0,0.1,0.4,0.7,1.1,1.6,0.7,0.5,0.3,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0,0,0.1,0.3,0.6,0.9,1.4,0.5,0.4,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.2,0.5,0.8,1.1,0.4,0.3,0.2,0.1,0,0.1,0,0.1,0,0.1,0,0.1,0.1,0.1,0.1,0.1,0,0,0.1,0.1,0.1,0.2,0.4,0.6,0.9,0.3,0.2,0,0,-0.1,-0.1,-0.1,-0.1,0,0,0,0,0,0,0,0,-0.1,-0.1,0,0,0,0.1,0.3,0.5,0.8,0.3,0.2,0,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,0,0,0.2,0.3,0.7,0.2,0,-0.1,-0.2,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.1,-0.2,-0.1,0,0,0.3,0.5,0,-0.2,-0.3,-0.4,-0.5,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.2,-0.1,0,0.2,0.4,-0.2,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-0.8,-0.8,-0.8,-0.7,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0,0.2]
  }
};

const design = {
  tone: { wall: '8a9092', wall2: 'eef1f1', trim: '9aa0a1', roof: '6f7678', base: '777d80', glass: '3a464d', door: '31373b' },
  mat: { wall: 'stone_drywall', wall2: 'concrete_panel', trim: 'stone_granite', roof: 'gravel', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: 1,
      face: 'blank',
      courtFace: { style: 'curtain', h: 0.8 },
      roof: { type: 'flat', parapet: 0.6, thick: 0.6, coping: '8f9597' }
    },
    {
      of: { rect: [-10,-31.5,131.5,10,4.5] },
      h: 23,
      floors: [14,4.5,4.5],
      face: { style: 'ribbon', h: 0.5, mullion: 2, rows: { "0": null } },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:0',
      h: 28.6,
      floors: [14.4,4.6,4.8,4.8],
      face: {
        style: 'modern',
        bay: 5.4,
        w: 4.2,
        h: 0.36,
        lights: [3,1],
        surround: 'none',
        sill: false,
        glass: '46555e',
        rows: { "0": { style: 'modern', bay: 13, w: 7, h: 0.22, sillAt: 0.3, lights: [4,1] } }
      },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: 'part:1',
      y: 14,
      h: 9.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, coping: 'e4e8e8', color: 'c8cdcd' }
    }
  ],
  parts: [
    { t: 'fins', mass: 3, edges: 'all', bay: 1.9, w: 0.09, d: 0.07, color: 'cdd5d6', near: 2 },
    { t: 'bands', mass: 3, ys: [2.3,4.7,7.1], h: 0.08, out: 0.05, color: 'cdd5d6', near: 2 },
    { t: 'bands', mass: 3, ys: [-0.1], h: 0.35, out: 0.16, color: '5d6467', near: 1 },
    {
      t: 'bands',
      mass: 0,
      ys: [1.3,2.7,3.9,5.3,6.5,7.9,9.2,10.6,11.8,13],
      h: 0.07,
      out: 0.045,
      color: '777d80',
      near: 3
    },
    { t: 'relief', mass: 0, edge: 0, x: 29.5, y: 6.2, w: 16, h: 4.4, d: 0.05, slot: 'glass', color: '2f3539' },
    { t: 'relief', mass: 0, edge: 0, x: 21.32, y: 5.9, w: 0.36, h: 5, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 0, x: 37.68, y: 5.9, w: 0.36, h: 5, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 0, x: 29.5, y: 10.600000000000001, w: 16, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 0, x: 29.5, y: 5.9, w: 16, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 5, x: 9, y: 6.8, w: 11.5, h: 4.2, d: 0.05, slot: 'glass', color: '2f3539' },
    { t: 'relief', mass: 0, edge: 5, x: 3.07, y: 6.5, w: 0.36, h: 4.8, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 5, x: 14.93, y: 6.5, w: 0.36, h: 4.8, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 5, x: 9, y: 11, w: 11.5, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 5, x: 9, y: 6.5, w: 11.5, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 6, x: 13, y: 5, w: 2, h: 3, d: 0.05, slot: 'glass', color: '2f3539' },
    { t: 'relief', mass: 0, edge: 6, x: 11.82, y: 4.7, w: 0.36, h: 3.6, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 6, x: 14.18, y: 4.7, w: 0.36, h: 3.6, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 6, x: 13, y: 8, w: 2, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 6, x: 13, y: 4.7, w: 2, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 6, x: 46, y: 6.5, w: 14, h: 3.6, d: 0.05, slot: 'glass', color: '2f3539' },
    { t: 'relief', mass: 0, edge: 6, x: 38.82, y: 6.2, w: 0.36, h: 4.2, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 6, x: 53.18, y: 6.2, w: 0.36, h: 4.2, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 6, x: 46, y: 10.1, w: 14, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 6, x: 46, y: 6.2, w: 14, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 8, x: 92, y: 6.4, w: 13, h: 3.6, d: 0.05, slot: 'glass', color: '2f3539' },
    { t: 'relief', mass: 0, edge: 8, x: 85.32, y: 6.1000000000000005, w: 0.36, h: 4.2, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 8, x: 98.68, y: 6.1000000000000005, w: 0.36, h: 4.2, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 8, x: 92, y: 10, w: 13, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 8, x: 92, y: 6.1000000000000005, w: 13, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 1, x: 24, y: 0.6, w: 38, h: 4, d: 0.05, slot: 'glass', color: '2f3539' },
    { t: 'relief', mass: 0, edge: 1, x: 4.82, y: 0.3, w: 0.36, h: 4.6, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 1, x: 43.18, y: 0.3, w: 0.36, h: 4.6, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 1, x: 24, y: 4.6, w: 38, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 1, x: 24, y: 0.3, w: 38, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 4, x: 19, y: 0.6, w: 30, h: 4.2, d: 0.05, slot: 'glass', color: '2f3539' },
    { t: 'relief', mass: 0, edge: 4, x: 3.82, y: 0.3, w: 0.36, h: 4.8, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 4, x: 34.18, y: 0.3, w: 0.36, h: 4.8, d: 0.14, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 4, x: 19, y: 4.8, w: 30, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 4, x: 19, y: 0.3, w: 30, h: 0.3, d: 0.16, color: '6d7376' },
    { t: 'relief', mass: 0, edge: 8, x: 48, y: 0.1, w: 2.4, h: 11.4, d: 0.35, color: '6d8f3e' },
    { t: 'relief', mass: 0, edge: 8, x: 72, y: 0.1, w: 2.4, h: 11.4, d: 0.35, color: '6d8f3e' },
    { t: 'relief', mass: 0, edge: 2, x: 23, y: 0.1, w: 43, h: 4.6, d: 0.05, slot: 'glass', color: '33434c' },
    { t: 'canopy', mass: 0, edge: 2, x: 23, w: 44, depth: 3, y: 4.8, thick: 0.9, color: '8a9092', slot: 'wall' },
    { t: 'fins', mass: 0, edges: [2], bay: 3.4, w: 0.18, d: 0.12, h: 4.6, color: '6d7376' }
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

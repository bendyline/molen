// Archaeological Museum of Patras: The New Archaeological Museum of Patras, opened in 2009: a long low white building with tall glazed strips under grey metal roofs, and at the entrance a large round hall under a metal dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_patras',
  title: 'Archaeological Museum of Patras',
  anchor: [21.75224654,38.26327665],
  heading: -58.392,
  description: 'The New Archaeological Museum of Patras, opened in 2009: a long low white building with tall glazed strips under grey metal roofs, and at the entrance a large round hall under a metal dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-71.46,-0.43],[-74.48,-1.32],[-75.91,3.96],[-79.06,2.87],[-83.08,16.91],[-39.04,29.45],[-43.14,18.75],[-39.05,17.34],[-35.04,30.57],[-7.15,22.21],[-10.79,9.59],[5.04,8.92],[1.86,19.41],[31.46,26.8],[61.47,17.42],[60.6,14.65],[69.93,11.94],[76.31,13.79],[80.67,1.2],[81.96,1.51],[83.36,-2.93],[72.7,-6.84],[78.78,-23.79],[68.86,-26.49],[30.95,-14.73],[26.24,-15.68],[14.58,-18.97],[12.57,-11.95],[-0.22,-16.18],[-0.06,-19.04],[-0.53,-22.06],[-1.93,-24.77],[-3.35,-26.65],[-7.41,-29.65],[-11.48,-30.45],[-13.5,-30.59],[-15.66,-30.09],[-19.3,-28.4],[-21.53,-26.2],[-23.11,-23.85],[-23.89,-21.99],[-24.42,-18.37],[-23.94,-15.36],[-23.06,-12.59],[-26.75,-11.43],[-27.47,-14.83],[-35.81,-12.73],[-54.88,-17.78],[-57.29,-10.52],[-67.34,-13.42]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 23,
  tone: { wall: 'd9d6ce', wall2: 'b8bcbc', trim: 'e6e4de', roof: '8e969a', base: 'a8a49a', glass: '3a5058', door: '2e3638' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 1,
      face: { style: 'slits', bay: 5.4, w: 1.2, h: 0.62, frame: '8a9092' },
      base: { h: 0.6, out: 0.12 },
      cornice: 'band',
      corniceColor: '8e969a',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { circle: [-12.6,-18.4,11.6,24,0] },
      y: 0.02,
      h: 11,
      floors: 1,
      face: { style: 'curtain', bay: 2.6, frame: 'aab0b2', rows: { "0": { style: 'curtain', h: 0.5 } } },
      base: false,
      cornice: 'band',
      corniceColor: '8e969a',
      corniceScale: 1.8,
      roof: { type: 'dome', rise: 6, color: '98a2a6' }
    },
    {
      of: { rect: [-55,6,34,16,14] },
      y: 8.4,
      h: 0.8,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 3.2, dir: 14, color: '8e969a' }
    },
    {
      of: { rect: [46,4,40,18,-16] },
      y: 8.4,
      h: 0.8,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 3.4, dir: -16, color: '8e969a' }
    },
    {
      of: { rect: [12,-2,26,15,0] },
      y: 8.4,
      h: 3,
      floors: 1,
      face: { style: 'ribbon', h: 0.4 },
      base: false,
      cornice: 'band',
      corniceColor: '8e969a',
      roof: { type: 'shed', pitch: 9, down: 90, over: 0.8 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 23, w: 16, depth: 5, y: 5, thick: 0.5, color: 'e6e4de' },
    { t: 'door', mass: 0, edge: 23, w: 6, h: 3.8, color: '2e3638' }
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

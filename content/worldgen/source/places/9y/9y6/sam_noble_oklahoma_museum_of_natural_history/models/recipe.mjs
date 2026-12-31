// Sam Noble Oklahoma Museum of Natural History: The Sam Noble Museum of Natural History in Norman: pale stone and red brick blocks, a round stone entrance pavilion with tall piers and glass, and a great dark barrel-roofed exhibit hall rising behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sam_noble_oklahoma_museum_of_natural_history',
  title: 'Sam Noble Oklahoma Museum of Natural History',
  anchor: [-97.44902519,35.19441466],
  heading: 0,
  description: 'The Sam Noble Museum of Natural History in Norman: pale stone and red brick blocks, a round stone entrance pavilion with tall piers and glass, and a great dark barrel-roofed exhibit hall rising behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-47.85,20.23],[-46.15,26.09],[-44.19,30.73],[-40.05,30.73],[-39.8,35.12],[-31.02,35.36],[-31.26,39.75],[-19.55,39.75],[-17.35,42.93],[-13.94,45.61],[-9.55,46.59],[-6.13,46.59],[-2.96,45.37],[-0.03,42.93],[2.17,39.51],[17.05,39.02],[17.05,35.36],[47.55,34.63],[47.55,14.13],[40.72,13.65],[40.72,-17.1],[47.31,-17.1],[47.55,-39.3],[13.15,-39.79],[13.15,-42.72],[-3.45,-43.21],[-5.64,-45.4],[-8.81,-46.38],[-11.74,-45.4],[-13.94,-43.21],[-14.43,-40.28],[-13.94,-38.08],[-12.23,-35.89],[-39.56,-35.64],[-39.8,-18.07],[-43.46,-18.07],[-43.71,-2.7],[-47.37,8.52],[-47.85,13.65]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c9bda4', wall2: '93503f', trim: 'ddd2bc', roof: '6a625a', base: '8a4a3c', glass: '45626c', door: '2a3438' },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9.5,
      floors: 2,
      face: { style: 'modern', bay: 4.2, w: 2.4, h: 0.55, sillAt: 0.25, frame: '3a4a48', glass: '4a6a72' },
      base: { h: 1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    { of: { rect: [-28,-10,28,44,0] }, y: 9.5, h: 5, floors: 1, face: 'blank', slot: 'wall2', roof: { type: 'none' } },
    {
      of: { rect: [-28,-10,24,46,0] },
      y: 14.5,
      h: 4,
      floors: 1,
      face: 'blank',
      color: '3c3230',
      roof: { type: 'barrel', rise: 8, dir: 90, color: '3c3230', gableColor: '3c3230' }
    },
    {
      of: { rect: [32,25,28,17,0] },
      h: 12,
      floors: 3,
      face: { style: 'modern', bay: 4.2, w: 2.4, h: 0.55, sillAt: 0.25, frame: '3a4a48', glass: '4a6a72' },
      slot: 'wall2',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [29,-26,32,24,0] },
      h: 12.5,
      floors: 3,
      face: { style: 'modern', bay: 4.2, w: 2.4, h: 0.55, sillAt: 0.25, frame: '3a4a48', glass: '4a6a72' },
      slot: 'wall2',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { circle: [-8,37,10,20,9] },
      h: 13.5,
      floors: [5.5,4,4],
      face: { style: 'curtain', bay: 3 },
      pilasters: { bay: 3.1, w: 1, d: 0.6, color: 'ddd2bc' },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    }
  ],
  parts: [{"t":"door","mass":5,"edge":2,"w":2.6,"h":3.2}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

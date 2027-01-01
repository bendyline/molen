// Museum of Life and Science: Main building of the science museum in Durham: a broad low hall with rounded bays toward West Murray Avenue, a glazed entrance between them, and a tall Mercury-Redstone rocket in front, where the map has one.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_life_and_science',
  title: 'Museum of Life and Science',
  anchor: [-78.8994138,36.0293991],
  heading: -0.137749,
  description: 'Main building of the science museum in Durham: a broad low hall with rounded bays toward West Murray Avenue, a glazed entrance between them, and a tall Mercury-Redstone rocket in front, where the map has one.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-39.43,25.94],[-36.87,26.81],[-36.46,27.97],[-29.91,27.79],[-29.81,30.22],[-26.65,30.27],[-26.62,32.21],[-17.92,35.15],[-5.45,33.67],[-5.35,27.31],[9.22,27],[9.52,29.15],[17.47,31.95],[20.07,31.35],[23.36,28.69],[39.37,28.18],[39.14,12.37],[44.23,12.15],[43.49,-1.88],[38.89,-1.74],[43.06,-12.07],[38.97,-22.22],[-9.08,-22.39],[-9.05,-29.21],[-27.52,-30.56],[-27.38,-22.53],[-29.84,-22.68],[-29.72,6.31],[-39.69,6.48],[-41.45,9.64],[-42.33,17.33]]
    }
  ],
  parts: [],
  ground: {
    x: -46.5,
    z: -34.7,
    step: 6,
    nx: 17,
    h: [1,0.8,0.5,0.3,0.1,0,-0.1,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.4,0.3,0.2,0.8,0.6,0.4,0.1,-0.1,-0.2,-0.3,-0.2,-0.1,-0.1,0,0.1,0.2,0.2,0.2,0.1,0,0.6,0.5,0.2,0,-0.1,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,0,0,0,0,-0.1,-0.2,0.4,0.3,0.2,0,-0.1,-0.1,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.3,-0.4,0.3,0.2,0.1,0,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,0,0,-0.1,-0.1,-0.2,-0.4,-0.6,-0.7,-0.7,-0.4,-0.4,-0.4,-0.3,-0.2,-0.1,0,0,0,0,0,-0.1,-0.3,-0.4,-0.6,-0.7,-0.8,-0.7,-0.8,-0.7,-0.5,-0.4,-0.2,-0.1,0,0.1,0.1,0,-0.1,-0.2,-0.5,-0.7,-0.8,-0.9,-1.1,-1.2,-1.1,-0.8,-0.6,-0.4,-0.1,0.1,0.2,0.3,0.1,0,-0.2,-0.5,-0.7,-0.9,-1,-1.5,-1.6,-1.5,-1.2,-0.9,-0.6,-0.2,0,0.1,0.2,0.1,-0.1,-0.3,-0.5,-0.8,-1,-1.2,-1.9,-2,-1.9,-1.5,-1.2,-0.8,-0.5,-0.2,-0.1,0.1,0,-0.2,-0.4,-0.6,-0.9,-1.1,-1.3,-2.2,-2.3,-2.3,-1.9,-1.5,-1.1,-0.7,-0.4,-0.2,-0.1,-0.1,-0.3,-0.5,-0.8,-1.1,-1.3,-1.5,-2.6,-2.7,-2.7,-2.2,-1.8,-1.4,-1,-0.7,-0.5,-0.4,-0.4,-0.6,-0.8,-1,-1.3,-1.5,-1.8,-2.9,-2.9,-2.8,-2.4,-2.1,-1.7,-1.3,-1,-0.9,-0.8,-0.8,-0.9,-1.1,-1.3,-1.5,-1.7,-2,-3.2,-3.1,-3,-2.7,-2.3,-2,-1.7,-1.3,-1.2,-1.1,-1,-1.1,-1.3,-1.5,-1.7,-1.9,-2.2]
  }
};

const design = {
  front: 12,
  tone: {
    wall: 'b9a386',
    wall2: '6f8a7c',
    roof: 'a9aaa4',
    trim: 'e4e1d8',
    base: '8f897c',
    glass: '3f5a66',
    door: '39474d',
    metal: '6a7277'
  },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'membrane', trim: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 1,
      face: { style: 'modern', bay: 5.4, w: 3.2, h: 0.34, sillAt: 0.36 },
      base: { h: 0.6 },
      cornice: 'modern',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [6,-4,46,26,0] },
      y: 6.2,
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.34, sillAt: 0.5 },
      cornice: 'modern',
      roof: { type: 'gable', dir: 0, pitch: 9, maxGable: 40, over: 0.5 }
    },
    {
      of: { rect: [2,24,14.6,10,0] },
      h: 8.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', h: 0.8, sillAt: 0.02, mullion: 1.8 },
      base: { h: 0.2, out: 0.05 },
      cornice: 'modern',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 2, edge: 0, w: 11, depth: 4.6, y: 3.6, thick: 0.35, posts: 4, r: 0.13, color: 'e4e1d8' },
    { t: 'door', mass: 2, edge: 0, w: 4.4, h: 2.7, surround: 'none', lights: [4,1], color: '39474d' },
    { t: 'turned', at: [35.9,38.9], slot: 'trim', color: 'eceae4', layers: [[0,1.3],[0.5,1.3],[0.5,0.89],[17.4,0.89]] },
    {
      t: 'turned',
      at: [35.9,38.9],
      slot: 'trim',
      color: '2b2d2f',
      layers: [[17.4,0.95],[18.6,0.95],[18.6,0.97],[20.9,0.42],[21.5,0.4]]
    },
    { t: 'turned', at: [35.9,38.9], slot: 'trim', color: '2b2d2f', layers: [[3.2,0.91],[4.6,0.91]] },
    { t: 'turned', at: [35.9,38.9], slot: 'trim', color: '2b2d2f', layers: [[13.8,0.91],[15,0.91]] },
    {
      t: 'rods',
      color: 'b5372c',
      lines: [
        [[35.62,21.4,38.62],[35.76,24.4,38.76],0.05],
        [[36.18,21.4,38.62],[36.04,24.4,38.76],0.05],
        [[35.9,21.4,39.199999999999996],[35.9,24.4,39.05],0.05],
        [[35.9,23.9,38.9],[35.9,25.4,38.9],0.16]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'eceae4', at: [[35.9,0.4,38.9,3.6,1.7,0.14],[35.9,0.4,38.9,0.14,1.7,3.6]] }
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

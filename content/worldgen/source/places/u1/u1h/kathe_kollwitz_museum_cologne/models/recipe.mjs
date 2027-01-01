// Käthe Kollwitz Museum: Käthe Kollwitz Museum in Cologne, on the top floor of the Neumarkt passage building: a 1980s pale stone block with deep-set windows, shop canopies and tall red museum banners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kathe_kollwitz_museum_cologne',
  title: 'Käthe Kollwitz Museum',
  anchor: [6.94646154,50.93695927],
  heading: -85.236,
  description: 'Käthe Kollwitz Museum in Cologne, on the top floor of the Neumarkt passage building: a 1980s pale stone block with deep-set windows, shop canopies and tall red museum banners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-39.59,-7.38],[-39.97,-7.54],[-40.93,5.95],[-40.35,6.08],[-41.85,31.13],[-8.46,26.27],[-7.78,20.75],[-7.62,13.74],[11.12,14.26],[11.4,17.63],[32.19,17.79],[32.29,16.84],[36.84,17.03],[37.34,9.43],[40.92,9.32],[41.83,-13.79],[38.61,-13.89],[38.92,-21.48],[9.15,-22.96],[8.7,-30.67],[2.5,-30.33],[2.48,-26],[-3.23,-26.46],[-3.04,-28.75],[-14.45,-29.68],[-14.59,-29.1],[-25.58,-29.7],[-38.23,-29.59]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'c9bfa8', trim: 'd8d2c2', roof: '6b6862', base: '8d857a', glass: '313b44' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 22,
      floors: [4.8,3.5,3.4,3.4,3.4,3.5],
      face: {
        style: 'modern',
        bay: 2.9,
        w: 1.9,
        h: 0.62,
        sillAt: 0.2,
        surround: 'flat',
        trim: 'ddd8ca',
        frame: '6a6a68',
        rows: { "0": { style: 'shop', bay: 4.6, w: 3.8 } }
      },
      courses: [1,2,3,4,5],
      pilasters: { bay: 2.9, w: 0.5, d: 0.3, y: 4.8, caps: false, color: 'd2c9b4' },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edges: [1,3,27], depth: 2.8, y: 4, thick: 0.18, color: '9fa9ab' },
    { t: 'bands', mass: 0, ys: [8.25], h: 0.25, out: 0.9, edges: [3,27], color: 'dcd8cd' },
    {
      t: 'rods',
      lines: [[[-42.75,9.55,6.2],[-41.3,9.55,31],0.05],[[-42.75,9.55,6.2],[-41.3,9.55,31],0.05]],
      color: 'e8e6e0',
      near: 2
    },
    { t: 'box', at: [-40,9.5,-22], size: [2.3,10,0.14], deg: 0, color: 'b3262c' },
    { t: 'box', at: [-40,11.4,-22], size: [2.32,5.2,0.16], deg: 0, color: '55504e' },
    { t: 'sign', at: [-40,-21.9], deg: 0, y: 17.3, text: 'KATHE\nKOLLWITZ\nMUSEUM', h: 0.34, w: 2.1, color: 'f0ece4' },
    { t: 'sign', at: [-40,-22.1], deg: 180, y: 17.3, text: 'KATHE\nKOLLWITZ\nMUSEUM', h: 0.34, w: 2.1, color: 'f0ece4' },
    {
      t: 'rods',
      lines: [[[-38.5,19.55,-22],[-41.2,19.55,-22],0.08],[[-38.5,9.55,-22],[-41.2,9.55,-22],0.06]],
      color: '55555a'
    },
    { t: 'box', at: [-41.5,9.5,-4], size: [2.3,10,0.14], deg: 0, color: 'b3262c' },
    { t: 'box', at: [-41.5,11.4,-4], size: [2.32,5.2,0.16], deg: 0, color: '55504e' },
    { t: 'sign', at: [-41.5,-3.9], deg: 0, y: 17.3, text: 'KATHE\nKOLLWITZ\nMUSEUM', h: 0.34, w: 2.1, color: 'f0ece4' },
    { t: 'sign', at: [-41.5,-4.1], deg: 180, y: 17.3, text: 'KATHE\nKOLLWITZ\nMUSEUM', h: 0.34, w: 2.1, color: 'f0ece4' },
    { t: 'rods', lines: [[[-40,19.55,-4],[-42.7,19.55,-4],0.08],[[-40,9.55,-4],[-42.7,9.55,-4],0.06]], color: '55555a' },
    { t: 'box', at: [-42.3,9.5,16], size: [2.3,10,0.14], deg: 0, color: 'b3262c' },
    { t: 'box', at: [-42.3,11.4,16], size: [2.32,5.2,0.16], deg: 0, color: '55504e' },
    { t: 'sign', at: [-42.3,16.1], deg: 0, y: 17.3, text: 'KATHE\nKOLLWITZ\nMUSEUM', h: 0.34, w: 2.1, color: 'f0ece4' },
    { t: 'sign', at: [-42.3,15.9], deg: 180, y: 17.3, text: 'KATHE\nKOLLWITZ\nMUSEUM', h: 0.34, w: 2.1, color: 'f0ece4' },
    {
      t: 'rods',
      lines: [[[-40.8,19.55,16],[-43.5,19.55,16],0.08],[[-40.8,9.55,16],[-43.5,9.55,16],0.06]],
      color: '55555a'
    },
    { t: 'turned', at: [-45,-18], layers: [[2.3,1.7],[2.9,0.08]], color: 'e8e4da', slot: 'paint', near: 2 },
    { t: 'rods', color: '55555a', near: 2, lines: [[[-45,0,-18],[-45,2.4,-18],0.05]] },
    { t: 'turned', at: [-45,2], layers: [[2.3,1.7],[2.9,0.08]], color: 'e8e4da', slot: 'paint', near: 2 },
    { t: 'rods', color: '55555a', near: 2, lines: [[[-45,0,2],[-45,2.4,2],0.05]] },
    { t: 'turned', at: [-45,22], layers: [[2.3,1.7],[2.9,0.08]], color: 'e8e4da', slot: 'paint', near: 2 },
    { t: 'rods', color: '55555a', near: 2, lines: [[[-45,0,22],[-45,2.4,22],0.05]] }
  ],
  bury: 1.05
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Streamline Hotel: Streamline Moderne hotel: four white storeys with pale green bands, a green corner stair tower with porthole windows and a vertical name sign, a rooftop headhouse marked HOTEL and a bistro front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'streamline_hotel',
  title: 'Streamline Hotel',
  anchor: [-81.00691616,29.22353144],
  heading: 0,
  description: 'Streamline Moderne hotel: four white storeys with pale green bands, a green corner stair tower with porthole windows and a vertical name sign, a rooftop headhouse marked HOTEL and a bistro front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.94,-0.59],[-17.11,-0.59],[-17.11,4.1],[-14.25,4.1],[-14.25,8.01],[16.5,7.75],[18.07,6.71],[19.11,4.36],[19.11,-5.8],[15.2,-5.8],[15.2,-8.93],[-18.94,-8.66]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  tone: { wall: 'ebe9e1', wall2: 'a6d6bd', trim: '8fc9ac', roof: '9a9a94', base: 'a6d6bd', glass: '2f3944', door: '35443c' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: 4,
      face: { style: 'modern', bay: 2.3, w: 1.3, h: 0.58, frame: 'e8e8e0', surround: 'none' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'band',
      corniceColor: '8fc9ac',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-13,6.7,4.4,3.4,0] },
      h: 16.8,
      slot: 'wall2',
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4.5,9.2,19,2.6,0] },
      h: 4.2,
      slot: 'wall2',
      floors: 1,
      face: { style: 'shop', bay: 2.4, w: 1.9 },
      cornice: 'band',
      corniceColor: 'ebe9e1',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-7,-0.5,7,7,0] },
      y: 12.6,
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'bands', ys: [3.05,6.2,9.35], h: 0.2, out: 0.3, color: 'a6d6bd' },
    { t: 'rose', mass: 1, edge: 0, u: 0.72, y: 2.6, r: 0.6, petals: 0 },
    { t: 'rose', mass: 1, edge: 0, u: 0.72, y: 5.8, r: 0.6, petals: 0 },
    { t: 'rose', mass: 1, edge: 0, u: 0.72, y: 9, r: 0.6, petals: 0 },
    { t: 'rose', mass: 1, edge: 0, u: 0.72, y: 12.2, r: 0.6, petals: 0 },
    { t: 'boxes', slot: 'wall', color: '6f9684', at: [[-14,3.8,8.75,1.5,13.4,0.5,0]] },
    { t: 'rose', mass: 3, edge: 0, y: 1.3, r: 0.6, petals: 0 },
    { t: 'balustrade', edge: 4, y: 13.1, d: -0.2, kind: 'iron' },
    { t: 'balustrade', edge: 10, y: 13.1, d: -0.2, kind: 'iron' },
    {
      t: 'sign',
      at: [-14,9.06],
      deg: 0,
      y: 5.15,
      h: 0.78,
      text: 'S\nT\nR\nE\nA\nM\nL\nI\nN\nE',
      color: 'f6f8f4',
      weight: 0.18
    },
    { t: 'sign', at: [-14,9.06], deg: 0, y: 4.2, h: 0.36, text: 'HOTEL', color: 'f6f8f4', w: 1.3 },
    { t: 'sign', at: [-7,3.06], deg: 0, y: 15.4, h: 1.1, text: 'HOTEL', color: '2f6a55', w: 4.4, weight: 0.18 },
    {
      t: 'sign',
      at: [-4.5,10.66],
      deg: 0,
      y: 4.42,
      h: 0.65,
      text: 'BISTRO - OPEN TO PUBLIC',
      color: '22342c',
      w: 13,
      weight: 0.18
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

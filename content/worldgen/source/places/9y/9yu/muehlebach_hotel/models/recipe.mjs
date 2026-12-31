// Muehlebach Hotel: The 1915 Hotel Muehlebach at 12th Street and Baltimore Avenue in Kansas City: a twelve-storey red brick hotel on a pale stone base, with stone courses and a cornice near the top, a light court above the lower floors and a vertical MUEHLEBACH sign on Baltimore.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'muehlebach_hotel',
  title: 'Muehlebach Hotel',
  anchor: [-94.5847093,39.0997285],
  heading: -0.037499,
  description: 'The 1915 Hotel Muehlebach at 12th Street and Baltimore Avenue in Kansas City: a twelve-storey red brick hotel on a pale stone base, with stone courses and a cornice near the top, a light court above the lower floors and a vertical MUEHLEBACH sign on Baltimore.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[24.09,20.89],[23.92,-20.84],[-23.85,-20.9],[-23.91,20.84]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8a5a48', trim: 'cfc4ae', roof: '6c675e', base: 'b7ac96', glass: '303a40', door: '2a2622' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: [5,4],
      slot: 'trim',
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 2.4,
        h: 0.72,
        lights: [1,2],
        surround: 'lintel',
        trim: 'cdc2aa',
        frame: 'd5cfc0',
        rows: { "0": { style: 'shop', bay: 4.4, w: 3, h: 0.72, frame: '2a2622' } }
      },
      base: { h: 0.7, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.12,
      y: 9,
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1.1, h: 0.62, lights: [1,2], surround: 'lintel', trim: 'cdc2aa', frame: 'd5cfc0' },
      base: false,
      courses: [],
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-23.9,-21],[23.9,-20.9],[24,20.9],[8.6,20.9],[8.6,-8.4],[-2.4,-8.4],[-2.4,20.8],[-18.6,20.8],[-18.6,-7.2],[-23.9,-7.2]]
      },
      grow: -0.14,
      y: 17,
      h: 24,
      floors: 7,
      face: { style: 'georgian', bay: 3.1, w: 1.1, h: 0.62, lights: [1,2], surround: 'lintel', trim: 'cdc2aa', frame: 'd5cfc0' },
      base: false,
      courses: [5],
      cornice: 'classical',
      corniceScale: 2,
      corniceColor: 'cfc4ae',
      dentils: true,
      roof: { type: 'flat', parapet: 1.3, coping: 'cfc4ae' }
    },
    {
      of: { rect: [-14,16.5,9,8,0] },
      y: 41,
      h: 6,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.62, lights: [1,2], surround: 'lintel', trim: 'cdc2aa', frame: 'd5cfc0' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-16,17,5,5,0] },
      y: 47,
      h: 5.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 25 }
    },
    {
      of: { rect: [2.5,-12,8,6,0] },
      y: 41,
      h: 5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', ys: [20.3], mass: 2, h: 0.5, out: 0.2, color: 'cfc4ae' },
    { t: 'canopy', mass: 0, edge: 0, u: 0.5, y: 4.2, w: 9, depth: 2.2, color: '6a2c28' },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 3, h: 3.8 },
    { t: 'box', at: [24.95,7.5,8], size: [1.7,20,0.35], color: '7a302a' },
    {
      t: 'sign',
      at: [24.95,8.2],
      deg: 0,
      y: 8.3,
      h: 1.45,
      gap: 0.3,
      text: 'M\nU\nE\nH\nL\nE\nB\nA\nC\nH',
      color: 'f0ead8'
    },
    {
      t: 'sign',
      at: [24.95,7.8],
      deg: 180,
      y: 8.3,
      h: 1.45,
      gap: 0.3,
      text: 'M\nU\nE\nH\nL\nE\nB\nA\nC\nH',
      color: 'f0ead8'
    }
  ],
  bury: 2.42
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

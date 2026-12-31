// Knowsley Hall: Knowsley Hall near Liverpool: a very long red brick mansion of three storeys with white stone quoins and window surrounds, stone cornices and parapets, a pedimented centre, many tall chimneys and a dark battlemented tower at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'knowsley_hall',
  title: 'Knowsley Hall',
  anchor: [-2.83758897,53.43823252],
  heading: -85.236,
  description: 'Knowsley Hall near Liverpool: a very long red brick mansion of three storeys with white stone quoins and window surrounds, stone cornices and parapets, a pedimented centre, many tall chimneys and a dark battlemented tower at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8f4a3c', trim: 'e6e0d0', roof: '55585c', base: '8a7268', glass: '2e3a44', door: 'e0dccd' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.5,27.5,45,15,0] },
      h: 14.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.6, surround: 'flat', trim: 'e6e0d0', frame: 'e6e0d0' },
      base: { h: 1.1, color: 'a58c7c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e6e0d0',
      quoins: 'e6e0d0',
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { rect: [-1.5,29,11,16,0] },
      h: 16.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.6, surround: 'flat', trim: 'e6e0d0', frame: 'e6e0d0' },
      base: { h: 1.1, color: 'a58c7c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e6e0d0',
      quoins: 'e6e0d0',
      roof: { type: 'flat', parapet: 1.4 },
      y: 0.02
    },
    {
      of: { rect: [24.5,26.25,41,13.5,0] },
      h: 13,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.6, surround: 'flat', trim: 'e6e0d0', frame: 'e6e0d0' },
      base: { h: 1.1, color: 'a58c7c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e6e0d0',
      quoins: 'e6e0d0',
      roof: { type: 'flat', parapet: 1.4 },
      y: 0.02
    },
    {
      of: { rect: [-34,28.5,22,17,0] },
      h: 12.5,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.6, surround: 'flat', trim: 'e6e0d0', frame: 'e6e0d0' },
      base: { h: 1.1, color: 'a58c7c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e6e0d0',
      quoins: 'e6e0d0',
      roof: { type: 'flat', parapet: 1.4 },
      y: 0.02
    },
    {
      of: { rect: [-14,-5,16,50,0] },
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.6, surround: 'flat', trim: 'e6e0d0', frame: 'e6e0d0' },
      base: { h: 1.1, color: 'a58c7c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e6e0d0',
      quoins: 'e6e0d0',
      roof: { type: 'flat', parapet: 1.4 },
      y: 0.02
    },
    {
      of: { rect: [-12,-33,12,6,0] },
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.6, surround: 'flat', trim: 'e6e0d0', frame: 'e6e0d0' },
      base: { h: 1.1, color: 'a58c7c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e6e0d0',
      quoins: false,
      roof: { type: 'flat', parapet: 1.4 },
      y: 0.02
    },
    {
      of: { rect: [-40,23.8,8,8,0] },
      h: 19,
      floors: 4,
      slot: 'wall2',
      color: '6a4a42',
      face: { style: 'arched', bay: 2.6, w: 0.8, h: 0.5 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 1 } },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, shape: 'triangle', w: 11, h: 3, thick: 0.5 },
    { t: 'door', mass: 1, edge: 0, w: 2.4, h: 3.8, surround: 'flat', hood: 'pediment' },
    { t: 'steps', mass: 1, edge: 0, n: 5, w: 8, h: 1.1, out: 3 },
    { t: 'balustrade', mass: 0, edges: [0], h: 1 },
    {
      t: 'chimneys',
      at: [[-20,27.5,19,2.4,1,0],[-12,27.5,19,2.4,1,0],[-2,27.5,19,2.4,1,0],[9,27.5,19,2.4,1,0],[18,27.5,19,2.4,1,0],[30,26,17.5,2.2,1,0],[40,26,17.5,2.2,1,0],[-34,29,16.5,2,1,0],[-28,29,16.5,2,1,0],[-14,-20,16.5,1,2.2,0],[-14,-4,16.5,1,2.2,0],[-14,12,16.5,1,2.2,0]]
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

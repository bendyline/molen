// Congregation Emanu-El (Victoria, British Columbia): A red brick Romanesque synagogue: a steep centre gable with a rose window over two tall arched lights and three arched doorways with golden-brown doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'congregation_emanu_el_victoria_british_columbia',
  title: 'Congregation Emanu-El (Victoria, British Columbia)',
  anchor: [-123.3613663,48.42741107],
  heading: -170.538,
  description: 'A red brick Romanesque synagogue: a steep centre gable with a rose window over two tall arched lights and three arched doorways with golden-brown doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a0604a', trim: 'cbbda4', roof: '5b5e66', base: '8a8478', glass: '263844', door: 'c08a2c' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-6.4,17.5],[6.2,17.5],[6.2,-16.4],[-6.4,-16.4]] },
      h: 10.4,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.4, h: 0.6 },
      faces: { "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { ring: [[-5.4,-16.4],[5.2,-16.4],[5.2,-17.4],[-5.4,-17.4]] },
      h: 10.6,
      y: 0.02,
      floors: 1,
      face: 'blank',
      base: { h: 0.9 },
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.35, verge: 'coped', gableColor: 'a0604a' }
    },
    {
      of: { ring: [[-9.8,17.4],[-6.4,17.4],[-6.4,-16.6],[-9.8,-16.6]] },
      h: 7.2,
      y: 0.02,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.62 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    },
    {
      of: { ring: [[6.2,17.4],[9.6,17.4],[9.6,-16.6],[6.2,-16.6]] },
      h: 7.2,
      y: 0.02,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.62 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, x: 2.3, y: 0.9, w: 2.3, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'door', mass: 1, edge: 2, x: 5.3, y: 0.9, w: 2.3, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'door', mass: 1, edge: 2, x: 8.3, y: 0.9, w: 2.3, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 1, edge: 2, n: 5, w: 9.4, h: 0.9, out: 1.5 },
    { t: 'relief', mass: 1, edge: 2, w: 10.6, y: 5.5, h: 0.35, d: 0.15, color: 'cbbda4' },
    { t: 'window', mass: 1, edge: 2, x: 3.8, y: 6.1, w: 1.3, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 1, edge: 2, x: 6.8, y: 6.1, w: 1.3, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 1, edge: 2, y: 12.6, r: 1.55, petals: 8 },
    { t: 'finial', at: [-0.1,-17.4], y: 15.8, h: 2, color: 'cbbda4' },
    { t: 'finial', at: [-5.4,-17.4], y: 10.6, h: 1.7, color: 'cbbda4' },
    { t: 'finial', at: [5.2,-17.4], y: 10.6, h: 1.7, color: 'cbbda4' }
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

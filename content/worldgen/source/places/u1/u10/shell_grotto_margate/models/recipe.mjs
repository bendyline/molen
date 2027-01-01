// Shell Grotto, Margate: The entrance of the Shell Grotto in Margate: a low cream rendered shop front with round cornered openings, dark shell panels between them, the name written upright at the left corner and a brick side wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shell_grotto_margate',
  title: 'Shell Grotto, Margate',
  anchor: [1.38943936,51.38774847],
  heading: 118,
  description: 'The entrance of the Shell Grotto in Margate: a low cream rendered shop front with round cornered openings, dark shell panels between them, the name written upright at the left corner and a brick side wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd9d1c6', wall2: 'a8825c', trim: 'e8e2d8', roof: '6b625c', base: 'b4aca0', glass: '2b353a', door: '39322c' },
  mat: { wall: 'plaster_lime', wall2: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [0.45,0.15,9.1,11.4,-3.3] },
      h: 3.7,
      face: 'blank',
      faces: { "3": 'blank' },
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-4.19,0.3,-0.12], size: [0.12,3.3,10.4], color: 'a8825c', deg: -3.3 },
    { t: 'box', at: [-3.25,3.9,5.57], size: [2.2,0.85,0.35], color: 'd9d1c6', deg: -3.3 },
    { t: 'door', edge: 0, u: 0.34, w: 1.6, h: 2.9, head: 'segment', color: '3b3631', surround: 'flat' },
    { t: 'window', edge: 0, u: 0.62, y: 0.9, w: 1.45, h: 1.95, head: 'segment', surround: 'flat', color: 'e8e2d8' },
    { t: 'window', edge: 0, u: 0.86, y: 0.9, w: 1.45, h: 1.95, head: 'segment', surround: 'flat', color: 'e8e2d8' },
    { t: 'box', at: [-2.14,0.55,5.99], size: [0.42,2.45,0.06], color: '3b3631', slot: 'paint', deg: -3.3 },
    { t: 'box', at: [0.27,0.55,6.13], size: [0.42,2.45,0.06], color: '3b3631', slot: 'paint', deg: -3.3 },
    { t: 'box', at: [2.63,0.55,6.27], size: [0.42,2.45,0.06], color: '3b3631', slot: 'paint', deg: -3.3 },
    { t: 'box', at: [4.68,0.55,6.39], size: [0.42,2.45,0.06], color: '3b3631', slot: 'paint', deg: -3.3 },
    { t: 'sign', text: 'SHELL', mass: 0, edge: 0, u: 0.08, y: 3.6, h: 0.27, color: '26221f' },
    { t: 'sign', text: 'G\nR\nO\nT\nT\nO', mass: 0, edge: 0, u: 0.08, y: 0.55, h: 0.34, color: '26221f' }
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

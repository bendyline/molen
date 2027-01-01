// Wentworth Castle: Wentworth Castle: a long Palladian sandstone front of three storeys with a central pedimented range of six giant columns, Venetian windows in the end bays and a balustraded parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wentworth_castle',
  title: 'Wentworth Castle',
  anchor: [-1.51892248,53.52433845],
  heading: -28.74,
  description: 'Wentworth Castle: a long Palladian sandstone front of three storeys with a central pedimented range of six giant columns, Venetian windows in the end bays and a balustraded parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b39a72', trim: 'c9b692', roof: '6a6a66', base: '94805f', glass: '2e3638', door: '3a2e24' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-27.3,25.3],[27.5,25.3],[27.5,9],[-27.3,9]] },
      h: 13.8,
      floors: [4.6,5.4,3.8],
      face: {
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        trim: 'c9b692',
        rows: { "0": { head: 'round' }, "1": { h: 0.68, surround: 'pediment' }, "2": { h: 0.5, w: 1.3 } }
      },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[-27.3,9],[-14.6,9],[-14.6,-9.8],[-27.3,-9.8]] },
      y: 0.02,
      h: 12.4,
      floors: [4.6,4.4,3.4],
      face: {
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        trim: 'c9b692',
        rows: { "0": { head: 'round' }, "1": { h: 0.68, surround: 'pediment' }, "2": { h: 0.5, w: 1.3 } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[13,9],[27.6,9],[27.6,-26.9],[13,-26.9]] },
      y: 0.02,
      h: 12.45,
      floors: [4.6,4.4,3.4],
      face: {
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        trim: 'c9b692',
        rows: { "0": { head: 'round' }, "1": { h: 0.68, surround: 'pediment' }, "2": { h: 0.5, w: 1.3 } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-14.6,-1],[13,-1],[13,-9.7],[-14.6,-9.7]] },
      y: 0.02,
      h: 11,
      floors: 3,
      face: {
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        trim: 'c9b692',
        rows: { "0": { head: 'round' }, "1": { h: 0.68, surround: 'pediment' }, "2": { h: 0.5, w: 1.3 } }
      },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,1,3], y: 14.1, h: 1.2 },
    { t: 'portico', mass: 0, edge: 0, w: 17, depth: 1.5, y: 4.6, h: 9.2, n: 6, r: 0.48, order: 'corinthian', ped: 3.3 },
    { t: 'window', mass: 0, edge: 0, x: 5.2, y: 5.5, w: 3.6, h: 4.2, head: 'round', surround: 'arch', lights: [3,4] },
    { t: 'window', mass: 0, edge: 0, x: 49.6, y: 5.5, w: 3.6, h: 4.2, head: 'round', surround: 'arch', lights: [3,4] },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 3.4, head: 'round' },
    { t: 'chimneys', at: [[-20,15,16.8,2,1],[-9,15,16.8,2,1],[9,15,16.8,2,1],[20,15,16.8,2,1]], color: 'a58e68' }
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

// Warner Grand Theatre: The Warner Grand in San Pedro, 1931: a white Art Deco theatre front with a fluted, crested tower block, a blue vertical Warner sign and a lit marquee, low shops alongside and the tall pilastered auditorium behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'warner_grand_theatre_san_pedro',
  title: 'Warner Grand Theatre',
  anchor: [-118.2872192,33.7390063],
  heading: 0,
  description: 'The Warner Grand in San Pedro, 1931: a white Art Deco theatre front with a fluted, crested tower block, a blue vertical Warner sign and a lit marquee, low shops alongside and the tall pilastered auditorium behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'cfc9bc', trim: 'e0dbd0', roof: '8a867c', base: '4a4440', glass: '2c3238', door: '5a3a30' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-12.5,13,15,14,0] },
      h: 17,
      floors: [4.6,12.4],
      face: 'blank',
      courses: [],
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-0.3999999999999999,12.3,9.2,12.600000000000001,0] },
      y: 0.02,
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.4, h: 0.55, rows: { "0": { style: 'shop', bay: 4.6, w: 3.4 } } },
      faces: { "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [11.75,11.95,15.100000000000001,11.899999999999999,0] },
      y: 0.04,
      h: 8.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.6, h: 0.55, rows: { "0": { style: 'shop', bay: 4.6, w: 3.4 } } },
      faces: { "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-4.85,-6.199999999999999,33.3,24.4,0] },
      y: 0.06,
      h: 15.5,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [17.55,-5.499999999999999,11.5,28.799999999999997,0] },
      y: 0.08,
      h: 18,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 4.8, w: 0.9, d: 0.35, caps: false, under: 0.4, color: 'e0dbd0' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [3.6500000000000004,-6,16.3,20,0] },
      y: 15.4,
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      pilasters: { bay: 4, w: 0.7, d: 0.25, caps: false, under: 0.2, color: 'e0dbd0' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-18.9,6.6,20.15], size: [0.6,11,0.35], color: 'e0dbd0' },
    { t: 'box', at: [-17.3,6.6,20.15], size: [0.6,11.8,0.35], color: 'e0dbd0' },
    { t: 'box', at: [-15.7,6.6,20.15], size: [0.6,12.6,0.35], color: 'e0dbd0' },
    { t: 'box', at: [-9.3,6.6,20.15], size: [0.6,12.6,0.35], color: 'e0dbd0' },
    { t: 'box', at: [-7.7,6.6,20.15], size: [0.6,11.8,0.35], color: 'e0dbd0' },
    { t: 'box', at: [-6.1,6.6,20.15], size: [0.6,11,0.35], color: 'e0dbd0' },
    { t: 'box', at: [-18.6,17.6,19.5], size: [0.8,0.6,0.7], color: 'e0dbd0' },
    { t: 'box', at: [-17.1,17.6,19.5], size: [0.8,0.95,0.7], color: 'e0dbd0' },
    { t: 'box', at: [-15.600000000000001,17.6,19.5], size: [0.8,1.2999999999999998,0.7], color: 'e0dbd0' },
    { t: 'box', at: [-14.100000000000001,17.6,19.5], size: [0.8,1.65,0.7], color: 'e0dbd0' },
    { t: 'box', at: [-12.600000000000001,17.6,19.5], size: [0.8,2,0.7], color: 'e0dbd0' },
    { t: 'box', at: [-11.100000000000001,17.6,19.5], size: [0.8,1.65,0.7], color: 'e0dbd0' },
    { t: 'box', at: [-9.600000000000001,17.6,19.5], size: [0.8,1.2999999999999998,0.7], color: 'e0dbd0' },
    { t: 'box', at: [-8.100000000000001,17.6,19.5], size: [0.8,0.95,0.7], color: 'e0dbd0' },
    { t: 'box', at: [-6.600000000000001,17.6,19.5], size: [0.8,0.6,0.7], color: 'e0dbd0' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.300000000000001,
      y: 8.4,
      w: 1.1,
      h: 2.3,
      head: 'flat',
      surround: 'hood',
      lights: [2,3],
      frame: 'eeeae0',
      trim: 'e0dbd0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 9.7,
      y: 8.4,
      w: 1.1,
      h: 2.3,
      head: 'flat',
      surround: 'hood',
      lights: [2,3],
      frame: 'eeeae0',
      trim: 'e0dbd0'
    },
    { t: 'box', at: [-12.5,8.389999999999999,21.1], size: [0.35,13.095000000000002,2.2], color: '24408a' },
    { t: 'sign', at: [-12.7,21.1], deg: 90, y: 9.2, h: 1.35, text: 'W\nA\nR\nN\nE\nR', color: 'f4f4f0' },
    { t: 'sign', at: [-12.3,21.1], deg: -90, y: 9.2, h: 1.35, text: 'W\nA\nR\nN\nE\nR', color: 'f4f4f0' },
    { t: 'turned', at: [-12.5,21.1], color: 'd8a838', layers: [[20.6,0.3],[21.6,1],[22.3,0.05]] },
    { t: 'box', at: [-12.5,4.2,21.8], size: [13,1.7,3.6], color: 'ece8dc' },
    { t: 'box', at: [-12.5,4.05,21.8], size: [13.3,0.15,3.9], color: 'c9a24a' },
    { t: 'box', at: [-12.5,5.9,21.8], size: [13.3,0.18,3.9], color: 'c9a24a' },
    { t: 'sign', at: [-12.5,23.66], deg: 0, y: 4.675, h: 0.75, text: 'WARNER GRAND', color: '22262c', w: 12.4 },
    { t: 'box', at: [-12.5,6,23.3], size: [3.6,0.9,0.4], color: '2f6a78' },
    { t: 'door', mass: 0, edge: 0, x: 7.5, w: 6, h: 3.8, lights: [6,1], color: '2a1c18' },
    { t: 'canopy', mass: 1, edge: 0, x: 4.6, w: 7, depth: 1.2, y: 3.5, thick: 0.6, color: '1e1e20' },
    { t: 'canopy', mass: 2, edge: 0, x: 5.8, w: 5.6, depth: 1.2, y: 3.5, thick: 0.6, color: '1e1e20' },
    { t: 'canopy', mass: 2, edge: 0, x: 12.3, w: 5.6, depth: 1.2, y: 3.5, thick: 0.6, color: '1e1e20' },
    { t: 'relief', mass: 2, edge: 0, x: 0.8, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 1.83, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 2.8600000000000003, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 3.8899999999999997, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 4.92, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 5.95, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 6.9799999999999995, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 8.01, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 9.040000000000001, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 10.07, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 11.100000000000001, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 12.13, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 13.16, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'relief', mass: 2, edge: 0, x: 14.190000000000001, y: 7, w: 0.18, h: 1.6, d: 0.14, color: 'e0dbd0' },
    { t: 'flag', at: [-17,12], y: 17, h: 8, color: 'b8463a' },
    { t: 'flag', at: [-7,12], y: 17, h: 9, color: '3a7a5a' }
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

// Gilcrease Museum: The new Gilcrease Museum in Tulsa: stone terraces on the wooded slope with a long glazed west side, and on top of them a wide pavilion of blue-green glass.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gilcrease_museum',
  title: 'Gilcrease Museum',
  anchor: [-96.02127204,36.1746818],
  heading: -90,
  description: 'The new Gilcrease Museum in Tulsa: stone terraces on the wooded slope with a long glazed west side, and on top of them a wide pavilion of blue-green glass.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-61.44,38.55],[-53.72,31.31],[-44.57,31.31],[-44.57,36.38],[-37.58,36.38],[-37.58,31.31],[-34.44,31.31],[-34.44,28.9],[-1.42,28.66],[-1.18,30.11],[-1.66,30.11],[-1.42,42.16],[9.42,42.16],[9.42,38.3],[12.56,38.3],[12.56,39.03],[16.41,38.79],[16.89,47.95],[40.76,47.95],[40.76,46.74],[53.29,46.74],[59.31,52.52],[72.09,39.75],[59.07,26.74],[48.95,37.34],[44.85,33.24],[45.82,31.8],[46.06,29.63],[45.58,27.22],[44.37,26.74],[32.32,27.22],[32.32,25.77],[31.6,25.77],[31.6,19.99],[35.94,19.99],[35.94,8.9],[34.01,8.9],[34.01,7.21],[36.18,7.21],[35.21,2.87],[33.77,-1.22],[31.6,-4.84],[28.95,-8.21],[25.57,-10.86],[21.72,-13.03],[17.86,-14.48],[14.48,-15.2],[14.24,-33.04],[6.53,-33.04],[5.81,-34.97],[3.88,-35.93],[3.64,-42.92],[-12.75,-42.92],[-12.75,-52.56],[-52.52,-52.56],[-52.52,-42.68],[-62.64,-42.68],[-62.4,-34.24],[-66.02,-34.24],[-66.02,-27.98],[-65.29,-27.98],[-64.57,-26.05],[-63.85,-25.33],[-62.4,-25.33],[-62.4,-22.43],[-58.54,-22.67],[-58.3,-14.24],[-61.68,-14.24],[-61.68,17.82],[-64.57,17.82],[-64.57,21.19],[-72.04,27.7]]
    }
  ],
  parts: [],
  ground: {
    x: -76.1,
    z: -52.8,
    step: 6,
    nx: 23,
    h: [-2.4,-2.7,-3.2,-3.6,-4,-4.3,-4.5,-4.5,-4.5,-4.5,-4.4,-4.2,-4.5,-4.8,-5.2,-5.8,-6.3,-7,-7.7,-8.4,-9.4,-10.5,-11.8,-1.8,-2.1,-2.4,-2.8,-3.1,-3.2,-3.4,-3.3,-3.3,-3.2,-3.1,-3,-3.2,-3.5,-3.9,-4.5,-5.2,-6,-6.9,-7.8,-9.1,-10.3,-11.8,-1.2,-1.4,-1.7,-2,-2.1,-2.2,-2.3,-2.2,-2,-1.9,-1.8,-1.7,-1.9,-2.3,-2.6,-3.3,-4,-4.9,-6,-7.1,-8.7,-10.2,-11.8,-0.6,-0.9,-1.1,-1.3,-1.4,-1.5,-1.6,-1.4,-1.3,-1.2,-1.2,-1.1,-1.3,-1.6,-1.9,-2.6,-3.3,-4.2,-5.4,-6.7,-8.3,-9.9,-11.4,-0.1,-0.3,-0.5,-0.7,-0.9,-0.9,-1,-0.9,-0.8,-0.7,-0.8,-0.8,-0.9,-1.1,-1.4,-2,-2.6,-3.7,-4.9,-6.2,-7.8,-9.4,-10.9,0.4,0.2,0,-0.2,-0.3,-0.4,-0.4,-0.4,-0.3,-0.3,-0.4,-0.4,-0.5,-0.7,-0.9,-1.5,-2.1,-3.1,-4.5,-5.8,-7.4,-8.9,-10.2,0.8,0.6,0.4,0.2,0.1,0,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.4,-0.6,-1.2,-1.8,-2.8,-4,-5.3,-6.6,-8,-9.1,1.2,1,0.8,0.7,0.5,0.4,0.3,0.2,0.1,0,0,-0.1,-0.2,-0.2,-0.4,-1,-1.6,-2.5,-3.6,-4.7,-5.9,-7,-7.9,1.5,1.3,1.1,0.9,0.8,0.6,0.5,0.4,0.3,0.2,0.1,0.1,0,-0.1,-0.3,-0.8,-1.3,-2.1,-3.1,-4.1,-5,-6,-6.6,1.7,1.5,1.3,1.1,0.9,0.8,0.6,0.5,0.4,0.3,0.2,0.2,0.1,0,-0.2,-0.6,-1.1,-1.8,-2.6,-3.4,-4.1,-4.8,-5.3,1.8,1.6,1.5,1.3,1.1,0.9,0.7,0.6,0.5,0.4,0.3,0.3,0.2,0.1,-0.1,-0.5,-0.8,-1.4,-2.1,-2.8,-3.2,-3.7,-4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'cdbfa9', trim: 'ddd6c8', roof: 'ddd6c8', base: 'b3a58f', glass: '5b7078', door: 'a3937d', metal: '7cbcc6' },
  mat: { wall: 'stone_limestone', roof: 'concrete_plain' },
  masses: [
    { of: 'plan', h: 1, hidden: true },
    {
      of: { rect: [-14,-25,54,42,180] },
      h: 6.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'curtain', bay: 1.5, glass: 'a88452', frame: '7d6440', h: 0.8, sillAt: 0.06 } },
      color: 'cdbfa9',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, color: 'ddd6c8' }
    },
    {
      of: { rect: [-19.4,-27.1,43.2,37.9,180] },
      y: 6.4,
      h: 5.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'cdbfa9',
      roof: { type: 'flat', parapet: 0.7, color: 'ddd6c8' }
    },
    {
      of: { rect: [-43.6,-40.6,9.4,16,180] },
      h: 12.6,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'curtain', bay: 1.5, glass: 'a88452', frame: '7d6440', h: 0.86, sillAt: 0.05 } },
      color: 'cdbfa9',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: '7f9070' }
    },
    {
      of: { rect: [-22.2,-22.4,31,28.4,180] },
      y: 12,
      h: 6.3,
      floors: [1,1,1],
      face: { style: 'curtain', bay: 3.4, glass: '4f9fae', frame: '7cbcc6' },
      color: '4f9fae',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25, color: 'dfe8e6' }
    },
    {
      of: { rect: [-11.4,-29.6,9.8,14.4,180] },
      y: 12,
      h: 6.05,
      floors: 1,
      face: { style: 'curtain', bay: 1.2, glass: 'b89660', frame: '86694a' },
      color: '9d7a4c',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1, color: 'dfe8e6' }
    },
    {
      of: { rect: [32,-11,38,14,180] },
      h: 6.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'cdbfa9',
      roof: { type: 'flat', parapet: 0.6, color: 'ddd6c8' }
    },
    {
      of: { rect: [45.6,-6.4,10.8,12.6,180] },
      h: 8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'cdbfa9',
      roof: { type: 'flat', parapet: 1, color: 'a9a49a' }
    }
  ],
  parts: [
    {
      t: 'bands',
      mass: 4,
      ys: [0.6,1.3199999999999998,2.04,2.7600000000000002,3.48,4.199999999999999,4.92,5.64],
      h: 0.07,
      d: 0.09,
      color: '3b8796',
      near: 1
    },
    { t: 'bands', mass: 4, ys: [6.15], h: 0.35, d: 0.12, color: 'e6ecea' },
    { t: 'window', mass: 1, edge: 3, x: 31, y: 2.6, w: 18, h: 2.4, head: 'flat', lights: [12,1], frame: 'e6e0d2' },
    { t: 'window', mass: 2, edge: 3, x: 34.3, y: 3.2, w: 6.4, h: 1.35, head: 'flat', lights: [4,1], frame: 'e6e0d2' },
    { t: 'window', mass: 2, edge: 0, x: 3.4, y: 3.2, w: 6, h: 1.35, head: 'flat', lights: [4,1], frame: 'e6e0d2' },
    { t: 'box', at: [27,6.75,-7], size: [26,0.35,4.6], color: '7f9070', deg: 180 },
    { t: 'relief', mass: 6, edge: 0, x: 7, y: 0.1, w: 2.6, h: 3, d: 0.1, color: 'a3937d' },
    { t: 'relief', mass: 6, edge: 0, x: 12.5, y: 0.1, w: 1.2, h: 2.3, d: 0.1, color: 'a3937d' },
    { t: 'relief', mass: 6, edge: 0, x: 16, y: 0.1, w: 2.6, h: 3, d: 0.1, color: 'a3937d' },
    { t: 'relief', mass: 6, edge: 0, x: 23, y: 0.1, w: 3.6, h: 3, d: 0.1, color: 'a3937d' },
    { t: 'relief', mass: 6, edge: 0, x: 26.3, y: 0.1, w: 1.2, h: 2.3, d: 0.1, color: 'a3937d' },
    { t: 'relief', mass: 6, edge: 0, x: 32, y: 0.1, w: 3.4, h: 3, d: 0.1, color: 'a3937d' },
    { t: 'wall', path: [[14,-35],[36,-37]], h: 1.1, thick: 0.4, color: 'ddd6c8' },
    { t: 'box', at: [-20,18.35,-32], size: [9,0.18,4], color: '8fa07a', deg: 180, near: 1 },
    { t: 'wall', path: [[-48.4,-33],[-55,-31.5],[-61,-28],[-66,-23],[-72,-20]], h: 1.4, thick: 0.5, color: 'ddd6c8' }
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

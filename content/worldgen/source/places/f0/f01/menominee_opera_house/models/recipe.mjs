// Menominee Opera House: Menominee's opera house of 1902 in cream-yellow brick: a great round arch with a sunburst fanlight in the middle, rows of round-headed windows, pilasters and a patterned slate mansard with dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'menominee_opera_house',
  title: 'Menominee Opera House',
  anchor: [-87.60290574,45.10355567],
  heading: 57.265,
  description: 'Menominee\'s opera house of 1902 in cream-yellow brick: a great round arch with a sunburst fanlight in the middle, rows of round-headed windows, pilasters and a patterned slate mansard with dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[16.73,-13.66],[-16.82,-13.69],[-16.9,13.32],[-5.33,13.24],[-5.35,8.21],[16.75,8.14]]}],
  parts: []
};

const design = {
  front: 5,
  tone: { wall: 'c4a46a', trim: '9a7c56', roof: '4c4650', base: '9c8660', glass: '2e3238', door: '2a2420' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 13.8,
      floors: [5.4,4.6,3.8],
      face: { style: 'arched', bay: 4.4, w: 1.2, h: 0.55 },
      faces: { "5": 'blank' },
      courses: [1,2],
      cornice: 'corbel',
      base: false,
      corniceScale: 1.3,
      roof: { type: 'mansard', lower: 1.6, lowerRise: 3.6, upper: 10, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 5,
      u: 0.5,
      depth: 0.1,
      u0: 6.2,
      u1: 15.6,
      n: 1,
      w: 7.2,
      open: 8.4,
      h: 9.2,
      thick: 0.4,
      color: 'b4945e'
    },
    { t: 'boxes', slot: 'trim', color: '2e2722', at: [[16.98,0,-2.8,0.1,4.6,7.1,0]] },
    {
      t: 'rods',
      color: 'd8ccb0',
      lines: [
        [[17,4.8,-2.8],[17,5.67998475334857,-6.0841478093828325],0.09],
        [[17,4.8,-2.8],[17,6.985477872934234,-5.404551106604525],0.09],
        [[17,4.8,-2.8],[17,7.8814464759246095,-4.236902089918377],0.09],
        [[17,4.8,-2.8],[17,8.2,-2.8],0.09],
        [[17,4.8,-2.8],[17,7.8814464759246095,-1.3630979100816218],0.09],
        [[17,4.8,-2.8],[17,6.985477872934234,-0.19544889339547478],0.09],
        [[17,4.8,-2.8],[17,5.67998475334857,0.4841478093828324],0.09],
        [[17,4.75,-6.35],[17,4.75,0.75],0.14]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'a82a24', at: [[17.09,1.4,-1.6,0.06,1.5,2.8,0]] },
    { t: 'window', mass: 0, edge: 5, u: 0.385, y: 10.3, w: 1.9, h: 2.8, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.5, y: 10.3, w: 1.9, h: 2.8, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.615, y: 10.3, w: 1.9, h: 2.8, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.075, y: 6, w: 1.5, h: 3, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.2, y: 6, w: 1.5, h: 3, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.8, y: 6, w: 1.5, h: 3, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.925, y: 6, w: 1.5, h: 3, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.06, y: 10.6, w: 0.8, h: 2, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.145, y: 10.6, w: 0.8, h: 2, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.205, y: 10.6, w: 0.8, h: 2, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.795, y: 10.6, w: 0.8, h: 2, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.855, y: 10.6, w: 0.8, h: 2, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.94, y: 10.6, w: 0.8, h: 2, head: 'round' },
    { t: 'window', mass: 0, edge: 5, u: 0.11, y: 1.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'door', mass: 0, edge: 5, u: 0.925, w: 1.8, h: 3.4, steps: 1 },
    { t: 'relief', mass: 0, edge: 5, u: 0.005, y: 0, w: 0.9, h: 13.4, d: 0.3, color: 'b8985f' },
    { t: 'relief', mass: 0, edge: 5, u: 0.29, y: 0, w: 0.9, h: 13.4, d: 0.3, color: 'b8985f' },
    { t: 'relief', mass: 0, edge: 5, u: 0.71, y: 0, w: 0.9, h: 13.4, d: 0.3, color: 'b8985f' },
    { t: 'relief', mass: 0, edge: 5, u: 0.995, y: 0, w: 0.9, h: 13.4, d: 0.3, color: 'b8985f' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0d8c8',
      at: [[15.9,14.2,-2.8,1.6,2.8,3.2,0],[16,14.2,-9.9,1.3,2.1,1.9,0],[16,14.2,4.3,1.3,2.1,1.9,0]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      at: [[16.75,14.6,-2.8,0.12,2,2.2,0],[16.7,14.5,-9.9,0.1,1.4,1.2,0],[16.7,14.5,4.3,0.1,1.4,1.2,0]]
    },
    { t: 'sheet', slot: 'trim', color: 'd8d0c0', faces: [[[16.72,17,-0.8],[16.72,17,-4.8],[16.72,18.4,-2.8]]] },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[16.8,17,-0.8],[16.8,18.4,-2.8],[14.4,18.4,-2.8],[14.4,17,-0.8]],
        [[16.8,18.4,-2.8],[16.8,17,-4.8],[14.4,17,-4.8],[14.4,18.4,-2.8]]
      ]
    },
    { t: 'chimneys', at: [[15.6,6.8,19,1,0.9,0],[15.6,-12.4,19,1,0.9,0]] },
    {
      t: 'rods',
      near: 2,
      color: '2a2a2a',
      lines: [
        [[6,5.6,-14.9],[11,5.6,-14.9],0.08],
        [[6,6.6,-14.9],[11,6.6,-14.9],0.05],
        [[6,5.6,-14.9],[11,1.9999999999999996,-14.9],0.07],
        [[6,9.6,-14.9],[11,9.6,-14.9],0.08],
        [[6,10.6,-14.9],[11,10.6,-14.9],0.05],
        [[6,9.6,-14.9],[11,6,-14.9],0.07],
        [[6,13.2,-14.9],[11,13.2,-14.9],0.08],
        [[6,14.2,-14.9],[11,14.2,-14.9],0.05],
        [[6,13.2,-14.9],[11,9.6,-14.9],0.07]
      ]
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

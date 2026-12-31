// The National WWII Museum: The National WWII Museum in New Orleans: tall tan and brick museum halls with a full-height glass entrance wall under a white steel truss canopy on a white column.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_national_wwii_museum',
  title: 'The National WWII Museum',
  anchor: [-90.07043973,29.94342002],
  heading: -75.141,
  description: 'The National WWII Museum in New Orleans: tall tan and brick museum halls with a full-height glass entrance wall under a white steel truss canopy on a white column.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-12.36,52.76],[-12.49,31.1],[-5.27,31.07],[-5.47,47.45],[5.01,47.61],[5.21,31.23],[6.53,31.15],[6.59,22.3],[12.99,22.21],[13.13,14.67],[46.33,14.7],[51.84,9.22],[51.91,-2.58],[52.99,-2.59],[52.77,-52.86],[6.45,-52.88],[6.53,-51.57],[-8.97,-51.47],[-9.1,-12.62],[-53.03,-12.75],[-52.94,50.14],[-50.4,52.68]]
    }
  ],
  parts: [
    {
      ring: [[-53.03,-12.75],[-52.94,50.14],[-50.4,52.68],[-12.36,52.76],[-12.49,31.1],[6.53,31.15],[6.59,13.2],[-6.85,13.01],[-6.92,7.68],[-9.12,7.46],[-9.1,-12.62]]
    }
  ]
};

const design = {
  ground: false,
  tone: { wall: 'c9ac84', wall2: 'a96f55', trim: 'e9e8e2', roof: '8b8b88', base: '8a6a5a', glass: '3c4a56', door: '2b2f33' },
  mat: { wall: 'concrete_panel', wall2: 'brick', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 16,
      floors: 4,
      face: { style: 'modern', bay: 6, w: 1.6, h: 0.45 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:0',
      h: 21,
      floors: [5,4,4,4,4],
      slot: 'wall2',
      face: { style: 'mill', bay: 4.4, w: 1.7, h: 0.55, surround: 'lintel' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-0.20000000000000018,44.1,10.4,8.200000000000003,0] },
      h: 18,
      floors: 1,
      face: 'blank',
      color: '45545f',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'relief', mass: 2, edge: 0, x: 0.4, w: 0.14, y: 0.2, h: 16.2, d: 0.14, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, x: 2, w: 0.14, y: 0.2, h: 16.2, d: 0.14, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, x: 3.6, w: 0.14, y: 0.2, h: 16.2, d: 0.14, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, x: 5.200000000000001, w: 0.14, y: 0.2, h: 16.2, d: 0.14, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, x: 6.800000000000001, w: 0.14, y: 0.2, h: 16.2, d: 0.14, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, x: 8.4, w: 0.14, y: 0.2, h: 16.2, d: 0.14, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, x: 10.000000000000002, w: 0.14, y: 0.2, h: 16.2, d: 0.14, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, w: 10.2, y: 3.4, h: 0.16, d: 0.16, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, w: 10.2, y: 6.5, h: 0.16, d: 0.16, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, w: 10.2, y: 9.6, h: 0.16, d: 0.16, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, w: 10.2, y: 12.700000000000001, h: 0.16, d: 0.16, color: '1f252a' },
    { t: 'relief', mass: 2, edge: 0, w: 10.2, y: 15.8, h: 0.16, d: 0.16, color: '1f252a' },
    { t: 'door', mass: 2, edge: 0, w: 4.6, h: 3, color: '262b30', lights: [4,1] },
    { t: 'boxes', color: 'c9ac84', at: [[-7.2,0,47.6,3.4,18.6,1.6,0],[7,0,47.6,3.4,18.6,1.6,0]] },
    {
      t: 'truss',
      from: [-9,18.2,51.2],
      to: [9,18.2,51.2],
      h: 2.4,
      w: 0,
      bays: 8,
      type: 'warren',
      r: 0.16,
      color: 'e9e8e2'
    },
    {
      t: 'truss',
      from: [-9,18.2,48.6],
      to: [9,18.2,48.6],
      h: 2.4,
      w: 0,
      bays: 8,
      type: 'warren',
      r: 0.14,
      color: 'e9e8e2'
    },
    { t: 'boxes', color: 'd6d5cf', at: [[0,20.6,50,19,0.25,4.2,0]] },
    {
      t: 'rods',
      color: 'e9e8e2',
      lines: [[[8,0,51.2],[8,18.2,51.2],0.35],[[8,15,51.2],[5,18.2,51.2],0.14],[[8,15,51.2],[9,18.2,51.2],0.14]]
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

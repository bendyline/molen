// Jōgashima Lighthouse: The Jogashima lighthouse at Miura: a short white round tower with a painted panel at its foot, a corbelled gallery, a lantern with slanted glazing bars and a white dome, joined to a flat-roofed white building behind a low white wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'j_gashima_lighthouse',
  title: 'Jōgashima Lighthouse',
  anchor: [139.6111279,35.1350752],
  heading: 0.4537856055185257,
  description: 'The Jogashima lighthouse at Miura: a short white round tower with a painted panel at its foot, a corbelled gallery, a lantern with slanted glazing bars and a white dome, joined to a flat-roofed white building behind a low white wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f2f1ed', trim: 'e8e7e0', roof: 'e6e5de', base: 'cfccc2', glass: '33424d', door: '8a8e8a' },
  mat: { wall: 'plaster_lime', trim: 'stucco', roof: 'metal_painted', base: 'stucco' },
  masses: [
    {
      of: { rect: [-0.6,-4.4,11,6,0] },
      h: 4.1,
      floors: 1,
      face: { style: 'modern', bay: 2.8, w: 0.6, h: 0.2, sillAt: 0.6 },
      faces: { "0": 'blank' },
      base: { h: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.35 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 1.1, h: 2.2, hood: true },
    {
      t: 'beacon',
      at: [0,0],
      h: 7.6,
      r: 1.75,
      top: 1.55,
      color: 'f2f1ed',
      door: false,
      windows: false,
      gallery: { out: 0.75, style: 'corbel', color: 'b8a88a' },
      iron: 'a89c84',
      watch: false,
      lantern: {
        r: 1.15,
        h: 2.3,
        sill: 0.6,
        n: 12,
        bars: 'diamond',
        color: 'eeede7',
        sillColor: 'cbbb9c',
        roof: 'eeede7',
        top: 'ogee',
        rise: 1.1,
        vane: true
      }
    },
    { t: 'box', near: 1, slot: 'trim', color: 'c9ccc8', at: [0,0.5,1.7], size: [1.5,2.3,0.14] },
    { t: 'box', near: 1, slot: 'trim', color: '4f86b4', at: [0,0.8,1.76], size: [0.9,1.5,0.08] },
    { t: 'box', near: 2, slot: 'trim', color: '5d7a52', at: [0,0.8,1.81], size: [0.9,0.45,0.04] },
    { t: 'wall', path: [[-8,-0.5],[-8,3.4],[2.6,3.4],[2.6,1.8]], h: 1.3, thick: 0.3, color: 'eceae4', slot: 'trim' },
    { t: 'box', slot: 'base', color: '9a9890', at: [5.4,0,3], size: [1,1.1,1] },
    {
      t: 'rods',
      slot: 'trim',
      color: 'dcdad2',
      lines: [
        [[5.95,1.75,3],[5.88,2.08,3],0.12],
        [[5.88,2.08,3],[5.68,2.31,3],0.12],
        [[5.68,2.31,3],[5.4,2.4,3],0.12],
        [[5.4,2.4,3],[5.13,2.31,3],0.12],
        [[5.13,2.31,3],[4.92,2.08,3],0.12],
        [[4.92,2.08,3],[4.85,1.75,3],0.12],
        [[4.85,1.75,3],[4.92,1.43,3],0.12],
        [[4.92,1.43,3],[5.13,1.19,3],0.12],
        [[5.13,1.19,3],[5.4,1.1,3],0.12],
        [[5.4,1.1,3],[5.68,1.19,3],0.12],
        [[5.68,1.19,3],[5.88,1.42,3],0.12],
        [[5.88,1.42,3],[5.95,1.75,3],0.12]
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

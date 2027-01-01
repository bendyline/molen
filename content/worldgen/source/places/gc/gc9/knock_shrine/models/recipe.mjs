// Knock Shrine: Knock Basilica: a broad low polygonal church of white panels with a covered walk on posts, stepped white blocks rising at the front with a cross, and a single slender dark spire above them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'knock_shrine',
  title: 'Knock Shrine',
  anchor: [-8.91724344,53.79203733],
  heading: 101,
  description: 'Knock Basilica: a broad low polygonal church of white panels with a covered walk on posts, stepped white blocks rising at the front with a cross, and a single slender dark spire above them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-10.08,22.92],[-5.24,22.88],[-5.05,25.72],[5.71,25.6],[5.59,23.11],[9.02,23.17],[20.42,43.04],[23.58,40.82],[31.79,33.11],[34.99,28.35],[42.3,2.14],[42.29,-3.42],[37.89,-19.64],[35.11,-24.67],[23.93,-35.98],[19.24,-38.84],[3.11,-43.25],[-2.22,-42.92],[-21.65,-37.54],[-36.64,-23.12],[-41.96,-5.2],[-41.99,1.1],[-35.48,26.24],[-32.79,31.83],[-25.01,40.38],[-21.01,42.48]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e3da', trim: 'f0ede4', roof: '8c9096', base: 'b4b0a6', glass: '2e3844', door: '5a4634' },
  mat: { wall: 'concrete_panel', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      grow: -3.2,
      h: 7.6,
      floors: 1,
      face: { style: 'modern', bay: 4.4, w: 1.1, h: 0.45, sillAt: 0.4, lights: [1,1], frame: 'b8b6ae' },
      cornice: 'band',
      corniceColor: 'f0ede4',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [0,-8,25,12,0] },
      y: 7.6,
      h: 3.8,
      floors: 1,
      face: { style: 'modern', bay: 2.6, w: 1.6, h: 0.55, sillAt: 0.2, lights: [1,1], frame: 'b8b6ae' },
      cornice: 'band',
      roof: { type: 'hip', pitch: 9 }
    },
    {
      of: { rect: [0,14,17,20,0] },
      h: 17,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,11,10.4,10.4,0] },
      y: 17,
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-15.5,19,14,10,0] },
      h: 12.4,
      floors: 2,
      face: { style: 'modern', bay: 3, w: 1.1, h: 0.6, sillAt: 0.2, lights: [1,1], frame: 'b8b6ae' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [14,17,11,12,0] },
      h: 10.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'turned', at: [0,11], layers: [[22.8,2.3],[25,1.7],[44,0.14]], color: '55564e' },
    { t: 'finial', at: [0,11], y: 43.8, kind: 'cross', h: 1.8, color: '55564e' },
    { t: 'box', at: [0,9.6,24.15], size: [0.3,6,0.14], color: '4a4a46' },
    { t: 'box', at: [0,13.4,24.16], size: [2.6,0.3,0.14], color: '4a4a46' },
    {
      t: 'colonnade',
      mass: 0,
      edges: [6,7,8,9,10,20,21,22,23,24],
      depth: 2.8,
      h: 4.4,
      bay: 4.6,
      r: 0.18,
      color: 'f0ede4',
      order: 'square',
      rise: 0.5,
      roofColor: 'd8d6ce'
    },
    { t: 'portico', mass: 2, edge: 0, w: 9, depth: 3.4, h: 5, n: 4, r: 0.24, order: 'square', ped: 1.6 },
    { t: 'door', mass: 2, edge: 0, w: 4.4, h: 3.6, color: '5a4634' }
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

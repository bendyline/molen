// Corregidor Island Lighthouse: The Spanish Lighthouse on Corregidor, rebuilt after the war: a white tapering tower with a tall red cross-shaped window, two railed galleries and a lantern, rising from a round one-storey white building with an arched entrance, between red-roofed halls on a tiled court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'corregidor_island_lighthouse',
  title: 'Corregidor Island Lighthouse',
  anchor: [120.5768823,14.3797719],
  heading: 0.081681,
  description: 'The Spanish Lighthouse on Corregidor, rebuilt after the war: a white tapering tower with a tall red cross-shaped window, two railed galleries and a lantern, rising from a round one-storey white building with an arched entrance, between red-roofed halls on a tiled court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.64,4.89],[-5.24,7.41],[-1.88,8.85],[1.6,8.84],[4.92,7.37],[7.44,4.96],[8.85,1.89],[8.86,-1.88],[7.37,-4.9],[4.97,-7.43],[1.89,-8.84],[-1.59,-8.84],[-4.88,-7.65],[-7.4,-5.25],[-8.84,-1.89],[-8.83,1.6]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'f2f0ea', trim: 'f2f0ea', roof: '8c2f28', base: '8c2f28', glass: '2f3940', door: '33241f' },
  mat: { wall: 'plaster_lime', trim: 'stucco', roof: 'tile_ceramic', base: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, color: '8c2f28' },
      cornice: 'classical',
      roof: { type: 'cone', rise: 1.3 }
    },
    {
      of: { rect: [-20.4,-8.2,14.6,7.6,4.7] },
      h: 3.6,
      floors: 1,
      face: { style: 'classical', bay: 2.8, w: 1.2, h: 0.62, trim: 'f2f0ea', surround: 'flat' },
      base: { h: 0.4, color: '8c2f28' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { rect: [-17.7,13.9,14.8,7.6,-4.4] },
      h: 3.6,
      floors: 1,
      face: { style: 'classical', bay: 2.8, w: 1.2, h: 0.62, trim: 'f2f0ea', surround: 'flat' },
      base: { h: 0.4, color: '8c2f28' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      n: 8,
      deg: -90,
      y: 5.4,
      h: 8.4,
      r: 2.45,
      top: 1.85,
      color: 'f2f0ea',
      door: false,
      windows: false,
      gallery: { out: 0.7, style: 'corbel', color: '23272b', deck: 'f2f0ea' },
      iron: '23272b',
      watch: false,
      lantern: false
    },
    { t: 'turned', at: [0,0], n: 8, slot: 'wall', deg: 22.5, layers: [[5.2,3.4],[6.1,3.2],[6.3,2.6]] },
    {
      t: 'beacon',
      at: [0,0],
      n: 8,
      deg: -90,
      y: 13.8,
      h: 2.4,
      r: 1.6,
      top: 1.5,
      color: 'f2f0ea',
      door: false,
      windows: { n: 1, from: 0.7, w: 0.5, h: 1, deg: [-90,0,180] },
      gallery: { out: 0.55, style: 'corbel', color: '23272b', deck: 'f2f0ea' },
      iron: '23272b',
      lantern: { r: 1.15, h: 1.8, n: 10, color: 'e8e6de', sillColor: 'f2f0ea', roof: 'd8d6ce', top: 'dome', rise: 0.8, vane: true }
    },
    { t: 'boxes', slot: 'roof', color: '8c2f28', at: [[-2.14,7.4,0,0.45,5.6,0.85,0],[-2,11.1,0,0.45,0.75,2,0]] },
    { t: 'boxes', slot: 'glass', near: 1, at: [[-2.4,7.7,0,0.12,5,0.4,0]] },
    { t: 'door', mass: 0, edge: 14, w: 2.9, h: 3.6, head: 'round', color: '33241f' },
    {
      t: 'boxes',
      slot: 'glass',
      at: [[-4.64,1.2,-7.42,1.2,2.4,0.4,-148],[-6.9,1.2,5.39,1.2,2.4,0.4,-52],[0,1.2,8.75,1.2,2.4,0.4,0],[6.9,1.2,5.39,1.2,2.4,0.4,52],[8.75,1.2,0,1.2,2.4,0.4,90],[6.9,1.2,-5.39,1.2,2.4,0.4,128],[0,1.2,-8.75,1.2,2.4,0.4,180]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      near: 1,
      at: [[0,0,8.85,0.55,4.4,0.35,0],[3.39,0,8.18,0.55,4.4,0.35,22.5],[6.26,0,6.26,0.55,4.4,0.35,45],[8.18,0,3.39,0.55,4.4,0.35,67.5],[8.85,0,0,0.55,4.4,0.35,90],[8.18,0,-3.39,0.55,4.4,0.35,112.5],[6.26,0,-6.26,0.55,4.4,0.35,135],[3.39,0,-8.18,0.55,4.4,0.35,157.5],[0,0,-8.85,0.55,4.4,0.35,180],[-3.39,0,-8.18,0.55,4.4,0.35,202.5],[-6.26,0,-6.26,0.55,4.4,0.35,225],[-8.18,0,-3.39,0.55,4.4,0.35,247.5],[-8.18,0,3.39,0.55,4.4,0.35,292.5],[-6.26,0,6.26,0.55,4.4,0.35,315],[-3.39,0,8.18,0.55,4.4,0.35,337.5]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e8e6de',
      near: 1,
      lines: [
        [[-14,0,8],[-14,7,8],0.12],
        [[-15.6,5.2,6.8],[-12.4,5.2,9.2],0.11],
        [[-15.299999999999999,5.9,7.8],[-12.700000000000001,5.9,8.2],0.11],
        [[-15,6.5,8.8],[-13,6.5,7.199999999999999],0.11]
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

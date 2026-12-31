// Arevalo Church: Santo Niño de Arevalo Church in Iloilo: a white church with a broad triangular pediment topped by a cross, round-arched doors and windows, and a white octagonal bell tower with open arched stages and a small cupola on the left of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arevalo_church',
  title: 'Arevalo Church',
  anchor: [122.5156927,10.6880203],
  heading: 86,
  description: 'Santo Niño de Arevalo Church in Iloilo: a white church with a broad triangular pediment topped by a cross, round-arched doors and windows, and a white octagonal bell tower with open arched stages and a small cupola on the left of the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'eeece4', trim: 'dedacb', roof: '9a9d9c', base: 'bdb9ae', glass: '4a5258', door: '6a3c2a' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,8,19.4,46,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.6, h: 0.55, sillAt: 0.22, glass: '6d5a4a', frame: 'd8cfb8' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 90, maxGable: 22 }
    },
    {
      of: { rect: [0.1,7.8,41,17.6,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.6, h: 0.55, sillAt: 0.22, glass: '6d5a4a', frame: 'd8cfb8' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, over: 0.35, dir: 0, maxGable: 22 }
    },
    {
      of: { rect: [-0.3,-16.4,29.8,29.4,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.6, h: 0.55, sillAt: 0.22, glass: '6d5a4a', frame: 'd8cfb8' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.35 }
    },
    {
      of: { rect: [13.3,24.5,7,9,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.6, h: 0.55, sillAt: 0.22, glass: '6d5a4a', frame: 'd8cfb8' },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 20.2, h: 5.4, thick: 0.6 },
    { t: 'bands', mass: 0, edges: [0], ys: [6.2], h: 0.9, out: 0.25, color: 'c9c4b2' },
    { t: 'door', mass: 0, edge: 0, w: 3.2, h: 5.4, head: 'round', steps: 2 },
    { t: 'door', mass: 0, edge: 0, x: 3.499999999999999, w: 2, h: 4.2, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 15.899999999999999, w: 2, h: 4.2, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 3.499999999999999, y: 7.3, w: 1.1, h: 1.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 6.499999999999999, y: 7.3, w: 1.1, h: 1.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 12.899999999999999, y: 7.3, w: 1.1, h: 1.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 15.899999999999999, y: 7.3, w: 1.1, h: 1.7, head: 'round' },
    { t: 'window', mass: 0, edge: 0, y: 9.2, w: 1.4, h: 2.4, head: 'round' },
    {
      t: 'rods',
      color: 'f2f0ea',
      lines: [[[0,14.8,30.9],[0,17.2,30.9],0.12],[[-0.672,16.432000000000002,30.9],[0.672,16.432000000000002,30.9],0.11]]
    },
    { t: 'tower', at: [-10.6,28.2], n: 8, r: 2.9, h: 10.6, stages: [1], belfry: false, top: 'flat' },
    { t: 'window', at: [-10.6,30.95], y: 2.4, w: 1.6, h: 3.4, head: 'round' },
    {
      t: 'tower',
      at: [-10.6,28.2],
      n: 8,
      r: 2.45,
      y: 10.6,
      h: 4.4,
      stages: [1],
      belfry: { n: 1, w: 1.15, h: 0.68 },
      top: 'flat'
    },
    { t: 'turned', at: [-10.6,28.2], layers: [[14.9,2.85],[15.4,2.85]], n: 8, color: 'dedacb' },
    {
      t: 'tower',
      at: [-10.6,28.2],
      n: 8,
      r: 1.85,
      y: 15.4,
      h: 3.4,
      stages: [1],
      belfry: { n: 1, w: 0.85, h: 0.66 },
      top: 'dome',
      topH: 1.9,
      topColor: 'eeece4'
    },
    {
      t: 'rods',
      color: 'f2f0ea',
      lines: [
        [[-10.6,20.4,28.2],[-10.6,22.599999999999998,28.2],0.12],
        [[-11.216,21.895999999999997,28.2],[-9.984,21.895999999999997,28.2],0.11]
      ]
    },
    { t: 'statue', at: [0,37], h: 2.6, pedestal: [1.8,2.8], color: 'e4e2da' }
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

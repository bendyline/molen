// McKinley Climatic Laboratory: The refrigerated hangar of Eglin Air Force Base, where whole aircraft are frozen: one very wide, almost windowless hall with a tall wall of sliding insulated doors on the apron side, steel frames outside the panel walls, and pipes and machinery along the other sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mckinley_climatic_laboratory',
  title: 'McKinley Climatic Laboratory',
  anchor: [-86.5082883,30.4761744],
  heading: -0.580414,
  description: 'The refrigerated hangar of Eglin Air Force Base, where whole aircraft are frozen: one very wide, almost windowless hall with a tall wall of sliding insulated doors on the apron side, steel frames outside the panel walls, and pipes and machinery along the other sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'd3d0c6', wall2: 'bcbab2', trim: 'a5a9ac', roof: 'c9cac8', base: 'a09c93', glass: '46545e', door: '8b9298' },
  mat: {
    wall: 'metal_painted',
    wall2: 'concrete_panel',
    trim: 'metal_painted',
    roof: 'metal_standing_seam',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { ring: [[-34,42.9],[26.4,45.6],[26,-44.2],[-34.2,-43.6]] },
      h: 19.5,
      floors: 1,
      face: 'blank',
      base: { h: 1.2 },
      cornice: 'band',
      roof: { type: 'gable', pitch: 8, dir: 90, over: 0.4, maxGable: 90, verge: 'board' }
    },
    {
      of: { ring: [[26.2,45.55],[33.7,45.9],[33.3,-43.7],[25.8,-44.1]] },
      h: 8.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'ribbon', bay: 5.6, h: 0.3, sillAt: 0.4, glass: '46545e' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-20.2,-44],[-7.9,-44],[-7.8,-54.9],[-19.9,-55]] },
      h: 11.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 3, y: 16.2, w: 78, h: 2.2, d: 1.5, slot: 'trim', color: '7f868c' },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 9.649999999999999,
      y: 0.2,
      w: 9.4,
      h: 16.1,
      d: 1.15,
      slot: 'trim',
      color: 'd5d7d4'
    },
    { t: 'relief', mass: 0, edge: 3, x: 19.25, y: 0.2, w: 9.4, h: 16.1, d: 0.75, slot: 'trim', color: 'c4c7c6' },
    { t: 'relief', mass: 0, edge: 3, x: 28.85, y: 0.2, w: 9.4, h: 16.1, d: 1.15, slot: 'trim', color: 'd5d7d4' },
    { t: 'relief', mass: 0, edge: 3, x: 38.45, y: 0.2, w: 9.4, h: 16.1, d: 0.75, slot: 'trim', color: 'c4c7c6' },
    { t: 'relief', mass: 0, edge: 3, x: 48.05, y: 0.2, w: 9.4, h: 16.1, d: 1.15, slot: 'trim', color: 'd5d7d4' },
    { t: 'relief', mass: 0, edge: 3, x: 57.65, y: 0.2, w: 9.4, h: 16.1, d: 0.75, slot: 'trim', color: 'c4c7c6' },
    { t: 'relief', mass: 0, edge: 3, x: 67.25, y: 0.2, w: 9.4, h: 16.1, d: 1.15, slot: 'trim', color: 'd5d7d4' },
    { t: 'relief', mass: 0, edge: 3, x: 76.85, y: 0.2, w: 9.4, h: 16.1, d: 0.75, slot: 'trim', color: 'c4c7c6' },
    { near: 1, t: 'relief', mass: 0, edge: 3, y: 4.2, w: 76, h: 0.3, d: 1.3, slot: 'trim', color: '8b9298' },
    { near: 1, t: 'relief', mass: 0, edge: 3, y: 8.2, w: 76, h: 0.3, d: 1.3, slot: 'trim', color: '8b9298' },
    { near: 1, t: 'relief', mass: 0, edge: 3, y: 12.2, w: 76, h: 0.3, d: 1.3, slot: 'trim', color: '8b9298' },
    {
      near: 1,
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 4.850000000000001,
      y: 0.2,
      w: 0.5,
      h: 16.2,
      d: 1.4,
      slot: 'trim',
      color: '8b9298'
    },
    { near: 1, t: 'relief', mass: 0, edge: 3, x: 14.45, y: 0.2, w: 0.5, h: 16.2, d: 1.4, slot: 'trim', color: '8b9298' },
    { near: 1, t: 'relief', mass: 0, edge: 3, x: 24.05, y: 0.2, w: 0.5, h: 16.2, d: 1.4, slot: 'trim', color: '8b9298' },
    { near: 1, t: 'relief', mass: 0, edge: 3, x: 33.65, y: 0.2, w: 0.5, h: 16.2, d: 1.4, slot: 'trim', color: '8b9298' },
    { near: 1, t: 'relief', mass: 0, edge: 3, x: 43.25, y: 0.2, w: 0.5, h: 16.2, d: 1.4, slot: 'trim', color: '8b9298' },
    { near: 1, t: 'relief', mass: 0, edge: 3, x: 52.85, y: 0.2, w: 0.5, h: 16.2, d: 1.4, slot: 'trim', color: '8b9298' },
    { near: 1, t: 'relief', mass: 0, edge: 3, x: 62.45, y: 0.2, w: 0.5, h: 16.2, d: 1.4, slot: 'trim', color: '8b9298' },
    { near: 1, t: 'relief', mass: 0, edge: 3, x: 72.05, y: 0.2, w: 0.5, h: 16.2, d: 1.4, slot: 'trim', color: '8b9298' },
    { near: 1, t: 'relief', mass: 0, edge: 3, x: 81.65, y: 0.2, w: 0.5, h: 16.2, d: 1.4, slot: 'trim', color: '8b9298' },
    { t: 'relief', mass: 0, edge: 3, x: 43.25, y: 16.6, w: 26, h: 1.4, d: 1.62, slot: 'trim', color: '2f4f7c' },
    { t: 'relief', mass: 0, edge: 0, x: 7.563, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 0, x: 15.125, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 0, x: 22.688, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 0, x: 30.25, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 0, x: 37.813, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 0, x: 45.375, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 0, x: 52.938, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 2, x: 7.525, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 2, x: 15.05, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 2, x: 22.575, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 2, x: 30.1, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 2, x: 37.625, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 2, x: 45.15, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'relief', mass: 0, edge: 2, x: 52.675, y: 0, w: 0.7, h: 19.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { near: 1, t: 'relief', mass: 0, edge: 1, x: 8.98, y: 8.8, w: 0.7, h: 10.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { near: 1, t: 'relief', mass: 0, edge: 1, x: 17.96, y: 8.8, w: 0.7, h: 10.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { near: 1, t: 'relief', mass: 0, edge: 1, x: 26.94, y: 8.8, w: 0.7, h: 10.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { near: 1, t: 'relief', mass: 0, edge: 1, x: 35.92, y: 8.8, w: 0.7, h: 10.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { near: 1, t: 'relief', mass: 0, edge: 1, x: 44.9, y: 8.8, w: 0.7, h: 10.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { near: 1, t: 'relief', mass: 0, edge: 1, x: 53.88, y: 8.8, w: 0.7, h: 10.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { near: 1, t: 'relief', mass: 0, edge: 1, x: 62.86, y: 8.8, w: 0.7, h: 10.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { near: 1, t: 'relief', mass: 0, edge: 1, x: 71.84, y: 8.8, w: 0.7, h: 10.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { near: 1, t: 'relief', mass: 0, edge: 1, x: 80.82, y: 8.8, w: 0.7, h: 10.6, d: 0.8, slot: 'trim', color: 'a5a9ac' },
    { t: 'bands', mass: 0, ys: [17.6], h: 0.9, out: 0.1, color: '5f7f9c' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9aa0a3',
      at: [[29.8,8.3,-34,4,2.4,7],[29.8,8.3,-20,4,2.4,7],[29.8,8.3,-6,4,2.4,7],[29.8,8.3,8,4,2.4,7],[29.8,8.3,22,4,2.4,7],[29.8,8.3,34,4,2.4,7]]
    },
    {
      t: 'rods',
      color: 'c9ccca',
      slot: 'trim',
      lines: [[[27.4,12.2,-40],[27.6,12.2,42],0.55],[[27.4,14,-40],[27.6,14,42],0.4]]
    },
    {
      t: 'turned',
      at: [-24,-30],
      n: 10,
      slot: 'trim',
      color: 'b0b4b4',
      layers: [[20,1],[25.6,1],[25.7,1.3],[26.4,1.3],[26.5,0.05]]
    },
    {
      t: 'turned',
      at: [-24,26],
      n: 10,
      slot: 'trim',
      color: 'b0b4b4',
      layers: [[20,1],[25.6,1],[25.7,1.3],[26.4,1.3],[26.5,0.05]]
    },
    {
      t: 'turned',
      at: [14,-30],
      n: 10,
      slot: 'trim',
      color: 'b0b4b4',
      layers: [[20,1],[25.6,1],[25.7,1.3],[26.4,1.3],[26.5,0.05]]
    },
    {
      t: 'turned',
      at: [14,26],
      n: 10,
      slot: 'trim',
      color: 'b0b4b4',
      layers: [[20,1],[25.6,1],[25.7,1.3],[26.4,1.3],[26.5,0.05]]
    },
    { t: 'door', mass: 1, edge: 1, w: 3, h: 3, lights: [2,2] },
    { t: 'canopy', mass: 1, edge: 1, w: 6, depth: 2.4, y: 3.4 }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

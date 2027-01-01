// Kharkiv Observatory: The main house of Kharkiv observatory: a two-storey classical villa in pale cream with four banded columns, iron balconies and a pediment with a half-round window, and a lower one-storey wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kharkiv_observatory',
  title: 'Kharkiv Observatory',
  anchor: [36.23087079,50.0027822],
  heading: -90,
  description: 'The main house of Kharkiv observatory: a two-storey classical villa in pale cream with four banded columns, iron balconies and a pediment with a half-round window, and a lower one-storey wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  tone: { wall: 'ded8cc', wall2: 'd3b59a', trim: 'f4f2ec', roof: '45464c', base: '8f8a84', glass: '333c46', door: '2e2424' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: { ring: [[-4,3.3],[8.7,2.9],[8.5,-4],[-4.2,-3.7]] },
      h: 6.8,
      floors: [3.5,3.3],
      face: { bay: 2.5, w: 0.95, h: 1.9, sillAt: 0.2, surround: 'flat', lights: [2,4], frame: '3a2a28', head: 'flat' },
      faces: { "0": 'blank' },
      base: { h: 0.4, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.9,
      roof: { type: 'hip', pitch: 17, over: 0.45 }
    },
    {
      of: { ring: [[-8.6,2.2],[-4,2.1],[-4.2,-1.9],[-8.6,-1.9]] },
      h: 3.6,
      floors: 1,
      face: { bay: 2.5, w: 0.95, h: 1.6, sillAt: 0.2, surround: 'flat', lights: [2,4], frame: '3a2a28', head: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { ring: [[-1.5,3.55],[6.2,3.3],[6.1,-1],[-1.6,-0.8]] },
      y: 6.8,
      h: 0.12,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.2,
      y: 0.7,
      w: 0.95,
      h: 2,
      frame: '3a2a28',
      surround: 'flat',
      lights: [2,4],
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4.9,
      y: 0.7,
      w: 0.95,
      h: 2,
      frame: '3a2a28',
      surround: 'flat',
      lights: [2,4],
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 7.8,
      y: 0.7,
      w: 0.95,
      h: 2,
      frame: '3a2a28',
      surround: 'flat',
      lights: [2,4],
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 10.5,
      y: 0.7,
      w: 0.95,
      h: 2,
      frame: '3a2a28',
      surround: 'flat',
      lights: [2,4],
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.2,
      y: 4.1,
      w: 0.95,
      h: 1.9,
      frame: '3a2a28',
      surround: 'flat',
      lights: [2,4],
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4.9,
      y: 4.1,
      w: 0.95,
      h: 1.9,
      frame: '3a2a28',
      surround: 'flat',
      lights: [2,4],
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 7.8,
      y: 4.1,
      w: 0.95,
      h: 1.9,
      frame: '3a2a28',
      surround: 'flat',
      lights: [2,4],
      head: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 10.5,
      y: 4.1,
      w: 0.95,
      h: 1.9,
      frame: '3a2a28',
      surround: 'flat',
      lights: [2,4],
      head: 'flat'
    },
    { t: 'door', mass: 0, edge: 0, x: 6.35, y: 0.1, w: 1.4, h: 2.7, lights: [2,3], color: '2e2424' },
    { t: 'window', mass: 0, edge: 0, x: 6.35, y: 3.8, w: 1.4, h: 2.4, lights: [2,4], frame: '3a2a28', head: 'flat' },
    { t: 'box', at: [-1.0514749999999995,0,3.7570749999999995], size: [0.55,6.6,0.55], color: 'd3b59a', slot: 'trim' },
    { t: 'box', at: [-1.0514749999999995,6.6,3.7570749999999995], size: [0.8,0.25,0.8], color: 'f4f2ec', slot: 'trim' },
    {
      t: 'box',
      at: [-1.0514749999999995,0.72,3.7570749999999995],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-1.0514749999999995,1.44,3.7570749999999995],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-1.0514749999999995,2.16,3.7570749999999995],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-1.0514749999999995,2.88,3.7570749999999995],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-1.0514749999999995,3.5999999999999996,3.7570749999999995],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-1.0514749999999995,4.32,3.7570749999999995],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-1.0514749999999995,5.04,3.7570749999999995],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-1.0514749999999995,5.76,3.7570749999999995],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [0.9975000000000005,0,3.6925], size: [0.55,6.6,0.55], color: 'd3b59a', slot: 'trim' },
    { t: 'box', at: [0.9975000000000005,6.6,3.6925], size: [0.8,0.25,0.8], color: 'f4f2ec', slot: 'trim' },
    { t: 'box', at: [0.9975000000000005,0.72,3.6925], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [0.9975000000000005,1.44,3.6925], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [0.9975000000000005,2.16,3.6925], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [0.9975000000000005,2.88,3.6925], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [0.9975000000000005,3.5999999999999996,3.6925],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [0.9975000000000005,4.32,3.6925], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [0.9975000000000005,5.04,3.6925], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [0.9975000000000005,5.76,3.6925], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [3.6961500000000003,0,3.60745], size: [0.55,6.6,0.55], color: 'd3b59a', slot: 'trim' },
    { t: 'box', at: [3.6961500000000003,6.6,3.60745], size: [0.8,0.25,0.8], color: 'f4f2ec', slot: 'trim' },
    { t: 'box', at: [3.6961500000000003,0.72,3.60745], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [3.6961500000000003,1.44,3.60745], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [3.6961500000000003,2.16,3.60745], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [3.6961500000000003,2.88,3.60745], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [3.6961500000000003,3.5999999999999996,3.60745],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [3.6961500000000003,4.32,3.60745], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [3.6961500000000003,5.04,3.60745], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [3.6961500000000003,5.76,3.60745], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [5.745125,0,3.5428749999999996], size: [0.55,6.6,0.55], color: 'd3b59a', slot: 'trim' },
    { t: 'box', at: [5.745125,6.6,3.5428749999999996], size: [0.8,0.25,0.8], color: 'f4f2ec', slot: 'trim' },
    { t: 'box', at: [5.745125,0.72,3.5428749999999996], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [5.745125,1.44,3.5428749999999996], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [5.745125,2.16,3.5428749999999996], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [5.745125,2.88,3.5428749999999996], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [5.745125,3.5999999999999996,3.5428749999999996],
      size: [0.62,0.08,0.62],
      color: 'eee6da',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [5.745125,4.32,3.5428749999999996], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [5.745125,5.04,3.5428749999999996], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'box', at: [5.745125,5.76,3.5428749999999996], size: [0.62,0.08,0.62], color: 'eee6da', slot: 'trim', near: 2 },
    { t: 'balcony', mass: 0, edge: 0, x: 3.95, y: 3.4, w: 1.85, depth: 0.75, color: '8a8c90' },
    { t: 'balcony', mass: 0, edge: 0, x: 6.35, y: 3.4, w: 1.85, depth: 0.75, color: '8a8c90' },
    { t: 'balcony', mass: 0, edge: 0, x: 8.75, y: 3.4, w: 1.85, depth: 0.75, color: '8a8c90' },
    { t: 'box', at: [2.35,6.62,3.55], size: [7.7,0.3,0.9], color: 'f4f2ec', slot: 'trim' },
    { t: 'window', at: [2.33,3.65], y: 7.2, w: 1.5, h: 0.8, head: 'round', lights: [3,1], frame: '3a2a28' }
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

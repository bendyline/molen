// Saint Mary Church of Tabriz: The Armenian Church of Saint Mary in Tabriz: a low tan brick church with an octagonal drum under a pointed grey metal cone, a second smaller cone on an open belfry over the arcaded entrance porch, and crosses on each.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saint_mary_church_of_tabriz',
  title: 'Saint Mary Church of Tabriz',
  anchor: [46.2881931,38.07900598],
  heading: 58.24051992,
  description: 'The Armenian Church of Saint Mary in Tabriz: a low tan brick church with an octagonal drum under a pointed grey metal cone, a second smaller cone on an open belfry over the arcaded entrance porch, and crosses on each.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'a98d68', trim: 'c6b08a', roof: '848e96', base: '8a8276', door: '3c2c22', glass: '2b2e30' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-2.8,15,18.6,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 0.9, h: 0.34, sillAt: 0.45 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [0,-4.5,4.3,12,15] },
      y: 7,
      h: 3.6,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 2.2, w: 0.6, h: 0.45, sillAt: 0.3 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.4, over: 0.55 }
    },
    { of: { rect: [-1.5,9.4,11.4,5.6,0] }, y: 0.02, h: 4.6, hidden: true },
    {
      of: { rect: [6.2,8.6,3.4,4,0] },
      y: 0.02,
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 2, edges: [0], n: 3, bay: 3.8, depth: 0, w: 2.8, h: 4.6, open: 4, thick: 0.6 },
    { t: 'arcade', mass: 2, edges: [1,3], bay: 5.6, depth: 0, w: 3, h: 4.6, open: 4, thick: 0.6 },
    { t: 'box', at: [-1.5,4.6,9.4], size: [11.9,0.6,6], color: 'c6b08a' },
    { t: 'turned', at: [-3,8.1], layers: [[5.2,0.2],[8,0.18]], color: 'd8d0bc', n: 8 },
    { t: 'turned', at: [0,8.1], layers: [[5.2,0.2],[8,0.18]], color: 'd8d0bc', n: 8 },
    { t: 'turned', at: [-3,11.1], layers: [[5.2,0.2],[8,0.18]], color: 'd8d0bc', n: 8 },
    { t: 'turned', at: [0,11.1], layers: [[5.2,0.2],[8,0.18]], color: 'd8d0bc', n: 8 },
    { t: 'box', at: [-1.5,8,9.6], size: [3.9,0.4,3.9], color: 'c6b08a' },
    { t: 'turned', at: [-1.5,9.6], layers: [[8.4,2.45],[11.4,0.06]], color: '848e96', n: 8 },
    {
      t: 'box',
      at: [-1.5,11.4,9.6],
      size: [0.11200000000000002,1.2000000000000002,0.11200000000000002],
      color: '3a3a38',
      near: 1
    },
    {
      t: 'box',
      at: [-1.5,12.120000000000001,9.6],
      size: [0.6400000000000001,0.11200000000000002,0.15200000000000002],
      color: '3a3a38',
      near: 1
    },
    {
      t: 'box',
      at: [0,16,-4.5],
      size: [0.15400000000000003,1.6500000000000001,0.15400000000000003],
      color: '3a3a38',
      near: 1
    },
    {
      t: 'box',
      at: [0,16.99,-4.5],
      size: [0.8800000000000001,0.15400000000000003,0.19400000000000003],
      color: '3a3a38',
      near: 1
    },
    { t: 'door', mass: 0, edge: 0, x: 6, w: 1.6, h: 3 },
    { t: 'door', mass: 3, edge: 0, w: 1.6, h: 2.9, head: 'round', surround: 'arch' },
    {
      t: 'dome',
      at: [-5,3],
      y: 7,
      r: 1.2,
      drum: 0.2,
      rise: 0.8,
      shape: 'dome',
      wins: 0,
      dome: '9a9486',
      color: 'a98d68'
    },
    { t: 'dome', at: [5,3], y: 7, r: 1.2, drum: 0.2, rise: 0.8, shape: 'dome', wins: 0, dome: '9a9486', color: 'a98d68' },
    {
      t: 'dome',
      at: [-5,-9.5],
      y: 7,
      r: 1.2,
      drum: 0.2,
      rise: 0.8,
      shape: 'dome',
      wins: 0,
      dome: '9a9486',
      color: 'a98d68'
    },
    {
      t: 'dome',
      at: [5,-9.5],
      y: 7,
      r: 1.2,
      drum: 0.2,
      rise: 0.8,
      shape: 'dome',
      wins: 0,
      dome: '9a9486',
      color: 'a98d68'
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

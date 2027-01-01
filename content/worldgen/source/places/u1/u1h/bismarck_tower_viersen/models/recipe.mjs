// Bismarck Tower (Viersen): The Viersen Bismarck tower: a square pier of rough buff stone with a rounded column at each corner, on a stepped plinth, under a deep capital and a low stepped top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bismarck_tower_viersen',
  title: 'Bismarck Tower (Viersen)',
  anchor: [6.36975718,51.26281797],
  heading: 81,
  description: 'The Viersen Bismarck tower: a square pier of rough buff stone with a rounded column at each corner, on a stepped plinth, under a deep capital and a low stepped top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '9a8e74', trim: 'aea288', roof: '6c6456', base: '6c6456', glass: '1c1a17', door: '3a2f25' },
  mat: { wall: 'stone_sandstone', roof: 'stone_ashlar', base: 'stone_drywall' },
  masses: [
    { of: { rect: [0,-0.2,11.2,11.2,0] }, h: 1.1, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [0,-0.2,9.6,9.6,0] },
      y: 1.1,
      h: 0.9,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    { of: { rect: [0,-0.2,8.4,8.4,0] }, y: 2, h: 0.8, slot: 'base', face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: { rect: [0,-0.2,6.9,6.9,0] },
      y: 2.8,
      h: 2.3,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.2,5.1,5.1,0] },
      y: 5.1,
      h: 9.2,
      floors: 1,
      face: { n: 1, w: 0.35, h: 0.22, surround: 'flat', sillAt: 0.42 },
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,-0.2,6.5,6.5,0] },
      y: 14.3,
      h: 1.6,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.2,5.6,5.6,0] },
      y: 15.9,
      h: 1.5,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    { of: { rect: [0,-0.2,4.4,4.4,0] }, y: 17.4, h: 0.82, face: 'blank', base: false, roof: { type: 'flat' } }
  ],
  parts: [
    {
      t: 'turned',
      at: [-2.75,-2.95],
      layers: [[5.1,1.05],[5.7,1.05],[5.8,0.85],[13.3,0.78],[13.4,1],[14.3,1.05]],
      color: '9a8e74'
    },
    {
      t: 'turned',
      at: [2.75,-2.95],
      layers: [[5.1,1.05],[5.7,1.05],[5.8,0.85],[13.3,0.78],[13.4,1],[14.3,1.05]],
      color: '9a8e74'
    },
    {
      t: 'turned',
      at: [-2.75,2.55],
      layers: [[5.1,1.05],[5.7,1.05],[5.8,0.85],[13.3,0.78],[13.4,1],[14.3,1.05]],
      color: '9a8e74'
    },
    {
      t: 'turned',
      at: [2.75,2.55],
      layers: [[5.1,1.05],[5.7,1.05],[5.8,0.85],[13.3,0.78],[13.4,1],[14.3,1.05]],
      color: '9a8e74'
    },
    { t: 'door', mass: 3, edge: 0, w: 1.2, h: 2.2, head: 'flat' },
    { t: 'relief', mass: 4, edge: 0, w: 1.5, y: 5.6, h: 2, d: 0.2, color: '4f5a50' },
    { t: 'steps', at: [0,7.2], n: 7, w: 2.6, h: 2, out: 0.4 }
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

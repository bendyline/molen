// Rødven Stave Church: Rødven stave church by the Romsdalsfjord: dark tarred board walls under steep red-brown tile roofs, a small gabled west porch, a slender dark turret spire, and long timber shores propped against the sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'r_dven_stave_church',
  title: 'Rødven Stave Church',
  anchor: [7.493694,62.624194],
  heading: 81,
  description: 'Rødven stave church by the Romsdalsfjord: dark tarred board walls under steep red-brown tile roofs, a small gabled west porch, a slender dark turret spire, and long timber shores propped against the sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6f3d24', wall2: '5c321e', trim: '4e2b1a', roof: '9a4e38', base: '77736a', glass: '2c3238', door: '7a4a2a' },
  mat: { wall: 'wood_painted_lap', wall2: 'wood_vertical', roof: 'tile_flat', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [1.57,0.9,7.45,8.6,0] },
      h: 3.7,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.55, verge: 'board', gableColor: '55301d' }
    },
    {
      of: { rect: [1.57,-6,6.55,5.2,0] },
      h: 3.1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.5, verge: 'board', gableColor: '55301d' }
    },
    {
      of: { rect: [1.3,6.53,3.8,2.65,0] },
      y: 0.02,
      h: 2.4,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.35, verge: 'board', gableColor: '5c321e' }
    },
    {
      of: { rect: [-3.02,-5.2,2.65,3.4,0] },
      y: 0.02,
      h: 2.5,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [1.58,2.33,2.25,2.25,0] },
      y: 7.6,
      h: 2.7,
      floors: 1,
      face: 'blank',
      color: '3a261c',
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 1.5, over: 0.35, color: '2e2624' }
    }
  ],
  parts: [
    { t: 'turned', at: [1.57,2.32], color: '2e2624', layers: [[11,0.85],[12,0.62],[17.4,0.07]] },
    { t: 'finial', at: [1.57,2.32], y: 17.3, kind: 'cross', h: 0.9, color: '26201c' },
    {
      t: 'rods',
      color: '5e4636',
      lines: [
        [[5.3,3.1,-6.6],[9.2,0.15,-6.6],0.17],
        [[5.3,3.1,-3.6],[9.2,0.15,-3.6],0.17],
        [[5.3,3.1,-0.4],[9.2,0.15,-0.4],0.17],
        [[5.3,3.1,3.6],[9.2,0.15,3.6],0.17],
        [[-2.15,3.1,0.2],[-6.05,0.15,0.2],0.17],
        [[-2.15,3.1,3.4],[-6.05,0.15,3.4],0.17]
      ]
    },
    {
      t: 'boxes',
      at: [[9.2,0,-6.6,0.6,0.3,0.6,0],[9.2,0,-3.6,0.6,0.3,0.6,0],[9.2,0,-0.4,0.6,0.3,0.6,0],[9.2,0,3.6,0.6,0.3,0.6,0],[-6.05,0,0.2,0.6,0.3,0.6,0],[-6.05,0,3.4,0.6,0.3,0.6,0]],
      color: '77736a'
    },
    { t: 'door', mass: 2, edge: 0, w: 1.3, h: 2.1, color: '7a4a2a' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.3,
      w: 0.85,
      y: 1.4,
      h: 1.15,
      head: 'flat',
      lights: [3,4],
      frame: 'e4e0d4',
      surround: 'flat',
      trim: 'e4e0d4'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.68,
      w: 0.85,
      y: 1.4,
      h: 1.15,
      head: 'flat',
      lights: [3,4],
      frame: 'e4e0d4',
      surround: 'flat',
      trim: 'e4e0d4'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      u: 0.5,
      w: 0.85,
      y: 1.3,
      h: 1.15,
      head: 'flat',
      lights: [3,4],
      frame: 'e4e0d4',
      surround: 'flat',
      trim: 'e4e0d4'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.5,
      w: 0.85,
      y: 1.4,
      h: 1.15,
      head: 'flat',
      lights: [3,4],
      frame: 'e4e0d4',
      surround: 'flat',
      trim: 'e4e0d4'
    },
    {
      t: 'window',
      mass: 1,
      edge: 2,
      u: 0.5,
      w: 1,
      y: 1.3,
      h: 1.2,
      head: 'flat',
      lights: [3,4],
      frame: 'e4e0d4',
      surround: 'flat',
      trim: 'e4e0d4'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.3200000000000003,
      w: 0.6,
      y: 2.1,
      h: 0.7,
      head: 'flat',
      lights: [2,2],
      frame: 'e4e0d4',
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.12,
      w: 0.6,
      y: 2.1,
      h: 0.7,
      head: 'flat',
      lights: [2,2],
      frame: 'e4e0d4',
      surround: 'flat'
    },
    { t: 'relief', near: 2, mass: 4, edge: 0, w: 1.3, y: 0.7, h: 1.2, d: 0.05, color: '1c120c' },
    { t: 'relief', near: 2, mass: 4, edge: 1, w: 1.3, y: 0.7, h: 1.2, d: 0.05, color: '1c120c' },
    { t: 'relief', near: 2, mass: 4, edge: 2, w: 1.3, y: 0.7, h: 1.2, d: 0.05, color: '1c120c' },
    { t: 'relief', near: 2, mass: 4, edge: 3, w: 1.3, y: 0.7, h: 1.2, d: 0.05, color: '1c120c' }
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

// Peel Town Hall: Peel’s 1960s town hall: a cream upper floor with a long white window and slate gable roof on dark brick piers, beside a taller dark brick entrance bay with a flagpole.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'peel_town_hall',
  title: 'Peel Town Hall',
  anchor: [-4.69083073,54.22259432],
  heading: 0,
  description: 'Peel’s 1960s town hall: a cream upper floor with a long white window and slate gable roof on dark brick piers, beside a taller dark brick entrance bay with a flagpole.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e8dfb4', roof: '5a5f66', trim: 'eeeade', base: '5f5048', glass: '35424a', door: '2a2a2c', wall2: '6c5a50' },
  mat: { wall: 'stucco', roof: 'slate', wall2: 'brick' },
  masses: [
    {
      of: { rect: [-2.5,1,11,8.4,0] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-2.5,1.15,11,9,0] },
      y: 3,
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, over: 0.25, gableColor: 'e8dfb4' }
    },
    {
      of: { rect: [5.5,-0.1,5,11.4,0] },
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      base: false,
      roof: { type: 'gable', pitch: 18, dir: 90, over: 0.15 }
    },
    {
      of: { rect: [0,-4.2,8.2,2.9,0] },
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.2 },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 0,
      u: 0.52,
      y: 0.95,
      w: 8.4,
      h: 1.9,
      lights: [10,2],
      frame: 'f4f2ea',
      surround: 'flat',
      trim: 'eeeade'
    },
    { t: 'window', head: 'flat', mass: 0, edge: 0, u: 0.2, y: 0.8, w: 1.9, h: 1.9, lights: [4,3], frame: 'f4f2ea' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, u: 0.5, y: 0.8, w: 1.9, h: 1.9, lights: [4,3], frame: 'f4f2ea' },
    { t: 'window', head: 'flat', mass: 0, edge: 0, u: 0.8, y: 0.8, w: 1.9, h: 1.9, lights: [4,3], frame: 'f4f2ea' },
    { t: 'relief', mass: 0, edge: 0, u: 0.05, w: 0.6, y: 0, h: 3, d: 0.4, slot: 'wall2', color: '6c5a50' },
    { t: 'relief', mass: 0, edge: 0, u: 0.35, w: 0.6, y: 0, h: 3, d: 0.4, slot: 'wall2', color: '6c5a50' },
    { t: 'relief', mass: 0, edge: 0, u: 0.65, w: 0.6, y: 0, h: 3, d: 0.4, slot: 'wall2', color: '6c5a50' },
    { t: 'relief', mass: 0, edge: 0, u: 0.95, w: 0.6, y: 0, h: 3, d: 0.4, slot: 'wall2', color: '6c5a50' },
    { t: 'relief', mass: 2, edge: 0, u: 0.5, w: 4.2, y: 3, h: 1.3, d: 0.08, color: 'e8dfb4' },
    {
      t: 'window',
      head: 'flat',
      mass: 2,
      edge: 0,
      u: 0.5,
      y: 4.4,
      w: 4,
      h: 2.2,
      lights: [6,3],
      frame: 'f4f2ea',
      surround: 'flat',
      trim: 'eeeade'
    },
    { t: 'door', mass: 2, edge: 0, u: 0.5, w: 2.8, h: 2.5, lights: [4,1], color: '2a2a2c' },
    { t: 'rods', color: 'e8e8e4', lines: [[[3.2,5.5,6],[3.2,11.5,6],0.07]] },
    { t: 'sheet', color: 'a8343c', faces: [[[3.27,11.4,6],[4.6,11.1,6.1],[4.6,10.3,6.1],[3.27,10.6,6]]] }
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

// Cromwell Museum: The Cromwell Museum in Huntingdon, the old grammar school where Cromwell was a pupil: a small Norman stone hall whose gable front has a deep round doorway, an arcade of round arches, an oval window and a bellcote on the point.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cromwell_museum',
  title: 'Cromwell Museum',
  anchor: [-0.1845318,52.33086454],
  heading: -51.34,
  description: 'The Cromwell Museum in Huntingdon, the old grammar school where Cromwell was a pupil: a small Norman stone hall whose gable front has a deep round doorway, an arcade of round arches, an oval window and a bellcote on the point.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'c4b08c', trim: 'd8c8a6', roof: '8c5a44', base: '9c8a6c', glass: '333c42', door: '9a8668' },
  mat: { wall: 'stone_limestone', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.05,-0.2,11.9,8.4,0] },
      h: 7.2,
      floors: 1,
      face: { style: 'romanesque', bay: 3.6, w: 1.5, h: 0.42, sillAt: 0.42 },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 47, dir: 0, verge: 'coped', over: 0.25 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 3, y: 4.05, w: 7.6, h: 0.22, d: 0.2, slot: 'trim' },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 1.4000000000000004,
      y: 4.3,
      w: 0.8,
      h: 2.5,
      head: 'round',
      glass: 'a8957a',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.8000000000000003,
      y: 4.3,
      w: 1,
      h: 2.5,
      head: 'round',
      glass: '333c42',
      surround: 'arch'
    },
    { t: 'window', mass: 0, edge: 3, x: 4.2, y: 4.3, w: 0.8, h: 2.5, head: 'round', glass: 'a8957a', surround: 'arch' },
    { t: 'window', mass: 0, edge: 3, x: 5.6, y: 4.3, w: 1, h: 2.5, head: 'round', glass: '333c42', surround: 'arch' },
    { t: 'window', mass: 0, edge: 3, x: 7, y: 4.3, w: 0.8, h: 2.5, head: 'round', glass: 'a8957a', surround: 'arch' },
    { t: 'relief', mass: 0, edge: 3, x: 0.7000000000000002, y: 4.27, w: 0.18, h: 1.9, d: 0.24, slot: 'trim' },
    { t: 'relief', mass: 0, edge: 3, x: 2.1, y: 4.27, w: 0.18, h: 1.9, d: 0.24, slot: 'trim' },
    { t: 'relief', mass: 0, edge: 3, x: 3.5, y: 4.27, w: 0.18, h: 1.9, d: 0.24, slot: 'trim' },
    { t: 'relief', mass: 0, edge: 3, x: 4.9, y: 4.27, w: 0.18, h: 1.9, d: 0.24, slot: 'trim' },
    { t: 'relief', mass: 0, edge: 3, x: 6.300000000000001, y: 4.27, w: 0.18, h: 1.9, d: 0.24, slot: 'trim' },
    { t: 'relief', mass: 0, edge: 3, x: 7.7, y: 4.27, w: 0.18, h: 1.9, d: 0.24, slot: 'trim' },
    { t: 'door', mass: 0, edge: 3, x: 4.9, w: 3.4, h: 3.7, head: 'round', color: 'd8c8a6', surround: 'arch' },
    { t: 'window', mass: 0, edge: 3, x: 1.5, y: 1.3, w: 0.8, h: 1.4, head: 'round' },
    { t: 'rose', mass: 0, edge: 3, y: 8.3, r: 0.5, petals: 4 },
    { t: 'box', at: [-5.75,11.3,-0.2], size: [0.6,1.5,1.2], slot: 'wall' },
    { t: 'box', at: [-6.06,11.55,-0.2], size: [0.1,0.8,0.45], slot: 'glass' },
    { t: 'prism', of: { rect: [-5.75,-0.2,0.8,1.5,0] }, h: 0.9, y: 12.8, inset: 0.35, slot: 'trim' }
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

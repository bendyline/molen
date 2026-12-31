// Bailiffgate Museum: Local history museum in a former Roman Catholic church of the 1830s on Bailiffgate in Alnwick: a sandstone gable front with tall pointed windows between buttresses, set in the row of street houses.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bailiffgate_museum',
  title: 'Bailiffgate Museum',
  anchor: [-1.7091317,55.4162757],
  heading: -0.25489,
  description: 'Local history museum in a former Roman Catholic church of the 1830s on Bailiffgate in Alnwick: a sandstone gable front with tall pointed windows between buttresses, set in the row of street houses.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b8a789', wall2: 'ab9a7d', roof: '5b6066', trim: 'cabb9d', base: '9c8d73', glass: '35424a', door: '5a3d2b' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[-6.2,13.7],[7.2,13.7],[7.15,-9.7],[5.75,-9.7],[5.7,-13.9],[-6.2,-14]] },
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1, h: 0.5, sillAt: 0.34 },
      faces: { "0": 'blank', "4": 'blank' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 40, over: 0.1, verge: 'none', maxGable: 18 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      w: 13.7,
      y: 7.8,
      h: 6.7,
      thick: 0.7,
      out: 0.16,
      finial: 'cross',
      finialH: 1.4,
      shape: [[0,1],[0.05,1],[0.92,0.16],[1,0.16],[1,0]]
    },
    { t: 'buttresses', mass: 0, edge: 0, n: 3, w: 0.85, d: 1, h: 8.6, edge0: 0.5, pinnacle: 2.6 },
    { t: 'window', mass: 0, edge: 0, y: 4.6, w: 1.35, h: 6, d: 0.12, head: 'pointed', lights: [2,6] },
    { t: 'window', mass: 0, edge: 0, x: 4.95, y: 4.6, w: 1.15, h: 4.9, d: 0.12, head: 'pointed', lights: [2,5] },
    { t: 'window', mass: 0, edge: 0, x: 8.45, y: 4.6, w: 1.15, h: 4.9, d: 0.12, head: 'pointed', lights: [2,5] },
    { t: 'window', mass: 0, edge: 0, x: 2.1000000000000005, y: 3, w: 1.1, h: 4, d: 0.1, head: 'pointed', lights: [2,4] },
    { t: 'window', mass: 0, edge: 0, x: 11.3, y: 3, w: 1.1, h: 4, d: 0.1, head: 'pointed', lights: [2,4] },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 3,
      h: 2.9,
      d: 0.55,
      rise: 1.4,
      doorW: 1.6,
      doorH: 2.6,
      head: 'pointed',
      slot: 'wall'
    },
    { t: 'bands', mass: 0, ys: [2.6], h: 0.2, out: 0.1, color: 'cabb9d' }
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

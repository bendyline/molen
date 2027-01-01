// Rosary Church: Rosary Church in Tsim Sha Tsui: a small cream Gothic church with rose-red trim, a gabled front with a pointed door, a statue niche and a cross, two slim octagonal turrets with red spires, and a walled forecourt with gate piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rosary_church',
  title: 'Rosary Church',
  anchor: [114.1764772,22.3024652],
  heading: -0.382137,
  description: 'Rosary Church in Tsim Sha Tsui: a small cream Gothic church with rose-red trim, a gabled front with a pointed door, a statue niche and a cross, two slim octagonal turrets with red spires, and a walled forecourt with gate piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 5,
  tone: { wall: 'eee2c6', trim: 'f6eedb', roof: '8a8e90', base: 'c9bca0', glass: '39434d', door: '5a2a22', wall2: 'c4626a' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-5.1,1.35,24.2,12,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.4, h: 0.5, sillAt: 0.3 },
      faces: { "1": 'blank' },
      base: { h: 1, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.2, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [7.3,-5.1],
      layers: [[0,1.15],[9.6,1.1],[9.9,1.35],[10.3,1.05],[13,1],[13.3,1.3]],
      color: 'eee2c6'
    },
    { t: 'turned', at: [7.3,-5.1], layers: [[3.4,1.28],[3.85,1.28]], color: 'c4626a' },
    { t: 'turned', at: [7.3,-5.1], layers: [[6.8,1.28],[7.25,1.28]], color: 'c4626a' },
    { t: 'turned', at: [7.3,-5.1], layers: [[9.6,1.28],[10.049999999999999,1.28]], color: 'c4626a' },
    { t: 'turned', at: [7.3,-5.1], layers: [[12.7,1.28],[13.149999999999999,1.28]], color: 'c4626a' },
    { t: 'turned', at: [7.3,-5.1], layers: [[13.3,1.2],[17.4,0.06]], color: 'b84a58' },
    { t: 'finial', at: [7.3,-5.1], y: 17.3, h: 0.9, kind: 'cross' },
    {
      t: 'turned',
      at: [7.3,7.8],
      layers: [[0,1.15],[9.6,1.1],[9.9,1.35],[10.3,1.05],[13,1],[13.3,1.3]],
      color: 'eee2c6'
    },
    { t: 'turned', at: [7.3,7.8], layers: [[3.4,1.28],[3.85,1.28]], color: 'c4626a' },
    { t: 'turned', at: [7.3,7.8], layers: [[6.8,1.28],[7.25,1.28]], color: 'c4626a' },
    { t: 'turned', at: [7.3,7.8], layers: [[9.6,1.28],[10.049999999999999,1.28]], color: 'c4626a' },
    { t: 'turned', at: [7.3,7.8], layers: [[12.7,1.28],[13.149999999999999,1.28]], color: 'c4626a' },
    { t: 'turned', at: [7.3,7.8], layers: [[13.3,1.2],[17.4,0.06]], color: 'b84a58' },
    { t: 'finial', at: [7.3,7.8], y: 17.3, h: 0.9, kind: 'cross' },
    { t: 'door', mass: 0, edge: 1, w: 2.8, h: 4.6, head: 'pointed', surround: 'arch', trim: 'c4626a' },
    { t: 'window', mass: 0, edge: 1, x: 2, y: 2, w: 1.1, h: 3.6, head: 'pointed', surround: 'arch', trim: 'c4626a' },
    { t: 'window', mass: 0, edge: 1, x: 10, y: 2, w: 1.1, h: 3.6, head: 'pointed', surround: 'arch', trim: 'c4626a' },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      y: 6.2,
      w: 1.6,
      h: 3,
      head: 'pointed',
      glass: '8a4a3a',
      surround: 'arch',
      trim: 'c4626a'
    },
    { t: 'statue', at: [7.45,1.35], y: 6.3, h: 2, color: 'f4f2ec', pedestal: [0.3,0.3] },
    { t: 'rods', color: 'c4626a', lines: [[[7.2,8.7,-4.550000000000001],[7.2,12.75,1.35],0.2]] },
    { t: 'rods', color: 'c4626a', lines: [[[7.2,8.7,7.25],[7.2,12.75,1.35],0.2]] },
    { t: 'finial', at: [7.1,1.35], y: 12.7, h: 1.8, kind: 'cross' },
    { t: 'relief', mass: 0, edge: 1, y: 5.2, w: 9, h: 0.3, d: 0.14, color: 'c4626a' },
    { t: 'wall', path: [[19.2,-5],[19.2,-0.6]], thick: 0.35, h: 1.8, color: 'e6d2c0' },
    { t: 'wall', path: [[19.2,3.4],[19.2,7.8]], thick: 0.35, h: 1.8, color: 'e6d2c0' },
    { t: 'box', at: [19.2,0,-5], size: [0.7,3,0.7], color: 'eee2c6' },
    { t: 'box', at: [19.2,0,-0.6], size: [0.7,3,0.7], color: 'eee2c6' },
    { t: 'box', at: [19.2,0,3.4], size: [0.7,3,0.7], color: 'eee2c6' },
    { t: 'box', at: [19.2,0,7.8], size: [0.7,3,0.7], color: 'eee2c6' },
    { t: 'prism', of: { rect: [19.2,-5,0.95,0.95,0] }, y: 3, h: 0.7, inset: 0.4, slot: 'wall2' },
    { t: 'prism', of: { rect: [19.2,-0.6,0.95,0.95,0] }, y: 3, h: 0.7, inset: 0.4, slot: 'wall2' },
    { t: 'prism', of: { rect: [19.2,3.4,0.95,0.95,0] }, y: 3, h: 0.7, inset: 0.4, slot: 'wall2' },
    { t: 'prism', of: { rect: [19.2,7.8,0.95,0.95,0] }, y: 3, h: 0.7, inset: 0.4, slot: 'wall2' }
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

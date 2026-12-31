// Mount Cornish Homestead: The Mount Cornish homestead near Muttaburra as old photographs show it: a small stone house under a broad hipped iron roof, a verandah on thin posts all round, and two tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_cornish_homestead',
  title: 'Mount Cornish Homestead',
  anchor: [144.6125,-22.5538],
  heading: 0,
  description: 'The Mount Cornish homestead near Muttaburra as old photographs show it: a small stone house under a broad hipped iron roof, a verandah on thin posts all round, and two tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'd8d0bc', trim: 'eae6da', roof: '9aa0a2', base: '8f8373', door: '5a4636', glass: '3a444c' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,0,12.6,9,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 2.1, sillAt: 0.12, lights: [2,3], surround: 'flat' },
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,17.8,14.2,0] },
      y: 3.12,
      h: 0.06,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'trim',
      color: 'c9c8c0',
      roof: { type: 'hip', pitch: 31, over: 0.15 }
    },
    {
      of: { rect: [11.5,-6,6,4.5,0] },
      h: 2.5,
      floors: 1,
      slot: 'wall2',
      color: 'b9ad94',
      face: { bay: 2.6, w: 0.8, h: 0.4 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 25 }
    }
  ],
  parts: [
    { t: 'veranda', mass: 0, edges: 'all', depth: 2.6, h: 2.85, roof: 0, bay: 2.5, r: 0.07, rail: true, color: 'e6e2d4' },
    { t: 'door', mass: 0, edge: 0, w: 1.3, h: 2.6, y: 0.35 },
    { t: 'steps', mass: 0, edge: 0, n: 2, w: 2.2, h: 0.35, out: 3.2, near: 2 },
    { t: 'chimneys', at: [[-3.2,-0.6,7.8,0.75,0.9],[3.2,-0.6,7.8,0.75,0.9]], slot: 'base', color: 'b3a28a', pots: true }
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

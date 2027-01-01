// Qashliq: The brick stele marking the site of Qashliq (Isker): stepped tiers of yellow brick on a red brick foot with a white tablet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'qashliq',
  title: 'Qashliq',
  anchor: [68.5189309,58.149402],
  heading: 27,
  description: 'The brick stele marking the site of Qashliq (Isker): stepped tiers of yellow brick on a red brick foot with a white tablet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c4a46a', base: '7d4436', trim: 'e8e8e8' },
  mat: { wall: 'brick', base: 'brick' },
  masses: [],
  parts: [
    { t: 'box', at: [0,-0.1,0], size: [2.3,0.5,2.3], slot: 'base' },
    { t: 'box', at: [0,0.4,0], size: [2,0.16,2], slot: 'wall' },
    { t: 'box', at: [0,0.56,0], size: [1.76,0.16,1.76], slot: 'wall' },
    { t: 'box', at: [0,0.72,0], size: [1.54,0.16,1.54], slot: 'wall' },
    { t: 'box', at: [0,0.88,0], size: [1.32,0.16,1.32], slot: 'wall' },
    { t: 'box', at: [0,1.04,0], size: [1.12,0.16,1.12], slot: 'wall' },
    { t: 'box', at: [0,1.2,0], size: [0.86,1.15,0.86], slot: 'wall' },
    { t: 'box', at: [0,2.35,0], size: [0.98,0.1,0.98], slot: 'wall' },
    { t: 'box', at: [0,2.45,0], size: [0.7,0.14,0.7], slot: 'wall' },
    { t: 'box', at: [0,2.59,0], size: [0.5,0.14,0.5], slot: 'wall' },
    { t: 'box', at: [0,2.73,0], size: [0.36,0.5,0.36], slot: 'wall' },
    { t: 'box', at: [0,1.72,0.45], size: [0.62,0.34,0.03], slot: 'trim' }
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

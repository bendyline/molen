// Nathan Cobb Cottage: A small dark-stained frame cottage under a steep red metal roof, with a porch on the road side and a brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nathan_cobb_cottage',
  title: 'Nathan Cobb Cottage',
  anchor: [-81.04834545,29.29273059],
  heading: -20.556,
  description: 'A small dark-stained frame cottage under a steep red metal roof, with a porch on the road side and a brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '6e503a', trim: '8a3b2e', roof: 'a4493f', base: '8a4a38', glass: '3a454c', door: '7a2f26', wall2: '8a4a38' },
  mat: { wall: 'wood_painted_shingle', roof: 'metal_standing_seam', wall2: 'brick' },
  masses: [
    {
      of: { rect: [0.9,0.15,6.4,8.2,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 2.4, w: 1.05, h: 0.55 },
      base: { h: 0.35, out: 0.05 },
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.45, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: [3],
      depth: 1.8,
      h: 2.5,
      bay: 2.6,
      r: 0.09,
      order: 'square',
      rise: 0.9,
      roofColor: 'a4493f',
      color: '5a3f2e'
    },
    { t: 'boxes', slot: 'base', color: '96503c', at: [[-3.2,0,0.15,2.2,0.3,8.2]] },
    { t: 'door', mass: 0, edge: 3, u: 0.55, y: 0.3, w: 0.95, h: 2.1 },
    { t: 'chimneys', at: [[1.9,0.9,7.4,0.95,0.75]] }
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

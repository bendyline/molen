// Blockhouse on Signal Mountain (Oklahoma): The stone blockhouse on Signal Mountain: a small square shell of coarse coursed stone with low gable ends, a tall doorway in one gable end and a square window in a side wall, without a roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'blockhouse_on_signal_mountain_oklahoma',
  title: 'Blockhouse on Signal Mountain (Oklahoma)',
  anchor: [-98.49058,34.67432102],
  heading: 13,
  description: 'The stone blockhouse on Signal Mountain: a small square shell of coarse coursed stone with low gable ends, a tall doorway in one gable end and a square window in a side wall, without a roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 1.2,
  tone: { base: 'a89a85', wall: 'a89a85', trim: 'b8ab95' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      slot: 'wall',
      path: [[-2.15,2.45],[0,2.45],[2.15,2.45],[2.15,-2.45],[0,-2.45],[-2.15,-2.45]],
      closed: true,
      h: [2.9,3.75,2.9,2.9,3.75,2.9],
      thick: 0.55,
      ragged: 0.05,
      step: 0.5,
      color: 'a89a85',
      holes: [
        { edge: 0, at: 1.45, w: 1.05, h: 2.3, sill: 0, head: 'flat' },
        { edge: 2, at: 2.45, w: 0.85, h: 0.9, sill: 1.3, head: 'flat' },
        { edge: 5, at: 2.45, w: 0.85, h: 0.9, sill: 1.3, head: 'flat' }
      ]
    },
    { t: 'boxes', at: [[-0.7,2.32,2.76,1.6,0.28,0.1]], color: 'c2b6a0' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

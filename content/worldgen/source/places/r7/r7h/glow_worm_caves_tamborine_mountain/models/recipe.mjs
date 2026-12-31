// Glow-Worm Caves Tamborine Mountain: The man made glow worm cave at Cedar Creek: a dark walk-through portal in an earth brown mound between stepped stone retaining walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glow_worm_caves_tamborine_mountain',
  title: 'Glow-Worm Caves Tamborine Mountain',
  anchor: [153.18962148,-27.9363633],
  heading: -6,
  description: 'The man made glow worm cave at Cedar Creek: a dark walk-through portal in an earth brown mound between stepped stone retaining walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '73583e', wall: '485739' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '485739',
      toward: [0,1],
      w: 1.9,
      h: 2.4,
      wide: 9,
      high: 4,
      arch: 3,
      stain: '594938',
      ledges: 0.6,
      seed: 19
    },
    {
      t: 'boxes',
      at: [[-2.6,0,1.3,2.6,1.3,0.5],[2.6,0,1.3,2.6,1.3,0.5],[-3.4,0,2.1,2.2,0.7,0.5],[3.4,0,2.1,2.2,0.7,0.5]],
      color: '8d8372'
    }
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

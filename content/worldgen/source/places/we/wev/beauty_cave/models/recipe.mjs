// Beauty Cave: Beauty Cave on Lamay Island: a very narrow cleft between fluted, pitted walls of raised coral limestone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beauty_cave',
  title: 'Beauty Cave',
  anchor: [120.37287229,22.35301476],
  heading: 143,
  description: 'Beauty Cave on Lamay Island: a very narrow cleft between fluted, pitted walls of raised coral limestone.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '998f7f', wall: '536028' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '536028',
      toward: [-0.08,1],
      w: 1.7,
      h: 3.4,
      wide: 11,
      high: 5,
      arch: 1.5,
      rough: 1.4,
      stain: '71695c',
      ledges: 0.4,
      seed: 28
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

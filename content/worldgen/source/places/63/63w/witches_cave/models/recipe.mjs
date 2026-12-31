// Witches' Cave: Caverna de las Brujas: a very low, wide black slot under a nearly flat lip, in a pale bare limestone slope.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'witches_cave',
  title: 'Witches\' Cave',
  anchor: [-69.82041069,-35.8006903],
  heading: -28,
  description: 'Caverna de las Brujas: a very low, wide black slot under a nearly flat lip, in a pale bare limestone slope.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'b9ab98', wall: '9c9777' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '9c9777',
      toward: [0.1,1],
      w: 4.8,
      h: 1.63,
      wide: 17,
      high: 4.2,
      arch: 3,
      stain: '8a796a',
      ledges: 0.25,
      seed: 5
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

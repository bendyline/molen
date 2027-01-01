// Prince Charlie's Cave: Prince Charlie's Cave at Borrodale: a fissure of a person's height between dark broken angular rocks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'prince_charlie_s_cave',
  title: 'Prince Charlie\'s Cave',
  anchor: [-5.79323949,56.89348729],
  heading: -65,
  description: 'Prince Charlie\'s Cave at Borrodale: a fissure of a person\'s height between dark broken angular rocks.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '64635b', wall: '536034' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '536034',
      toward: [0.05,1],
      w: 1.6,
      h: 1.9,
      wide: 8,
      high: 3.2,
      arch: 1.5,
      rough: 1.5,
      stain: '444039',
      ledges: 0.45,
      seed: 17
    },
    { t: 'rock', at: [-1.7,1.2], w: 1.2, d: 0.96, h: 0.7, shape: 'boulder', color: '5b5a52', seed: 2 },
    { t: 'rock', at: [1.6,1.5], w: 1, d: 0.8, h: 0.5, shape: 'boulder', color: '66655d', seed: 4 }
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

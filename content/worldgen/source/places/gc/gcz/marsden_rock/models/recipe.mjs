// Marsden Rock: Marsden Rock: a broad flat-topped stack of tan bedded limestone about 27 m high with a dark tide band.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'marsden_rock',
  title: 'Marsden Rock',
  anchor: [-1.37530908,54.97745508],
  heading: 0,
  description: 'Marsden Rock: a broad flat-topped stack of tan bedded limestone about 27 m high with a dark tide band.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  mat: { base: 'stone_limestone_raw' },
  tone: { base: 'b7a079' },
  masses: [],
  parts: [
    {
      t: 'crag',
      at: [0,0],
      w: 46,
      d: 42,
      h: 27.4,
      shape: [0.9,0.86,0.92,0.98,1,1,0.98,0.9],
      stain: '8a7350',
      cap: '7d7b52',
      capFrom: 0.93,
      tide: 5,
      tideColor: '5b523f',
      beds: 1.3,
      bed: 2.6,
      ribs: 0.9,
      rough: 0.95,
      seed: 5
    }
  ],
  bury: 9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

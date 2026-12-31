// Haystack Rock: Haystack Rock at Cannon Beach: a steep dark basalt sea stack about 72 m high, ribbed, with a green cap, and smaller rocks beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'haystack_rock',
  title: 'Haystack Rock',
  anchor: [-123.968056,45.884444],
  heading: 0,
  description: 'Haystack Rock at Cannon Beach: a steep dark basalt sea stack about 72 m high, ribbed, with a green cap, and smaller rocks beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  mat: { base: 'stone_basalt_raw' },
  tone: { base: '6e6459' },
  masses: [],
  parts: [
    {
      t: 'crag',
      at: [0,0],
      w: 98,
      d: 80,
      h: 72,
      shape: [1.06,1,0.93,0.85,0.75,0.6,0.4,0.12],
      stain: '4d463e',
      cap: '6f7a4a',
      capFrom: 0.55,
      tide: 7,
      seed: 4,
      ribs: 1.4
    },
    { t: 'crag', at: [-59,8], w: 24, d: 19, h: 15, shape: 'dome', stain: '4d463e', tide: 6, seed: 9, detail: 0.18 },
    { t: 'crag', at: [-72,-8], w: 15, d: 12, h: 7, shape: 'dome', stain: '4d463e', tide: 6, seed: 10, detail: 0.12 },
    { t: 'crag', at: [56,-14], w: 17, d: 14, h: 9, shape: 'dome', stain: '4d463e', tide: 6, seed: 12, detail: 0.12 }
  ],
  bury: 7
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

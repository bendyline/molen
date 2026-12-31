// Bogenfels: Bogenfels: a crooked rock arch about 55 m high, a thick ramp from the land and a thin dark leg in the sea.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bogenfels',
  title: 'Bogenfels',
  anchor: [15.391952,-27.460855],
  heading: 90,
  description: 'Bogenfels: a crooked rock arch about 55 m high, a thick ramp from the land and a thin dark leg in the sea.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  mat: { base: 'stone_limestone_raw' },
  tone: { base: '8f7c69' },
  masses: [],
  parts: [
    {
      t: 'rockarch',
      path: [[-46,-7,2,17],[-37,9,1,14.5],[-24,28,0,12],[-8,43,-1,10.5],[7,46,-1,9],[17,33,0,7.5],[24,16,1,7],[31,2,1,8.5],[34,-8,2,11]],
      flat: 0.8,
      rough: 1.5,
      bend: 0.2,
      stain: '4d4138',
      tide: 4,
      seed: 3
    },
    { t: 'crag', at: [-50,4], w: 34, d: 26, h: 16, shape: 'dome', stain: '6a5a4c', seed: 8, detail: 0.3 },
    { t: 'crag', at: [35,3], w: 18, d: 15, h: 8, shape: 'dome', stain: '5a4c41', tide: 4, seed: 9, detail: 0.15 }
  ],
  bury: 6
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Pompeys Pillar National Monument: Pompeys Pillar: a buff sandstone butte with level ledges and sheer sides, and a long talus slope at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pompeys_pillar_national_monument',
  title: 'Pompeys Pillar National Monument',
  anchor: [-108.00532333333332,45.99534977777778],
  heading: 0,
  description: 'Pompeys Pillar: a buff sandstone butte with level ledges and sheer sides, and a long talus slope at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  mat: { base: 'stone_sandstone_raw' },
  tone: { base: 'c39a6b' },
  masses: [],
  parts: [
    {
      t: 'crag',
      at: [-14,-2],
      w: 112,
      d: 78,
      h: 45.7,
      shape: [1.1,1,0.95,0.93,0.92,0.91,0.88,0.74],
      stain: '9a714c',
      cap: '8d8a5c',
      capFrom: 0.82,
      beds: 2.2,
      bed: 4.5,
      ribs: 1.1,
      rough: 0.85,
      seed: 6
    },
    {
      t: 'crag',
      at: [48,8],
      w: 70,
      d: 62,
      h: 19,
      shape: [1.1,0.95,0.8,0.66,0.52,0.38,0.24,0.1],
      color: 'b69365',
      stain: '94805a',
      cap: '8d8a5c',
      capFrom: 0.2,
      capSlope: 0.2,
      rough: 0.45,
      beds: 0.3,
      seed: 7,
      detail: 0.35
    }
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

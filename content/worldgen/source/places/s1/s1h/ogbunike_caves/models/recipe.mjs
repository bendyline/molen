// Ogbunike Caves: Ogbunike Caves: two openings below a broad rugged sandstone overhang on a sand floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ogbunike_caves',
  title: 'Ogbunike Caves',
  anchor: [6.90607,6.18587],
  heading: -152,
  description: 'Ogbunike Caves: two openings below a broad rugged sandstone overhang on a sand floor.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_sandstone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'aaa08a', wall: '535437' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '535437',
      toward: [-0.24,0.97],
      w: 3.4,
      h: 2.9,
      wide: 17,
      high: 6,
      arch: 1.8,
      stain: '676053',
      ledges: 0.4,
      seed: 20
    },
    {
      t: 'cave',
      at: [-7.5,0.4],
      toward: [-0.24,0.97],
      w: 2.4,
      h: 2,
      wide: 9,
      high: 4.6,
      arch: 2,
      color: 'aaa08a',
      stain: '676053',
      cap: '535437',
      seed: 33,
      detail: 0.4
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

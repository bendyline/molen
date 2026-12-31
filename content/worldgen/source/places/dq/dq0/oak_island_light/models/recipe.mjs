// Oak Island Light: Oak Island Light at Caswell Beach, North Carolina: a very tall straight concrete cylinder coloured in thirds, grey below, white in the middle and charcoal on top, with a small dark gallery and lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oak_island_light',
  title: 'Oak Island Light',
  anchor: [-78.0349318,33.8928156],
  heading: 26.565,
  description: 'Oak Island Light at Caswell Beach, North Carolina: a very tall straight concrete cylinder coloured in thirds, grey below, white in the middle and charcoal on top, with a small dark gallery and lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9b9a94', trim: '2c2f33', roof: '2c2f33', base: '8d8a84', glass: '39464e', door: '3a3d40' },
  mat: { wall: 'concrete_plain', trim: 'metal_painted', base: 'concrete_plain' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 42.5,
      r: 2.75,
      top: 2.65,
      color: 'a19f98',
      marks: [[14.2,28.4,"ecebe5"],[28.4,42.5,"36383c"]],
      door: { deg: 0, w: 1, h: 2.1 },
      windows: { n: 4, deg: 0, from: 7, to: 37, w: 0.4, h: 0.6, frame: false },
      gallery: { out: 0.55, style: 'plain', color: '2c2f33' },
      lantern: { r: 1.75, h: 2, sill: 0.6, n: 12, color: '2c2f33', roof: '2c2f33', top: 'saucer', rise: 0.55 }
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

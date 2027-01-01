// Elands Bay Cave: Elands Bay Cave: a deep overhang in pinkish sandstone, open to the Atlantic, with a shelf of broken rocks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'elands_bay_cave',
  title: 'Elands Bay Cave',
  anchor: [18.31794444,-32.31763889],
  heading: 100,
  description: 'Elands Bay Cave: a deep overhang in pinkish sandstone, open to the Atlantic, with a shelf of broken rocks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.8,
    z: -32.3,
    step: 6,
    nx: 8,
    h: [31.9,32.7,32.5,30.5,28.4,26,23.4,20.5,27.6,28.4,28.7,26.4,24,21.3,18.1,14.8,23.4,24.1,24.9,22.4,19.4,16.2,12.2,8.2,17.9,18.2,18.6,16.1,13,9.7,5.5,1.2,10.7,11.1,11.6,9.8,6.5,3.2,-1.1,-5.7,3.4,4,4.6,3.4,0.3,-2.6,-6.4,-10.5,-4.3,-3.7,-3.1,-3.3,-5.9,-8.2,-11.3,-15.3,-12.8,-11.6,-10.9,-10.3,-12.2,-13.9,-16.2,-19.7]
  }
};

const design = {
  mat: { base: 'stone_sandstone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'bb9992', wall: '86745c' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '86745c',
      toward: [0.26,0.96],
      w: 12,
      h: 6.9,
      wide: 30,
      high: 12.5,
      arch: 2.6,
      skew: 0.3,
      stain: '97776e',
      ledges: 0.12,
      seed: 18
    },
    { t: 'rock', at: [-4.6,2.4], w: 2.8, d: 2.2399999999999998, h: 1.5, shape: 'boulder', color: 'b08f87', seed: 2 },
    { t: 'rock', at: [-2.2,3.4], w: 1.8, d: 1.4400000000000002, h: 1, shape: 'boulder', color: 'a98a80', seed: 5 }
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

// Kitum Cave: Kitum Cave on Mount Elgon: a long low recess under a dark volcanic ledge with broken blocks and green growth above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kitum_cave',
  title: 'Kitum Cave',
  anchor: [34.75596,1.029763],
  heading: -104,
  description: 'Kitum Cave on Mount Elgon: a long low recess under a dark volcanic ledge with broken blocks and green growth above.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -11.3,
    z: -26.9,
    step: 6,
    nx: 8,
    h: [-1.4,-0.2,1.1,2.9,5.3,7.7,10.2,12.5,-1.9,-0.8,0.3,2.2,4.6,7.1,9.5,12.1,-2.3,-1.2,-0.1,2.2,4.5,6.8,9.2,11.7,-2.6,-1.5,-0.2,2.2,4.6,7,9.5,12,-2.5,-1.7,-0.2,2.3,4.8,7.3,9.8,12.3,-1.8,-0.9,0.8,3,5.2,7.6,10.1,12.6,-1,0,1.8,3.8,5.9,8.1,10.4,12.8,-0.2,1,2.7,4.5,6.4,8.5,10.6,12.8,0.6,2,3.6,5.3,7,8.7,10.7,12.7,1.5,3,4.5,6.1,7.6,9.1,10.8,12.5,2.5,3.9,5.4,6.9,8.1,9.4,10.7,12.1]
  }
};

const design = {
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '716451', wall: '445528' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '445528',
      toward: [-0.95,-0.3],
      w: 22,
      h: 4.2,
      wide: 48,
      high: 10.5,
      arch: 3.6,
      stain: '96866b',
      ledges: 0.65,
      seed: 21
    },
    { t: 'rock', at: [-3.2,-7], w: 3, d: 2.4000000000000004, h: 1.6, shape: 'boulder', color: '6b5f4e', seed: 2 },
    { t: 'rock', at: [-2.6,3], w: 2.2, d: 1.7600000000000002, h: 1.2, shape: 'boulder', color: '6b5f4e', seed: 3 },
    { t: 'rock', at: [-4.4,-1], w: 1.8, d: 1.4400000000000002, h: 1, shape: 'boulder', color: '78694f', seed: 6 }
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

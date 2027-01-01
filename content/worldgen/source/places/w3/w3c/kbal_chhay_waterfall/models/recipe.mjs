// Kbal Chhay Waterfall: Kbal Chhay: a low, wide fall over layered red-brown sandstone into a brown pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kbal_chhay_waterfall',
  title: 'Kbal Chhay Waterfall',
  anchor: [103.609,10.674833333333],
  heading: 0,
  description: 'Kbal Chhay: a low, wide fall over layered red-brown sandstone into a brown pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -48.7,
    z: -55,
    step: 6,
    nx: 18,
    h: [3.7,3.4,3.1,2.8,2.4,2.1,1.9,1.6,1.4,1.4,1.3,1.2,1,0.9,0.8,1,1.3,1.5,3.7,3.4,3.1,2.8,2.4,2.1,1.7,1.4,1.2,1.2,1.2,1.1,0.8,0.5,0.3,0.5,0.8,1.1,3.7,3.4,3.1,2.8,2.4,2.1,1.7,1.4,1.2,1,0.9,0.8,0.5,0.1,-0.1,0.1,0.3,0.4,3.7,3.4,3.1,2.8,2.4,2.1,1.7,1.4,1.1,0.9,0.7,0.5,0.1,-0.2,-0.4,-0.4,-0.3,-0.2,3.7,3.4,3.1,2.8,2.4,2.1,1.7,1.4,1.1,0.8,0.5,0.2,-0.2,-0.5,-0.8,-0.8,-0.8,-0.8,3.7,3.4,3.1,2.8,2.4,2,1.6,1.2,0.8,0.5,0.1,-0.2,-0.5,-0.8,-1.1,-1.2,-1.3,-1.5,3.7,3.4,3.1,2.8,2.4,2,1.4,0.9,0.5,0.1,-0.2,-0.5,-0.8,-1.1,-1.4,-1.6,-1.9,-2.1,3.7,3.4,3.1,2.8,2.4,1.9,1.3,0.7,0.2,-0.2,-0.5,-0.8,-1.1,-1.4,-1.7,-2.1,-2.4,-2.7,3.6,3.4,3.1,2.8,2.4,1.9,1.3,0.7,0.1,-0.3,-0.7,-1.1,-1.4,-1.8,-2.1,-2.3,-2.5,-2.8,3.5,3.4,3.1,2.8,2.4,1.9,1.3,0.7,0.1,-0.4,-1,-1.4,-1.8,-2.1,-2.4,-2.5,-2.6,-2.8,3.4,3.3,3.1,2.8,2.4,1.9,1.3,0.7,0,-0.6,-1.2,-1.7,-2.1,-2.4,-2.7,-2.7,-2.7,-2.8,3.1,3.1,3,2.8,2.6,2.2,1.7,1.1,0.5,-0.1,-0.7,-1.3,-1.7,-2.1,-2.5,-2.6,-2.7,-2.8,2.7,2.7,2.8,2.8,2.9,2.6,2.2,1.7,1.2,0.5,-0.1,-0.7,-1.2,-1.7,-2.2,-2.4,-2.6,-2.8,2.4,2.4,2.6,2.8,3.1,3,2.7,2.3,1.8,1.2,0.5,-0.1,-0.7,-1.3,-1.9,-2.2,-2.5,-2.8]
  }
};

const design = {
  tone: { base: '7d5b45', wall: '495134', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '495134',
      detail: 2.6,
      t: 'falls',
      top: [-28,-29],
      foot: [33,-4],
      w: 20,
      wide: 46,
      spread: 1.2,
      batter: 0.6,
      pool: 13,
      poolColor: '8a6440'
    },
    { t: 'rock', at: [40.5,-18.7], w: 1.2, d: 0.9, h: 0.5, deg: 95, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [25,13.9], w: 2, d: 1.5, h: 0.9, deg: 165, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [39.4,-16.9], w: 2.8, d: 2, h: 1.3, deg: 176, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [38.6,17.7], w: 1.7, d: 1.3, h: 0.8, deg: 115, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [46.9,-13.2], w: 1.5, d: 1.1, h: 0.7, deg: 140, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [39.3,14.7], w: 2.1, d: 1.6, h: 1, deg: 100, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [46.6,-15.8], w: 1.3, d: 1, h: 0.6, deg: 98, shape: 'boulder', seed: 7, near: 1 }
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

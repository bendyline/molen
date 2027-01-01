// Falls of Shin: Falls of Shin: a short, strong drop in the River Shin, known for its leaping salmon.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'falls_of_shin',
  title: 'Falls of Shin',
  anchor: [-4.407249,57.960499],
  heading: 0,
  description: 'Falls of Shin: a short, strong drop in the River Shin, known for its leaping salmon.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18,
    z: -36.6,
    step: 6,
    nx: 12,
    h: [1.4,0.8,0.2,-0.3,-1,-1.6,-2.2,-2.7,-3.3,-3.2,-3,-2,1.4,0.9,0.3,-0.3,-1,-1.6,-2.2,-2.8,-3.4,-3.3,-3.1,-2.1,1.5,1,0.4,-0.2,-0.9,-1.6,-2.2,-2.8,-3.4,-3.4,-3.2,-2.2,1.6,1.1,0.5,-0.2,-0.9,-1.6,-2.2,-2.8,-3.4,-3.4,-3.2,-2.3,1.8,1.2,0.5,-0.2,-0.8,-1.5,-2.2,-2.8,-3.4,-3.4,-3.2,-2.3,2,1.3,0.6,-0.1,-0.8,-1.4,-2.2,-2.8,-3.4,-3.4,-3.3,-2.4,2.2,1.4,0.7,0,-0.7,-1.4,-2.2,-2.8,-3.4,-3.5,-3.4,-2.5,2.3,1.6,0.9,0.2,-0.6,-1.4,-2.1,-2.7,-3.3,-3.5,-3.4,-2.5,2.5,1.8,1.1,0.3,-0.5,-1.3,-2,-2.7,-3.3,-3.5,-3.4,-2.6,2.7,2,1.2,0.4,-0.4,-1.2,-1.9,-2.6,-3.3,-3.5,-3.4,-2.7]
  }
};

const design = {
  tone: { base: '4c4841', wall: '3e4b37', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '3e4b37',
      detail: 2.6,
      t: 'falls',
      top: [-3,-18],
      foot: [28,-5],
      w: 9,
      wide: 30,
      spread: 1.4,
      batter: 0.6,
      pool: 9,
      poolColor: '4f5a50'
    },
    { t: 'rock', at: [35.7,-16.2], w: 1.9, d: 1.4, h: 0.9, deg: 98, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [31,7.6], w: 1.5, d: 1.1, h: 0.7, deg: 161, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [30.9,-15.5], w: 1.3, d: 0.9, h: 0.6, deg: 42, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [33.4,8.4], w: 1.2, d: 0.9, h: 0.6, deg: 69, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [31.2,-15.8], w: 1.1, d: 0.8, h: 0.5, deg: 17, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [22.3,3], w: 1, d: 0.8, h: 0.5, deg: 175, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [35.4,-13.2], w: 1.3, d: 1, h: 0.6, deg: 88, shape: 'boulder', seed: 7, near: 1 }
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

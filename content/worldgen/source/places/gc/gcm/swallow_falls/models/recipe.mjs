// Swallow Falls: Swallow Falls: the Llugwy splits round dark rocks and joins again in a pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'swallow_falls',
  title: 'Swallow Falls',
  anchor: [-3.8466666666666667,53.1025],
  heading: 0,
  description: 'Swallow Falls: the Llugwy splits round dark rocks and joins again in a pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: 11.9,
    z: -95.5,
    step: 6,
    nx: 15,
    h: [19.2,18.9,18.6,18.3,18.1,17.8,17.4,17.1,16.8,16.4,16,15.6,15.2,14.8,14.4,16.9,16.6,16.3,16,15.7,15.4,15.1,14.8,14.4,14,13.6,13.2,12.8,12.4,12,15,14.7,14.4,14.1,13.8,13.5,13.2,12.8,12.5,12.1,11.7,11.3,10.9,10.5,10.1,13.1,12.9,12.6,12.2,11.9,11.6,11.3,11,10.6,10.3,9.9,9.5,9.1,8.7,8.3,11.8,11.5,11.2,10.9,10.6,10.2,9.9,9.6,9.3,8.9,8.6,8.2,7.8,7.4,7,10.4,10.2,9.9,9.6,9.2,8.9,8.6,8.3,8,7.6,7.3,7,6.6,6.2,5.8,9.3,9.1,8.8,8.5,8.2,7.9,7.6,7.2,6.9,6.6,6.3,5.9,5.5,5.2,4.8,8.2,8,7.7,7.5,7.2,6.9,6.5,6.2,5.9,5.6,5.3,4.9,4.5,4.2,3.9,7.2,7,6.7,6.5,6.1,5.8,5.6,5.3,4.9,4.6,4.3,4,3.6,3.3,3,6.2,5.9,5.7,5.4,5.1,4.8,4.6,4.3,4,3.7,3.4,3,2.7,2.4,2.1,5.1,4.9,4.6,4.4,4.1,3.9,3.6,3.4,3,2.7,2.4,2.1,1.8,1.5,1.2,4.1,3.8,3.6,3.4,3.1,2.9,2.6,2.4,2.1,1.8,1.5,1.1,0.8,0.6,0.3,3,2.8,2.6,2.3,2.1,1.8,1.6,1.4,1.1,0.8,0.6,0.3,0,-0.4,-0.6,2,1.8,1.6,1.3,1.1,0.9,0.6,0.4,0.2,-0.1,-0.3,-0.6,-0.9,-1.2,-1.5,1.1,0.8,0.6,0.4,0.2,0,-0.2,-0.5,-0.7,-1,-1.3,-1.6,-1.8,-2.1,-2.3,0.3,0,-0.2,-0.4,-0.6,-0.8,-1,-1.3,-1.5,-1.7,-2,-2.3,-2.5,-2.8,-3,-0.5,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-2,-2.1,-2.3,-2.6,-2.8,-3.1,-3.3,-3.6]
  }
};

const design = {
  tone: { base: '4e4b44', wall: '3f4b37', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '3f4b37',
      detail: 2.6,
      t: 'falls',
      top: [36,-76],
      foot: [70,-26],
      w: 14,
      wide: 46,
      spread: 1.7,
      split: [[-0.22,0.14]],
      batter: 0.5,
      pool: 10
    },
    { t: 'rock', at: [83.1,-33.6], w: 1.2, d: 0.9, h: 0.5, deg: 95, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [54.8,-16.2], w: 2, d: 1.5, h: 0.9, deg: 165, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [81.4,-32.7], w: 2.8, d: 2, h: 1.3, deg: 176, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [62.1,-8.1], w: 1.7, d: 1.3, h: 0.8, deg: 115, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [84.5,-27.2], w: 1.5, d: 1.1, h: 0.7, deg: 140, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [64.2,-10.1], w: 2.1, d: 1.6, h: 1, deg: 100, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [85.8,-29.2], w: 1.3, d: 1, h: 0.6, deg: 98, shape: 'boulder', seed: 7, near: 1 }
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

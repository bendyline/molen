// Khone Phapheng Falls: Khone Phapheng: the Mekong breaks over brown rocks along a wide front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'khone_phapheng_falls',
  title: 'Khone Phapheng Falls',
  anchor: [105.98666666666666,13.959722222222222],
  heading: 0,
  description: 'Khone Phapheng: the Mekong breaks over brown rocks along a wide front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -74,
    z: -120.6,
    step: 9,
    nx: 21,
    h: [5,5,4.9,4.5,4,3.8,3.5,3,2.5,2.4,2.4,2.5,2.5,2.7,3,3.6,4.3,4.9,5.3,6,6.7,4,4,3.9,3.5,3,2.5,2,1.5,1,1,1,1.4,1.9,2.4,3,3.8,4.8,5.4,5.8,6.3,6.8,3.9,3.7,3.5,3.3,3,2.2,1.5,1,0.5,0.7,0.9,1.4,1.9,2.8,3.8,4.6,5.3,5.8,6.3,6.8,7.3,3.9,3.5,3.1,3.1,3,2,1,0.5,0.1,0.5,0.9,1.4,1.9,3.2,4.6,5.3,5.8,6.3,6.8,7.3,7.7,3.9,3.5,3,2.8,2.5,1.7,0.9,0.5,0,0.4,0.9,1.4,1.9,3,4.3,5.3,6.2,7,7.7,8.1,8.3,3.9,3.5,3,2.5,2,1.5,0.9,0.5,0,0.4,0.9,1.4,1.9,2.8,3.8,5.1,6.6,7.6,8.6,8.9,8.9,3.9,3.5,3,2.5,1.9,1.2,0.5,0.3,0,0.4,0.9,1.6,2.3,3.2,4.2,5.6,7,8,8.7,9,9,3.9,3.5,3,2.5,1.9,1,0.1,0.1,0,0.4,0.9,1.8,2.8,3.8,4.7,6,7.5,8.3,8.8,9,9,3.9,3.2,2.6,2.1,1.5,0.8,0,0,0,0.6,1.3,2.1,2.9,3.9,4.8,6,7.2,7.9,8.4,8.6,8.6,3.8,2.9,2.1,1.5,1,0.5,0,0,0,0.9,1.8,2.4,3,3.9,4.8,5.8,6.9,7.5,7.9,8.1,8.1,3.1,2.1,1.2,0.7,0.2,0.1,0,0.2,0.3,0.9,1.6,2.2,3,3.7,4.5,5.4,6.4,6.9,7.1,7.1,7,2.1,1.2,0.3,-0.3,-0.7,-0.3,0,0.4,0.8,0.9,1.1,2,2.9,3.5,4,4.9,5.9,6.2,6.3,6,5.7,1.1,0,-1,-1.4,-1.7,-1.1,-0.6,0,0.6,0.6,0.6,1.4,2.2,2.8,3.2,4,4.8,5.1,5.3,5,4.6,0.1,-1.3,-2.5,-2.6,-2.6,-2.1,-1.6,-0.7,0.1,0.2,0.2,0.7,1.2,1.7,2.3,2.8,3.4,3.9,4.2,4.1,3.6,-1.2,-2.5,-3.6,-3.6,-3.6,-3.1,-2.5,-1.6,-0.6,-0.5,-0.3,0,0.3,0.6,1,1.6,2.2,2.7,3,2.9,2.6,-2.6,-3.7,-4.6,-4.6,-4.6,-4,-3.5,-2.5,-1.6,-1.2,-0.9,-0.7,-0.6,-0.5,-0.4,0.3,1.1,1.5,1.6,1.5,1.4,-3.5,-4.4,-5.3,-5.3,-5.2,-4.6,-3.9,-3.1,-2.3,-1.8,-1.3,-1.3,-1.3,-1.2,-1.1,-0.4,0.4,0.7,0.7,0.8,0.9,-3.9,-4.9,-5.7,-5.7,-5.6,-4.8,-3.9,-3.4,-2.8,-2.3,-1.8,-1.7,-1.7,-1.5,-1.1,-0.6,0.1,0.2,0.2,0.5,0.8,-4.4,-5.2,-5.9,-5.9,-5.9,-5,-4.2,-3.7,-3.3,-2.8,-2.3,-2.1,-2,-1.6,-1.2,-0.7,-0.1,0,0,0.3,0.8,-4.8,-5.4,-5.9,-5.9,-5.9,-5.3,-4.7,-4.2,-3.7,-3.3,-2.8,-2.4,-2,-1.6,-1.2,-0.7,-0.1,0,0,0.3,0.8,-5.3,-5.6,-5.9,-5.9,-5.9,-5.6,-5.2,-4.8,-4.4,-3.9,-3.5,-2.9,-2.3,-1.7,-1.2,-0.7,-0.1,0.1,0.2,0.6,1.2,-5.7,-5.8,-5.9,-5.9,-5.9,-5.8,-5.7,-5.5,-5.3,-4.9,-4.5,-3.7,-2.8,-2,-1.2,-0.7,-0.1,0.2,0.5,1.2,2.1,-6.1,-6.1,-6.1,-6,-5.9,-6,-6.1,-6.1,-6.1,-5.7,-5.2,-4.3,-3.4,-2.4,-1.4,-0.7,0,0.6,1.1,2,3.1,-6.6,-6.6,-6.6,-6.3,-6,-6.3,-6.6,-6.6,-6.6,-6.2,-5.7,-4.8,-3.8,-2.8,-1.9,-0.8,0.3,1.2,2.1,3.2,4.5]
  }
};

const design = {
  tone: { base: '6d5d4c', wall: '4c563d', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '4c563d',
      detail: 2.6,
      t: 'falls',
      top: [64,-37],
      foot: [-28,0],
      w: 90,
      wide: 170,
      spread: 1.15,
      split: [[-0.55,-0.42],[0.1,0.22],[0.62,0.7]],
      batter: 0.6,
      pool: false
    },
    { t: 'rock', at: [-13,63], w: 4, d: 2.9, h: 1.8, deg: 12, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-62.5,-50.5], w: 6.7, d: 5, h: 3.1, deg: 21, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-10.7,56.1], w: 4.8, d: 3.6, h: 2.2, deg: 80, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-52.6,-48.5], w: 8.3, d: 6.1, h: 3.8, deg: 115, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-5.3,56.7], w: 4.8, d: 3.5, h: 2.2, deg: 154, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-66.9,-65], w: 6.3, d: 4.6, h: 2.9, deg: 150, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-2.7,64.3], w: 5.5, d: 4.1, h: 2.5, deg: 139, shape: 'boulder', seed: 7, near: 1 }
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

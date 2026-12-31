// Where the Sacred River Falls: Tegenungan: a strong fall off a green ledge into a wide pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tegenungan_waterfall',
  title: 'Where the Sacred River Falls',
  anchor: [115.290701,-8.575229],
  heading: 0,
  description: 'Tegenungan: a strong fall off a green ledge into a wide pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.6,
    z: -39.2,
    step: 6,
    nx: 17,
    h: [-6.7,-7,-7.2,-6.6,-6,-5.4,-4.2,-3,-1.8,-0.6,0.6,1.8,3.3,4.9,6.5,8.1,9.7,-6.9,-7.2,-7.2,-6.5,-5.9,-5.1,-3.9,-2.6,-1.4,-0.1,1.2,2.5,4.1,5.7,7.3,8.9,10.4,-6.8,-7,-6.9,-6.1,-5.3,-4.5,-3.2,-2,-0.7,0.7,2.1,3.5,5.1,6.7,8.3,9.8,11.2,-6.7,-6.7,-6.6,-5.7,-4.8,-3.9,-2.6,-1.4,-0.1,1.4,2.9,4.4,6,7.6,9.2,10.7,12,-6.4,-6.4,-6.1,-5.1,-4.1,-3.1,-1.9,-0.6,0.6,2.2,3.8,5.3,6.9,8.5,10.1,11.5,12.8,-5.8,-5.6,-5.1,-4,-2.9,-1.9,-0.7,0.4,1.6,3,4.5,6,7.5,9.1,10.7,12.2,13.6,-5.2,-4.7,-4.1,-2.9,-1.8,-0.6,0.5,1.5,2.6,3.9,5.3,6.6,8.2,9.8,11.4,12.9,14.4,-4.5,-3.9,-3.1,-1.8,-0.6,0.7,1.6,2.6,3.6,4.8,6.1,7.3,8.8,10.4,12,13.6,15.1,-3.6,-2.8,-1.8,-0.4,0.9,2.3,3.3,4.4,5.5,6.5,7.6,8.6,9.9,11.3,12.7,14.1,15.6,-2.7,-1.7,-0.5,1,2.4,3.9,5.1,6.2,7.4,8.2,9.1,9.9,11,12.2,13.4,14.7,16.1,-1.8,-0.6,0.8,2.4,3.9,5.5,6.8,8,9.3,9.9,10.6,11.2,12.1,13.1,14.1,15.3,16.5,-0.5,1,2.6,4.2,5.8,7.3,8.4,9.5,10.6,11.2,11.9,12.5,13.3,14.2,15,16.2,17.5,0.9,2.7,4.5,6.1,7.7,9.2,10.1,11,11.8,12.5,13.1,13.7,14.5,15.2,16,17.1,18.4,2.2,4.4,6.4,8,9.6,11.1,11.8,12.4,13.1,13.7,14.4,15,15.7,16.3,17,18,19.3,3,5.2,7.3,8.9,10.5,12,12.7,13.4,14.1,14.8,15.4,16,16.7,17.4,18.2,19.2,20.3]
  }
};

const design = {
  tone: { base: '5d5a4e', wall: '3e5135', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '3e5135',
      detail: 2.6,
      t: 'falls',
      top: [46,4],
      foot: [-9,-1],
      w: 9,
      wide: 70,
      spread: 1.3,
      pool: 15,
      poolColor: '8a8f78'
    },
    { t: 'rock', at: [-13.1,17.7], w: 2.1, d: 1.6, h: 1, deg: 22, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-14.7,-24.6], w: 4, d: 3, h: 1.8, deg: 57, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-7.3,15.5], w: 4.2, d: 3.1, h: 1.9, deg: 1, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-17.5,-19.7], w: 2, d: 1.5, h: 0.9, deg: 57, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-17.1,18.2], w: 2.5, d: 1.8, h: 1.1, deg: 164, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-9.6,-20.2], w: 4.3, d: 3.2, h: 2, deg: 146, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-16.4,18.7], w: 2.2, d: 1.6, h: 1, deg: 143, shape: 'boulder', seed: 7, near: 1 }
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

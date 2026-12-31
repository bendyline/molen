// Fairy Pools: Fairy Pools: three small falls of the Allt Coir’ a’ Mhadaidh, each with a clear blue-green pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fairy_pools',
  title: 'Fairy Pools',
  anchor: [-6.2565,57.25],
  heading: 0,
  description: 'Fairy Pools: three small falls of the Allt Coir’ a’ Mhadaidh, each with a clear blue-green pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -2.8,
    z: -12,
    step: 8,
    nx: 24,
    h: [-0.5,0.4,1.4,2.5,3.6,4.6,5.8,7,8.2,9.4,10.7,11.9,13.2,14.4,15.6,16.9,18.2,19.4,20.6,21.9,23.2,24.4,25.7,26.8,-0.4,0.6,1.6,2.7,3.8,4.9,6,7.3,8.5,9.7,11,12.2,13.5,14.8,15.9,17.3,18.6,19.9,21,22.3,23.6,24.8,26.1,27.3,-0.2,0.9,1.9,3,4.1,5.3,6.4,7.6,8.8,10.1,11.3,12.6,13.9,15.2,16.3,17.7,19.1,20.3,21.5,22.8,24,25.2,26.5,27.7,0.3,1.4,2.4,3.5,4.6,5.7,6.9,8.1,9.3,10.6,11.8,13,14.3,15.6,16.8,18.2,19.5,20.8,22,23.2,24.4,25.7,26.9,28,1,2.1,3.1,4.2,5.3,6.4,7.6,8.8,10,11.3,12.5,13.8,15,16.2,17.5,18.7,20,21.3,22.5,23.6,24.9,26.2,27.3,28.4,1.9,2.9,4,5.1,6.1,7.3,8.4,9.6,10.8,12.1,13.3,14.5,15.7,16.9,18.2,19.4,20.6,21.8,23,24.2,25.4,26.6,27.8,28.9,2.9,3.9,5,6,7.1,8.1,9.3,10.5,11.7,12.9,14.1,15.3,16.5,17.7,18.9,20.1,21.3,22.4,23.6,24.8,25.9,27.1,28.3,29.3,3.9,4.9,5.9,7,8,9.1,10.2,11.4,12.6,13.8,15,16.1,17.3,18.5,19.7,20.8,21.9,23,24.2,25.3,26.4,27.6,28.8,29.8,5,6,6.9,7.9,9,10,11.2,12.4,13.5,14.7,15.9,17.1,18.2,19.3,20.4,21.5,22.6,23.7,24.8,25.9,26.9,28,29.2,30.3,6,6.9,7.9,9,10,11.1,12.2,13.3,14.5,15.7,16.8,17.9,19.1,20.1,21.2,22.3,23.3,24.3,25.4,26.5,27.5,28.6,29.7,30.8,7,7.9,8.9,9.9,11,12.1,13.1,14.3,15.4,16.6,17.7,18.8,19.9,21,22,23.1,24,25,26,27.1,28.1,29.2,30.2,31.3,8,9,9.9,10.9,12,13,14.1,15.2,16.4,17.4,18.6,19.7,20.8,21.8,22.9,23.8,24.7,25.7,26.6,27.7,28.7,29.8,30.8,31.8]
  }
};

const design = {
  tone: { base: '67605a', wall: '5e624c', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '5e624c',
      detail: 0.44,
      t: 'falls',
      top: [166,56],
      foot: [147,39],
      w: 3,
      wide: 20,
      spread: 1.4,
      pool: 7,
      poolColor: '5aa9b0'
    },
    {
      cap: '5e624c',
      detail: 0.44,
      t: 'falls',
      top: [102,34],
      foot: [79,29],
      w: 3,
      wide: 20,
      spread: 1.4,
      pool: 8,
      poolColor: '5aa9b0'
    },
    {
      cap: '5e624c',
      detail: 0.44,
      t: 'falls',
      top: [35,18],
      foot: [12,7],
      w: 3.4,
      wide: 22,
      spread: 1.4,
      pool: 9,
      poolColor: '5aa9b0'
    },
    { t: 'rock', at: [140.9,45.7], w: 1.5, d: 1.1, h: 0.7, deg: 169, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [148.8,29.7], w: 1.3, d: 1, h: 0.6, deg: 170, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [142.8,46.4], w: 0.7, d: 0.5, h: 0.3, deg: 51, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [150.3,31.2], w: 0.8, d: 0.6, h: 0.4, deg: 63, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [75.8,37.2], w: 0.9, d: 0.7, h: 0.4, deg: 4, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [78.8,18.9], w: 1.7, d: 1.3, h: 0.8, deg: 58, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [70.7,39.5], w: 1, d: 0.8, h: 0.5, deg: 48, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [74.2,15.8], w: 0.7, d: 0.5, h: 0.3, deg: 85, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [3,17.2], w: 0.8, d: 0.6, h: 0.4, deg: 123, shape: 'boulder', seed: 23, near: 1 },
    { t: 'rock', at: [13.1,-7.5], w: 1.2, d: 0.9, h: 0.6, deg: 134, shape: 'boulder', seed: 24, near: 1 },
    { t: 'rock', at: [1.8,12.4], w: 1.4, d: 1, h: 0.6, deg: 113, shape: 'boulder', seed: 25, near: 1 },
    { t: 'rock', at: [19.6,-2.9], w: 1.1, d: 0.8, h: 0.5, deg: 72, shape: 'boulder', seed: 26, near: 1 }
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

// Gouina Falls: Gouina Falls: the Senegal River pours over a dark ledge along a front of about 400 m.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gouina_falls',
  title: 'Gouina Falls',
  anchor: [-11.1025,14.015],
  heading: 0,
  description: 'Gouina Falls: the Senegal River pours over a dark ledge along a front of about 400 m.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -88.2,
    z: -199.4,
    step: 16,
    nx: 9,
    h: [-4.4,-4.4,-3.7,-2.4,-1.5,-1.3,-1.6,-1.7,-1.3,-5.2,-4.4,-3.5,-2.7,-2.3,-3.3,-4.2,-4.5,-4,-6,-5.1,-4.4,-3.9,-4.8,-6.4,-7.4,-7.7,-6.8,-6,-5.4,-5.6,-6.5,-7.3,-8.2,-9.8,-9.9,-8.3,-6.4,-6.3,-6.7,-8.3,-9.2,-9.3,-10.1,-10,-8,-7.2,-7.9,-7.9,-7.7,-8,-8.6,-8.4,-8.1,-6.7,-8,-9.1,-8.6,-6.8,-6.3,-6.6,-6.1,-5.7,-4.8,-8.9,-9.4,-8.5,-6.4,-5.1,-4.3,-4.1,-3.6,-2.2,-10.3,-9.7,-8.3,-6.3,-4.3,-2.8,-2.7,-1.8,0.4,-12.2,-11,-9,-6.3,-3.8,-2.7,-1.7,-0.1,1.9,-13.4,-11.7,-9.6,-6.3,-4.6,-2.9,-1.2,1.1,3,-13,-11.7,-9.6,-6.2,-3.7,-1.9,-0.2,2.5,5,-11.5,-11.3,-9.6,-6.2,-3.6,-1.3,0.6,3.5,6.1,-10.7,-11.1,-9.6,-6.2,-3.1,-1,0.9,3.4,5.7,-10,-10.7,-9.1,-5.7,-2.2,-0.8,0.9,2.6,4.2,-9.1,-9.7,-7.9,-4.5,-1.6,-0.7,0.7,1.8,2.6,-8.3,-8.6,-6.5,-3.3,-1.4,-0.5,0.3,1.1,2,-7.9,-8.1,-6.6,-3.3,-0.8,0.3,0.6,1.1,2,-7.9,-8.1,-6.8,-4.2,-1.6,0.2,1.2,1.6,2,-7.9,-7.3,-6.4,-5,-2.5,-0.7,0.4,1.2,2,-8.3,-8,-7.6,-6.5,-4,-1.7,0,1.1,2,-8.7,-9,-8.8,-7.7,-5.1,-2.1,-0.1,1.4,2.3,-9.4,-9.8,-9.2,-7.8,-4.8,-1.8,0.3,1.8,2.7,-10,-9.8,-8.4,-6.1,-3.1,-0.8,1.1,2.3,3.1]
  }
};

const design = {
  tone: { base: '5f5347', wall: '555643', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '555643',
      detail: 0.44,
      t: 'falls',
      top: [8,-20],
      foot: [-62,-20],
      w: 100,
      wide: 124,
      spread: 1.05,
      pool: false
    },
    {
      cap: '555643',
      detail: 0.44,
      t: 'falls',
      top: [10,95],
      foot: [-60,95],
      w: 90,
      wide: 112,
      spread: 1.05,
      pool: false
    },
    {
      cap: '555643',
      detail: 0.44,
      t: 'falls',
      top: [10,-132],
      foot: [-52,-132],
      w: 80,
      wide: 100,
      spread: 1.05,
      pool: false
    },
    { t: 'rock', at: [-71.8,45], w: 8, d: 5.9, h: 3.7, deg: 158, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-82.4,-85.7], w: 3.7, d: 2.7, h: 1.7, deg: 153, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-72.5,41.5], w: 5.4, d: 4, h: 2.5, deg: 134, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-63.2,-93.7], w: 6.6, d: 4.9, h: 3, deg: 46, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-77.5,149.8], w: 6.1, d: 4.5, h: 2.8, deg: 33, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [-70.6,37.8], w: 5.5, d: 4.1, h: 2.5, deg: 161, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [-53.9,155.8], w: 7.2, d: 5.4, h: 3.3, deg: 86, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [-77.6,33.1], w: 7.2, d: 5.4, h: 3.3, deg: 124, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [-52.3,-82.7], w: 4.6, d: 3.4, h: 2.1, deg: 108, shape: 'boulder', seed: 23, near: 1 },
    { t: 'rock', at: [-48,-185.3], w: 5.3, d: 3.9, h: 2.4, deg: 150, shape: 'boulder', seed: 24, near: 1 },
    { t: 'rock', at: [-61,-72.1], w: 2.9, d: 2.1, h: 1.3, deg: 80, shape: 'boulder', seed: 25, near: 1 },
    { t: 'rock', at: [-52,-193.7], w: 4.3, d: 3.2, h: 2, deg: 23, shape: 'boulder', seed: 26, near: 1 }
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

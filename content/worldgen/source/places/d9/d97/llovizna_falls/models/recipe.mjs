// Llovizna Falls: La Llovizna falls: branches of the Caroní pour over a dark ledge along a broad front, with green islands between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'llovizna_falls',
  title: 'Llovizna Falls',
  anchor: [-62.6775258,8.3100841],
  heading: 0,
  description: 'La Llovizna falls: branches of the Caroní pour over a dark ledge along a broad front, with green islands between them.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -199,
    z: -108.7,
    step: 17,
    nx: 25,
    h: [-3.4,-5.3,-6.8,-7.5,-6.7,-5.9,-5,-4.8,-3.5,-1.7,-0.8,-1.1,-1.7,-1.8,-2.7,-3.5,-3.6,-2.3,-0.5,1.9,5.1,8.7,12.3,15.8,18.5,-4.8,-5.9,-6.8,-6.9,-6.7,-5.8,-4.9,-4.2,-3.2,-1.7,-0.6,-0.7,-1.1,-1.8,-2.8,-3.6,-3.7,-2.3,0,2.2,4.6,7.9,11.9,14.8,17.6,-5.2,-5.6,-5.4,-5.4,-5.4,-4.4,-3.6,-2.7,-2.2,-1.7,-1.1,-0.6,-0.9,-1.8,-2.8,-3.6,-3.2,-1.6,0.8,3,5.2,8.3,11.9,14.6,17.4,-3.8,-3.9,-3.5,-2.9,-2.4,-1.5,-0.6,-0.1,-0.3,-1.2,-1.3,-0.8,-1.6,-3,-3.9,-4.3,-2.6,-0.7,1.7,4.1,6.9,10.1,13,15.7,17.9,-0.8,-0.8,-0.6,0.3,1.7,2.6,3.1,2.9,1.8,0.2,-0.5,-0.7,-2.2,-4.3,-5.2,-4,-0.9,1.1,3.3,5.8,8.9,12.3,15.3,17.9,19.7,2.1,2.2,2.6,3.6,5,6,6,5.3,3.8,2,0.9,0,-1.9,-4,-4.2,-1.2,2.1,3.9,5.6,8,11,14.5,17.7,20.6,22.1,3.7,4.2,5,5.9,6.5,7.5,7.6,6.8,5.3,3.5,2,0.8,-0.7,-1.8,-0.3,3.3,5.9,7.1,8.4,10.6,13.6,16.8,19.9,22.9,23.6,5,5.9,6.8,7.5,7.5,8.4,8.7,7.8,6.3,4.6,2.8,1.3,0.6,1.1,3.9,7.3,9.4,10.5,11.4,13.3,16.1,19.2,22.3,24.4,24.4,6.8,7.7,8.4,8.4,8.4,9.3,10.2,9,7.8,6.3,4.6,3.1,2.7,3.8,6.4,9.1,11.8,13.1,14.1,16,19.1,22.3,24.5,25.4,25.3,8.1,9.2,9.2,9.2,9.3,10.2,11.1,10.5,9.1,7.2,5.8,5.2,5.2,5.6,8.3,10.9,12.8,14.6,16.4,18.3,20.5,23.1,25.5,26.2,25.3,9.5,10.2,10.2,10.2,10.2,11.1,11.2,11.2,9.9,8.6,8,8,8,8.2,10.1,12.7,13.9,15.6,17.4,19.2,21.4,24.1,26.2,26.3,26.2,10.2,10.3,10.3,10.3,10.4,11.2,11.3,11.3,11,10.3,9.9,9.9,10.2,11.5,12.6,13.9,16.2,17,17.8,19.3,21.5,24,25.7,26.4,26.4,9.9,10.3,10.3,10.3,10.3,10.6,11.1,11.3,11.3,11.1,11.2,11.7,11.9,13,14,15.5,17.5,18.5,18.4,19.3,21.2,23.2,24.8,25.7,26.4,9.5,9.9,10.3,10.3,10.3,10.3,10.7,10.7,11.1,11.6,12.3,13,13.5,14,14.8,16.7,18.5,19.6,19.3,19.3,20.5,22.3,24,25.3,25.8]
  }
};

const design = {
  tone: { base: '5b4d42', wall: '47523a', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '47523a',
      detail: 0.44,
      t: 'falls',
      top: [152,6],
      foot: [78,-64],
      w: 56,
      wide: 110,
      spread: 1.15,
      pool: false
    },
    {
      cap: '47523a',
      detail: 0.44,
      t: 'falls',
      top: [-8,82],
      foot: [34,-18],
      w: 56,
      wide: 110,
      spread: 1.15,
      pool: false
    },
    {
      cap: '47523a',
      detail: 0.44,
      t: 'falls',
      top: [-135,50],
      foot: [-135,-68],
      w: 60,
      wide: 120,
      spread: 1.15,
      pool: false
    },
    { t: 'rock', at: [44.4,-34.4], w: 3.3, d: 2.5, h: 1.5, deg: 84, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [88.4,-101.6], w: 6.3, d: 4.7, h: 2.9, deg: 59, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [55.1,-33.1], w: 5.9, d: 4.4, h: 2.7, deg: 50, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [104.6,-100.8], w: 4.7, d: 3.5, h: 2.2, deg: 4, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-5.6,-28.5], w: 4.4, d: 3.2, h: 2, deg: 86, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [77.4,-20.1], w: 4.5, d: 3.3, h: 2, deg: 37, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [-8.7,-37.8], w: 4.4, d: 3.2, h: 2, deg: 67, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [84.9,-12], w: 5.3, d: 3.9, h: 2.4, deg: 135, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [-173.5,-70], w: 5.8, d: 4.3, h: 2.7, deg: 141, shape: 'boulder', seed: 23, near: 1 },
    { t: 'rock', at: [-85,-68.6], w: 5.3, d: 3.9, h: 2.4, deg: 73, shape: 'boulder', seed: 24, near: 1 },
    { t: 'rock', at: [-179.7,-85], w: 3, d: 2.2, h: 1.4, deg: 102, shape: 'boulder', seed: 25, near: 1 },
    { t: 'rock', at: [-89.4,-74], w: 5.6, d: 4.1, h: 2.6, deg: 152, shape: 'boulder', seed: 26, near: 1 }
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

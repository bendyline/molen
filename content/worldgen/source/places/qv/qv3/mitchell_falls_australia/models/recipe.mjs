// Mitchell Falls: Mitchell Falls: drops from pool to pool between ledges of orange sandstone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mitchell_falls_australia',
  title: 'Mitchell Falls',
  anchor: [125.6951,-14.82247],
  heading: 0,
  description: 'Mitchell Falls: drops from pool to pool between ledges of orange sandstone.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28,
    z: -143.7,
    step: 10,
    nx: 17,
    h: [-13.5,-16.1,-18.4,-19.9,-19.4,-18.9,-18.5,-19.2,-20.8,-23.5,-26.8,-29.4,-32,-33.1,-34.2,-35.8,-37.4,-14.2,-16.3,-18.2,-19.6,-19.3,-18.9,-18.4,-19.2,-21.1,-23.9,-27.2,-30.4,-33.6,-35,-36.4,-38.3,-40.3,-14.6,-16.2,-17.8,-19.1,-19.1,-18.9,-18.5,-19.5,-21.5,-24.4,-27.6,-31.3,-35.1,-36.9,-38.6,-40.8,-43.1,-14.4,-15.7,-17,-18.1,-18.4,-18.9,-19.6,-20.4,-21.3,-23.4,-26,-30.2,-34.6,-37.5,-40.2,-42.4,-44.6,-13.9,-14.9,-16.1,-17.1,-17.9,-18.9,-20.4,-21,-20.9,-22.2,-24.1,-28.2,-32.7,-36.5,-40,-42.5,-44.7,-12.2,-13.3,-14.8,-16.2,-17.9,-19.2,-20.1,-20.3,-19.9,-20.1,-20.5,-22.9,-25.7,-29.5,-33.2,-36.4,-39.6,-10.1,-11.4,-13.4,-15.5,-17.7,-19,-19.2,-18.8,-18,-17.1,-16.2,-16.7,-17.5,-20.7,-24.1,-28.3,-32.4,-7.2,-8.8,-12,-14.9,-17.1,-18,-17,-15.7,-14.4,-12.5,-10.4,-8.8,-7.2,-9,-11.3,-16.3,-21.2,-4.4,-6.7,-10.5,-13.7,-15.5,-15.9,-14.2,-12.4,-10.5,-8,-5.4,-2.3,0.9,0.5,-0.5,-4.9,-9.5,-1.6,-5.1,-8.9,-11.9,-12.7,-12.6,-11,-8.9,-6.4,-3.7,-1,2.8,6.8,8,8.5,5.8,2.9,1,-3.1,-6.7,-9.5,-9.8,-9.3,-7.5,-5.3,-2.8,0,3,6.7,10.6,12.7,14.2,13.2,12.1,3.7,-0.9,-4.2,-6.7,-6.7,-5.9,-3.8,-1.7,0.5,3.5,6.7,10,13.4,16,18.3,19.1,19.6,5.6,1.3,-2,-4.5,-4.7,-3.9,-1.5,1,3.7,6.6,9.7,12.5,15.2,17.9,20.4,21.7,22.7,7.2,3.5,0.2,-2.4,-2.9,-2.1,0.5,3.5,6.8,9.7,12.4,14.7,16.9,19.6,22.1,23.7,24.8,7.8,4.7,1.7,-0.7,-1.3,-0.4,2.6,5.6,8.5,11.1,13.6,15.3,16.9,19,21.1,22.7,23.7,8.3,5.7,3.1,0.9,0.4,1.4,4.6,7.5,10.2,12.4,14.6,15.8,16.9,18.4,19.9,21.5,22.5,8.3,6.3,4.2,2.7,2.8,3.9,6.5,9,11.4,13.2,14.7,15.8,16.9,17.8,18.8,20.1,20.9,8.5,7,5.6,4.6,5.1,6.2,8.2,10.3,12.4,13.8,14.8,15.8,16.9,17.4,17.9,18.9,19.5,9.3,8.1,7.3,6.8,7.3,8.1,9.5,11.2,13,14.1,14.8,15.8,16.9,17.4,17.9,18.2,18.3,10.1,9.2,8.8,8.7,9.2,9.9,10.8,12,13.4,14.2,14.8,15.6,16.4,16.7,16.8,16.6,16.3,11,10.3,10.2,10.3,10.8,11.4,12.1,12.8,13.6,14.2,14.8,15.1,15.3,15,14.6,13.8,13.2,11.5,11.1,11.3,11.5,11.9,12.4,13,13.5,14,14.4,14.8,14.5,13.9,12.5,11.1,9.9,9.1,11.8,11.7,12.2,12.6,12.7,13,13.5,14,14.6,14.8,14.9,13.7,12.3,9.4,6.8,5.2,4.4,11.6,11.9,12.5,13,13.2,13.4,13.7,14.3,15,15.3,15.3,13.5,11.4,8,4.8,2.9,1.8,11.4,11.9,12.5,13,13.5,13.8,13.8,14.4,15.5,15.8,15.8,13.5,10.8,7.1,3.7,1.5,-0.1]
  }
};

const design = {
  tone: { base: 'a4633e', wall: '725b3f', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '725b3f',
      detail: 0.82,
      t: 'falls',
      top: [18,76],
      foot: [20,8],
      w: 11,
      wide: 84,
      spread: 1.2,
      pool: 16,
      poolColor: '2f5f66'
    },
    {
      cap: '725b3f',
      detail: 0.82,
      t: 'falls',
      top: [48,-67],
      foot: [106,-106],
      w: 11,
      wide: 90,
      spread: 1.2,
      pool: 16,
      poolColor: '2f5f66'
    },
    { t: 'rock', at: [1.8,1.4], w: 2.4, d: 1.8, h: 1.1, deg: 177, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [37.4,14], w: 2.8, d: 2.1, h: 1.3, deg: 18, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-0.8,-1.7], w: 2.5, d: 1.9, h: 1.2, deg: 153, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [44.8,-8.3], w: 4.4, d: 3.3, h: 2, deg: 4, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-2.8,10.2], w: 3.9, d: 2.9, h: 1.8, deg: 96, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [39,10.4], w: 4.8, d: 3.5, h: 2.2, deg: 7, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-3,8.2], w: 2.3, d: 1.7, h: 1.1, deg: 44, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [105.2,-131.8], w: 5.2, d: 3.8, h: 2.4, deg: 102, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [122.1,-87.2], w: 4.7, d: 3.5, h: 2.2, deg: 59, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [95.9,-125.7], w: 2.9, d: 2.2, h: 1.4, deg: 164, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [123.5,-89], w: 2.7, d: 2, h: 1.2, deg: 71, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [92.5,-118.8], w: 4.7, d: 3.5, h: 2.2, deg: 166, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [121.9,-95.6], w: 2.4, d: 1.8, h: 1.1, deg: 161, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [97.7,-125.2], w: 3.6, d: 2.6, h: 1.6, deg: 55, shape: 'boulder', seed: 18, near: 1 }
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

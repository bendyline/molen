// Umauma Falls: Umauma Falls: three small drops, one after the other, in a green gorge. They stand where the mapped stream falls fastest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'umauma_falls',
  title: 'Umauma Falls',
  anchor: [-155.14806,19.905],
  heading: 0,
  description: 'Umauma Falls: three small drops, one after the other, in a green gorge. They stand where the mapped stream falls fastest.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -47.6,
    z: -133.6,
    step: 11,
    nx: 24,
    h: [46,45.4,44.8,44.1,43.3,42.6,41.9,41.4,40.8,40,38.9,37.6,36,32.2,26.8,18.1,8.6,-1.9,-10.7,-18.3,-19.6,-17.4,-10.4,0,46.3,45.8,45.1,44.4,43.3,42.5,41.8,41.5,41.2,40.7,39.3,37.3,33.6,27.7,20.2,12.8,4.8,-4.5,-12.2,-18.8,-19,-16,-8.6,2.1,46.6,46.2,45.5,44.5,43.2,42.3,41.6,41.6,41.3,40.7,38.3,34.7,27.9,20.2,11.8,6.4,0.5,-6.7,-12.6,-17.7,-17,-13.3,-5.4,5.3,46.9,46.7,45.8,44.6,43,42.1,41.6,41.6,41.1,40.1,36,30.1,19.5,10.2,2,-0.9,-4.1,-8.5,-12.2,-15.3,-13.8,-9.4,-1.1,9.6,46.8,46.2,44.7,43.2,41.6,40.6,39.6,38.1,35.7,32.4,26.2,18.9,9.3,1.7,-4.4,-6.2,-7.9,-9.7,-10.7,-11.2,-9.1,-3.7,6,16.1,45.2,44.2,42.3,40.4,38.5,36.6,34.6,31.3,27.2,22.2,15.3,7.9,0.3,-5.2,-9.2,-9.9,-10.2,-9.7,-8.4,-6.6,-3,3.4,13.8,22.2,40.3,38.6,36.5,34.1,31.4,27.2,22.5,17,12,7.6,3.2,-1.2,-5.6,-8.7,-10.8,-10.3,-9.2,-7.1,-4.2,-0.9,6,13.7,22.7,27,33.2,31.1,28.8,25.9,21.9,16.5,10.7,5.6,1.6,-1.3,-3.2,-5,-6.4,-7.6,-8.7,-7.4,-5,-0.7,3.9,8.8,15.8,22.2,27.7,29,24.9,22.7,20.2,16.6,11.3,5.2,-0.9,-4.1,-6.1,-6.9,-6.5,-5.8,-4.5,-4.2,-4.6,-2.6,1,7.7,14.1,20.5,25.8,29.4,30.6,29.6,17.1,15.4,13.4,10.4,5.7,0.4,-4.5,-6.1,-6.8,-6.5,-4.4,-1.8,1.6,3.6,4.6,8.1,12.7,19.3,24.3,28.3,30.1,31,30.7,29.8,10.9,9.7,8.3,5.8,1.6,-2.8,-6.8,-7,-6.5,-5,-1.3,3,7.9,11.4,13.9,18.4,23.2,28.7,31.7,33.4,32.8,32,31,30.4,7.1,6.7,5.8,3.8,0,-3.7,-6.8,-6.1,-4.4,-1.9,3.2,8.8,14.6,19.5,23.6,28,32,34.6,34.9,34,32.8,32,31.7,31.3,6.8,6.9,6.2,4.4,0.8,-2.1,-4.3,-2.4,0.4,4.1,9.7,15.6,21.3,26,29.9,33,35.3,35.9,35.2,33.8,33.1,32.7,32.5,32.1,8,8.5,7.9,6.4,3.3,1.2,0,2.9,6.6,11.3,17.1,22.8,27.8,31.7,34.7,36.1,36.7,35.8,34.7,33.6,33.6,33.5,33.4,32.9,12.2,12.5,12.7,12.4,11.3,10.8,10.8,13.3,16.7,21,25.7,30.1,33.5,35.5,36.4,36.7,36.7,36.1,35.3,34.6,34.4,34.2,33.9,33.4,17.6,18.2,19.3,20.2,20.9,21.5,22.2,23.9,26.5,29.9,33.1,36,37.7,38.2,37.8,37.4,37,36.5,36,35.5,35.2,34.8,34.4,33.9,24.4,25.6,27.7,29.9,32.2,33.3,34.1,34.6,35.9,37.8,39.2,40.3,40.4,39.9,39,38.3,37.6,37.2,36.7,36.2,35.8,35.3,34.9,34.3]
  }
};

const design = {
  tone: { base: '4d4a42', wall: '3a4c32', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '3a4c32', detail: 0.44, t: 'falls', top: [-29,7], foot: [20,-8], w: 8, wide: 50, spread: 1.3, pool: 9 },
    { cap: '3a4c32', detail: 0.44, t: 'falls', top: [92,-34], foot: [137,-62], w: 8, wide: 46, spread: 1.3, pool: 9 },
    { cap: '3a4c32', detail: 0.44, t: 'falls', top: [152,-75], foot: [186,-118], w: 8, wide: 46, spread: 1.3, pool: 9 },
    { t: 'rock', at: [13.3,-20.5], w: 2.9, d: 2.1, h: 1.3, deg: 162, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [29.5,3.5], w: 2.1, d: 1.6, h: 1, deg: 179, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [24.4,-21.9], w: 2.5, d: 1.9, h: 1.2, deg: 40, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [32.7,-0.5], w: 2.8, d: 2.1, h: 1.3, deg: 110, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [135.8,-74.3], w: 1.2, d: 0.9, h: 0.5, deg: 8, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [148.8,-56.9], w: 2.4, d: 1.8, h: 1.1, deg: 40, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [134.3,-74.6], w: 1.8, d: 1.3, h: 0.8, deg: 73, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [146,-55.6], w: 1.9, d: 1.4, h: 0.9, deg: 73, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [178.5,-127], w: 2.6, d: 1.9, h: 1.2, deg: 5, shape: 'boulder', seed: 23, near: 1 },
    { t: 'rock', at: [198,-110.8], w: 1.6, d: 1.2, h: 0.7, deg: 158, shape: 'boulder', seed: 24, near: 1 },
    { t: 'rock', at: [179.1,-128.8], w: 2, d: 1.5, h: 0.9, deg: 26, shape: 'boulder', seed: 25, near: 1 },
    { t: 'rock', at: [198.2,-112.5], w: 1.9, d: 1.4, h: 0.9, deg: 33, shape: 'boulder', seed: 26, near: 1 }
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

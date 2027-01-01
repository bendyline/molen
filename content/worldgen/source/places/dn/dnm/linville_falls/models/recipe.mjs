// Linville Falls: Linville Falls: the river leaves a slot in pale layered rock and drops into a pool in its gorge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'linville_falls',
  title: 'Linville Falls',
  anchor: [-81.926777777778,35.949572222222],
  heading: 0,
  description: 'Linville Falls: the river leaves a slot in pale layered rock and drops into a pool in its gorge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38,
    z: -49.6,
    step: 6,
    nx: 11,
    h: [19.6,17.4,16,15.1,14.3,14.4,14.4,14,13.3,12.5,12,21.4,18.9,16.8,15,13.2,12.2,11.2,10,8.7,7.3,6.7,24.4,21.8,19.1,16.3,13.6,11.3,9,6.9,5,3.1,2.3,28.2,25.8,22.5,18.7,15,11.2,7.5,4.4,2,-0.5,-1.3,32.1,29.8,25.9,21.1,16.3,11.2,6.1,2,-1,-4,-4.9,34.2,31.9,27.5,22,16.4,10.6,4.8,0.3,-2.6,-5.6,-6.2,36.3,33.9,29,22.8,16.5,10,3.5,-1.3,-4.2,-7.2,-7.5,37.3,34.6,29.4,22.7,16,9.3,2.5,-2.2,-4.9,-7.6,-7.6,36.4,33.5,28.1,21.5,14.8,8.5,2.1,-2.1,-4.2,-6.3,-5.8,35.5,32.3,26.8,20.2,13.6,7.7,1.8,-2,-3.5,-5.1,-4.1,33.2,29.8,24.7,18.8,12.9,8,3,0,-1,-1.9,-0.4,30.6,27,22.4,17.3,12.3,8.5,4.6,2.4,2,1.6,3.8,28.6,24.9,20.9,16.7,12.6,9.8,7,5.5,5.6,5.7,8.4,28.4,24.9,21.7,18.5,15.5,13.6,11.7,10.9,11.2,11.6,14.6]
  }
};

const design = {
  tone: { base: '8f8a7d', wall: '55604c', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '55604c', detail: 2.6, t: 'falls', top: [-14,-17], foot: [1,-7], w: 9, wide: 66, spread: 1.3, pool: 10 },
    { t: 'rock', at: [7.9,-19.6], w: 4, d: 3, h: 1.8, deg: 11, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-1.3,5], w: 2.1, d: 1.5, h: 1, deg: 171, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [11.7,-13.8], w: 1.9, d: 1.4, h: 0.9, deg: 39, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-8.1,0.8], w: 3.7, d: 2.7, h: 1.7, deg: 38, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [13.2,-16.5], w: 2.2, d: 1.6, h: 1, deg: 155, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [1,6.9], w: 3.5, d: 2.6, h: 1.6, deg: 171, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [10,-16.4], w: 4.2, d: 3.1, h: 1.9, deg: 139, shape: 'boulder', seed: 7, near: 1 }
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

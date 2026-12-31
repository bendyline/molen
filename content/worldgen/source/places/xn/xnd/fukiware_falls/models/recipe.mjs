// Fukiware Falls: Fukiware Falls: the river pours from both sides into a narrow cleft in its bed.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fukiware_falls',
  title: 'Fukiware Falls',
  anchor: [139.20741666666666,36.70216666666667],
  heading: 0,
  description: 'Fukiware Falls: the river pours from both sides into a narrow cleft in its bed.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -71.2,
    z: -20.3,
    step: 6,
    nx: 14,
    h: [6.6,3.8,1.6,0.6,-0.4,-0.8,-1,-1.1,-0.7,-0.3,0.5,1.4,2.4,3.6,5.8,3,0.8,-0.4,-1.6,-1.9,-1.9,-1.9,-1.5,-1,-0.4,0.4,1.3,2.4,4.9,2.4,0.3,-0.6,-1.6,-1.8,-1.8,-1.7,-1.5,-1.2,-0.6,0,0.7,2,3.9,1.7,0,-0.6,-1.2,-1.4,-1.4,-1.4,-1.2,-1.1,-0.7,-0.3,0.3,1.7,3.2,1.3,-0.1,-0.4,-0.7,-0.8,-0.7,-0.7,-0.7,-0.8,-0.6,-0.3,0.2,1.8,3,1.5,0.4,0.4,0.3,0.5,0.7,0.8,0.6,0.4,0.5,0.6,1,2.7,2.9,1.7,0.9,1.1,1.4,1.7,2.1,2.3,2,1.6,1.5,1.5,1.8,3.7,2.8,1.8,1.3,1.9,2.5,3,3.5,3.9,3.6,3.3,3.2,3.4,3.6,5.7,2.7,2,1.8,2.7,3.6,4.3,5,5.5,5.3,5.2,5.3,5.6,6,8.2,2.6,2.2,2.3,3.5,4.7,5.6,6.3,7,7,7.1,7.4,7.9,8.5,10.8,3.1,2.9,3.1,4.3,5.5,6.3,7.1,7.9,8.4,8.9,9.6,10.3,11.2,13.2,3.6,3.5,3.8,5,6.2,7.1,7.9,8.7,9.7,10.7,11.7,12.8,13.9,15.6,4.1,4.1,4.4,5.6,6.8,7.8,8.6,9.5,10.8,12.1,13.4,14.7,16,17.4]
  }
};

const design = {
  tone: { base: '6b5a48', wall: '434c37', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '434c37', detail: 2.6, t: 'falls', top: [-14,21], foot: [-46,8], w: 30, wide: 56, spread: 1.05, pool: false },
    { t: 'rock', at: [-66.2,19.8], w: 2, d: 1.5, h: 0.9, deg: 133, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-52.6,-14.7], w: 2.1, d: 1.6, h: 1, deg: 102, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-55.7,24.8], w: 2.9, d: 2.1, h: 1.3, deg: 42, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-41.3,-11.9], w: 2.1, d: 1.5, h: 1, deg: 46, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-54.1,30.3], w: 2.5, d: 1.9, h: 1.2, deg: 62, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-42.8,-15.5], w: 1.4, d: 1.1, h: 0.7, deg: 147, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-65.5,25.1], w: 1.7, d: 1.2, h: 0.8, deg: 35, shape: 'boulder', seed: 7, near: 1 }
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

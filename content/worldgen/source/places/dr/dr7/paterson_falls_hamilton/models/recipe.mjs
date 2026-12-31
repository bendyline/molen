// Paterson Great Falls: Great Falls of the Passaic: the river drops 23 m into a narrow chasm of dark, columnar basalt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'paterson_falls_hamilton',
  title: 'Paterson Great Falls',
  anchor: [-74.1816593,40.9164673],
  heading: 0,
  description: 'Great Falls of the Passaic: the river drops 23 m into a narrow chasm of dark, columnar basalt.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.8,
    z: -43.6,
    step: 6,
    nx: 15,
    h: [7.2,6.6,6,5.4,4.7,3.7,2.6,2.2,1.9,2.4,4.4,6.4,8.7,11.1,12.3,6.8,6.5,6.1,5.6,5,3.7,2.5,1.6,0.8,1.1,3.3,5.5,8.3,11.2,12.4,6.4,6.3,6.1,5.8,5.3,3.8,2.4,1.1,-0.2,-0.1,2.2,4.5,7.8,11.1,12.6,6.1,6.2,6.2,6.1,5.8,4.3,2.8,1,-1,-1.5,0.5,2.5,6.3,10.1,12.1,5.9,6.2,6.4,6.5,6.3,4.8,3.3,0.9,-1.8,-2.9,-1.2,0.5,4.7,9.1,11.6,5.8,6,6.3,6.7,6.7,5.3,3.9,1,-2.3,-4,-3,-1.9,2.6,7.3,10.4,5.7,5.8,6.2,6.8,7.1,5.8,4.6,1.3,-2.6,-5,-4.7,-4.5,0.1,5,8.8,5.6,5.6,6.1,6.9,7.3,6.3,5.3,1.8,-2.5,-5.5,-6,-6.6,-2.1,2.6,7,5.6,5.5,6,6.8,7.3,6.5,5.8,2.6,-1.5,-4.5,-5.9,-7.4,-3.8,0.1,4.6,5.6,5.5,5.9,6.7,7.3,6.8,6.3,3.3,-0.4,-3.6,-5.9,-8.1,-5.4,-2.4,2.1,5.6,5.4,5.8,6.5,7.1,6.8,6.6,4.4,1.6,-1.2,-4.1,-7,-5.7,-4.2,-0.3,5.6,5.4,5.7,6.4,6.9,6.8,6.8,5.4,3.7,1.3,-2.1,-5.6,-5.8,-5.8,-2.8,5.6,5.5,5.7,6.2,6.6,6.7,6.8,6.2,5.5,3.6,-0.2,-4,-5.5,-6.9,-4.9,5.7,5.6,5.7,6.1,6.4,6.5,6.7,6.8,6.8,5.5,1.8,-2,-4.7,-7.4,-6.6,5.7,5.7,5.8,6,6.2,6.3,6.5,7.3,8.2,7.4,3.7,0,-3.9,-7.8,-8.2,5.7,5.8,5.9,6,6.2,6.3,6.4,7.3,8.3,7.8,4.7,1.5,-2.7,-6.9,-8.4]
  }
};

const design = {
  tone: { base: '6d5c50', wall: '4f573d', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '4f573d',
      detail: 2.6,
      t: 'falls',
      top: [-24,-5],
      foot: [23,5],
      w: 30,
      wide: 70,
      spread: 1.08,
      pool: 10,
      batter: 0.05
    },
    { t: 'rock', at: [28.8,-14.6], w: 2.1, d: 1.6, h: 1, deg: 22, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [22.9,30.3], w: 4, d: 3, h: 1.8, deg: 57, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [24.5,-12.5], w: 4.2, d: 3.1, h: 1.9, deg: 1, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [25.6,25.2], w: 2, d: 1.5, h: 0.9, deg: 57, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [31.6,-15], w: 2.5, d: 1.8, h: 1.1, deg: 164, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [20.3,25.3], w: 4.3, d: 3.2, h: 2, deg: 146, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [31.1,-15.5], w: 2.2, d: 1.6, h: 1, deg: 143, shape: 'boulder', seed: 7, near: 1 }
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

// Boti Falls: Boti Falls: two slender falls side by side off a wooded cliff.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boti_falls',
  title: 'Boti Falls',
  anchor: [-0.2013889,6.16472197],
  heading: 0,
  description: 'Boti Falls: two slender falls side by side off a wooded cliff.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -47.3,
    z: -44.4,
    step: 6,
    nx: 16,
    h: [-42,-40.8,-39.6,-37.2,-34.7,-32.3,-29.7,-27.2,-24.7,-22.5,-20.6,-18.8,-16.8,-14.9,-13,-11.2,-38.1,-37.1,-36.1,-33.8,-31.4,-29.1,-26.6,-24.2,-21.8,-19.7,-17.8,-15.9,-14,-11.9,-9.9,-8,-34.3,-33.4,-32.6,-30.5,-28.2,-25.8,-23.5,-21.2,-18.9,-16.8,-14.9,-13.1,-11.1,-9,-6.8,-4.9,-30.4,-29.7,-29.1,-27,-24.8,-22.6,-20.4,-18.2,-16,-14,-12.1,-10.2,-8.2,-6,-3.8,-1.8,-25.9,-25.3,-24.7,-22.8,-20.8,-18.8,-16.7,-14.6,-12.5,-10.5,-8.6,-6.7,-4.8,-2.8,-0.8,1,-21.5,-20.9,-20.2,-18.5,-16.7,-14.9,-13,-11,-9,-7,-5.1,-3.3,-1.4,0.4,2.2,3.9,-17.1,-16.4,-15.8,-14.3,-12.7,-11,-9.2,-7.3,-5.4,-3.6,-1.7,0.2,2,3.6,5.2,6.7,-13,-12.4,-11.9,-10.3,-8.7,-7,-5.2,-3.3,-1.4,0.4,2.2,4,5.7,7.1,8.5,9.8,-9,-8.5,-8.1,-6.5,-4.7,-2.9,-1.1,0.8,2.7,4.5,6.2,7.9,9.4,10.6,11.8,13,-5,-4.6,-4.3,-2.6,-0.7,1.1,3,4.9,6.8,8.5,10.1,11.7,13.1,14.1,15.2,16.2,-1.5,-1.1,-0.7,1,2.9,4.8,6.7,8.7,10.6,12.4,14,15.6,16.9,17.8,18.8,19.8,1.7,2.2,2.8,4.5,6.4,8.3,10.3,12.3,14.4,16.2,17.8,19.4,20.7,21.6,22.6,23.6,5,5.6,6.2,8,9.9,11.7,13.8,16,18.2,20,21.6,23.2,24.5,25.4,26.3,27.4,8.4,9.1,9.8,11.6,13.5,15.4,17.5,19.7,21.9,23.8,25.5,27.1,28.5,29.5,30.6,31.7,12,12.8,13.6,15.4,17.3,19.2,21.3,23.5,25.7,27.6,29.4,31.1,32.7,33.9,35.2,36.5,15.6,16.5,17.3,19.1,21.1,23,25.1,27.3,29.5,31.4,33.3,35.2,36.9,38.3,39.8,41.3]
  }
};

const design = {
  tone: { base: '6a5b47', wall: '435134', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '435134', detail: 0.82, t: 'falls', top: [18,4], foot: [-12,-26], w: 4, wide: 40, spread: 1.6, pool: 9 },
    { cap: '435134', detail: 0.82, t: 'falls', top: [-4,26], foot: [-34,-4], w: 3.5, wide: 34, spread: 1.6, pool: false },
    { t: 'rock', at: [-24.1,-20.4], w: 1, d: 0.8, h: 0.5, deg: 45, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-10.9,-39.6], w: 2.2, d: 1.6, h: 1, deg: 1, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-21,-18.9], w: 1.9, d: 1.4, h: 0.9, deg: 26, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-3.6,-34.9], w: 2.3, d: 1.7, h: 1.1, deg: 81, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-18.1,-17.6], w: 1.7, d: 1.3, h: 0.8, deg: 105, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-5.9,-38.7], w: 1.3, d: 1, h: 0.6, deg: 128, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-24.8,-20.4], w: 2.5, d: 1.9, h: 1.1, deg: 54, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [-37.9,-0.8], w: 1, d: 0.8, h: 0.5, deg: 78, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [-32.1,-8.1], w: 1.1, d: 0.8, h: 0.5, deg: 127, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [-37.6,-0.6], w: 1, d: 0.7, h: 0.5, deg: 116, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [-32.9,-9.1], w: 1.8, d: 1.3, h: 0.8, deg: 107, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [-36.7,-0.4], w: 2, d: 1.4, h: 0.9, deg: 40, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [-31.5,-8.9], w: 1.7, d: 1.3, h: 0.8, deg: 50, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [-36.9,-1.4], w: 1.2, d: 0.9, h: 0.6, deg: 22, shape: 'boulder', seed: 18, near: 1 }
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

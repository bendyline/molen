// Gordale Scar: Gordale Scar: a small beck falls between tall limestone walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gordale_scar',
  title: 'Gordale Scar',
  anchor: [-2.1308333333333,54.071944444444],
  heading: 0,
  description: 'Gordale Scar: a small beck falls between tall limestone walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -46.9,
    z: -116.3,
    step: 6,
    nx: 21,
    h: [8.2,8.4,8.8,9.4,10.2,10.9,11.6,12.4,13.1,13.8,14.6,15.4,16.2,17,18,18.9,20.1,21.3,22.7,24.2,25.9,6.9,7.1,7.6,8.3,9.1,9.9,10.7,11.4,12.2,13,13.9,14.7,15.6,16.5,17.4,18.4,19.6,20.9,22.4,23.9,25.6,5.5,5.8,6.4,7.2,8,8.9,9.7,10.5,11.4,12.3,13.2,14.1,15,15.9,16.9,17.9,19.2,20.5,22,23.6,25.3,4.1,4.4,5.1,6,6.9,7.8,8.7,9.6,10.5,11.5,12.5,13.4,14.4,15.4,16.5,17.6,18.9,20.2,21.8,23.3,25.1,2.7,3,3.8,4.7,5.7,6.7,7.7,8.7,9.7,10.7,11.7,12.8,13.9,15,16.1,17.3,18.6,20,21.5,23.1,25,1.3,1.7,2.6,3.6,4.6,5.7,6.8,7.8,8.8,9.9,11,12.2,13.4,14.5,15.8,17,18.4,19.7,21.4,23,24.9,-0.1,0.4,1.3,2.4,3.5,4.6,5.8,6.9,8,9.2,10.4,11.6,12.9,14.1,15.4,16.7,18.1,19.6,21.3,23,24.8,-1.6,-1,0,1.2,2.4,3.6,4.8,6,7.3,8.6,9.8,11.1,12.4,13.8,15.1,16.5,18,19.6,21.3,23,24.8,-3,-2.3,-1.3,0,1.3,2.6,3.9,5.2,6.6,7.9,9.3,10.6,12,13.4,14.9,16.3,17.9,19.5,21.3,23,24.9,-4.4,-3.7,-2.5,-1.2,0.1,1.6,3,4.4,5.9,7.3,8.7,10.2,11.6,13.2,14.7,16.2,17.8,19.5,21.3,23.1,25,-5.8,-5,-3.8,-2.4,-1,0.6,2.1,3.6,5.2,6.7,8.2,9.8,11.4,13,14.6,16.2,17.9,19.6,21.4,23.3,25.2,-7.3,-6.4,-5.1,-3.6,-2,-0.4,1.2,2.9,4.5,6.2,7.8,9.5,11.2,12.9,14.6,16.2,18,19.8,21.6,23.5,25.5,-8.8,-7.8,-6.3,-4.7,-3,-1.3,0.4,2.2,3.9,5.6,7.4,9.2,11,12.8,14.6,16.4,18.2,20.1,22,23.9,25.8,-10.2,-9.1,-7.5,-5.8,-4,-2.2,-0.3,1.5,3.3,5.1,7,9,10.9,12.8,14.7,16.6,18.5,20.4,22.3,24.3,26.2,-11.7,-10.5,-8.8,-6.9,-5,-3.1,-1.1,0.8,2.8,4.8,6.8,8.8,10.9,12.9,14.9,16.9,18.9,20.8,22.8,24.8,26.8,-13.2,-11.8,-10,-8.1,-6,-4,-1.9,0.2,2.3,4.5,6.6,8.7,10.8,13,15.1,17.2,19.3,21.3,23.4,25.4,27.3,-14.7,-13.2,-11.3,-9.2,-7,-4.8,-2.6,-0.4,1.9,4.1,6.4,8.6,10.9,13.2,15.4,17.6,19.8,21.9,24,26.1,27.9,-16.2,-14.6,-12.6,-10.3,-8,-5.6,-3.2,-0.9,1.4,3.8,6.2,8.6,11,13.4,15.7,18,20.2,22.5,24.6,26.7,28.6,-17.6,-16,-13.8,-11.4,-8.9,-6.4,-4,-1.5,1,3.5,6.1,8.6,11.1,13.6,16.1,18.5,20.8,23.1,25.2,27.4,29.3]
  }
};

const design = {
  tone: { base: 'b2afa4', wall: '76816b', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '76816b', detail: 2.6, t: 'falls', top: [25,-84], foot: [-7,-36], w: 3, wide: 96, spread: 1.7, pool: 5 },
    { t: 'rock', at: [0.3,-32.5], w: 5.4, d: 4, h: 2.5, deg: 97, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-15,-38.6], w: 3.6, d: 2.7, h: 1.7, deg: 142, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-4.5,-25.6], w: 4.3, d: 3.2, h: 2, deg: 115, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-18.4,-32.9], w: 3.5, d: 2.6, h: 1.6, deg: 2, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-5.1,-26], w: 6, d: 4.4, h: 2.8, deg: 126, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-19.6,-32.2], w: 4.3, d: 3.2, h: 2, deg: 11, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-5.1,-24.3], w: 3.2, d: 2.4, h: 1.5, deg: 48, shape: 'boulder', seed: 7, near: 1 }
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

// Chatterbox Falls: Chatterbox Falls: a broad white cascade between firs at the head of Princess Louisa Inlet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chatterbox_falls',
  title: 'Chatterbox Falls',
  anchor: [-123.7709069,50.2069015],
  heading: 0,
  description: 'Chatterbox Falls: a broad white cascade between firs at the head of Princess Louisa Inlet.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -43.7,
    z: -59.1,
    step: 6,
    nx: 16,
    h: [27.8,26.3,24.4,22.8,22.2,22.1,24.5,26.9,29.5,31.9,33.3,34.6,35.1,35.6,35.6,35.6,25.7,24.4,22.8,21.3,20.5,20.2,22.3,24.5,27.3,29.9,31,32.1,32.6,33.1,33.1,33.1,23.3,22.2,20.8,19.5,18.7,18.3,20.2,22.2,25,27.7,28.7,29.6,30.1,30.5,30.5,30.5,20.1,19.3,18.1,17.1,16.8,16.8,18.4,20.2,22.8,25.3,26.3,27.2,27.4,27.6,27.6,27.6,17,16.4,15.5,14.7,14.7,15,16.5,18.1,20.5,22.8,23.8,24.7,24.7,24.7,24.7,24.7,14.1,13.5,12.8,12.3,12.3,12.5,14,15.6,17.7,19.8,20.8,21.7,21.7,21.7,21.7,21.7,11.1,10.6,10.1,9.7,9.8,10,11.4,12.9,14.8,16.7,17.7,18.6,18.6,18.6,18.6,18.6,8,7.7,7.2,6.8,7.2,7.6,8.4,9.4,11.4,13.3,14.3,15.2,15.2,15.2,15.2,15.2,4.9,4.8,4.3,4,4.4,4.9,5.4,6,7.9,9.7,10.8,11.8,11.8,11.8,11.8,11.8,2.1,1.8,1.3,1,1.2,1.5,1.9,2.5,4.2,5.8,6.8,7.8,7.8,7.8,8.1,8.4,-0.6,-1.1,-1.6,-1.9,-2,-1.9,-1.5,-0.9,0.5,1.9,2.9,3.8,3.8,3.8,4.4,4.9,-3,-3.5,-4,-4.5,-4.7,-5,-4.8,-4.4,-3.2,-2,-1,-0.1,-0.1,-0.1,0.4,0.9,-5.4,-5.9,-6.4,-7,-7.5,-7.9,-8,-7.9,-6.9,-5.9,-4.9,-4,-3.9,-3.9,-3.4,-3,-7.4,-8,-8.7,-9.4,-9.9,-10.4,-10.9,-11.3,-10.6,-9.8,-8.8,-7.9,-7.6,-7.3,-6.6,-5.9,-9.4,-10,-11,-11.8,-12.3,-12.9,-13.8,-14.6,-14.2,-13.7,-12.8,-11.8,-11.3,-10.8,-9.8,-8.8,-11.2,-11.9,-12.6,-13.3,-14.1,-14.9,-15.9,-16.7,-16.7,-16.7,-16,-15.3,-14.5,-13.7,-12.5,-11.2,-12.9,-13.8,-14.2,-14.8,-15.9,-16.9,-17.9,-18.8,-19.2,-19.6,-19.1,-18.7,-17.7,-16.7,-15.2,-13.7,-14.4,-15.3,-15.7,-16.3,-17.3,-18.3,-19.3,-20.2,-20.9,-21.6,-21.3,-21.1,-19.9,-18.7,-17.2,-15.7,-15.9,-16.8,-17.2,-17.8,-18.8,-19.7,-20.7,-21.7,-22.6,-23.5,-23.5,-23.4,-22,-20.6,-19.1,-17.6,-17,-17.8,-18.5,-19.3,-20.3,-21.2,-22.2,-23.2,-24.1,-25,-24.8,-24.5,-23.5,-22.5,-21,-19.6,-18.2,-18.9,-19.8,-20.8,-21.8,-22.7,-23.7,-24.7,-25.6,-26.5,-26,-25.6,-25.1,-24.5,-23,-21.5]
  }
};

const design = {
  tone: { base: '7a766c', wall: '475441', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '475441', detail: 2.6, t: 'falls', top: [-8,-40], foot: [8,38], w: 14, wide: 64, spread: 1.9 },
    { t: 'rock', at: [22.3,30.9], w: 2.6, d: 1.9, h: 1.2, deg: 89, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-11.4,44.6], w: 2.1, d: 1.5, h: 0.9, deg: 19, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [26.8,47.3], w: 1.7, d: 1.2, h: 0.8, deg: 168, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-9.5,42.6], w: 3.8, d: 2.8, h: 1.7, deg: 54, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [27.8,48.5], w: 4.1, d: 3, h: 1.9, deg: 151, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-10.8,46.5], w: 2.1, d: 1.6, h: 1, deg: 62, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [27.5,37.9], w: 2.2, d: 1.6, h: 1, deg: 162, shape: 'boulder', seed: 7, near: 1 }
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

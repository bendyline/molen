// Epupa Falls: Epupa Falls: the Kunene drops in many streams between orange rocks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'epupa_falls',
  title: 'Epupa Falls',
  anchor: [13.2433681,-16.9999281],
  heading: 0,
  description: 'Epupa Falls: the Kunene drops in many streams between orange rocks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -77,
    z: -108,
    step: 9,
    nx: 19,
    h: [-3.9,-2.3,-0.6,0.7,2,2.7,3.3,3.8,4.3,5.4,6.6,7.6,8.5,9.4,10.2,11.1,11.9,12.6,13.3,-4.8,-3.3,-1.8,-0.4,0.9,1.6,2.2,2.7,3.1,4.1,5.1,6.1,7.1,8.1,9,10.1,11.2,12.2,13.1,-6.3,-4.8,-3.3,-2.2,-1,-0.2,0.6,1.2,1.7,2.6,3.6,4.6,5.6,6.6,7.5,8.8,10.1,11.2,12.2,-8,-6.5,-5.1,-4.1,-3.2,-2.1,-1,-0.4,0.2,1.1,2.1,3.2,4.2,5.3,6.4,7.7,9.1,10.2,11.2,-9.9,-8.8,-7.6,-6.6,-5.6,-4.3,-3,-2.1,-1.3,-0.4,0.6,1.9,3.2,4.5,5.9,7,8.2,9.2,10.2,-11.9,-11,-10.1,-9.1,-8.1,-6.5,-4.9,-3.7,-2.5,-1.5,-0.6,0.9,2.5,3.9,5.4,6.4,7.4,8.3,9.2,-13.8,-13.2,-12.5,-11.5,-10.5,-8.5,-6.4,-4.7,-3.1,-2,-1,0.6,2.4,3.7,4.9,5.9,6.9,7.6,8.3,-15.4,-14.9,-14.4,-13.4,-12.2,-9.9,-7.5,-5.5,-3.4,-2.2,-1.1,0.7,2.6,3.7,4.6,5.5,6.5,7.1,7.7,-15.9,-15.4,-14.9,-13.6,-12.3,-9.9,-7.5,-5.5,-3.4,-1.8,-0.2,1.4,3.1,3.9,4.6,5.5,6.5,7.1,7.7,-15.9,-15.4,-14.9,-13.4,-11.8,-9.6,-7.3,-5.2,-3.2,-1.3,0.6,2.1,3.6,4.3,4.8,5.6,6.5,7.1,7.7,-14.4,-13.9,-13.4,-11.6,-9.9,-8.1,-6.2,-4.2,-2.2,-0.5,1.1,2.6,4.1,4.8,5.3,5.9,6.6,7.1,7.7,-13,-12.5,-11.9,-10,-8.1,-6.7,-5.2,-3.3,-1.3,0.2,1.6,3,4.5,5.2,5.7,6.2,6.7,7.3,7.8,-12,-11.3,-10.5,-8.8,-7.1,-5.6,-4.2,-2.5,-0.9,0.6,2.1,3.4,4.5,5.2,5.7,6.4,7.2,7.8,8.2,-10.5,-9.6,-8.7,-7.2,-5.8,-4.3,-2.8,-1.4,-0.1,1.2,2.6,3.5,4.4,5,5.6,6.5,7.5,8.1,8.5,-6.5,-5.9,-5.2,-4,-2.8,-1.3,0.2,1.1,1.9,2.4,2.7,3.1,3.5,4.2,5,6,7,7.6,8.1,-3,-2.5,-2,-1,0,1.5,2.9,3.4,3.8,3.4,2.9,2.8,2.8,3.5,4.5,5.5,6.4,7.1,7.7,-1.5,-0.8,0,1.2,2.5,3.7,4.9,5,4.9,4.2,3.4,3.1,2.8,3.3,4,5,6,6.8,7.6,-0.5,0.6,1.6,3.1,4.7,5.7,6.7,6.4,6,5,3.9,3.4,2.9,3.2,3.6,4.5,5.6,6.6,7.5,-1.9,-0.4,1.2,2.9,4.6,5.7,6.7,6.6,6.4,5.5,4.5,3.9,3.4,3.5,3.7,4.5,5.6,6.6,7.5,-3.3,-1.3,0.6,2.6,4.5,5.6,6.6,6.7,6.8,5.9,5,4.4,3.9,3.8,3.8,4.6,5.6,6.6,7.6,-4.3,-2.3,-0.3,1.6,3.6,4.9,6.1,6.5,6.7,6.4,5.9,5.4,4.9,5.1,5.3,5.7,6.2,6.9,7.6,-5.3,-3.3,-1.3,0.6,2.6,4.1,5.6,6.2,6.7,6.7,6.8,6.4,6,6.3,6.7,6.8,6.8,7.2,7.7,-5.3,-3.8,-2.3,-0.6,1.1,2.8,4.5,5.4,6.2,6.5,6.7,6.8,6.9,7.2,7.7,7.8,7.8,7.8,7.8,-5.3,-4.2,-3.2,-1.8,-0.4,1.5,3.5,4.6,5.7,6.2,6.7,7.2,7.7,8.2,8.7,8.8,8.8,8.4,8]
  }
};

const design = {
  tone: { base: 'a5734c', wall: '685f42', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '685f42',
      detail: 0.82,
      t: 'falls',
      top: [54,36],
      foot: [-52,-16],
      w: 46,
      wide: 110,
      spread: 1.1,
      pool: false
    },
    {
      cap: '685f42',
      detail: 0.82,
      t: 'falls',
      top: [56,-62],
      foot: [-46,-54],
      w: 36,
      wide: 84,
      spread: 1.1,
      pool: false
    },
    { t: 'rock', at: [-71.3,14.2], w: 3.3, d: 2.5, h: 1.5, deg: 84, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-56.2,-48.8], w: 6.3, d: 4.7, h: 2.9, deg: 59, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-61.4,13.5], w: 5.9, d: 4.4, h: 2.7, deg: 50, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-41.5,-50.9], w: 4.7, d: 3.5, h: 2.2, deg: 4, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-61.4,15.8], w: 4.3, d: 3.2, h: 2, deg: 167, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-53.4,-49.2], w: 6.5, d: 4.8, h: 3, deg: 53, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-69.9,10.2], w: 7.1, d: 5.3, h: 3.3, deg: 136, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [-38.1,-26.8], w: 4.8, d: 3.5, h: 2.2, deg: 124, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [-56.2,-79.6], w: 5.1, d: 3.8, h: 2.3, deg: 42, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [-38.6,-25.7], w: 5.1, d: 3.8, h: 2.3, deg: 129, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [-47.9,-75.6], w: 4.4, d: 3.3, h: 2, deg: 24, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [-56.6,-32.2], w: 2.5, d: 1.8, h: 1.1, deg: 113, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [-45.6,-77.5], w: 2.4, d: 1.8, h: 1.1, deg: 4, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [-39.7,-33.5], w: 3.2, d: 2.4, h: 1.5, deg: 23, shape: 'boulder', seed: 18, near: 1 }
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

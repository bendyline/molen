// Sliding Rock: Sliding Rock: a broad sheet of water runs down a smooth sloping rock into a pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sliding_rock',
  title: 'Sliding Rock',
  anchor: [-82.787252777778,35.311022222222],
  heading: 0,
  description: 'Sliding Rock: a broad sheet of water runs down a smooth sloping rock into a pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32,
    z: -33,
    step: 6,
    nx: 19,
    h: [-1.3,-3.1,-4.8,-5.9,-7,-7.8,-8.3,-8.7,-8.7,-8.7,-8.7,-8.9,-9.2,-9.6,-10.2,-10.8,-10.7,-10.7,-9.9,1.1,-0.9,-2.9,-4.3,-5.7,-6.9,-7.6,-8.4,-8.8,-9,-9.3,-9.8,-10.2,-10.8,-11.4,-12,-11.9,-11.9,-11.1,3.5,1.2,-1,-2.7,-4.4,-5.9,-7,-8.1,-8.8,-9.3,-9.9,-10.6,-11.2,-11.9,-12.5,-13.1,-13.1,-13.1,-12.4,5.6,3.3,1,-0.7,-2.5,-4.1,-5.4,-6.7,-7.7,-8.6,-9.6,-10.6,-11.7,-12.6,-13.4,-14.2,-14.1,-14.1,-13.3,7.6,5.3,3.1,1.3,-0.5,-2.2,-3.6,-5.1,-6.4,-7.7,-9.1,-10.5,-12,-13.2,-14.3,-15.3,-15.1,-14.9,-14.2,9.5,7.3,5.1,3.2,1.4,-0.3,-1.9,-3.5,-5.2,-6.8,-8.5,-10.4,-12.2,-13.7,-15,-16.2,-15.9,-15.7,-14.9,11,8.9,6.8,5,3.2,1.4,-0.3,-2,-3.9,-5.9,-7.8,-10,-12.2,-13.9,-15.3,-16.7,-16.4,-16.2,-15.4,12.6,10.5,8.5,6.7,4.9,3.1,1.3,-0.6,-2.7,-4.9,-7.2,-9.6,-12.1,-14,-15.7,-17.2,-17,-16.7,-15.9,14.1,12,10,8.2,6.4,4.5,2.6,0.7,-1.5,-3.9,-6.3,-8.9,-11.5,-13.6,-15.4,-17.1,-17,-16.9,-16.3,15.6,13.5,11.4,9.5,7.7,5.8,3.9,1.9,-0.4,-2.8,-5.3,-8,-10.7,-12.9,-14.8,-16.7,-16.8,-17,-16.6]
  }
};

const design = {
  tone: { base: '8a6a4c', wall: '51553a', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '51553a',
      detail: 2.6,
      t: 'falls',
      top: [-14,-7],
      foot: [58,-7],
      w: 17,
      wide: 44,
      spread: 1.35,
      batter: 3.4,
      pool: 12,
      poolColor: '6f7f6a'
    },
    { t: 'rock', at: [64.3,-24.2], w: 2.6, d: 1.9, h: 1.2, deg: 116, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [70,10.8], w: 2.3, d: 1.7, h: 1.1, deg: 81, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [66.2,-19.7], w: 1.5, d: 1.1, h: 0.7, deg: 36, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [66.1,7.2], w: 1.9, d: 1.4, h: 0.9, deg: 133, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [66.3,-22.2], w: 1.8, d: 1.4, h: 0.8, deg: 27, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [70.4,5.6], w: 2.7, d: 2, h: 1.2, deg: 71, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [58.6,-23.3], w: 1.7, d: 1.3, h: 0.8, deg: 87, shape: 'boulder', seed: 7, near: 1 }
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

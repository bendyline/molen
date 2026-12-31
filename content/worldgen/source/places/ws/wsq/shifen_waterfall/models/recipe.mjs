// Shifen Waterfall: Shifen Waterfall: a 40 m wide curtain over a curved ledge into a deep green pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shifen_waterfall',
  title: 'Shifen Waterfall',
  anchor: [121.78773889,25.04938889],
  heading: 0,
  description: 'Shifen Waterfall: a 40 m wide curtain over a curved ledge into a deep green pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -68.5,
    z: -23.3,
    step: 7,
    nx: 22,
    h: [26.1,26.9,27.6,27.5,26.8,25.6,21.5,17.5,13,8.4,4.4,2.3,0.3,-2.1,-4.7,-6.9,-8.1,-9.2,-7.6,-5.3,-3.6,-3.4,27.3,27.7,28.1,27.3,25.9,24,19.9,15.8,11.7,7.6,3.9,1.6,-0.8,-2.7,-4.5,-5.9,-6.4,-6.9,-5.9,-4.6,-3.7,-3.7,26.8,27.3,27.9,26.7,24.5,22,17.8,13.6,9.6,5.7,2.2,-0.1,-2.4,-4,-5.3,-6.4,-6.7,-6.9,-6,-4.8,-3.9,-3.6,25.9,26.7,27.4,25.9,23,19.9,15.6,11.2,7.3,3.6,0.2,-1.9,-4.1,-5.4,-6.4,-7.2,-7.3,-7.4,-6.4,-5.2,-4.2,-3.6,24.4,25.3,26.2,24.5,21.3,17.9,13.5,9.1,5.2,1.6,-1.7,-3.6,-5.6,-6.7,-7.4,-7.9,-7.9,-7.8,-6.7,-5.4,-4.2,-3.2,21.6,22.7,23.7,22.1,19.1,15.9,11.7,7.5,3.6,0,-3.2,-5,-6.8,-7.7,-8.3,-8.7,-8.4,-8.2,-6.8,-5.2,-3.7,-2.4,18.9,20,21.2,19.8,16.9,13.9,9.8,5.8,2,-1.6,-4.8,-6.4,-8,-8.8,-9.2,-9.4,-9,-8.6,-7,-5,-3.2,-1.6,16,17.1,18.1,17.1,15,12.6,8.9,5.2,1.7,-1.7,-4.6,-6.2,-7.8,-8.3,-8.5,-8.3,-7.4,-6.6,-4.8,-2.8,-0.9,0.9,13.2,14.1,15,14.4,13.2,11.5,8.1,4.6,1.5,-1.6,-4.3,-5.9,-7.5,-7.7,-7.5,-6.9,-5.6,-4.3,-2.4,-0.4,1.6,3.5,11,11.7,12.5,12.3,11.6,10.6,7.7,4.7,2,-0.7,-3.2,-4.7,-6.2,-6.3,-5.9,-5.1,-3.4,-1.8,0.2,2.2,4.3,6.2,9.7,10.3,10.9,10.9,10.6,9.9,7.8,5.7,3.4,1,-1.1,-2.5,-3.8,-3.9,-3.5,-2.7,-0.8,1,3,5.1,7.1,9.1,8.5,8.9,9.4,9.5,9.5,9.3,8,6.7,4.9,2.8,1,-0.2,-1.4,-1.4,-1,-0.2,1.8,3.8,5.9,7.9,9.9,11.9,9.6,9.8,10.1,10.1,9.9,9.6,8.7,7.8,6.6,5.1,3.8,2.9,2.1,2.2,2.8,3.7,5.6,7.5,9.3,11.2,13.1,14.9,10.8,10.9,11,10.8,10.4,10.1,9.5,9,8.2,7.5,6.7,6.1,5.6,6,6.7,7.8,9.4,11.1,12.8,14.5,16.2,17.9,12.3,12.3,12.3,12,11.5,11.1,10.8,10.5,10.2,9.9,9.6,9.4,9.1,9.7,10.5,11.6,13.1,14.6,16.2,17.8,19.4,20.9,14.3,14.3,14.3,13.9,13.3,12.7,12.5,12.4,12.4,12.5,12.6,12.6,12.6,13.3,14.2,15.2,16.5,17.9,19.4,21,22.5,23.9,16.3,16.3,16.3,15.8,15,14.3,14.3,14.3,14.6,15,15.5,15.8,16.2,16.9,17.8,18.8,19.9,21.1,22.6,24.2,25.7,26.9,19.1,19,18.8,18.3,17.7,17.1,17,16.8,17.2,17.8,18.3,18.9,19.4,20.3,21.3,22.4,23.4,24.4,25.7,27.2,28.5,29.5]
  }
};

const design = {
  tone: { base: '5d5c4d', wall: '405136', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '405136',
      detail: 2.6,
      t: 'falls',
      top: [-44,50],
      foot: [29,18],
      w: 38,
      wide: 84,
      spread: 1.05,
      split: [[-0.5,-0.42],[0.3,0.38]],
      pool: 26,
      poolColor: '3f7f6a'
    },
    { t: 'rock', at: [26.4,-12.2], w: 2.4, d: 1.8, h: 1.1, deg: 177, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [31.9,46.6], w: 2.8, d: 2.1, h: 1.3, deg: 18, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [29.2,-18.1], w: 2.5, d: 1.9, h: 1.2, deg: 153, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [69.7,41.9], w: 4.4, d: 3.3, h: 2, deg: 4, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [10.4,-12.8], w: 3.9, d: 2.9, h: 1.8, deg: 96, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [38.2,46.4], w: 4.8, d: 3.5, h: 2.2, deg: 7, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [13.3,-14.5], w: 2.3, d: 1.7, h: 1.1, deg: 44, shape: 'boulder', seed: 7, near: 1 }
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

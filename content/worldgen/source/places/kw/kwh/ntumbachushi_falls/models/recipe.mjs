// Ntumbachushi Falls: Ntumbachushi Falls: twin streams fall side by side over a brown ledge into a wide pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ntumbachushi_falls',
  title: 'Ntumbachushi Falls',
  anchor: [28.9443838,-9.8539256],
  heading: 0,
  description: 'Ntumbachushi Falls: twin streams fall side by side over a brown ledge into a wide pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -83.7,
    z: -62.1,
    step: 7,
    nx: 24,
    h: [-18.3,-17.4,-16.4,-15.4,-14.6,-13.8,-13,-11.4,-9.9,-8.2,-6.4,-4.5,-2.7,-0.8,1.1,2.2,3.4,4.5,5.7,6.8,7.4,7.8,8.1,8.5,-18.1,-17.6,-16.8,-16,-15.3,-14.6,-13.7,-12,-10.4,-8.5,-6.6,-4.6,-2.7,-0.8,1.1,2.3,3.6,4.9,6,7.1,7.9,8.4,8.9,9.1,-18,-17.7,-17.2,-16.7,-16,-15.3,-14.4,-12.6,-10.8,-8.9,-6.7,-4.6,-2.7,-0.8,1.1,2.5,3.9,5.2,6.3,7.5,8.3,9,9.6,9.7,-17.9,-17.8,-17.5,-17.2,-16.5,-15.7,-14.8,-12.9,-11.1,-9,-6.7,-4.4,-2.5,-0.6,1.3,2.7,4.2,5.6,6.7,7.8,8.7,9.4,10.2,10.1,-17.7,-17.8,-17.7,-17.5,-16.8,-15.8,-14.8,-12.9,-11.1,-9,-6.5,-4.1,-2.1,-0.2,1.7,3.1,4.6,6,7.1,8.2,9.1,9.8,10.6,10.4,-17.6,-17.9,-17.9,-17.9,-17,-16,-14.8,-12.9,-11.1,-8.9,-6.3,-3.7,-1.7,0.2,2.1,3.5,5,6.4,7.5,8.6,9.5,10.2,11,10.6,-17.3,-17.6,-17.5,-17.3,-16.5,-15.4,-14.2,-12.3,-10.5,-8.3,-5.8,-3.3,-1.3,0.6,2.4,3.9,5.4,6.8,7.9,9,9.7,10.2,10.7,10.5,-16.9,-17.2,-16.9,-16.6,-15.7,-14.6,-13.5,-11.6,-9.7,-7.6,-5.3,-2.9,-0.9,0.9,2.8,4.3,5.8,7.1,8.2,9.3,9.9,10.1,10.3,10.2,-16.5,-16.7,-16.3,-15.8,-14.9,-13.8,-12.6,-10.8,-8.9,-6.9,-4.7,-2.4,-0.5,1.3,3.1,4.6,6.1,7.5,8.5,9.6,10,10,10,10,-15.4,-15.5,-14.9,-14.4,-13.4,-12.3,-11.1,-9.4,-7.7,-5.8,-3.7,-1.6,0.2,1.8,3.5,4.9,6.2,7.4,8.4,9.3,9.7,9.9,10,9.9,-14.4,-14.3,-13.6,-12.9,-11.9,-10.8,-9.6,-8.1,-6.5,-4.8,-2.8,-0.9,0.8,2.3,3.9,5.1,6.3,7.4,8.2,9,9.5,9.7,10,9.7,-13.2,-12.9,-12.1,-11.3,-10.3,-9.1,-8,-6.6,-5.1,-3.6,-1.8,-0.1,1.4,2.9,4.2,5.4,6.5,7.5,8.2,9,9.5,9.8,10.2,9.8,-11.9,-11.4,-10.4,-9.5,-8.4,-7.3,-6.2,-4.9,-3.6,-2.2,-0.7,0.7,2.1,3.3,4.6,5.7,6.9,7.9,8.6,9.3,9.8,10.2,10.6,10,-10.5,-9.8,-8.7,-7.6,-6.5,-5.5,-4.4,-3.2,-2,-0.9,0.4,1.6,2.7,3.8,4.9,6.1,7.2,8.2,8.9,9.7,10.2,10.6,11,10.3,-9.1,-8.3,-7.2,-6.1,-5,-3.9,-2.8,-1.8,-0.7,0.2,1.2,2.1,3,4,5,6.3,7.5,8.6,9.4,10.3,10.7,11,11.3,10.7,-7.7,-6.9,-5.7,-4.6,-3.5,-2.4,-1.3,-0.4,0.5,1.3,1.9,2.5,3.3,4.1,5,6.4,7.8,9.1,10,11,11.4,11.5,11.7,11.2,-6.4,-5.4,-4.3,-3.2,-2,-0.9,0.2,0.9,1.7,2.2,2.6,2.9,3.5,4.3,5.1,6.6,8.1,9.5,10.5,11.6,12,12,12,11.7,-5.6,-4.7,-3.5,-2.4,-1.3,-0.1,0.9,1.5,2.1,2.6,2.9,3.3,3.9,4.7,5.4,6.8,8.2,9.5,10.5,11.6,12.1,12.2,12.4,12.3,-4.9,-3.9,-2.8,-1.7,-0.5,0.6,1.6,2.1,2.5,2.9,3.3,3.7,4.3,5.1,5.8,7.1,8.3,9.5,10.5,11.6,12.2,12.5,12.8,13,-4.1,-3.2,-2.1,-1.1,0,1.1,2.1,2.5,2.9,3.3,3.7,4.1,4.7,5.5,6.2,7.3,8.3,9.3,10.4,11.5,12.2,12.6,13,13.5]
  }
};

const design = {
  tone: { base: '6f6250', wall: '4c583e', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '4c583e',
      detail: 2.6,
      t: 'falls',
      top: [54,22],
      foot: [-54,-22],
      w: 16,
      wide: 90,
      spread: 1.35,
      split: [[-0.1,0.12]]
    },
    { t: 'rock', at: [-67.2,-3.5], w: 5.3, d: 3.9, h: 2.4, deg: 53, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-51.5,-40.4], w: 3.7, d: 2.7, h: 1.7, deg: 74, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-70.6,-9.4], w: 5.1, d: 3.8, h: 2.4, deg: 100, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-48,-43], w: 4.2, d: 3.1, h: 1.9, deg: 145, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-65.4,-5.1], w: 5.5, d: 4.1, h: 2.5, deg: 64, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-62.1,-44.9], w: 4.3, d: 3.2, h: 2, deg: 61, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-77.7,-7.5], w: 5.2, d: 3.8, h: 2.4, deg: 80, shape: 'boulder', seed: 7, near: 1 }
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

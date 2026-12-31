// Turner Falls: Turner Falls: Honey Creek fans out over a mossy travertine dome into a swimming hole.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'turner_falls',
  title: 'Turner Falls',
  anchor: [-97.148611111111,34.425277777778],
  heading: 0,
  description: 'Turner Falls: Honey Creek fans out over a mossy travertine dome into a swimming hole.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -6.9,
    z: -84.7,
    step: 6,
    nx: 17,
    h: [-2.8,-5.4,-7.9,-10.5,-12.9,-15.2,-17.3,-19,-20.7,-21.4,-22,-22.4,-22.5,-22.6,-22.6,-22.6,-22.7,0.1,-2.5,-5.4,-8.3,-11.4,-14.6,-17.2,-19.4,-21.5,-22.1,-22.4,-22.6,-22.5,-22.4,-22.3,-22.4,-22.4,3.3,0.7,-2.5,-5.7,-9.6,-13.5,-16.9,-19.5,-22.1,-22.6,-22.7,-22.7,-22.4,-22.2,-22.1,-22.1,-22.1,6.2,3.5,0.2,-3.3,-7.9,-12.5,-16.4,-19.5,-22.6,-23.1,-23,-22.8,-22.4,-22,-21.8,-21.9,-21.9,7.3,4.7,1.4,-2,-6.7,-11.4,-15.6,-19,-22.3,-23,-23.1,-23.1,-22.6,-22.1,-21.9,-21.8,-21.8,8.4,5.8,2.7,-0.6,-5.5,-10.4,-14.7,-18.4,-22.1,-23,-23.3,-23.4,-22.8,-22.3,-21.9,-21.8,-21.6,7.9,5.5,2.6,-0.4,-5,-9.5,-13.7,-17.5,-21.2,-22.4,-23,-23.3,-22.8,-22.3,-21.9,-21.6,-21.4,6.1,3.8,1.4,-1.2,-5,-8.9,-12.6,-16.2,-19.8,-21.3,-22.3,-23,-22.6,-22.3,-21.9,-21.5,-21.1,4.3,2.2,0.1,-2,-5.1,-8.2,-11.5,-15,-18.4,-20.2,-21.6,-22.7,-22.5,-22.2,-21.8,-21.3,-20.8,2.1,0.4,-0.9,-2.3,-4.5,-6.7,-9.2,-12.2,-15.2,-17.1,-18.8,-20.1,-20.3,-20.5,-20.5,-20.3,-20.1,-0.2,-1.4,-2,-2.7,-3.8,-5,-6.8,-9.4,-11.9,-13.9,-15.7,-17.3,-17.9,-18.6,-19,-19.2,-19.4,-1.9,-2.6,-2.5,-2.5,-2.8,-3.1,-4.1,-6.2,-8.2,-10.2,-12.2,-14,-15.1,-16.3,-17.1,-17.8,-18.4,-2.3,-2.4,-1.7,-1.1,-0.8,-0.4,-0.8,-2.3,-3.7,-5.6,-7.6,-9.5,-11.1,-12.7,-14.2,-15.4,-16.7,-2.6,-2.1,-0.9,0.2,1.3,2.3,2.5,1.6,0.7,-1,-3,-5,-7.1,-9.2,-11.2,-13.1,-15.1,-1.4,-0.5,1,2.4,3.7,5.1,5.6,5.2,4.7,3,1.1,-1,-3.4,-5.9,-8.3,-10.6,-13,0.6,1.9,3.4,5,6.4,7.9,8.6,8.5,8.3,6.8,4.9,2.8,0.1,-2.6,-5.3,-8.1,-10.8,2.7,4.3,5.9,7.5,9.1,10.6,11.6,11.8,11.9,10.5,8.6,6.5,3.6,0.6,-2.4,-5.5,-8.6,5.9,7.4,8.8,10.1,11.3,12.5,13.3,13.6,13.9,12.5,10.8,8.8,5.9,3,-0.1,-3.2,-6.3,9.2,10.6,11.6,12.6,13.5,14.4,15.1,15.5,15.9,14.6,13,11.1,8.2,5.3,2.3,-0.9,-4]
  }
};

const design = {
  tone: { base: '9c9276', wall: '5c6648', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '5c6648',
      detail: 2.6,
      t: 'falls',
      top: [23,-4],
      foot: [49,-42],
      w: 9,
      wide: 60,
      spread: 2.2,
      pool: 24,
      poolColor: '8fae9a',
      batter: 0.35
    },
    { t: 'rock', at: [37.9,-78.8], w: 3.5, d: 2.6, h: 1.6, deg: 97, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [79.2,-25.1], w: 1.6, d: 1.2, h: 0.7, deg: 85, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [32.3,-61], w: 3.5, d: 2.6, h: 1.6, deg: 117, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [72.3,-31.1], w: 2.3, d: 1.7, h: 1.1, deg: 114, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [17.9,-60], w: 1.8, d: 1.3, h: 0.8, deg: 151, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [75.3,-19.2], w: 2.9, d: 2.1, h: 1.3, deg: 160, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [32.9,-63.2], w: 2, d: 1.4, h: 0.9, deg: 12, shape: 'boulder', seed: 7, near: 1 }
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

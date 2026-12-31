// Steinsdalsfossen: Steinsdalsfossen: a broad, bright fall down a wooded slope, with a path behind the water.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'steinsdalsfossen',
  title: 'Steinsdalsfossen',
  anchor: [6.102778,60.370833],
  heading: 0,
  description: 'Steinsdalsfossen: a broad, bright fall down a wooded slope, with a path behind the water.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -47.2,
    z: -49.5,
    step: 6,
    nx: 18,
    h: [26.2,25.3,24.6,23.9,23.3,22.4,21.5,20.4,19,17.4,15.3,13,10.5,7.8,4.9,2,-0.9,-3.8,24.6,23.7,22.9,22.2,21.5,20.8,20,18.9,17.5,15.9,13.6,11.1,8.4,5.6,2.7,-0.2,-3,-5.6,23.4,22.3,21.5,20.7,20,19.3,18.5,17.4,15.9,14.2,11.7,9.1,6.1,3.2,0.2,-2.6,-5.2,-7.5,22.6,21.4,20.4,19.5,18.7,18,17.1,15.9,14.3,12.4,9.7,6.8,3.6,0.4,-2.6,-5.3,-7.6,-9.6,22.4,21,19.9,18.8,17.9,16.9,15.8,14.2,12.3,10.1,6.9,3.7,0.2,-3.1,-6.1,-8.6,-10.6,-12.4,22.3,20.9,19.5,18.3,17.1,15.8,14.3,12.4,10,7.4,3.8,0.1,-3.6,-6.8,-9.8,-12.2,-13.9,-15.3,22.5,21,19.5,18,16.4,14.6,12.7,10.1,7.2,4,0,-4,-7.8,-11,-13.8,-15.9,-17.3,-18.4,22.4,20.9,19.3,17.5,15.6,13.3,10.7,7.5,3.9,0.1,-4.2,-8.3,-12.2,-15.2,-17.7,-19.6,-20.7,-21.4,22.2,20.7,18.9,16.9,14.5,11.7,8.5,4.5,0.3,-4.1,-8.6,-12.7,-16.5,-19.3,-21.6,-23.1,-23.9,-24.5,21.4,20.1,18.1,15.8,13,9.4,5.6,1.1,-3.6,-8.4,-12.8,-16.9,-20.5,-23,-25,-26.1,-26.8,-27.2,20.3,19,16.9,14.4,11.1,7.1,2.8,-2.2,-7.2,-12.2,-16.6,-20.5,-23.9,-26.1,-27.7,-28.6,-29.1,-29.5,18.8,17.6,15.5,12.8,9.1,4.7,0,-5.3,-10.5,-15.7,-20,-23.7,-26.7,-28.6,-30,-30.7,-31.1,-31.4,16.5,15.6,13.6,10.9,7.3,2.8,-2.1,-7.5,-12.6,-17.7,-21.8,-25.4,-28.2,-30,-31.3,-31.9,-32.3,-32.6,14,13.5,11.7,9.2,5.5,1.1,-3.9,-9.1,-14.2,-19.2,-23.1,-26.5,-29.2,-30.9,-32.1,-32.7,-33.2,-33.4,11.3,11.2,9.7,7.5,4,-0.3,-5,-10.1,-15,-19.8,-23.5,-26.8,-29.4,-31.1,-32.3,-33.1,-33.6,-33.9,8.7,9,7.9,6,3,-1,-5.4,-10.1,-14.7,-19.3,-22.9,-26.1,-28.7,-30.5,-32,-32.9,-33.6,-34,6.2,6.9,6.1,4.6,2,-1.6,-5.6,-9.9,-14.2,-18.5,-22,-25.1,-27.8,-29.8,-31.4,-32.6,-33.4,-34,4,4.9,4.5,3.3,1,-2.1,-5.6,-9.6,-13.6,-17.5,-20.8,-23.9,-26.6,-28.7,-30.5,-31.9,-32.9,-33.7,2.1,3,2.7,1.7,-0.4,-3.1,-6.2,-9.7,-13.2,-16.7,-19.8,-22.8,-25.5,-27.7,-29.7,-31.3,-32.4,-33.3]
  }
};

const design = {
  tone: { base: '5f5c54', wall: '48593d', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '48593d',
      detail: 2.6,
      t: 'falls',
      top: [-20,-13],
      foot: [31,22],
      w: 12,
      wide: 76,
      spread: 2,
      batter: 0.4,
      pool: 10
    },
    { t: 'rock', at: [40.7,6.7], w: 2.8, d: 2, h: 1.3, deg: 140, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [23.6,34.1], w: 3.3, d: 2.4, h: 1.5, deg: 124, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [41,9.2], w: 3.8, d: 2.8, h: 1.7, deg: 30, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [29.8,37.9], w: 4.7, d: 3.5, h: 2.2, deg: 61, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [47.2,12.2], w: 2.9, d: 2.1, h: 1.3, deg: 69, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [29.7,40.7], w: 4.9, d: 3.6, h: 2.2, deg: 148, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [45,15.5], w: 4.1, d: 3.1, h: 1.9, deg: 88, shape: 'boulder', seed: 7, near: 1 }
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

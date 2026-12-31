// Cumberland Falls: Cumberland Falls: a level 38 m wide curtain over a sandstone ledge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cumberland_falls',
  title: 'Cumberland Falls',
  anchor: [-84.345192,36.838549],
  heading: 0,
  description: 'Cumberland Falls: a level 38 m wide curtain over a sandstone ledge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -64.4,
    z: -62.4,
    step: 6,
    nx: 22,
    h: [35.8,32,26.8,20.3,13.8,6,-1.9,-7.2,-9.5,-11.9,-11.5,-10.9,-10.6,-10.8,-11,-11.1,-11.2,-11.2,-11,-10.8,-10,-9,35.4,31.5,26.4,20.3,14.2,6.6,-0.9,-6.3,-9,-11.7,-11.4,-10.8,-10.5,-10.7,-10.9,-10.9,-10.9,-10.8,-10.3,-9.8,-8.9,-7.9,35,31,26,20.2,14.4,7.1,-0.1,-5.4,-8.3,-11.3,-11.2,-10.8,-10.5,-10.7,-10.8,-10.7,-10.6,-10.3,-9.5,-8.8,-7.8,-6.7,34.3,30.2,25.3,19.7,14.2,7.3,0.5,-4.6,-7.7,-10.7,-10.7,-10.4,-10.2,-10.4,-10.5,-10.3,-10,-9.6,-8.7,-7.8,-6.8,-5.7,33.2,29,24.1,18.7,13.2,6.9,0.5,-4.2,-6.9,-9.6,-9.7,-9.5,-9.4,-9.5,-9.6,-9.3,-9,-8.5,-7.6,-6.6,-5.8,-5.1,32.1,27.9,23,17.6,12.3,6.4,0.6,-3.7,-6.1,-8.5,-8.7,-8.6,-8.6,-8.6,-8.7,-8.4,-8,-7.4,-6.5,-5.5,-4.9,-4.4,30.9,26.6,21.8,16.7,11.6,6.3,1,-2.8,-4.8,-6.9,-7,-7,-7,-7.1,-7.3,-7,-6.7,-6.2,-5.5,-4.9,-4.4,-4.2,29.6,25.3,20.7,15.9,11,6.3,1.5,-1.8,-3.4,-5.1,-5.2,-5.2,-5.3,-5.5,-5.7,-5.5,-5.3,-5,-4.7,-4.3,-4.1,-4,28.6,24.4,20,15.4,10.8,6.7,2.5,-0.4,-1.8,-3.2,-3.4,-3.6,-3.7,-4,-4.2,-4.2,-4,-3.9,-3.9,-3.9,-3.9,-3.9,28.8,24.5,20.3,16.3,12.2,8.5,4.8,2.1,0.4,-1.2,-1.7,-2.2,-2.6,-2.8,-3.1,-3.2,-3.2,-3.3,-3.5,-3.7,-3.8,-3.8,28.9,24.6,20.7,17.1,13.5,10.3,7.2,4.6,2.7,0.8,0,-0.8,-1.4,-1.7,-2.1,-2.3,-2.5,-2.7,-3.1,-3.5,-3.6,-3.6,29.4,25.2,21.5,18.2,14.8,12.1,9.3,6.8,4.7,2.6,1.5,0.5,-0.3,-0.8,-1.2,-1.6,-1.9,-2.3,-2.8,-3.4,-3.6,-3.6,30.2,26,22.4,19.3,16.2,13.8,11.3,9,6.7,4.4,3,1.7,0.6,0,-0.6,-1,-1.5,-2,-2.6,-3.2,-3.5,-3.5,30.9,26.7,23.2,20.3,17.5,15.3,13.2,10.9,8.5,6.1,4.4,2.8,1.6,0.8,0.1,-0.5,-1,-1.6,-2.3,-3.1,-3.4,-3.5,31.3,27.1,23.6,20.7,17.8,15.8,13.8,11.7,9.5,7.2,5.5,3.8,2.4,1.6,0.7,0.1,-0.6,-1.3,-2,-2.8,-3.2,-3.4,31.7,27.4,23.9,21,18.1,16.3,14.5,12.5,10.4,8.3,6.5,4.8,3.3,2.3,1.4,0.6,-0.2,-0.9,-1.7,-2.4,-3,-3.4,31.8,27.5,24,21.1,18.2,16.5,14.8,13,10.9,8.9,7.1,5.4,3.9,2.8,1.8,0.9,0.1,-0.7,-1.4,-2.2,-2.8,-3.3,31.7,27.5,24,21.1,18.2,16.6,14.9,13.1,11.2,9.2,7.4,5.8,4.3,3.2,2.1,1.2,0.4,-0.5,-1.2,-2,-2.6,-3.1,31.7,27.4,23.9,21.1,18.2,16.6,15.1,13.3,11.3,9.4,7.7,6.1,4.7,3.5,2.4,1.5,0.6,-0.3,-1,-1.7,-2.4,-3,31.5,27.5,24,21,17.9,16.1,14.3,12.4,10.5,8.6,7.2,5.8,4.5,3.4,2.3,1.4,0.6,-0.2,-0.9,-1.6,-2.2,-2.8,31.4,27.5,24,20.9,17.7,15.6,13.4,11.5,9.7,7.9,6.7,5.5,4.3,3.3,2.3,1.4,0.6,-0.2,-0.8,-1.5,-2.1,-2.6,31.2,27.4,23.7,20.2,16.7,14.4,12,10,8.5,7,6,5,4,3.1,2.1,1.3,0.6,-0.1,-0.8,-1.4,-2,-2.5]
  }
};

const design = {
  tone: { base: '9d8763', wall: '595f45', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '595f45',
      detail: 2.6,
      t: 'falls',
      top: [-21,32],
      foot: [21,-31],
      w: 38,
      wide: 92,
      spread: 1.08,
      pool: 24,
      poolColor: '6f7d6a'
    },
    { t: 'rock', at: [-8.5,-43.2], w: 3.8, d: 2.8, h: 1.7, deg: 163, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [51.2,-19.1], w: 5.5, d: 4.1, h: 2.5, deg: 135, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [7.6,-56.6], w: 4, d: 2.9, h: 1.8, deg: 152, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [46.8,-21.9], w: 2.5, d: 1.9, h: 1.2, deg: 129, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-3,-45], w: 4.8, d: 3.5, h: 2.2, deg: 13, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [47.3,-21.8], w: 5.4, d: 4, h: 2.5, deg: 117, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-3,-52.2], w: 4.6, d: 3.4, h: 2.1, deg: 147, shape: 'boulder', seed: 7, near: 1 }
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

// Kitekite Falls: Kitekite Falls: a tiered 40 m fall in the kauri forest of the Waitākere Ranges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kitekite_falls',
  title: 'Kitekite Falls',
  anchor: [174.48972,-36.96082],
  heading: 0,
  description: 'Kitekite Falls: a tiered 40 m fall in the kauri forest of the Waitākere Ranges.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.4,
    z: -34.9,
    step: 6,
    nx: 16,
    h: [-0.9,1.6,4.1,7.2,10.3,13.6,17.3,20.9,24.1,27.3,30,32.1,34.2,35.4,36.6,37.6,-4.7,-2.3,0.2,3.3,6.4,9.9,13.6,17.4,20.8,24.2,27.2,29.5,31.9,33.4,34.7,35.9,-8,-5.7,-3.3,-0.2,2.9,6.4,10.4,14.3,18,21.7,24.9,27.6,30.3,32,33.6,34.9,-10.8,-8.6,-6.4,-3.2,-0.1,3.5,7.7,11.8,15.8,19.8,23.5,26.5,29.6,31.6,33.4,35,-13.6,-11.6,-9.4,-6.3,-3.1,0.6,4.9,9.2,13.6,18,22,25.5,28.9,31.2,33.3,35.1,-14.6,-12.6,-10.6,-7.4,-4.2,-0.4,4,8.5,13.1,17.8,22.1,25.8,29.6,32.3,34.7,36.9,-15.3,-13.4,-11.5,-8.3,-5.1,-1.3,3.3,7.9,12.8,17.7,22.3,26.4,30.5,33.5,36.3,38.8,-15.2,-13.4,-11.6,-8.4,-5.2,-1.3,3.4,8.1,13.2,18.3,23.2,27.6,32,35.3,38.4,41.2,-13.6,-11.9,-10.1,-6.9,-3.7,0.3,5,9.6,14.9,20.1,25.1,29.8,34.5,38.1,41.5,44.5,-11.9,-10.3,-8.6,-5.4,-2.1,1.8,6.5,11.2,16.5,21.9,27.1,32,36.9,40.8,44.5,47.7,-9,-7.5,-5.8,-2.6,0.6,4.5,9.1,13.8,19.1,24.5,29.7,34.8,39.9,43.9,47.7,51,-5.8,-4.3,-2.8,0.4,3.6,7.5,12,16.6,21.9,27.3,32.5,37.7,42.9,47,51,54.3,-2.3,-1,0.5,3.6,6.8,10.6,15,19.5,24.8,30.1,35.4,40.6,45.9,50.1,54.1,57.5,1.8,3,4.3,7.3,10.4,14,18.4,22.7,27.9,33.1,38.4,43.5,48.7,52.8,56.8,60.1]
  }
};

const design = {
  tone: { base: '565040', wall: '3e4d32', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '3e4d32',
      detail: 2.6,
      t: 'falls',
      top: [40,2],
      foot: [-15,1],
      w: 5,
      wide: 64,
      spread: 1.7,
      batter: 0.4,
      pool: 9
    },
    { t: 'rock', at: [-12.3,12], w: 2.6, d: 1.9, h: 1.2, deg: 89, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-16.6,-13.3], w: 2.1, d: 1.5, h: 0.9, deg: 19, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-24.4,12.5], w: 1.7, d: 1.2, h: 0.8, deg: 168, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-15.5,-11.7], w: 3.8, d: 2.8, h: 1.7, deg: 54, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-25.4,13], w: 4.1, d: 3, h: 1.9, deg: 151, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-18,-13.2], w: 2.1, d: 1.6, h: 1, deg: 62, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-18,14.4], w: 2.2, d: 1.6, h: 1, deg: 162, shape: 'boulder', seed: 7, near: 1 }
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

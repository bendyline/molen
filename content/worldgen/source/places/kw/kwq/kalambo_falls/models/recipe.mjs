// Kalambo Falls: Kalambo Falls: a single unbroken drop of 221 m into a deep gorge on the border of Zambia and Tanzania.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kalambo_falls',
  title: 'Kalambo Falls',
  anchor: [31.2383053,-8.5966805],
  heading: 0,
  description: 'Kalambo Falls: a single unbroken drop of 221 m into a deep gorge on the border of Zambia and Tanzania.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -72.5,
    z: -119.7,
    step: 10,
    nx: 15,
    h: [-39,-34.5,-23.9,-12.7,2.4,17.6,32.7,45.5,53.8,58.5,59.2,58.8,57.7,55.9,53.8,-44.7,-40.1,-29,-17.3,-1.8,13.7,28.9,41.5,49.4,54,54.8,54.8,54.3,52.6,50.5,-49.8,-44.9,-33.2,-20.9,-5.1,10.5,25.3,37.5,44.9,49.4,50.5,51,50.9,49.4,47.3,-53,-47.5,-35.9,-23.8,-9,5.5,19.2,30.9,38.9,44.1,46.3,47.5,48.1,47.1,45.5,-56.1,-50.2,-38.6,-26.7,-12.9,0.6,13.4,24.7,33.2,39.2,42.3,44.3,45.3,44.9,43.8,-59.3,-53.4,-42.7,-31.3,-16.4,-1.7,12.5,24.7,33.2,38.8,41.1,42.5,43.3,42.6,41.2,-62.4,-56.8,-47,-36.3,-20.3,-4.3,11.5,24.7,33.2,38.4,39.9,40.8,41.3,40.3,38.7,-64.7,-61.1,-52.6,-43,-25.9,-8.5,9.8,24.7,33.2,38.1,39.1,39.4,39.3,38.2,36.6,-65.4,-64,-57.5,-49.6,-32.4,-14.5,5.7,22,31,36.4,37.5,37.7,37.4,36.3,35,-62.1,-63.5,-60.4,-55.8,-41.1,-25,-4.5,12.6,23.7,31,34,35.4,35.6,35.4,34.9,-58.9,-62.2,-61.6,-59.4,-47.2,-33.1,-13.1,4.4,17.5,26.9,32,34.6,35.5,35.7,35.6,-55.7,-59.6,-60.1,-59.2,-49.5,-37.7,-19.5,-2.2,13.1,24.7,32.1,36.2,37.9,38.2,37.8,-53.8,-56.7,-56.4,-55.1,-47.1,-37,-20.5,-4,12.7,25.8,34.8,39.8,41.8,41.8,40.8,-53.1,-53.5,-50.7,-47.3,-40.1,-31.1,-16.6,-1.1,16.1,30,40.2,45.5,47.2,46.5,44.7,-51.4,-49.6,-44.6,-39.5,-33.5,-26,-13.8,0.5,18.7,33.6,44.9,50.2,51.1,50,47.9,-49.1,-45.2,-38.3,-31.7,-27.2,-21.3,-11.6,1.5,20.7,36.8,49.2,54.3,54.1,52.6,50.5,-46.7,-42.1,-34.5,-27.3,-23.1,-17.9,-9.5,2.6,21.3,37,49.3,54.5,54.4,53.5,52.2,-44.3,-39.5,-31.6,-24.2,-20,-15,-7.4,3.7,21.3,36.2,48,53.3,53.7,53.7,53.5,-44.3,-39.9,-31.8,-23.8,-16.5,-8.8,0,10.6,24.3,35.6,44.2,49,50.9,52.9,55,-44.8,-41,-32.6,-23.8,-12.9,-2,8.5,18.6,27.8,35,40,44.1,47.7,52,56.6,-41.3,-38,-30.4,-22.3,-10.9,0.6,12.3,22.4,29.8,35.5,39.2,43.1,47.4,52.1,57.2,-37.2,-34.4,-27.7,-20.3,-8.8,2.9,15.6,25.8,31.8,36.2,38.9,42.7,47.4,52.5,57.7,-27.7,-24.5,-19.4,-13.8,-4.8,4.6,15.5,25.5,33.7,40.1,44.2,47.8,51.1,54.9,59,-18.4,-14.7,-11.2,-7.2,-0.2,7.5,17.3,27.1,37,44.5,49.5,52.8,54.7,57.4,60.5,-9.9,-5.6,-3.3,-0.2,7.3,15.9,27.4,37.8,46.2,52.1,55.1,57,58.1,60.2,62.7]
  }
};

const design = {
  tone: { base: '9b7d5e', wall: '636541', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '636541', detail: 2.6, t: 'falls', top: [49,1], foot: [-49,-1], w: 5, wide: 230, spread: 1.4 },
    { t: 'rock', at: [-45,7.4], w: 6.4, d: 4.8, h: 2.9, deg: 54, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-63.9,-10.4], w: 4, d: 2.9, h: 1.8, deg: 179, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-65.1,8.3], w: 7.2, d: 5.4, h: 3.3, deg: 119, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-62.3,-11.3], w: 9.2, d: 6.8, h: 4.2, deg: 123, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-49.8,7.8], w: 5.4, d: 4, h: 2.5, deg: 173, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-62,-11.2], w: 5.4, d: 4, h: 2.5, deg: 132, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-64.7,8.7], w: 4.6, d: 3.4, h: 2.1, deg: 23, shape: 'boulder', seed: 7, near: 1 }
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

// Wufengqi Waterfall: Wufengqi Falls: three falls, one below the other, in a green valley.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wufengqi_waterfall',
  title: 'Wufengqi Waterfall',
  anchor: [121.74722222222,24.835],
  heading: 0,
  description: 'Wufengqi Falls: three falls, one below the other, in a green valley.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -70.5,
    z: -52.1,
    step: 9,
    nx: 12,
    h: [73.3,64.7,56.6,51.8,47.3,43.5,39.8,37.5,35.3,34.4,33.8,35,68.7,60.2,52.4,48,44.1,40.1,36.2,33.3,30.7,30.1,29.8,31.2,62.6,54.7,47.3,43.3,39.6,35.4,31.2,28.1,25.3,24.9,24.9,26.9,55.2,48.1,41.5,37.6,33.9,29.4,24.9,21.8,19.1,18.9,19.4,22.1,46.5,40.1,34.2,30.2,26.4,21.9,17.4,14.8,12.6,13.1,14.1,17.5,37,31.2,25.8,21.6,17.6,13.3,9.1,7.4,5.9,7.2,9,13,27.1,21.5,16.1,11.7,7.4,3.5,-0.1,-1,-1.4,1,3.8,8.2,17.1,11.4,5.8,1,-3.6,-6.8,-9.9,-9.7,-9.1,-5.2,-1.3,3.4,7.5,2.4,-2.7,-7.1,-11.4,-14.1,-16.7,-16.4,-15.7,-11.9,-7.9,-2.8,-2,-6.3,-10.6,-14.4,-18.1,-20.3,-22.4,-22.3,-21.9,-18.7,-15.1,-9.5,-11.1,-13.8,-16.4,-19.1,-21.9,-24.4,-26.9,-28,-28.7,-26.7,-24,-18.1,-20.2,-21.1,-21.9,-23.4,-25,-28.1,-31.1,-33.5,-35.6,-35,-33.3,-27.1,-27.4,-26.7,-25.8,-26.9,-28.2,-32.2,-36.3,-40.3,-43.8,-43.8,-42.6,-36.1,-34.3,-32.1,-29.6,-30.3,-31.4,-36.3,-41.5,-47.1,-52.2,-52.7,-51.9,-45.2,-41.3,-38.2,-34.8,-35.2,-36,-42,-48.2,-54.4,-59.9,-59.7,-58.3,-51.8,-48.1,-44.3,-40.1,-40.1,-40.7,-47.6,-54.8,-61.5,-67.4,-66.4,-64.4,-58.2,-54.2,-50.5,-46.4,-45.9,-45.8,-51.8,-57.9,-63.6,-68.4,-67.1,-65,-59.6,-60.2,-56.7,-52.6,-51.6,-51,-55.8,-60.8,-65.3,-69.1,-67.5,-65.3,-60.7,-65.3,-62.3,-58.7,-57.1,-55.7,-58.9,-62.3,-64.9,-67,-65.1,-62.9,-59.4,-70,-67.6,-64.7,-62.5,-60.5,-62.1,-63.8,-64.7,-65.2,-63,-60.9,-58.4,-73,-71.6,-69.8,-67.7,-65.7,-65.8,-65.9,-65.3,-64.6,-62.5,-60.5,-58.5,-75.9,-75.2,-74.3,-72.5,-70.6,-69.4,-68.1,-66.4,-64.6,-62.5,-60.5,-58.9,-77.9,-77.7,-77.4,-76.1,-74.7,-72.7,-70.6,-68.4,-66.2,-63.7,-61.5,-59.9,-80.5,-80.6,-80.6,-79.7,-78.7,-76.1,-73.5,-70.9,-68.2,-65.5,-63,-61.3,-84.2,-84.3,-84.3,-83.3,-82.3,-79.7,-77.1,-74.2,-71.3,-68.3,-65.6,-63.6]
  }
};

const design = {
  tone: { base: '5a5648', wall: '3d5034', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '3d5034', detail: 0.44, t: 'falls', top: [-8,-34], foot: [-17,14], w: 4, wide: 60, spread: 1.7, pool: 6 },
    { cap: '3d5034', detail: 0.44, t: 'falls', top: [-42,78], foot: [-42,104], w: 5, wide: 40, spread: 1.6, pool: 6 },
    { cap: '3d5034', detail: 0.44, t: 'falls', top: [-36,118], foot: [-54,144], w: 6, wide: 36, spread: 1.5, pool: 7 },
    { t: 'rock', at: [-9.7,21.5], w: 3.5, d: 2.6, h: 1.6, deg: 97, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-26.7,13], w: 1.6, d: 1.2, h: 0.7, deg: 85, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-10.2,16.9], w: 3.5, d: 2.6, h: 1.6, deg: 117, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-24.5,13.7], w: 2.3, d: 1.7, h: 1.1, deg: 114, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-32.9,106], w: 1.5, d: 1.1, h: 0.7, deg: 32, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [-50,107.2], w: 2, d: 1.4, h: 0.9, deg: 154, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [-34.7,108.3], w: 2.5, d: 1.8, h: 1.1, deg: 142, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [-51.5,104.6], w: 1.7, d: 1.2, h: 0.8, deg: 17, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [-49.1,150.4], w: 0.9, d: 0.7, h: 0.4, deg: 26, shape: 'boulder', seed: 23, near: 1 },
    { t: 'rock', at: [-61.3,139], w: 1.6, d: 1.2, h: 0.7, deg: 87, shape: 'boulder', seed: 24, near: 1 },
    { t: 'rock', at: [-49.8,152], w: 1, d: 0.7, h: 0.4, deg: 145, shape: 'boulder', seed: 25, near: 1 },
    { t: 'rock', at: [-61.9,136.3], w: 1, d: 0.7, h: 0.4, deg: 95, shape: 'boulder', seed: 26, near: 1 }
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

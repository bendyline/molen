// Uchan-su Waterfall: Uchan-Su: a thin 98 m fall over pale limestone above Yalta.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'uchan_su_waterfall',
  title: 'Uchan-su Waterfall',
  anchor: [34.092222222222,44.4925],
  heading: 0,
  description: 'Uchan-Su: a thin 98 m fall over pale limestone above Yalta.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.5,
    z: -111.6,
    step: 8,
    nx: 14,
    h: [36.2,32.1,26.9,20.7,15.8,11.2,7.4,3.1,-1.9,-8.3,-15.4,-25.4,-35.1,-44.1,31.4,27.3,22.3,16.4,11.7,7.3,3.8,-0.1,-4.8,-11.5,-19.2,-29.1,-38.4,-46.5,26.1,22,17.2,11.7,7.5,3.8,1,-2.5,-7.1,-13.9,-21.5,-30.7,-39.5,-47.3,20.8,16.5,11.8,6.7,3.2,0.3,-1.9,-5.2,-10,-16.7,-24.1,-32.6,-40.9,-48.5,15.4,10.8,6.1,1.3,-1.2,-3.2,-5,-8.2,-13.4,-19.9,-27.1,-34.8,-42.6,-50.3,11.9,6.9,2.2,-2.2,-4.2,-5.7,-7.2,-10.3,-15.5,-22.4,-30,-37.9,-45.5,-52.3,9,3.7,-1,-5.1,-6.8,-8,-9.1,-12,-17.3,-24.8,-33.2,-41.5,-49.1,-54.8,7.8,2.1,-3,-7.4,-8.9,-9.7,-10.5,-13.4,-19.4,-28.3,-38.5,-48.5,-56.9,-61.3,7.5,1.8,-3.2,-7.8,-9.3,-10.2,-11.7,-15.6,-23.1,-33.7,-45.5,-56.5,-65.2,-68.6,8.8,3.8,-0.7,-4.9,-6.9,-8.7,-12.6,-19.1,-29.4,-41.9,-55.4,-66.1,-74.5,-77.6,10.6,6.5,3,-0.2,-3,-6.2,-13.9,-24.4,-39.1,-53.5,-67.8,-76.9,-84.4,-87.8,12.6,9.6,7.2,5.4,1.7,-3.3,-15.4,-30.7,-50.5,-66.6,-81.3,-88.4,-94.6,-98.7,15.6,13.4,11.4,9.6,4.3,-3,-19.3,-38.6,-62.2,-79.3,-93.7,-98.3,-103.1,-107.8,18.8,16.9,14.7,12.3,5.1,-4.3,-24,-46.3,-72.7,-90.2,-104.2,-107.1,-110.8,-116.1,22.2,19.5,15.7,10.9,1.7,-9.7,-30.4,-53.3,-79.2,-96.2,-109.4,-112.8,-116.7,-122,24.4,20.5,14.6,6.8,-4.7,-17.9,-37.9,-59.3,-82.8,-98.7,-111.4,-115.9,-120.4,-125.1,25.7,20.2,11.6,0.4,-13.4,-28.2,-46.2,-64.7,-84,-98.4,-110.8,-117,-122.4,-126.1,22.7,15.6,5.5,-7.4,-22,-37,-52.9,-68.8,-84.6,-97.3,-108.7,-115.8,-121.7,-124.9,18.3,10,-1.2,-15.1,-30,-45,-59,-72.5,-85.1,-96.1,-106.4,-113.9,-120.1,-123.1,11.1,2.1,-8.8,-21.2,-35.3,-49.6,-62.9,-75.3,-86.2,-95.5,-104.1,-110.9,-116.8,-120.5,4.7,-4.8,-15.2,-26.3,-39.5,-53,-65.4,-76.5,-85.9,-93.7,-100.9,-107.2,-113,-117.4,-0.6,-10.5,-20.3,-30.1,-42.2,-54.6,-66,-76,-83.9,-90.6,-96.8,-102.7,-108.4,-113.5,-2.9,-12.8,-22.5,-31.9,-43.3,-55,-65.3,-74.1,-80.7,-86.4,-91.8,-97.9,-103.8,-109.1,-4,-13.9,-23.6,-33,-43.8,-54.8,-64.1,-71.7,-77,-81.9,-86.6,-93.1,-99.2,-104.5,-2.7,-12.3,-22.1,-32.2,-42.6,-52.9,-61.2,-68,-72.9,-77.7,-82.5,-88.9,-95.1,-100.8]
  }
};

const design = {
  tone: { base: '9a9385', wall: '545f4c', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '545f4c', detail: 2.6, t: 'falls', top: [-10,-24], foot: [47,-12], w: 4, wide: 170, spread: 1.7, pool: 5 },
    { t: 'rock', at: [56.8,-19.6], w: 4, d: 2.9, h: 1.8, deg: 12, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [55.9,-0.9], w: 6.7, d: 5, h: 3.1, deg: 21, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [52.8,-19.9], w: 4.8, d: 3.6, h: 2.2, deg: 80, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [49.1,-2.9], w: 8.3, d: 6.1, h: 3.8, deg: 115, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [49,-20.9], w: 4.8, d: 3.5, h: 2.2, deg: 154, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [54.5,0.3], w: 6.3, d: 4.6, h: 2.9, deg: 150, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [49.5,-21.6], w: 5.5, d: 4.1, h: 2.5, deg: 139, shape: 'boulder', seed: 7, near: 1 }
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

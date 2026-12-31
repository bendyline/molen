// Shomyo Falls: Shōmyō Falls: 350 m in several leaps, with the Hannoki stream falling into the same basin.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sh_my_falls',
  title: 'Shomyo Falls',
  anchor: [137.52333333333334,36.57527777777778],
  heading: 0,
  description: 'Shōmyō Falls: 350 m in several leaps, with the Hannoki stream falling into the same basin.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -142.4,
    z: -86.9,
    step: 13,
    nx: 25,
    h: [-93.7,-80,-67.5,-53.3,-36.4,-21.5,-10.5,-1.4,8.7,14.5,19.1,23.3,27.7,33.5,42.6,57.9,74.7,88.6,97.8,104.6,114.3,131.7,145.3,151.8,159.8,-102.3,-87,-73.2,-58.8,-42.8,-29.1,-19.1,-10.1,0.6,7.6,12.7,17.1,21.4,26.7,35.3,50.5,68.9,85.8,97.7,105.7,114.9,130.4,146.8,158.4,168.5,-110.5,-94.6,-80.1,-65.8,-50.3,-37.1,-27.1,-17.8,-8.5,-1,5.3,10.3,15,21.4,31.4,46.8,65.7,84.5,98.8,108.6,117.7,128.3,144.9,162.1,176.2,-117.5,-102.2,-87.7,-74.7,-59.6,-45,-33,-23.9,-16.1,-9.3,-1.9,4,9.8,17.9,30.6,47.4,65.9,84,99.5,112,122,128.3,142.1,162.8,180.6,-124.4,-109.9,-97.5,-85.3,-70,-53.9,-40.1,-29.8,-22.2,-16,-8.2,-0.7,7,17,30.6,47.5,66.6,84.3,100.6,115.4,127.6,132.2,142.4,162.3,180.6,-130.7,-117.1,-107.8,-96.3,-79.8,-62.6,-48,-36.7,-27,-20.4,-12.4,-3.2,6.8,17.7,30.6,48.1,66.9,84.8,101.7,118.3,133.3,140.2,149.4,166.4,182.6,-132.9,-119.8,-113.3,-103.2,-86.4,-68.7,-53.7,-41.1,-28.9,-20.9,-12.2,-2,9,20.4,33.3,50,67,84.2,101.8,119.7,136.5,146.6,157.1,173.4,188.5,-131.1,-118,-113,-104.4,-88.5,-70.9,-55.5,-41.9,-28,-17.3,-7.3,2.7,13.3,25.2,40.1,54,67.4,83.4,101.2,119.9,137.9,150.7,164.7,184.2,200.8,-131.3,-118.3,-112,-102.6,-86.9,-69.5,-53.9,-40.4,-25.8,-12.2,-0.2,9.4,19,31.8,49.3,60.3,69.7,84.4,102.4,121.8,141.6,158.3,177.9,201.9,220.4,-146.8,-134.2,-121.3,-104.8,-84.9,-66.8,-52.7,-40.3,-25,-10.5,3.1,13.6,23.6,37.2,55.2,66.2,75.1,90.1,109.2,131,155.8,180.5,205,228.2,244,-171.4,-158.3,-136.8,-109.9,-82.6,-62,-49.4,-39.2,-22.5,-8.1,5.1,17.5,29.8,43.4,59.6,72.7,85,100.6,120.1,145.6,178.9,215.9,243.4,259,266.2,-169.7,-155.2,-129.9,-99.3,-69.5,-47,-32.8,-21.6,-5.9,6.8,19,30.7,42,53.4,66,79.5,93.3,108.2,126.7,153.4,191.6,236.5,265.3,274.9,276.1,-140.7,-124.8,-100.9,-74.6,-48.8,-25.8,-7,8.1,22.4,33.4,44,52.8,60,67,75.9,88.1,100.6,112.4,128.2,153.4,191.5,238.9,267.9,275.6,275.8,-104.5,-89.5,-70.1,-52.3,-33.4,-11.3,12.5,33.4,48.7,59.7,68.5,74,77,80.1,86.5,96.4,106.7,116.1,128.2,148.5,181.7,226.7,257.3,268,271.5,-81.2,-69.6,-55.8,-45.3,-32,-11.6,14.7,41.3,61.3,74.2,82.2,86.2,87.7,89.4,94.7,103.3,112.7,122,130.8,144,169,209.3,243.5,261.1,269.7,-76.5,-69.2,-60.2,-53.2,-41.6,-22.8,2.7,31.9,59.1,74.7,83.4,88.3,91.6,94.9,100.5,109.8,119.9,130.8,138.2,145.5,163,198.9,236.4,260.8,273.6]
  }
};

const design = {
  tone: { base: '6d6a60', wall: '495843', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '495843', detail: 0.24, t: 'falls', top: [150,-17], foot: [54,-18], w: 9, wide: 130, spread: 1.6, pool: 9 },
    { cap: '495843', detail: 0.24, t: 'falls', top: [47,-17], foot: [-20,10], w: 9, wide: 110, spread: 1.6, pool: 9 },
    { cap: '495843', detail: 0.24, t: 'falls', top: [-58,21], foot: [-117,44], w: 10, wide: 120, spread: 1.7, pool: 20 },
    { cap: '495843', detail: 0.24, t: 'falls', top: [-94,82], foot: [-110,56], w: 5, wide: 60, spread: 1.6, pool: false },
    { t: 'rock', at: [47.5,-3.6], w: 7.5, d: 5.6, h: 3.5, deg: 139, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [45.4,-31.6], w: 3.3, d: 2.4, h: 1.5, deg: 178, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [48.9,-2.4], w: 5.6, d: 4.1, h: 2.6, deg: 26, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [50.2,-32.7], w: 3.6, d: 2.7, h: 1.7, deg: 138, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-11.8,21], w: 4.4, d: 3.2, h: 2, deg: 86, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [-35.4,2.3], w: 4.5, d: 3.3, h: 2, deg: 37, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [-15.3,24.3], w: 4.4, d: 3.2, h: 2, deg: 67, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [-33.9,-1.3], w: 5.3, d: 3.9, h: 2.4, deg: 135, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [-110.6,66.8], w: 5.8, d: 4.3, h: 2.7, deg: 141, shape: 'boulder', seed: 23, near: 1 },
    { t: 'rock', at: [-128.6,16.1], w: 5.3, d: 3.9, h: 2.4, deg: 73, shape: 'boulder', seed: 24, near: 1 },
    { t: 'rock', at: [-124.7,76.1], w: 3, d: 2.2, h: 1.4, deg: 102, shape: 'boulder', seed: 25, near: 1 },
    { t: 'rock', at: [-133.2,20.7], w: 5.6, d: 4.1, h: 2.6, deg: 152, shape: 'boulder', seed: 26, near: 1 },
    { t: 'rock', at: [-116.7,56.8], w: 2.6, d: 1.9, h: 1.2, deg: 36, shape: 'boulder', seed: 34, near: 1 },
    { t: 'rock', at: [-108.1,46.7], w: 1.8, d: 1.3, h: 0.8, deg: 67, shape: 'boulder', seed: 35, near: 1 },
    { t: 'rock', at: [-117.2,55.5], w: 1.6, d: 1.2, h: 0.7, deg: 11, shape: 'boulder', seed: 36, near: 1 },
    { t: 'rock', at: [-103.3,53.6], w: 1.8, d: 1.4, h: 0.8, deg: 48, shape: 'boulder', seed: 37, near: 1 }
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

// Rjukan Falls: Rjukanfossen: 104 m in one fall into a dark, narrow gorge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rjukan_falls',
  title: 'Rjukan Falls',
  anchor: [8.479167,59.866944],
  heading: 0,
  description: 'Rjukanfossen: 104 m in one fall into a dark, narrow gorge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -109.8,
    z: -4.8,
    step: 9,
    nx: 24,
    h: [78.1,67.1,56.7,46.7,36.9,27.4,18.1,9.8,3.4,-0.8,-2.6,-2,1,7.2,18.3,34.9,55.7,77.6,97,110.2,116.6,118.9,119.7,120,68.4,60.5,53.1,45.5,37.3,28.6,19.2,10.4,3.4,-1.3,-3.7,-3.8,-2,2.4,11.6,27,47.7,70.9,92.5,108.1,116.2,119.5,120.9,121.5,66.3,61.4,56.5,50.9,44.5,36.6,27.5,18.1,9.7,3,-1.3,-3,-2.4,1.3,10,25.1,45.7,69,91.2,107.5,116.3,120.4,122.4,123.3,72.8,69.9,66.7,62.7,57.6,51,42.4,32.6,22.3,12.8,5.7,2.2,2.3,6.6,16.1,31.6,51.8,73.8,94.1,109.2,117.7,121.9,124.3,125.7,85.1,83,80.4,77.4,73.3,67.8,60.2,50.6,39.3,27.5,18.2,13.4,13.9,19.8,30.9,46.8,65.7,84.7,101.3,113.3,120.5,124.3,126.8,128.6,97.6,95.4,93.1,90.4,87.1,82.6,76.3,68,57.2,44.9,34.9,30.1,31.6,39.3,51.8,67.3,83.7,98.6,110.5,118.9,124.1,127.2,129.8,131.7,106.5,104.1,101.8,99.4,96.5,92.9,88.1,81.6,72.3,61.2,52.2,48.8,52.1,61.1,73.9,87.7,100.6,111.2,119,124.4,128,130.5,132.8,134.9,111.3,108.8,106.5,104.2,101.6,98.6,94.6,89.4,82,73.2,66.9,66.3,71.7,81.5,93.2,104.4,113.7,120.7,125.6,129.1,131.7,134,136.1,138.1,113,110.5,108.1,105.7,103.3,100.4,96.8,92.2,86.3,80.3,77.3,79.9,87.6,97.7,107.8,116.4,122.7,127.1,130.4,133,135.2,137.4,139.5,141.7,113.2,110.6,108.1,105.6,103.1,100.3,96.8,92.3,87.6,83.9,83.7,88.8,98,108.1,116.9,123.6,128.2,131.4,133.9,136.4,138.6,140.9,143.3,145.6,113.3,110.5,107.7,105.1,102.5,99.5,96,91.5,87.4,85.4,87.2,93.9,103.8,114,122.2,128,131.9,134.5,137.1,139.8,142.4,144.9,147.5,149.8,113.6,110.3,107.1,104.1,101.2,98,94.3,90,86.7,86.1,89.4,97,107.4,117.7,125.8,131.4,135.2,137.9,140.6,143.6,146.6,149.3,151.7,154,113.3,109.4,105.7,102.1,98.8,95.4,91.7,88.2,86.2,87.1,91.6,99.8,110.3,120.6,128.9,134.7,138.7,141.7,144.5,147.8,150.9,153.6,155.7,157.6,112,107.6,103.4,99.5,96,92.7,90.1,88,87.5,89.8,95.2,103.6,113.9,124.1,132.4,138.6,142.8,145.9,148.9,152.2,155.2,157.5,159.3,160.8,109.4,104.7,100.4,96.6,93.4,91.5,90.9,90.9,92.3,95.6,101.1,109.2,118.9,128.6,136.8,142.9,147.3,150.6,153.5,156.6,159.2,161.1,162.5,163.6,106.1,101.5,97.5,94.5,92.8,93.2,94.9,97.4,100.2,104.1,109.6,117,125.8,134.6,142.1,147.7,151.9,155.2,158,160.6,162.8,164.4,165.5,166.3]
  }
};

const design = {
  tone: { base: '5f5b54', wall: '45513e', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '45513e', detail: 2.6, t: 'falls', top: [-3,99], foot: [-19,19], w: 10, wide: 180, spread: 1.6 },
    { t: 'rock', at: [-31.1,22], w: 4.3, d: 3.2, h: 2, deg: 84, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-5.7,10.4], w: 7.5, d: 5.6, h: 3.5, deg: 76, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-32.7,15.4], w: 8.6, d: 6.4, h: 4, deg: 23, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-8,12.1], w: 4.6, d: 3.4, h: 2.1, deg: 4, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-34.4,5.8], w: 5.7, d: 4.2, h: 2.6, deg: 80, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-8.6,3.1], w: 8, d: 5.9, h: 3.7, deg: 120, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-35.8,14.8], w: 8.4, d: 6.3, h: 3.9, deg: 163, shape: 'boulder', seed: 7, near: 1 }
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

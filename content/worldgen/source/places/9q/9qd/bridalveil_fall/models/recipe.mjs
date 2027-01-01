// Bridalveil Fall: Bridalveil Fall: 188 m of water widening into spray down a sheer gray granite wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bridalveil_fall',
  title: 'Bridalveil Fall',
  anchor: [-119.6466588,37.7167553],
  heading: 0,
  description: 'Bridalveil Fall: 188 m of water widening into spray down a sheer gray granite wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -79.6,
    z: -120.3,
    step: 11,
    nx: 17,
    h: [-148.3,-138.3,-124,-107.4,-85.4,-55.5,-6.6,38.3,71.5,85.7,97.9,110.1,121.7,131.4,139.9,148.6,157.7,-147,-136.8,-122.9,-106.4,-83.1,-50.7,-1.4,41.1,71.8,85,97.8,110.2,121.6,130.6,138.3,145.9,153.6,-145.4,-134.3,-120.7,-103.5,-77.4,-40.6,9.7,48.8,75.6,87.3,100.1,111.8,122.1,129.7,136.6,143.3,149.9,-144.9,-132.8,-118.4,-99.4,-72,-34.6,16.6,57.2,83.4,90.5,100.4,109.9,118.7,125.9,132.8,139.4,145.7,-144.9,-133.1,-118.4,-98.4,-72.5,-39.4,9.7,54.2,84.5,91.2,97.9,105.4,113.4,120.8,128,134.8,141.1,-145.3,-134.9,-120.6,-100.9,-78.7,-52.7,-8.9,39.8,77.1,89.5,93.9,100,107.5,115.4,123.1,130.2,136.9,-145.6,-137.8,-125.4,-108.4,-91.2,-73,-38.1,11.3,57.1,85.7,90.5,96.1,103,111.3,119.3,126.7,133.6,-144.3,-139.3,-130.6,-117.8,-104.8,-90.5,-59,-7.8,44,82.6,89.3,95.3,102,110.6,118.2,125.3,131.9,-141.9,-138.6,-133.4,-123.7,-112.2,-98,-67.7,-18.2,34.2,78.1,88.7,95.7,101.7,110.4,117.6,124.2,130.4,-138.5,-135.8,-133.2,-125.1,-112.3,-94.1,-63.9,-20.5,26.5,70.8,87.5,96.4,101.5,110,116.9,123.1,128.9,-134.5,-131.3,-129.2,-121.4,-104.2,-77.2,-46.1,-15.8,17.4,56.5,82.1,94.6,99.4,107.2,114.1,120.6,126.7,-129.7,-126,-124.9,-120.7,-101.1,-64.4,-23.5,-2.4,14.7,38.7,71.7,90,97.8,103.8,110.9,117.8,124.3,-123,-120.1,-115.9,-107.5,-81.9,-37.6,7.8,20.9,23.1,28.8,60.8,83,95.8,100.3,107.6,114.9,121.6,-113.6,-112.9,-99.1,-72.7,-34.8,12.5,50.1,55.1,45.7,33.1,51.8,73.7,93,97.3,104.5,111.9,118.8,-94,-82.3,-48.2,-5.9,33.8,66.8,83,82.1,71.5,55.2,55.4,69,87.9,95.1,102,108.9,115.7,-64.5,-34.1,15.8,54.7,81,94.2,96.2,92.9,85.3,73.1,65.2,70.4,83.3,92.9,99.4,105.8,112.7,-26,21.1,77.1,101.5,109.1,104.2,98.7,95.1,91.3,85.8,77.2,75.8,80.7,90.7,96.7,102.7,109.6,22.5,69.8,112.2,120.6,117,107.4,101.5,97.4,94.1,91,85.8,82.7,82.7,88.8,94,99.8,106.6,66.6,98.6,123.2,125,119.7,111.2,105.8,100.7,96.1,92.2,89.5,87.2,86.1,88,92,97.2,103.4,100.4,118.4,130,129.9,124.7,116.4,110.3,104.2,98.7,94.1,91.9,90.1,88.6,88.2,90.9,95.1,100.4,122.9,132,136.1,136.4,131.9,122.6,114.7,107.9,101.9,96.9,93.8,91.6,90.3,89.2,90.6,93.5,97.8,131.5,145.1,144.6,141.5,135.5,127,118.9,111.7,105.5,100,96.3,93.9,92.3,90.9,91.2,93,96.6,132.4,152,151.2,145.6,138.4,130.5,122.6,115.3,108.8,103.3,99.2,96.2,94,92.5,92.1,93.3,96.3]
  }
};

const design = {
  tone: { base: 'a1988a', wall: '5a6452', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '5a6452', detail: 2.6, t: 'falls', top: [41,15], foot: [-41,-19], w: 9, wide: 220, spread: 2.3 },
    { t: 'rock', at: [-49.7,-3], w: 5, d: 3.7, h: 2.3, deg: 109, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-44.8,-36], w: 3.7, d: 2.7, h: 1.7, deg: 28, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-50.9,-3.4], w: 9, d: 6.7, h: 4.2, deg: 99, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-37.6,-34.4], w: 5.7, d: 4.2, h: 2.6, deg: 25, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-52.7,-6.8], w: 9.6, d: 7.1, h: 4.4, deg: 100, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-44.8,-39.1], w: 3.8, d: 2.8, h: 1.8, deg: 8, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-50.4,-7.3], w: 5, d: 3.7, h: 2.3, deg: 143, shape: 'boulder', seed: 7, near: 1 }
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

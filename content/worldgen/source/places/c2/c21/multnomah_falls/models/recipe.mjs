// Multnomah Falls: Multnomah Falls: a thin white fall down a dark layered basalt cliff in the Columbia Gorge, a short second drop below it, and the arched Benson footbridge between the two. Upper fall and bridge stand where they are mapped; the lower drop follows the step in the published terrain, about 20 m from its mapped point.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'multnomah_falls',
  title: 'Multnomah Falls',
  anchor: [-122.1151803,45.57595],
  heading: 0,
  description: 'Multnomah Falls: a thin white fall down a dark layered basalt cliff in the Columbia Gorge, a short second drop below it, and the arched Benson footbridge between the two. Upper fall and bridge stand where they are mapped; the lower drop follows the step in the published terrain, about 20 m from its mapped point.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -122.7,
    z: -126.4,
    step: 9,
    nx: 24,
    h: [-134.2,-138.6,-141.6,-140,-134,-118.4,-102.8,-87.7,-77.9,-70.2,-64,-58.7,-54.1,-50.1,-47.2,-44.5,-41.7,-36.9,-29.2,-19.8,-9,-1,4.7,5.9,-134,-138.8,-141.7,-140,-133.8,-118.5,-104.5,-91.7,-84.7,-78.6,-73.2,-67.3,-61.3,-55.5,-50.9,-47,-43.4,-38.9,-31.8,-22.8,-11.7,-2.1,5.9,9.8,-133.5,-138.4,-140.8,-138.8,-132.7,-118.5,-106.2,-95.8,-91.2,-87,-82.9,-77.3,-70.3,-62.4,-54.9,-48.9,-44,-39.8,-33.5,-25.9,-16.2,-6,3.9,11.5,-128.1,-132.4,-134.9,-134,-129.7,-118.6,-108.8,-100.5,-97.1,-93.9,-90.9,-86.4,-79.5,-71,-61.2,-53.3,-46.8,-41.7,-34.8,-26.4,-15.7,-3.9,7.8,18,-119.5,-122.8,-125.8,-126.8,-125.7,-118.6,-111.7,-105.4,-102.3,-99.6,-97,-93.3,-87,-78.8,-68.3,-59.5,-52,-45.8,-37,-25.9,-10.7,4.5,18.6,29.5,-107.6,-109.7,-113.6,-117.3,-120.7,-118.6,-115,-110.5,-106.9,-103.9,-101.3,-97.9,-92.5,-85.6,-76.2,-67.6,-59.7,-52.3,-40.3,-24.3,-1,19.3,36.4,46.2,-91,-92.7,-98.9,-106.6,-115.1,-117.9,-117.7,-114.9,-110.8,-107.5,-104.8,-101.6,-97.7,-93.1,-86.5,-78.7,-69.6,-57.1,-37.7,-13.3,18.2,42.1,59.6,65.8,-75.1,-77.4,-86.5,-97.6,-110.3,-116.6,-118.8,-117.6,-114,-111.3,-109.2,-106.7,-104.6,-102.3,-98,-90.4,-79.2,-58.7,-29.9,3.4,38.8,62.5,77.8,80.7,-59.9,-63.8,-76.1,-90.5,-106.4,-114.6,-118.5,-118.8,-116.5,-115.2,-114.5,-113.1,-112.8,-112.9,-110.4,-102.4,-88.2,-57,-17,25.5,60.3,80.3,91,90.9,-46.1,-52.4,-66.9,-83.1,-100.3,-110,-115.8,-118.1,-117.8,-117.9,-118.1,-117.2,-117.2,-117.2,-113.1,-101.9,-82.9,-42.9,3.3,48.4,75.4,87.9,92.6,91.1,-34,-42.4,-57.8,-74.8,-93.1,-106.2,-114.9,-120,-120.6,-120.6,-120.1,-118.5,-117.1,-114.8,-106.4,-90,-65.6,-22.4,23,64.2,83.1,89.7,90.4,88.7,-23.3,-33.3,-48.3,-65.4,-84.4,-102.2,-115,-123.3,-123.9,-122.6,-119.9,-116.4,-112.1,-106,-91.1,-67.9,-37.9,3.6,41.7,73.3,84,86.1,84.8,83.9,-9.9,-19.9,-32.1,-47.5,-65.9,-88.1,-104.6,-115.6,-114.9,-110.9,-104.6,-98.5,-90.8,-80.6,-60.4,-32.8,-1.1,30.5,53.9,70.6,75.5,76.8,76.6,77.2,5.5,-3.3,-12.5,-25.3,-41.7,-65.1,-82.6,-94.5,-92.7,-86.8,-78.1,-70,-60.6,-48.9,-28.2,-1.6,26.9,48.4,60.1,65.9,67.2,68,68.8,70.2,22.9,16,10,0.4,-12.8,-34.4,-50.7,-61.9,-59.2,-52.2,-42.1,-32.9,-23.2,-12.4,4.8,25.8,47,58.6,61.3,59.9,59.5,60.2,61.6,63.3,43.1,39.1,36.1,30.3,21.7,6.1,-6,-14.4,-11.8,-5.2,4.1,12.3,19.1,25.4,33.3,43.1,52.9,57.5,57.8,56.4,56.7,57.5,58.6,59.3,59.2,57.7,57.2,54.8,50.5,40.6,32.4,26.4,28.9,34.8,42.9,48.8,51.9,53.2,53.6,54.5,55.6,55.3,54.4,53.5,54.5,55.5,56.4,56.7,71.9,72.6,74.3,75,74.6,69.7,65,61.1,63.3,68.4,75.1,77.8,76.8,73.2,67.7,62,56.7,53.4,52,51.9,53.3,54.4,55.3,55.6,80.3,82.3,85.5,88.3,90.6,88.6,85.7,82.4,83.9,88,93.3,92.9,89,82.9,76.2,69.2,62.6,58.7,56.9,56.4,57,57.7,58.5,58.9,86.4,89.5,93.8,97.9,101.8,101.7,99.8,96.7,97.1,100.1,104.2,102.5,98.1,92,85.8,78.6,71.3,66.5,64.4,63.7,63.9,64.4,65,65.2,91.5,95.5,100.4,105.3,110,111.2,109.8,106.6,105.5,107.3,110.5,108.9,105.7,101.4,97,90.2,82.6,76.9,74.3,73.4,73.5,73.9,74.2,73.9,98.1,102.7,108,113.1,117.8,119.4,118.1,114.7,112.1,112.4,114.6,115.3,115.8,115.7,114.2,108.3,100.2,92.8,89.3,88,88.4,88.4,88,86.4,104.1,108.8,114.2,119.2,123.7,125.2,124.1,120.7,117.1,115.9,116.5,119.2,122.8,126.7,128,123.5,115.8,108.3,105.1,104.3,104.9,104.3,102.7,99.1,110.1,114.7,120,124.7,128.9,130.2,129.3,126.4,122,119.2,118.1,121.9,128.2,135.3,139.2,136.4,129.8,123.4,121.3,121.5,122.3,120.8,117.6,112]
  }
};

const design = {
  tone: { base: '6e685f', trim: 'eef4f6', wall: '4b5c3f' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { detail: 1.15, cap: '4b5c3f', t: 'falls', top: [41,28], foot: [-41,-30], w: 6, wide: 110 },
    { detail: 0.45, cap: '4b5c3f', t: 'falls', top: [-76,-72], foot: [-103,-107], w: 7, wide: 46, spread: 1.25, pool: 9 },
    { t: 'rock', at: [-48.6,-23.5], w: 3.3, d: 2.5, h: 1.5, deg: 84, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-45.5,-42.9], w: 6.3, d: 4.7, h: 2.9, deg: 59, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-43.7,-21.3], w: 5.9, d: 4.4, h: 2.7, deg: 50, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-38.4,-40.1], w: 4.7, d: 3.5, h: 2.2, deg: 4, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-43.5,-20.6], w: 4.3, d: 3.2, h: 2, deg: 167, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-44.1,-42.4], w: 6.5, d: 4.8, h: 3, deg: 53, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-48.3,-24.4], w: 7.1, d: 5.3, h: 3.3, deg: 136, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [-115.1,-104.6], w: 1.2, d: 0.9, h: 0.5, deg: 8, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [-99.2,-119.2], w: 2.4, d: 1.8, h: 1.1, deg: 40, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [-115.2,-103.1], w: 1.8, d: 1.3, h: 0.8, deg: 73, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [-97.5,-116.6], w: 1.9, d: 1.4, h: 0.9, deg: 73, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [-114.1,-105.4], w: 2.9, d: 2.1, h: 1.3, deg: 66, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [-96.8,-121.2], w: 2.1, d: 1.6, h: 1, deg: 97, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [-110.7,-100.1], w: 2.5, d: 1.8, h: 1.1, deg: 86, shape: 'boulder', seed: 18, near: 1 },
    {
      t: 'archbridge',
      at: [-78.8,-79.6],
      deg: -36,
      len: 19,
      w: 2.2,
      y: 10,
      drop: 11,
      spans: [[0,12.5,3.4,0.7]],
      ring: 0.5,
      color: 'b3aea2',
      deck: '9b978c',
      parapet: { style: 'rail', h: 1.1, bars: [0.4,0.75], every: 1.6, color: 'a9a498' }
    }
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

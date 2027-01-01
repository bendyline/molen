// Cachoeira da Fumaça: Cachoeira da Fumaça: a thread of water leaves the edge of a high plateau and dissolves into spray along a pink-gray quartzite wall. The lower part of the real drop runs on down the terrain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cachoeira_da_fumaca',
  title: 'Cachoeira da Fumaça',
  anchor: [-41.4551,-12.60062],
  heading: 0,
  description: 'Cachoeira da Fumaça: a thread of water leaves the edge of a high plateau and dissolves into spray along a pink-gray quartzite wall. The lower part of the real drop runs on down the terrain.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.8,
    z: -81.7,
    step: 11,
    nx: 25,
    h: [11.5,12.2,12.6,12.9,12.2,11.5,11.4,9.5,5.6,-1.9,-10.5,-18.2,-25.4,-31.9,-38.4,-44.9,-52.5,-60.5,-69.3,-79.8,-91.4,-96.4,-97.3,-86,-77.4,10.4,11,11.6,12.2,11.9,11.3,10.1,6.8,1.1,-7.7,-17.4,-26.6,-35,-42.3,-48.3,-53.9,-60.4,-67.6,-76.3,-87.4,-99.9,-106,-107.6,-95.6,-86.4,9.2,9.8,10.7,11.6,11.6,10.7,6.4,0.6,-6.8,-14.9,-23.2,-31,-38.8,-46.7,-54,-60.9,-67.8,-75.1,-83.1,-92.4,-102.5,-109.3,-113.8,-111.3,-110.7,7.7,8.1,9.2,10.7,11.3,10.5,3.8,-4.3,-13.7,-21.4,-28.4,-34.8,-41.9,-50,-58.2,-66.5,-74,-81.4,-88.7,-96.4,-104.5,-112.1,-119.2,-124.7,-130.9,5.8,5.9,7.2,9.5,11.1,10.8,2.3,-7.8,-19.7,-27,-33,-38,-44.2,-51.9,-61,-70.7,-78.8,-86.5,-93.1,-99.5,-105.8,-114.3,-123.7,-135.8,-146.8,4.3,3.8,4.9,7.3,9.9,10.4,1.5,-9.4,-22.6,-30.5,-36.8,-42.1,-48.7,-57.1,-66.9,-77.2,-86,-94.2,-101.3,-108,-114.4,-122.6,-131.7,-143.6,-154.4,3,1.7,2.5,4.9,8.3,9.6,0.8,-10.6,-24.7,-33.2,-40.2,-46.4,-54,-63.8,-74.2,-84.8,-94.3,-103.3,-111.2,-118.7,-125.9,-133.4,-141.3,-151,-160.2,1.6,-0.3,0.2,2.5,5.6,6.8,-1.3,-12.1,-25.9,-34.7,-42.3,-51.2,-62,-75.6,-87.1,-97.8,-107.6,-117.8,-128.9,-138.2,-146.4,-152.4,-158,-163.5,-171.2,0.6,-1.6,-1.7,-0.2,1.8,2.1,-5.4,-15.3,-27.7,-35.9,-43.4,-55.1,-69.2,-86.7,-99.2,-109.6,-118.9,-129.6,-143.5,-154.5,-163.7,-168.6,-172.8,-175.5,-182.4,0.2,-1.7,-2.9,-3.4,-3.9,-5.5,-12.7,-20.9,-30.1,-36.6,-43.1,-57.6,-75,-96.7,-110,-119.5,-127.2,-137.4,-153.3,-165.8,-176.1,-180.7,-184.4,-186.4,-193.9,-0.7,-2,-4,-6.7,-10.8,-15.5,-21.6,-27.5,-33.1,-37.7,-43.1,-59.1,-78.2,-102,-115.1,-123.8,-129.7,-138.5,-153.8,-166.1,-176.5,-182.4,-187.8,-193.1,-203.1,-1.7,-2.3,-5.2,-9.9,-18.3,-26.5,-31.1,-34.4,-36.2,-38.9,-43.2,-60.3,-80.4,-105.2,-117.9,-125.6,-129.7,-136.8,-150.4,-161.7,-171.7,-179.6,-187.8,-197.9,-211.3,-2.2,-2.4,-5.8,-11.6,-21.9,-31.8,-36.4,-39.2,-39.9,-42.7,-47.1,-62.1,-79.9,-101.9,-115.3,-125,-130.2,-137.3,-148.8,-158.5,-167.2,-176.2,-186.1,-199.3,-215,-2.8,-2.9,-6.5,-12.8,-24,-34.7,-39.1,-41.7,-42.1,-45.8,-51.2,-64.2,-79.5,-98.2,-112.2,-124.3,-131.2,-138.9,-148.1,-156,-163.1,-173,-184.3,-199.8,-217.6,-3.5,-3.9,-7.3,-12.8,-22.8,-32.1,-36,-38.8,-40.6,-47.4,-55.8,-67.1,-79.5,-93.6,-108.2,-123,-133.5,-142.8,-149.7,-155.4,-160.3,-170.4,-182.1,-198.3,-217.9,-3.8,-4.3,-7.2,-11.9,-19.9,-27.2,-29.1,-31.4,-34.2,-44.6,-56.9,-68.6,-80.2,-91.4,-106.2,-122.6,-134.4,-143.8,-148.1,-151.4,-154.3,-164.5,-176.9,-194.9,-217.5,-3.8,-4.3,-6.6,-10.2,-16,-20.9,-19.9,-21.1,-24.6,-39,-55.9,-69.4,-81.3,-90.8,-105.6,-122.6,-134.4,-142.9,-144.4,-145.4,-146.2,-156.5,-169.8,-190.2,-216.5,-3.9,-4.7,-6.4,-8.6,-12.7,-15.9,-13.7,-14.8,-19.3,-36.2,-56,-71.1,-83.5,-91.6,-105,-120.4,-131.9,-140.4,-142.3,-142.5,-141.8,-151.8,-165.7,-189.8,-217.7,-4,-5.1,-6.3,-7.6,-10.2,-12,-9.3,-10.7,-16.2,-34.8,-56.5,-72.6,-85.2,-92.2,-104,-117.8,-129,-137.6,-140.5,-140.7,-139.2,-148.7,-163.2,-190.9,-219.5,-4.5,-5.3,-6.5,-8.1,-10.1,-11.6,-10.3,-12.9,-19.5,-37.5,-58.1,-72.9,-84.5,-91.2,-101.9,-114.3,-125.1,-134.3,-140,-141.9,-141.4,-150.8,-165.5,-195.6,-222.4]
  }
};

const design = {
  tone: { base: '8b7263', wall: '5b5c48', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '5b5c48', detail: 0.82, t: 'falls', top: [-3,6], foot: [96,26], w: 4, wide: 170, spread: 3.2, pool: false },
    { cap: '5b5c48', detail: 0.82, t: 'falls', top: [104,28], foot: [205,52], w: 7, wide: 150, spread: 2.4, pool: false },
    { t: 'rock', at: [106.1,16.7], w: 4, d: 2.9, h: 1.8, deg: 12, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [104.7,38.5], w: 6.7, d: 5, h: 3.1, deg: 21, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [102,16.6], w: 4.8, d: 3.6, h: 2.2, deg: 80, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [97.9,36.4], w: 8.3, d: 6.1, h: 3.8, deg: 115, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [98.2,15.5], w: 4.8, d: 3.5, h: 2.2, deg: 154, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [103.2,40.1], w: 6.3, d: 4.6, h: 2.9, deg: 150, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [98.7,14.6], w: 5.5, d: 4.1, h: 2.5, deg: 139, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [224,41.8], w: 5.9, d: 4.4, h: 2.7, deg: 101, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [197.1,65.9], w: 9.3, d: 6.9, h: 4.3, deg: 96, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [213.3,40.3], w: 4.7, d: 3.5, h: 2.2, deg: 15, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [204.9,67.3], w: 8.2, d: 6.1, h: 3.8, deg: 128, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [216.1,42.4], w: 5.2, d: 3.9, h: 2.4, deg: 65, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [208.9,67.5], w: 5.1, d: 3.8, h: 2.4, deg: 129, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [221.9,43.5], w: 6.8, d: 5, h: 3.1, deg: 111, shape: 'boulder', seed: 18, near: 1 }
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

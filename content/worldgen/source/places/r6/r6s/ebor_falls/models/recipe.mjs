// Ebor Falls: Ebor Falls: two falls of the Guy Fawkes River over dark basalt columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ebor_falls',
  title: 'Ebor Falls',
  anchor: [152.34157777778,-30.402286111111],
  heading: 0,
  description: 'Ebor Falls: two falls of the Guy Fawkes River over dark basalt columns.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -65.9,
    z: -83,
    step: 13,
    nx: 24,
    h: [-28.3,-21.7,-14,-4.3,7.6,20.3,30.6,38.4,44.8,50.6,55.8,60.3,63.7,65.9,66.6,66.6,65,63.8,64.1,66.2,68.2,69.1,69.3,69.3,-35.2,-28.3,-19.3,-8.4,3.7,15.6,24.7,31.6,37.7,43.6,48.8,53.5,57.7,60.6,61.6,61.8,60.2,59.4,60.2,62.3,65,66.4,67,66.9,-38.9,-30.8,-19.9,-8.4,2.1,11.2,18.9,25,30.3,35.6,40.2,44.8,49.5,53.2,54.9,55.6,54.8,54.7,55.9,57.6,60.7,62.8,63.8,63.7,-41.3,-32.5,-21,-9.5,0.2,7.4,13.8,18.6,23,27.6,31.6,35.6,40,44,46.2,46.9,47.6,48.8,50.5,52.9,56,58.5,60.1,60.6,-42.9,-36.5,-27.2,-16.4,-5.4,4,9.9,14.1,17.5,21.1,24.5,27.8,31,33.4,34.6,36.6,38.5,41.2,44.7,48.9,52,54.6,56.5,57.6,-44,-39.2,-32.2,-22.5,-10.7,1.3,7.5,11,13.5,16.4,19.5,21.9,23.8,24.9,25.5,28.7,31.6,35.4,40.4,45.9,49.9,52.4,54.1,55,-42.8,-39.1,-33.5,-24.8,-13.2,-0.5,6.2,9.6,11.8,14.2,16.9,18.3,19.4,20,20.5,24.2,27.8,32.6,38.5,44.8,49.3,51.5,52.6,53.2,-38.3,-35.1,-29.7,-21.7,-11.6,-0.7,6.1,10.4,13.2,15.3,16.9,17.6,18.4,19.2,20.1,23.1,27.7,33.4,39.6,45.8,49.6,51.2,51.9,52.3,-29.6,-25.8,-21.1,-15,-7.1,2.5,10.4,15.5,18.5,20,20.8,21,21.5,22.3,23.2,25.7,31.1,37.4,43.3,48.1,50.7,52,52.2,51.6,-17.5,-13.1,-9.6,-5.6,0.1,8.5,17.9,24.4,27.8,28.5,27.7,27.6,27.7,28.2,29.1,30.9,36.3,42.3,47.5,51.3,52.5,53.1,52.6,51.5,-6.3,-0.8,2.9,6,10.1,17.2,26.6,33.4,37,37.5,36.3,36.1,35.9,35.8,36.3,37.9,42.3,47.3,51.5,53.9,54.3,53.9,53,51.9,3.7,10.2,15.4,19.2,22.6,28,35.6,41.5,45,45.8,45.2,45.3,44.8,44.3,44.4,45.6,48.3,51.6,54.4,55.8,55.5,54.5,53.3,52.4,13.1,20.3,27.4,33,36.7,39.8,44.4,48.5,51.4,52.9,52.9,53.5,53.3,52.8,52.8,52.8,53.3,54.4,55.8,56.6,55.8,55,53.9,52.5,22.6,30.4,37.7,43.3,46.7,48.5,51.3,54,56.2,57.6,58.2,58.4,58,57.3,56.6,56,56,56.2,56.6,57.3,56.6,55.8,54.9,54.1,33.9,40.4,46.6,51.2,53.7,54.8,56.6,58.2,59.7,61.1,61.3,60.9,59.9,58.7,57.5,57.2,57.5,57.8,57.9,58.1,57.9,57.6,57,56.1]
  }
};

const design = {
  tone: { base: '655f55', wall: '545d3f', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '545d3f', detail: 0.82, t: 'falls', top: [59,-14], foot: [-44,-14], w: 11, wide: 130, spread: 1.4 },
    { cap: '545d3f', detail: 0.82, t: 'falls', top: [210,29], foot: [102,8], w: 10, wide: 130, spread: 1.4 },
    { t: 'rock', at: [-50.4,1.6], w: 7.5, d: 5.6, h: 3.5, deg: 139, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-52.8,-28.5], w: 3.3, d: 2.4, h: 1.5, deg: 178, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-48.9,2.9], w: 5.6, d: 4.1, h: 2.6, deg: 26, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-47.9,-29.8], w: 3.6, d: 2.7, h: 1.7, deg: 138, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-48.5,-0.7], w: 3.9, d: 2.9, h: 1.8, deg: 178, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-58.4,-30.6], w: 6.5, d: 4.8, h: 3, deg: 167, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-54.4,1.9], w: 6.1, d: 4.5, h: 2.8, deg: 101, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [89.5,17.9], w: 4.6, d: 3.4, h: 2.1, deg: 30, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [89.9,-6.9], w: 7, d: 5.2, h: 3.2, deg: 147, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [85.9,19.7], w: 5.6, d: 4.1, h: 2.6, deg: 122, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [98.4,-7.2], w: 6.5, d: 4.8, h: 3, deg: 43, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [89,19.3], w: 4.5, d: 3.3, h: 2.1, deg: 168, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [106.7,-5], w: 6.2, d: 4.6, h: 2.8, deg: 161, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [90.6,17.8], w: 3.5, d: 2.6, h: 1.6, deg: 22, shape: 'boulder', seed: 18, near: 1 }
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

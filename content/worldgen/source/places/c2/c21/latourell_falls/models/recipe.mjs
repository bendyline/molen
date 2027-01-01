// Latourell Falls: Latourell Falls: a straight 68 m fall in front of an undercut wall of basalt columns with yellow-green lichen.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'latourell_falls',
  title: 'Latourell Falls',
  anchor: [-122.2179886,45.5370551],
  heading: 0,
  description: 'Latourell Falls: a straight 68 m fall in front of an undercut wall of basalt columns with yellow-green lichen.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -72,
    z: -41.5,
    step: 6,
    nx: 25,
    h: [52.1,47.4,42.7,38.2,33.3,23.5,13.7,1.2,-11.8,-22.1,-30.7,-36.7,-38.1,-38.9,-35.4,-31.8,-27.4,-22.9,-18.3,-13.6,-9.3,-5.6,-2,1.2,4.4,54,49.4,45.1,41.5,37.5,28.7,20,7,-6.9,-19.1,-30.3,-38,-39.9,-40.9,-36.3,-31.8,-27.2,-22.6,-17.8,-13.1,-8.8,-5.1,-1.5,1.6,4.8,55.5,51.1,47.1,44,40.7,33.7,26.6,14.6,1.6,-11.4,-24.4,-34,-37.9,-40.6,-36.6,-32.6,-27.7,-22.7,-17.8,-12.9,-8.6,-5.1,-1.7,1.4,4.6,57,52.8,49.1,46.5,43.8,38.6,33.3,22.3,10.1,-3.7,-18.6,-30.1,-35.9,-40.4,-36.8,-33.3,-28.2,-22.8,-17.7,-12.7,-8.5,-5.2,-1.9,1.2,4.4,58.8,55,51.5,48.8,46.1,42.3,38.6,29.6,19.6,6.7,-8,-20.4,-28.8,-35.8,-34.4,-33,-27.6,-21.8,-16.7,-11.9,-7.9,-5.1,-2.1,0.9,4,60.7,57.3,54,51.1,48.1,45.8,43.5,36.9,29.3,17.7,3.6,-9.5,-20.6,-30.3,-31.4,-32.4,-26.9,-20.6,-15.5,-10.9,-7.3,-4.9,-2.4,0.6,3.6,62,59,55.9,52.6,49.4,47.9,46.4,41.7,36.4,26.7,14.3,1.8,-10.5,-21.6,-24.9,-28.2,-23.4,-17.9,-13.3,-9.2,-6,-3.8,-1.5,1.3,4.2,63,60.3,57.4,53.7,50.2,49,47.9,44.9,41.6,34.3,24.4,13.4,0.9,-10.7,-16.1,-21.5,-18.2,-14.1,-10.5,-7,-4.2,-2.2,0,2.7,5.4,63.6,61.2,58.3,54.5,50.8,49.6,48.3,46.6,44.7,39.6,32.3,23.5,12.1,1.3,-5.4,-12.2,-11.1,-9.2,-6.8,-4.2,-1.8,0.3,2.6,5.1,7.6,63.5,61.1,58.3,54.6,51.1,49.1,47.1,45.5,43.9,40.7,36.4,30.8,22.9,15.2,8.3,1.5,-0.6,-2.3,-1.8,-0.3,1.7,4.4,7,9.2,11.4,63.3,60.9,58.2,54.8,51.3,48.6,45.8,44.2,42.8,41.4,40,37.4,33.1,28.4,21.6,14.9,9.8,4.9,3.6,4.1,5.6,8.7,11.4,13.4,15.3,62.9,60.4,57.7,54.5,51.3,47.6,43.9,41.8,40.1,39.7,40.3,40.2,39,37.2,31.8,26.4,20.2,13.9,11.5,10.8,11.6,14.2,16.5,18.1,19.6,62.6,60,57.3,54.3,51.2,46.7,42.1,39.5,37.3,38,40.6,43,45,46.1,42,37.9,30.6,22.9,19.3,17.5,17.6,19.7,21.7,22.8,23.9,62.7,60.1,57.4,54.5,51.4,46.8,42.1,39.5,37.3,38.3,41.4,44.1,46.1,47.5,44.8,42,37.1,31.9,28.6,26.2,25,25.4,25.8,26.4,27,62.9,60.3,57.6,54.7,51.6,47,42.3,39.8,37.6,38.8,42.2,45,46.7,48,46.7,45.3,43.2,40.9,38.1,35,32.6,31.1,29.9,29.9,30,62.9,60.3,57.5,54.5,51.4,47.2,42.9,40.7,38.9,40.1,43.1,45.3,45.9,46.4,46.1,45.8,46.6,47.5,45.6,42.3,39,35.7,33,32.6,32.1]
  }
};

const design = {
  tone: { base: '6a665c', wall: '565f3f', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '565f3f', detail: 2.6, t: 'falls', top: [-7,16], foot: [6,-16], w: 5, wide: 130, spread: 1.25, pool: 9 },
    { t: 'rock', at: [-5,-27.3], w: 7.5, d: 5.6, h: 3.5, deg: 139, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [21.8,-19.1], w: 3.3, d: 2.4, h: 1.5, deg: 178, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-6.6,-26.4], w: 5.6, d: 4.1, h: 2.6, deg: 26, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [21,-14.2], w: 3.6, d: 2.7, h: 1.7, deg: 138, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-3.8,-24.9], w: 3.9, d: 2.9, h: 1.8, deg: 178, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [25.7,-23.6], w: 6.5, d: 4.8, h: 3, deg: 167, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-3.7,-31.1], w: 6.1, d: 4.5, h: 2.8, deg: 101, shape: 'boulder', seed: 7, near: 1 }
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

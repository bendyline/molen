// Tham Kong Lo: Tham Kong Lo: the river enters a broad low arch below a tall bare limestone wall under forest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tham_kong_lo',
  title: 'Tham Kong Lo',
  anchor: [104.76160793,17.95608854],
  heading: 90,
  description: 'Tham Kong Lo: the river enters a broad low arch below a tall bare limestone wall under forest.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -34.2,
    z: -53.5,
    step: 6,
    nx: 13,
    h: [49.9,49.9,51.9,54,56.2,58.8,61.3,62.9,62.5,62.1,60,53.8,47.6,38.7,38.6,41.4,44.3,47.2,50.4,53.6,55.9,56.1,56.4,55,49.5,44.1,28.3,28,31.4,34.8,38.3,42.1,45.9,48.7,49.4,50.1,49.2,44.4,39.6,19.1,18.5,22.1,25.7,29.5,33.7,38,41.1,42.1,43,42.4,37.9,33.4,9.9,9,12.8,16.7,20.8,25.4,30.1,33.6,34.8,35.9,35.5,31.4,27.2,2.7,1.4,5.2,8.9,13,18,22.9,26.7,28,29.3,29,24.9,20.8,-0.3,-2.1,0.8,3.8,7.5,12.4,17.3,21.1,22.4,23.7,23.3,18.6,14,-3.4,-5.7,-3.5,-1.3,1.9,6.8,11.7,15.5,16.8,18.1,17.5,12.3,7.1,-5.9,-8.6,-7.2,-5.8,-3.2,1.5,6.2,9.8,10.9,12.1,11.2,5.6,-0.1,-7,-9.9,-9.4,-8.9,-7.2,-3.2,0.8,3.6,4.2,4.8,3.6,-2.3,-8.2,-8.2,-11.3,-11.6,-12,-11.1,-7.9,-4.7,-2.5,-2.4,-2.4,-4.1,-10.2,-16.3,-10.3,-13.5,-14.6,-15.7,-15.6,-13.4,-11.1,-9.8,-10.3,-10.9,-13,-19.1,-25.2,-15.2,-18.3,-19.7,-21.1,-21.8,-21,-20.3,-20.2,-21.5,-22.9,-25.4,-31,-36.5,-20.1,-23,-24.8,-26.5,-27.9,-28.7,-29.5,-30.7,-32.8,-34.9,-37.8,-42.8,-47.8,-25.4,-28.3,-30.3,-32.4,-34.6,-36.9,-39.2,-41.6,-44.5,-47.3,-50.6,-54.9,-59.3]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '9f9583', wall: '41522b' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '41522b',
      toward: [-0.33,0.94],
      w: 27,
      h: 7.8,
      wide: 64,
      high: 24,
      arch: 2.6,
      skew: -0.2,
      stain: '71644e',
      ledges: 0.5,
      seed: 26,
      stream: { w: 15, x: -4.4, color: '4c6750', out: 18 }
    }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

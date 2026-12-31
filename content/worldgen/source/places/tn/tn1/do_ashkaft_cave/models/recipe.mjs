// Do-Ashkaft Cave: Do-Ashkaft Cave: an angular, one-sided opening about 13 m wide in a red brown limestone cliff above the plain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'do_ashkaft_cave',
  title: 'Do-Ashkaft Cave',
  anchor: [47.12864732,34.4006743],
  heading: 0,
  description: 'Do-Ashkaft Cave: an angular, one-sided opening about 13 m wide in a red brown limestone cliff above the plain.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.8,
    z: -30.5,
    step: 6,
    nx: 9,
    h: [9.3,11.6,13.8,17.5,21.4,25.4,29.6,33.9,37.6,5.5,7.8,10,13.9,17.9,22,26.5,31.1,35.1,1.6,4,6.3,10.2,14.3,18.7,23.5,28.3,32.6,-2.1,0.4,2.9,7,11.3,15.8,20.8,25.8,30.3,-5.7,-3,-0.2,4.1,8.5,13.1,18.3,23.5,28,-9.3,-6.3,-3.3,1.1,5.7,10.5,15.8,21.2,25.8,-12,-9,-6,-1.6,3,7.8,13.2,18.5,23.4,-14.7,-11.7,-8.7,-4.2,0.4,5.2,10.5,15.8,21,-17.6,-14.5,-11.3,-6.9,-2.4,2.3,7.7,13,18.4]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'b69580', wall: '907854' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '907854',
      toward: [-0.7,0.71],
      w: 13,
      h: 6.3,
      wide: 36,
      high: 15,
      arch: 1.8,
      skew: -0.25,
      stain: '776554',
      ledges: 0.15,
      seed: 24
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

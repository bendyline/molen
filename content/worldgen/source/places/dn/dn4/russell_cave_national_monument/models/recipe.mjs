// Russell Cave National Monument: Russell Cave: a very broad, low shadow under a bedded grey limestone ledge at the foot of a wooded slope.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'russell_cave_national_monument',
  title: 'Russell Cave National Monument',
  anchor: [-85.80997432,34.97680865],
  heading: -113,
  description: 'Russell Cave: a very broad, low shadow under a bedded grey limestone ledge at the foot of a wooded slope.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -34.9,
    z: -31.4,
    step: 6,
    nx: 13,
    h: [16.8,17.1,17.3,17.4,17.5,17.9,18.2,18.5,18.8,19,19.1,19.3,19.6,15.4,15.8,16.1,16.1,15.9,16.1,16.4,17.2,17.6,17.6,17.7,17.8,18,13.7,14.3,14.8,14.5,14,13.9,13.5,13.8,14.6,15.7,16.2,16.2,16.3,12.2,12.9,13.2,12.4,11.8,11,10,9.6,9.9,10.6,11.7,13.4,14.5,10.6,11.5,11.1,10.1,9.3,7.4,5.8,4.8,4.7,5.1,5.9,8,9.8,8.8,9.7,8.7,7.5,6.1,3.2,0.9,-0.5,-0.9,-0.9,0.5,2.8,4.9,6.9,7.1,6.4,5.5,2.8,-1.3,-4.7,-6.2,-7,-7.4,-4.6,-2,0.3,5,4.8,4.3,3.5,0.3,-3.4,-7.3,-10.6,-13.4,-12.7,-9.3,-6.3,-3.1]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '9c9484', wall: '55693c' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '55693c',
      toward: [0.2,1],
      w: 36,
      h: 7,
      wide: 62,
      high: 12,
      arch: 4.5,
      beds: 2,
      stain: '6a6458',
      ledges: 0.5,
      seed: 4
    },
    { t: 'rock', at: [-9,4], w: 3.4, d: 2.72, h: 1.8, shape: 'boulder', color: '8e8676', seed: 4 },
    { t: 'rock', at: [6,5], w: 2.6, d: 2.08, h: 1.3, shape: 'boulder', color: '8e8676', seed: 6 }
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

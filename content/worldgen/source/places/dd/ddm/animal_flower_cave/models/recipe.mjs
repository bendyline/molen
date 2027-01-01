// Animal Flower Cave: Animal Flower Cave: a long sea window with a jagged coral limestone lip close to the water.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'animal_flower_cave',
  title: 'Animal Flower Cave',
  anchor: [-59.6131,13.3346],
  heading: 158,
  description: 'Animal Flower Cave: a long sea window with a jagged coral limestone lip close to the water.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15,
    z: -19.3,
    step: 6,
    nx: 6,
    h: [-2.5,-1.7,-1,-0.7,-0.5,-0.3,-2.1,-1.2,-0.4,-0.3,-0.1,0.1,-1.7,-0.8,-0.3,0,0.3,0.3,-1.3,-0.4,-0.2,0.1,0.4,0.3,-1,-0.3,-0.1,0.2,0.5,0.2,-0.6,-0.2,0.1,0.3,0.3,0.1]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'a79478', wall: '73733f' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '73733f',
      toward: [0,1],
      w: 11.8,
      h: 4.3,
      wide: 22,
      high: 6.6,
      arch: 3,
      rough: 1.3,
      stain: '695948',
      ledges: 0.2,
      seed: 10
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

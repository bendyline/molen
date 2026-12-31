// Gruta da Torrinha: Gruta da Torrinha: a low horizontal mouth under a stack of thin ochre limestone ledges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gruta_da_torrinha',
  title: 'Gruta da Torrinha',
  anchor: [-41.603792,-12.349455],
  heading: 65,
  description: 'Gruta da Torrinha: a low horizontal mouth under a stack of thin ochre limestone ledges.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -5.8,
    z: -18.4,
    step: 6,
    nx: 6,
    h: [-1.5,0.2,0.9,1.4,1.9,2.2,-1.2,0.2,0.9,1.5,2,2.3,-1.1,0,0.9,1.7,2.2,2.5,-1.2,0,1.1,1.9,2.3,2.6,-1.1,0.2,1.3,2.1,2.3,2.5,-0.8,0.5,1.7,2.1,2.2,2.3,-0.6,0.7,1.7,1.9,2,2.1,-0.3,1,1.6,1.8,2,2.1]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'ae8d68', wall: '6a6a44' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '6a6a44',
      toward: [-1,-0.08],
      w: 15.7,
      h: 3.55,
      wide: 29,
      high: 7,
      arch: 4,
      beds: 2.6,
      bed: 0.6,
      stain: 'd3b891',
      ledges: 0.35,
      seed: 6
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

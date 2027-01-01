// Cova des Coloms: Cova des Coloms on Menorca: a tall tapering arch in warm pale limestone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cova_des_coloms',
  title: 'Cova des Coloms',
  anchor: [4.03895,39.93291797],
  heading: -144,
  description: 'Cova des Coloms on Menorca: a tall tapering arch in warm pale limestone.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -46.2,
    z: -54,
    step: 6,
    nx: 13,
    h: [8.8,7.7,6.7,5.6,4.9,4.3,3.8,3.5,3.2,3.1,3.1,3.3,3.5,8.6,7.5,6.4,5.5,4.7,4.2,3.7,3.4,3.2,3,3,3.2,3.5,8.4,7.3,6.3,5.4,4.6,4,3.5,3.2,3,2.9,2.8,3,3.3,8.4,7.2,6.1,5.2,4.4,3.7,3.3,3,2.7,2.5,2.6,2.7,3,8.3,7.2,6.1,5,4.3,3.6,3,2.6,2.3,2.1,2.1,2.2,2.5,8.2,7.1,6,4.9,4,3.3,2.7,2.2,1.9,1.6,1.5,1.6,1.9,8,6.9,5.8,4.7,3.7,3,2.4,1.8,1.4,1.1,0.9,0.9,1.2,7.7,6.6,5.5,4.5,3.5,2.6,2,1.4,0.8,0.5,0.3,0.2,0.5,7.3,6.2,5.1,4.1,3.2,2.3,1.5,0.9,0.3,-0.1,-0.2,-0.3,-0.3,6.9,5.8,4.7,3.7,2.8,1.8,1,0.4,-0.1,-0.5,-0.7,-0.8,-0.8,6.3,5.3,4.2,3.1,2.1,1.3,0.5,-0.1,-0.6,-1,-1.2,-1.3,-1.2,5.7,4.6,3.4,2.4,1.4,0.6,-0.1,-0.7,-1.1,-1.4,-1.7,-1.8,-1.7,5,3.8,2.6,1.6,0.7,-0.2,-0.9,-1.4,-1.7,-2,-2.1,-2.2,-2.1,4.1,2.9,1.8,0.7,-0.2,-1,-1.7,-2.2,-2.5,-2.6,-2.7,-2.6,-2.5]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'c3b294', wall: '6b7045' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '6b7045',
      toward: [0.6,0.8],
      w: 13,
      h: 21,
      wide: 48,
      high: 28,
      arch: 2.2,
      stain: '8d7355',
      ledges: 0.35,
      seed: 8
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

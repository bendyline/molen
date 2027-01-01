// Cave of Valporquero: Cave of Valporquero: a wide low limestone lip, arched at its right end, with a shallow stream between boulders.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cave_of_valporquero',
  title: 'Cave of Valporquero',
  anchor: [-5.56105739,42.90719915],
  heading: 57,
  description: 'Cave of Valporquero: a wide low limestone lip, arched at its right end, with a shallow stream between boulders.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.8,
    z: -25.4,
    step: 6,
    nx: 9,
    h: [4.9,4.6,4.3,4.1,3.8,3.5,3.4,3.3,3.3,3.7,3.3,3.1,2.9,2.7,2.6,2.6,2.5,2.8,2.5,2.2,2.1,1.9,1.8,1.8,1.8,2,2.3,1.4,1.2,1.1,0.9,1,1,1.2,1.5,1.8,0.3,0.2,0.1,0.1,0.2,0.3,0.6,0.9,1.3,-0.6,-0.7,-0.8,-0.6,-0.6,-0.3,0.1,0.4,0.9,-1.6,-1.7,-1.5,-1.4,-1.2,-0.8,-0.4,0.1,0.6,-2.3,-2.3,-2.2,-2.1,-1.7,-1.3,-0.8,-0.2,0.4]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'b3aa8e', wall: '59662c' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '59662c',
      toward: [-0.14,0.99],
      w: 19,
      h: 4.9,
      wide: 38,
      high: 9.6,
      arch: 2.8,
      skew: 0.25,
      stain: '807665',
      ledges: 0.4,
      seed: 14,
      stream: { w: 2.7, x: 2.7, color: '697267', out: 10 }
    },
    { t: 'rock', at: [-4,3.4], w: 2.2, d: 1.7600000000000002, h: 1.2, shape: 'boulder', color: 'a59c82', seed: 3 },
    { t: 'rock', at: [6.6,3.8], w: 1.6, d: 1.2800000000000002, h: 0.9, shape: 'boulder', color: 'a59c82', seed: 5 }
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

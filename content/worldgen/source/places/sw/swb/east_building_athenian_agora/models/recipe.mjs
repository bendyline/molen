// East Building (Athenian Agora): The East Building on the Athenian Agora: only the lowest courses of its walls remain, pale weathered blocks lying among dry grass and gravel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'east_building_athenian_agora',
  title: 'East Building (Athenian Agora)',
  anchor: [23.7237707,37.9743726],
  heading: 1.2566370614359172,
  description: 'The East Building on the Athenian Agora: only the lowest courses of its walls remain, pale weathered blocks lying among dry grass and gravel.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.3,
    z: -9.6,
    step: 6,
    nx: 8,
    h: [1.1,0.6,0.1,-0.5,-1,-1.5,-1.9,-2.2,1.4,0.9,0.4,-0.1,-0.6,-1,-1.4,-1.7,1.8,1.3,0.8,0.3,-0.1,-0.5,-0.9,-1.1,2.1,1.7,1.2,0.7,0.3,0,-0.3,-0.6,2.5,2,1.5,1.1,0.7,0.5,0.2,0]
  }
};

const design = {
  tone: { wall: 'bdb29c', trim: 'cfc6b2', base: 'a89d88' },
  mat: { wall: 'stone_drywall', base: 'stone_limestone' },
  masses: [],
  parts: [
    { t: 'wall', path: [[-15,-5.2],[15,-5.2]], h: [0.55,0.8], thick: 0.75, ragged: 0.6, step: 1.3 },
    { t: 'wall', path: [[-15,5.2],[3,5.2]], h: [0.5,0.45], thick: 0.75, ragged: 0.6, step: 1.2 },
    { t: 'wall', path: [[7,5.2],[15,5.2]], h: [0.9,1], thick: 0.75, ragged: 0.55, step: 1.1 },
    { t: 'wall', path: [[-15,-4.6],[-15,4.6]], h: [0.45,0.5], thick: 0.7, ragged: 0.6, step: 1 },
    { t: 'wall', path: [[15,-4.6],[15,4.6]], h: [0.7,0.6], thick: 0.7, ragged: 0.5, step: 1 },
    { t: 'wall', path: [[5,-4.6],[5,4.6]], h: [0.45,0.9], thick: 0.65, ragged: 0.5, step: 1 },
    {
      t: 'boxes',
      slot: 'base',
      color: 'c6bdaa',
      at: [[-10,0,-1.5,1.6,0.28,0.8,14],[-7.6,0,1.8,1.2,0.35,0.7,-32],[-2,0,0.5,1.9,0.22,0.9,66],[9.5,0,-1,1.1,0.5,0.9,8],[11.4,0,2.2,1.5,0.3,0.6,-55],[17,0,-2,1.3,0.25,0.8,40]]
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

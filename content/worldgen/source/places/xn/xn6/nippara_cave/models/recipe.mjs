// Nippara Cave: Nippara Cave: a small framed doorway with a white lintel at the foot of a sheer blue grey limestone wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nippara_cave',
  title: 'Nippara Cave',
  anchor: [139.04077649,35.85243134],
  heading: 64,
  description: 'Nippara Cave: a small framed doorway with a white lintel at the foot of a sheer blue grey limestone wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.7,
    z: -35,
    step: 6,
    nx: 7,
    h: [18,18.6,20.7,23.1,25.8,28.6,32.1,15.1,15.3,16,17,19.1,22,25.2,11.6,11.3,11.9,12.7,13.8,15.5,18.1,8.4,7.5,7.5,8.2,9.6,11.4,13,5.2,4.7,4.3,4,5.4,7.3,9.1,2.3,2,1.6,1.9,2.9,3.9,5.3,0.7,-0.2,-1.2,-0.1,0.9,1.9,2.8,-0.7,-1.3,-1.8,-1.7,-1.2,-0.4,0.4]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '898e8e', wall: '4a5b3d' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '4a5b3d',
      toward: [-0.2,0.98],
      w: 2.4,
      h: 4.1,
      wide: 26,
      high: 15,
      arch: 3,
      stain: '515358',
      ledges: 0.3,
      seed: 30
    },
    {
      t: 'boxes',
      at: [[-1.25,0,0.35,0.3,3,0.5],[1.25,0,0.35,0.3,3,0.5],[0,3,0.35,2.9,0.45,0.55]],
      color: 'dddacf',
      slot: 'paint'
    },
    {
      t: 'boxes',
      at: [[0,3.45,0.6,3.9,0.16,1.7],[0,3.61,0.5,3.3,0.16,1.2],[0,3.77,0.4,2.6,0.14,0.7]],
      color: '4a4540',
      slot: 'paint'
    },
    { t: 'boxes', at: [[-1.6,0,1.3,0.18,3.5,0.18],[1.6,0,1.3,0.18,3.5,0.18]], color: '5b4636', slot: 'paint' }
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

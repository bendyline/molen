// Sinks of Gandy: The Sinks of Gandy: Gandy Creek flows into a wide low arch under level beds of tan limestone, below a grassy hill.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sinks_of_gandy',
  title: 'Sinks of Gandy',
  anchor: [-79.6427648,38.71505933],
  heading: 14,
  description: 'The Sinks of Gandy: Gandy Creek flows into a wide low arch under level beds of tan limestone, below a grassy hill.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19,
    z: -22.1,
    step: 6,
    nx: 8,
    h: [7.4,7.9,8.4,9,9.4,9.9,10.4,10.9,6.3,6.4,6.3,6.7,7,7.6,8.3,9,4.5,4.2,3.8,4.2,4.6,5.2,6,6.8,2.7,2.2,1.6,1.7,2.1,2.6,3.4,4.3,1,0.3,-0.6,-0.9,-0.5,-0.1,0.8,1.7,-0.5,-1.6,-2.6,-3.4,-2.9,-2.4,-1.6,-0.6,-1.7,-3.2,-4.1,-5.1,-4.7,-4.2,-3.6,-2.7]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'ad997e', wall: '66793f' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '66793f',
      toward: [0,1],
      w: 9.1,
      h: 4.6,
      wide: 30,
      high: 8,
      arch: 3.2,
      beds: 2.2,
      bed: 1.2,
      stain: '77675a',
      ledges: 0.45,
      seed: 2,
      stream: { w: 4, color: '5a6e65', out: 9 }
    },
    { t: 'rock', at: [-3.6,3.2], w: 1.4, d: 1.1199999999999999, h: 0.7, shape: 'boulder', color: '9d8c74', seed: 2 },
    { t: 'rock', at: [3.1,4.4], w: 1.1, d: 0.8800000000000001, h: 0.6, shape: 'boulder', color: 'a6937a', seed: 3 }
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

// Mitchell Caverns: The entrance of Mitchell Caverns: a pointed, slanting cleft in a sunlit tan limestone outcrop with tall blocky shoulders and fallen blocks before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mitchell_caverns',
  title: 'Mitchell Caverns',
  anchor: [-115.51233431,34.93843082],
  heading: -92,
  description: 'The entrance of Mitchell Caverns: a pointed, slanting cleft in a sunlit tan limestone outcrop with tall blocky shoulders and fallen blocks before it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16,
    z: -32,
    step: 6,
    nx: 7,
    h: [32.2,32.4,32.3,32.2,31.5,30.8,29.9,27.1,27.2,27.3,27.3,26.9,26.4,25.7,21.3,21.3,21.4,21.5,21.4,21.2,20.9,15.4,15.4,15.5,15.7,15.9,16.1,16.2,9.3,9.1,9,9,9.6,10.1,10.7,3.1,2.6,2.4,2.4,3.2,4.1,5,-2.4,-3.1,-3.6,-3.7,-2.8,-1.8,-0.5,-7,-7.8,-8.5,-8.8,-7.9,-7.1,-5.8]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'bf9f81', wall: '8f8465' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '8f8465',
      toward: [0,1],
      w: 5.7,
      h: 4.8,
      wide: 24,
      high: 12.5,
      arch: 1.7,
      skew: 0.15,
      rough: 1.15,
      stain: '8c7160',
      ledges: 0.12,
      seed: 3
    },
    { t: 'rock', at: [-1.6,1.8], w: 2.6, d: 2.08, h: 1.5, shape: 'boulder', color: 'c2a78c', seed: 2 },
    { t: 'rock', at: [1.9,2.6], w: 1.5, d: 1.2000000000000002, h: 0.9, shape: 'boulder', color: 'b89a7c', seed: 5 }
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

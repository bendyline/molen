// Murphy's Haystacks: Murphy's Haystacks: a group of pink granite domes on low grass, one with a hollow waist under a projecting cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'murphy_s_haystacks',
  title: 'Murphy\'s Haystacks',
  anchor: [134.48897857,-33.01517305],
  heading: 17,
  description: 'Murphy\'s Haystacks: a group of pink granite domes on low grass, one with a hollow waist under a projecting cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  mat: { base: 'stone_granite' },
  tone: { base: 'a9785f' },
  masses: [],
  parts: [
    {
      t: 'crag',
      at: [0,0],
      w: 9,
      d: 6.4,
      h: 8,
      shape: [0.62,0.56,0.54,0.62,0.84,1,0.94,0.56],
      lean: [-1.6,0.6],
      stain: '8b8a80',
      cap: '979689',
      capFrom: 0.75,
      beds: 0,
      ribs: 1.2,
      rough: 0.6,
      seed: 4
    },
    {
      t: 'crag',
      at: [6.4,-0.6],
      w: 4.6,
      d: 4.4,
      h: 6.9,
      shape: [0.92,0.95,1,1,0.95,0.84,0.63,0.3],
      stain: '8b8a80',
      cap: '979689',
      capFrom: 0.8,
      beds: 0,
      rough: 0.5,
      seed: 5,
      detail: 0.5
    },
    {
      t: 'crag',
      at: [3.7,2.2],
      w: 2.7,
      d: 2.6,
      h: 3.9,
      shape: 'boulder',
      stain: '8b8a80',
      beds: 0,
      rough: 0.5,
      seed: 6,
      detail: 0.25
    },
    {
      t: 'crag',
      at: [-7.4,1.2],
      w: 4,
      d: 3.6,
      h: 3.8,
      shape: [0.9,0.96,1,1,0.96,0.85,0.64,0.3],
      stain: '8b8a80',
      cap: '979689',
      capFrom: 0.8,
      beds: 0,
      rough: 0.5,
      seed: 7,
      detail: 0.3
    },
    {
      t: 'crag',
      at: [12.6,0.8],
      w: 4.4,
      d: 4,
      h: 4.8,
      shape: [0.9,0.96,1,1,0.96,0.85,0.64,0.3],
      stain: '8b8a80',
      cap: '979689',
      capFrom: 0.8,
      beds: 0,
      rough: 0.55,
      seed: 8,
      detail: 0.4
    },
    {
      t: 'crag',
      at: [16.8,-1],
      w: 3.2,
      d: 2.8,
      h: 2.9,
      shape: 'boulder',
      stain: '8b8a80',
      beds: 0,
      rough: 0.5,
      seed: 9,
      detail: 0.2
    }
  ],
  bury: 1.4
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

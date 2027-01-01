// Mt. Rich Petroglyphs: The Mt Rich carved stone: a broad low grey brown boulder with a pale sloping face, and a smaller stone beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mt_rich_petroglyphs',
  title: 'Mt. Rich Petroglyphs',
  anchor: [-61.64308295,12.19365366],
  heading: -14,
  description: 'The Mt Rich carved stone: a broad low grey brown boulder with a pale sloping face, and a smaller stone beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  mat: { base: 'stone_basalt_raw' },
  tone: { base: '857a6c' },
  masses: [],
  parts: [
    {
      t: 'crag',
      at: [0,0],
      w: 4,
      d: 2.7,
      h: 1.7,
      shape: [0.86,0.98,1,0.98,0.9,0.76,0.55,0.24],
      stain: '5f574b',
      beds: 0,
      ribs: 0.5,
      rough: 1.1,
      seed: 6
    },
    {
      t: 'crag',
      at: [1.6,1.1],
      w: 1.8,
      d: 1.3,
      h: 0.8,
      shape: 'boulder',
      stain: '5f574b',
      beds: 0,
      rough: 0.9,
      seed: 9,
      detail: 0.25
    }
  ],
  bury: 0.7
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

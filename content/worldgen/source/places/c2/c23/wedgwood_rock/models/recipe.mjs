// Wedgwood Rock: Wedgwood Rock: a steep grey boulder left by the ice, about 5.6 m high, with lichen on its crown.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wedgwood_rock',
  title: 'Wedgwood Rock',
  anchor: [-122.29740028,47.6807461],
  heading: -9,
  description: 'Wedgwood Rock: a steep grey boulder left by the ice, about 5.6 m high, with lichen on its crown.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  mat: { base: 'stone_granite' },
  tone: { base: '8b8d82' },
  masses: [],
  parts: [
    {
      t: 'crag',
      at: [0,0],
      w: 8,
      d: 6.6,
      h: 5.6,
      shape: [0.95,1,1,0.97,0.9,0.77,0.56,0.24],
      stain: '6b6f5c',
      cap: '76805a',
      capFrom: 0.86,
      beds: 0,
      ribs: 0.5,
      rough: 0.75,
      seed: 7
    }
  ],
  bury: 1.2
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

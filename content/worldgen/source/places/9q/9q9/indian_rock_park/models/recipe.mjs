// Indian Rock Park: Indian Rock: a broad sloping plate of grey rhyolite with a blunt upright block on its upper side and a broken shoulder.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'indian_rock_park',
  title: 'Indian Rock Park',
  anchor: [-122.27303415,37.89219102],
  heading: -29,
  description: 'Indian Rock: a broad sloping plate of grey rhyolite with a blunt upright block on its upper side and a broken shoulder.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  mat: { base: 'stone_basalt_raw' },
  tone: { base: '8d8577' },
  masses: [],
  parts: [
    {
      t: 'crag',
      at: [-3,0],
      w: 17,
      d: 13,
      h: 6.4,
      shape: [1.08,1,0.92,0.83,0.7,0.55,0.36,0.14],
      stain: '655e52',
      seed: 3,
      rough: 1.3,
      detail: 0.7
    },
    {
      t: 'crag',
      at: [3.4,-1],
      w: 6.6,
      d: 5.2,
      h: 10.8,
      shape: [1.1,1,0.95,0.93,0.9,0.82,0.62,0.34],
      stain: '655e52',
      lean: [0.5,0],
      seed: 5,
      rough: 1.35,
      ribs: 0.5,
      detail: 0.45
    },
    {
      t: 'crag',
      at: [8.2,0.6],
      w: 7.4,
      d: 6.4,
      h: 6.8,
      shape: [1.1,1.04,1,0.97,0.92,0.82,0.6,0.3],
      stain: '6a6357',
      seed: 8,
      rough: 1.4,
      detail: 0.35
    },
    { t: 'crag', at: [-8.4,3], w: 5.6, d: 5, h: 3.6, shape: 'dome', stain: '655e52', seed: 11, rough: 1.3, detail: 0.2 }
  ],
  bury: 2.4
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

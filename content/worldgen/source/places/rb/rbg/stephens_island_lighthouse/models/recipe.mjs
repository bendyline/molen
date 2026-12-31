// Stephens Island Lighthouse: Stephens Island Lighthouse on Takapourewa in Cook Strait: a short white cast-iron tower with a black gallery and black domed lantern, high on the green island.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stephens_island_lighthouse',
  title: 'Stephens Island Lighthouse',
  anchor: [174.0001093,-40.6651971],
  heading: 0,
  description: 'Stephens Island Lighthouse on Takapourewa in Cook Strait: a short white cast-iron tower with a black gallery and black domed lantern, high on the green island.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f0efe9', trim: 'e8e6de', roof: '5f6468', base: 'aaa598', glass: '303c45', door: '2b2d30' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'slate', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 10.6,
      r: 1.95,
      top: 1.65,
      color: 'f0efe9',
      door: { deg: 0, w: 0.9, h: 2.1 },
      windows: { n: 2, deg: [90,270], from: 3.5, to: 7.5, w: 0.5, h: 0.8 },
      gallery: { out: 0.65, style: 'brackets', color: '1f2225' },
      lantern: {
        r: 1.45,
        h: 2.3,
        sill: 0.8,
        n: 12,
        bars: 'diamond',
        color: '1f2225',
        roof: '1f2225',
        top: 'dome',
        rise: 0.95,
        vane: true,
        ball: 0.26
      }
    },
    { t: 'turned', at: [0,0], n: 8, slot: 'trim', color: 'd8d6ce', layers: [[-1,2.1],[0.45,2.1],[0.47,1.9]] }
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

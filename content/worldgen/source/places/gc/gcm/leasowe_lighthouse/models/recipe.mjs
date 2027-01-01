// Leasowe Lighthouse: Leasowe Lighthouse on the Wirral: a tall, strongly tapering white brick tower with a black plinth, small windows, and a low glazed lantern room with a nearly flat cap above a railed gallery.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leasowe_lighthouse',
  title: 'Leasowe Lighthouse',
  anchor: [-3.12577024,53.41317116],
  heading: 0,
  description: 'Leasowe Lighthouse on the Wirral: a tall, strongly tapering white brick tower with a black plinth, small windows, and a low glazed lantern room with a nearly flat cap above a railed gallery.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'ebe9e2', trim: 'e8e6de', roof: '5f6468', base: 'aaa598', glass: '303c45', door: '23252a' },
  mat: { wall: 'brick', trim: 'brick', roof: 'slate', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 28.2,
      r: 5.2,
      top: 3,
      color: 'ebe9e2',
      marks: [[0,1,"222427"]],
      door: { deg: 90, w: 1.1, h: 2.4 },
      windows: { n: 4, deg: [20,200], from: 5, to: 23, w: 0.75, h: 1.2 },
      gallery: { out: 0.45, style: 'corbel', color: 'dedcd4' },
      lantern: { r: 2.45, h: 2.5, sill: 0.4, n: 12, color: 'e6e4dd', roof: 'c9c8c2', top: 'cone', rise: 0.55 }
    },
    { t: 'rods', color: '55585a', lines: [[[0.8,31.3,0],[0.8,34.6,0],0.06]] }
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

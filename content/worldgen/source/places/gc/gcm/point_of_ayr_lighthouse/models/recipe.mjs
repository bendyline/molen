// Point of Ayr Lighthouse: Point of Ayr Lighthouse at Talacre: a weathered white tower standing on the beach on a round concrete plinth with a dark foot, with a red-railed gallery, a large glazed lantern with a red dome, and a rubble groyne toward the dunes.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'point_of_ayr_lighthouse',
  title: 'Point of Ayr Lighthouse',
  anchor: [-3.32222,53.3569],
  heading: 0,
  description: 'Point of Ayr Lighthouse at Talacre: a weathered white tower standing on the beach on a round concrete plinth with a dark foot, with a red-railed gallery, a large glazed lantern with a red dome, and a rubble groyne toward the dunes.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e6e3da', trim: 'e8e6de', roof: '5f6468', base: '9d998f', glass: '303c45', door: '3a3430' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'concrete_plain' },
  masses: [],
  parts: [
    { t: 'turned', at: [0.4,-10], n: 24, slot: 'base', color: 'a8a499', layers: [[-1,6.6],[0.5,6.4],[1.2,4.2],[1.22,0]] },
    {
      t: 'beacon',
      at: [0.4,-10],
      y: 1.15,
      h: 12.4,
      r: 3.1,
      top: 2.1,
      color: 'e6e3da',
      marks: [[0,1.5,"34332f"]],
      door: { deg: 0, y: 1.5, w: 1, h: 2, color: '3a3430' },
      windows: { n: 2, deg: 0, from: 5.5, to: 9.5, w: 0.6, h: 0.9 },
      gallery: { out: 0.6, style: 'corbel', color: 'a2352c' },
      lantern: {
        r: 1.95,
        h: 2.7,
        sill: 0.45,
        n: 14,
        color: 'e0ded6',
        roof: 'a2352c',
        top: 'dome',
        rise: 1.35,
        vane: true,
        ball: 0.28
      }
    },
    {
      t: 'rock',
      at: [-1.2999999999999998,-2.6],
      w: 3.4,
      d: 2.8,
      h: 1.5,
      shape: 'boulder',
      rough: 0.1,
      seed: 2,
      color: '6f6a60'
    },
    { t: 'rock', at: [0.4,-1], w: 3.4, d: 2.8, h: 1.44, shape: 'boulder', rough: 0.1, seed: 3, color: '6f6a60' },
    {
      t: 'rock',
      at: [2.1,0.6000000000000001],
      w: 3.4,
      d: 2.8,
      h: 1.38,
      shape: 'boulder',
      rough: 0.1,
      seed: 4,
      color: '6f6a60'
    },
    {
      t: 'rock',
      at: [-1.2999999999999998,2.2000000000000006],
      w: 3.4,
      d: 2.8,
      h: 1.32,
      shape: 'boulder',
      rough: 0.1,
      seed: 5,
      color: '6f6a60'
    },
    {
      t: 'rock',
      at: [0.4,3.8000000000000003],
      w: 3.4,
      d: 2.8,
      h: 1.26,
      shape: 'boulder',
      rough: 0.1,
      seed: 6,
      color: '6f6a60'
    },
    { t: 'rock', at: [2.1,5.4], w: 3.4, d: 2.8, h: 1.2, shape: 'boulder', rough: 0.1, seed: 7, color: '6f6a60' },
    {
      t: 'rock',
      at: [-1.2999999999999998,7.000000000000002],
      w: 3.4,
      d: 2.8,
      h: 1.1400000000000001,
      shape: 'boulder',
      rough: 0.1,
      seed: 8,
      color: '6f6a60'
    },
    {
      t: 'rock',
      at: [0.4,8.600000000000001],
      w: 3.4,
      d: 2.8,
      h: 1.08,
      shape: 'boulder',
      rough: 0.1,
      seed: 9,
      color: '6f6a60'
    },
    {
      t: 'rock',
      at: [2.1,10.200000000000001],
      w: 3.4,
      d: 2.8,
      h: 1.02,
      shape: 'boulder',
      rough: 0.1,
      seed: 10,
      color: '6f6a60'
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

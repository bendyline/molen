// Sand Island Light (Alabama): Sand Island Light off Mobile Bay: a very tall, bare, dark brown brick cone with a black gallery and open black lantern, standing alone on a low riprap islet with the stumps of old piles beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sand_island_light_alabama',
  title: 'Sand Island Light (Alabama)',
  anchor: [-88.05059713,30.18772388],
  heading: 0,
  description: 'Sand Island Light off Mobile Bay: a very tall, bare, dark brown brick cone with a black gallery and open black lantern, standing alone on a low riprap islet with the stumps of old piles beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '6b4a3c', trim: '23252a', roof: '23252a', base: '8d877b', glass: '2b343b', door: '2a2421' },
  mat: { wall: 'brick', trim: 'metal_painted', base: 'stone_drywall' },
  masses: [],
  parts: [
    { t: 'rock', at: [0,0], w: 30, d: 24, h: 1.7, shape: 'table', rough: 0.1, seed: 4, color: '8d877b' },
    {
      t: 'rock',
      at: [-12,7],
      w: 3.2,
      d: 2.5600000000000005,
      h: 1.6,
      shape: 'boulder',
      rough: 0.12,
      seed: 7,
      color: '9a958a'
    },
    { t: 'rock', at: [10,9], w: 2.6, d: 2.08, h: 2, shape: 'boulder', rough: 0.12, seed: 8, color: '9a958a' },
    { t: 'rock', at: [13,-4], w: 3.4, d: 2.72, h: 1.4, shape: 'boulder', rough: 0.12, seed: 9, color: '9a958a' },
    { t: 'rock', at: [-4,11], w: 2.4, d: 1.92, h: 1.8, shape: 'boulder', rough: 0.12, seed: 10, color: '9a958a' },
    {
      t: 'rock',
      at: [-14,-5],
      w: 2.8,
      d: 2.2399999999999998,
      h: 1.5,
      shape: 'boulder',
      rough: 0.12,
      seed: 11,
      color: '9a958a'
    },
    {
      t: 'rock',
      at: [4,-11],
      w: 3,
      d: 2.4000000000000004,
      h: 1.3,
      shape: 'boulder',
      rough: 0.12,
      seed: 12,
      color: '9a958a'
    },
    {
      t: 'beacon',
      at: [0,0],
      y: 1.5,
      h: 31,
      r: 4.3,
      top: 2.45,
      curve: 0,
      color: '6b4a3c',
      door: { deg: 0, w: 1.5, h: 2.8, color: '1d1a19' },
      windows: { n: 2, deg: 0, from: 9.5, to: 20, w: 0.9, h: 1.7, frame: '3a2a24' },
      gallery: { out: 0.95, style: 'brackets', color: '1f2125' },
      lantern: { r: 1.75, h: 2.8, sill: 0.9, n: 10, color: '1f2125', roof: '1f2125', top: 'dome', rise: 1, vane: true }
    },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: '23252a',
      layers: [[30.6,2.75],[30.62,2.95],[31.1,2.95],[31.12,2.75]]
    },
    {
      t: 'rods',
      color: '4a3c32',
      lines: [
        [[-18,-0.5,3],[-18,2.6,3],0.22],
        [[-16.4,-0.5,5],[-16.4,3.3,5],0.22],
        [[-15,-0.5,3],[-15,4,3],0.22],
        [[-13.6,-0.5,5],[-13.6,2.6,5],0.22],
        [[-19.6,-0.5,3],[-19.6,3.3,3],0.22]
      ]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

// Fenerbahçe Lighthouse: Fenerbahçe Lighthouse on the Istanbul point: a slender pale masonry tower with two railed galleries, a round upper drum and a small lantern, beside a low red-roofed station house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fenerbahce_lighthouse',
  title: 'Fenerbahçe Lighthouse',
  anchor: [29.0319444,40.9680556],
  heading: 0,
  description: 'Fenerbahçe Lighthouse on the Istanbul point: a slender pale masonry tower with two railed galleries, a round upper drum and a small lantern, beside a low red-roofed station house.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -6.7,
    z: -20.1,
    step: 6,
    nx: 9,
    h: [0,0.1,0.4,0.8,1.6,2.3,2.9,3.5,3.9,-0.1,0,0.3,0.7,1.5,2.3,2.9,3.4,3.8,-0.2,-0.1,0.1,0.6,1.4,2.2,2.8,3.4,3.8,-0.2,-0.1,0.2,0.6,1.4,2.2,2.8,3.3,3.7,-0.1,0.1,0.4,0.8,1.5,2.3,2.8,3.3,3.6,0,0.2,0.6,1,1.7,2.4,2.8,3.2,3.5]
  }
};

const design = {
  tone: { wall: 'd9d4c6', trim: 'e8e6de', roof: '9a4c38', base: 'aaa598', glass: '303c45', door: '5a5048' },
  mat: { wall: 'plaster_lime', trim: 'stone_limestone', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[20.7,-3.3],[31,-10.3],[27.2,-15.7],[16.8,-8.5]] },
      h: 3.6,
      floors: 1,
      color: 'e4ded0',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.3, color: '9a4c38' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 13.8,
      r: 2.45,
      top: 1.85,
      color: 'd9d4c6',
      door: { deg: 0, w: 1, h: 2.2 },
      windows: { n: 3, deg: 0, from: 4, to: 11, w: 0.35, h: 0.8, frame: false },
      gallery: { out: 0.8, style: 'corbel', color: '3a3e42', deck: 'd9d4c6' },
      watch: { r: 1.6, h: 3, out: 0.3, color: 'd9d4c6' },
      lantern: { r: 1, h: 1.2, sill: 0.3, n: 8, color: 'b9b6ac', roof: 'a8a69e', top: 'dome', rise: 0.6, vane: true }
    },
    { t: 'rods', color: '55585a', lines: [[[0,18.6,0],[0,21.4,0],0.05]] },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: 'cdc8ba',
      layers: [[12.1,1.95],[12.12,2.15],[12.32,2.15],[12.34,1.95]]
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

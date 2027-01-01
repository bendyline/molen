// Point Vicente Lighthouse: Point Vicente Lighthouse on the Palos Verdes bluff: a smooth white cylindrical tower with a black gallery, a diamond-glazed lantern under a dark cap, and small white station buildings with red tile roofs behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'point_vicente_lighthouse',
  title: 'Point Vicente Lighthouse',
  anchor: [-118.4107434,33.74188497],
  heading: 0,
  description: 'Point Vicente Lighthouse on the Palos Verdes bluff: a smooth white cylindrical tower with a black gallery, a diamond-glazed lantern under a dark cap, and small white station buildings with red tile roofs behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f2f0e9', trim: 'eae8e0', roof: '9d4a35', base: 'cfcbc0', glass: '3a474f', door: '4a4a46' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'tile_ceramic', base: 'stucco' },
  masses: [
    {
      of: { ring: [[1.7,12.3],[1.5,20],[-3.8,20],[-3.5,12.3]] },
      h: 3.2,
      floors: 1,
      color: 'efede5',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3, color: '9d4a35' }
    },
    {
      of: { ring: [[-2.3,36.9],[-2,28.7],[8.9,28.7],[8.7,36.9]] },
      h: 4.6,
      floors: 1,
      color: 'efede5',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3, color: '9d4a35' }
    },
    {
      of: { ring: [[24.1,4.1],[24.3,11.8],[19.8,12.1],[19.6,4.4]] },
      h: 3,
      floors: 1,
      color: 'efede5',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3, color: '9d4a35' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 15.6,
      r: 2.75,
      top: 2.15,
      curve: 0,
      color: 'f3f1ea',
      door: { deg: 0, w: 1, h: 2.1 },
      windows: { n: 2, deg: [300,120], from: 11.4, to: 13.4, w: 0.45, h: 1 },
      gallery: { out: 0.65, style: 'corbel', color: '23262a' },
      lantern: {
        r: 1.6,
        h: 2.3,
        sill: 0.7,
        n: 12,
        bars: 'diamond',
        color: 'e6e5df',
        sillColor: '2a2d31',
        roof: '2a2d31',
        top: 'dome',
        rise: 1.1,
        vane: true
      }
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

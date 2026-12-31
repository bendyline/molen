// Daisen-in: The low abbot's quarters and wings of white plaster with dark timber framing under grey hip-and-gable roofs, the narrow rock garden with its standing stones, the bell-shaped window, and the roofed gate on the path from the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'daisen_in',
  title: 'Daisen-in',
  anchor: [135.74578823,35.04462053],
  heading: -9.46232221,
  description: 'The low abbot\'s quarters and wings of white plaster with dark timber framing under grey hip-and-gable roofs, the narrow rock garden with its standing stones, the bell-shaped window, and the roofed gate on the path from the south.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e8e4d8', trim: '4a372a', roof: '5a5c5e', base: '8a847a', door: '4a372a', glass: '6a6258', wall2: 'cbb98e' },
  mat: { wall: 'plaster_lime', wall2: 'earth_adobe', roof: 'tile_ceramic', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [-2.2,1.6,23,21,0] },
      h: 3.7,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.7, h: 0.72, sillAt: 0.08 },
      base: { h: 0.6, out: 0.3 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 31, over: 1.5, lift: 0.35, gablet: 0.55 }
    },
    {
      of: { rect: [15.2,7.5,12,13,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.7, h: 0.72, sillAt: 0.08 },
      base: { h: 0.6, out: 0.3 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 28, dir: 0, over: 0.9, gablet: 0.6 }
    },
    {
      of: { rect: [16.5,-10,11.5,7,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.7, h: 0.72, sillAt: 0.08 },
      base: { h: 0.6, out: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.8 }
    },
    {
      of: { rect: [-19.7,-12.5,7.4,12.4,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'shoji', bay: 2, w: 1.7, h: 0.72, sillAt: 0.08 },
      base: { h: 0.6, out: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.7 }
    }
  ],
  parts: [
    { t: 'ridge', at: [-2.2,1.6], w: 10, y: 10.3, h: 0.5, tail: 0.4, color: '45484a', deg: 0 },
    { t: 'window', mass: 2, edge: 0, w: 1.6, h: 1.9, y: 0.9, head: 'ogee' },
    {
      t: 'rock',
      at: [12.2,-5.4],
      w: 1.2,
      d: 0.96,
      deg: 51,
      h: 2.2,
      shape: 'boulder',
      rough: 0.1,
      seed: 3,
      color: '6a6a64'
    },
    { t: 'rock', at: [13.3,-4.6], w: 1, d: 0.8, deg: 85, h: 1.5, shape: 'boulder', rough: 0.1, seed: 5, color: '6a6a64' },
    {
      t: 'rock',
      at: [14.8,-5.2],
      w: 1.6,
      d: 1.2800000000000002,
      deg: 119,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 7,
      color: '6a6a64'
    },
    {
      t: 'rock',
      at: [11.4,-2.4],
      w: 0.9,
      d: 0.7200000000000001,
      deg: 153,
      h: 0.6,
      shape: 'boulder',
      rough: 0.1,
      seed: 9,
      color: '6a6a64'
    },
    {
      t: 'rock',
      at: [18.5,-4.6],
      w: 1.1,
      d: 0.8800000000000001,
      deg: 187,
      h: 0.7,
      shape: 'boulder',
      rough: 0.1,
      seed: 11,
      color: '6a6a64'
    },
    { t: 'wall', path: [[10,-1.6],[23,-1.8],[23,-6.6]], h: 1.9, thick: 0.35, color: 'e8e4d8' },
    { t: 'box', at: [16.5,1.9,-1.7], size: [13.2,0.22,0.7], color: '55585a', deg: 0 },
    { t: 'column', at: [4.6,27], h: 3.2, r: 0.2, color: '4a372a' },
    { t: 'column', at: [8,27], h: 3.2, r: 0.2, color: '4a372a' },
    { t: 'box', at: [6.3,3,27], size: [4,0.3,0.45], color: '4a372a', deg: 0 },
    { t: 'box', at: [6.3,3.4,27], size: [5.4,0.25,2.6], color: '55585a', deg: 0 },
    { t: 'box', at: [6.3,3.65,27], size: [5,0.35,1.5], color: '5f6264', deg: 0 },
    { t: 'ridge', at: [6.3,27], w: 4.8, y: 4, h: 0.3, tail: 0.4, color: '45484a', deg: 0 },
    { t: 'wall', path: [[-14,27],[4,27]], h: 2.2, thick: 0.45, color: 'cbb98e' },
    { t: 'wall', path: [[8.6,27],[22,27]], h: 2.2, thick: 0.45, color: 'cbb98e' },
    { t: 'box', at: [-5,2.2,27], size: [18.2,0.24,0.85], color: '55585a', deg: 0 },
    { t: 'box', at: [15.3,2.2,27], size: [13.6,0.24,0.85], color: '55585a', deg: 0 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

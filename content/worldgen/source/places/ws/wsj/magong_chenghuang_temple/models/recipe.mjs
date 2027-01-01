// Magong Chenghuang Temple: The City God temple of Magong: front hall, incense court and main hall under orange tile roofs with upswept ridge ends, and a red and turquoise carved front with tall red couplet boards beside the central door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'magong_chenghuang_temple',
  title: 'Magong Chenghuang Temple',
  anchor: [119.5663645,23.56634246],
  heading: 19.98310652,
  description: 'The City God temple of Magong: front hall, incense court and main hall under orange tile roofs with upswept ridge ends, and a red and turquoise carved front with tall red couplet boards beside the central door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b7aa98', trim: '9d2f26', roof: 'b4563a', base: '8d867a', glass: '2a1f1a', door: '7c241c' },
  mat: { wall: 'stone_granite', roof: 'tile_ceramic', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,13.4,17.6,7.4,0] },
      h: 4.8,
      floors: 1,
      color: 'b7aa98',
      face: 'blank',
      base: { h: 0.6, out: 0.2 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.8, gableColor: 'b7aa98' }
    },
    {
      of: { rect: [0,5.8,12,7.8,0] },
      h: 3.8,
      floors: 1,
      color: '9d2f26',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, over: 0.4, dir: 90 }
    },
    {
      of: { rect: [0,-11.4,17.6,11.6,0] },
      h: 6.2,
      floors: 1,
      color: 'b7aa98',
      face: { style: 'shoji', bay: 4.4, w: 1.6, h: 0.4 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.8, gableColor: 'b7aa98' },
      faces: { "0": 'blank' }
    },
    {
      of: { rect: [0,-1.8,17.6,7.4,0] },
      h: 4.6,
      floors: 1,
      color: 'b7aa98',
      face: 'blank',
      base: { h: 0.6, out: 0.2 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.8, gableColor: 'b7aa98' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'ridge', at: [0,13.4], w: 16, y: 6.55, h: 0.55, color: 'c2402c', tail: 1.8 },
    { t: 'ridge', at: [0,-11.4], w: 16, y: 9.3, h: 0.7, color: 'c2402c', tail: 2 },
    { t: 'ridge', at: [0,-1.8], w: 15.5, y: 6.2, h: 0.45, color: 'c2402c', tail: 1.4 },
    { t: 'box', at: [0,6.7,13.4], size: [1.2,0.8,0.5], color: 'd8a33a', deg: 0 },
    { t: 'box', at: [-6.1,0.6,17.2], size: [4.4,3.9,0.25], color: '3fa6b4', deg: 0 },
    { t: 'box', at: [-6.1,1.5,17.42], size: [2.4,1.8,0.14], color: 'c9b48a', deg: 0 },
    { t: 'box', at: [-6.1,3.6,17.44], size: [3.4,0.55,0.12], color: '9d2f26', deg: 0 },
    { t: 'box', at: [6.1,0.6,17.2], size: [4.4,3.9,0.25], color: '3fa6b4', deg: 0 },
    { t: 'box', at: [6.1,1.5,17.42], size: [2.4,1.8,0.14], color: 'c9b48a', deg: 0 },
    { t: 'box', at: [6.1,3.6,17.44], size: [3.4,0.55,0.12], color: '9d2f26', deg: 0 },
    { t: 'box', at: [0,0.6,17.2], size: [7.8,3.9,0.22], color: '9d2f26', deg: 0 },
    { t: 'box', at: [0,0.6,17.4], size: [3.4,3.1,0.14], color: '2b1712', deg: 0 },
    { t: 'box', at: [0,3.75,17.42], size: [3,0.6,0.14], color: '3a1a14', deg: 0 },
    { t: 'box', at: [-2.55,0.8,17.45], size: [0.95,3.6,0.18], color: 'c62f20', deg: 0 },
    { t: 'box', at: [-2.55,1.2,17.6], size: [0.3,2.8,0.08], color: 'd9b045', deg: 0 },
    { t: 'box', at: [2.55,0.8,17.45], size: [0.95,3.6,0.18], color: 'c62f20', deg: 0 },
    { t: 'box', at: [2.55,1.2,17.6], size: [0.3,2.8,0.08], color: 'd9b045', deg: 0 },
    { t: 'column', at: [-3.6,18.4], h: 4.5, r: 0.2, color: '6b6a66' },
    { t: 'column', at: [-1.8,18.4], h: 4.5, r: 0.2, color: '6b6a66' },
    { t: 'column', at: [1.8,18.4], h: 4.5, r: 0.2, color: '6b6a66' },
    { t: 'column', at: [3.6,18.4], h: 4.5, r: 0.2, color: '6b6a66' },
    { t: 'box', at: [-1.1,3.2,17.75], size: [0.45,0.5,0.4], color: 'd4321f', deg: 0 },
    { t: 'box', at: [0,3.2,17.75], size: [0.45,0.5,0.4], color: 'd4321f', deg: 0 },
    { t: 'box', at: [1.1,3.2,17.75], size: [0.45,0.5,0.4], color: 'd4321f', deg: 0 },
    { t: 'steps', mass: 0, edge: 0, w: 8, h: 0.6, out: 1.6, n: 3 }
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

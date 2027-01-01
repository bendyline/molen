// Prestongrange Museum: The Prestongrange mining museum: the low dark-red rendered visitor centre with a brown canopy over its glazed entrance and picnic tables, and the long brick powerhouse with red round-arched openings to the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'prestongrange_museum',
  title: 'Prestongrange Museum',
  anchor: [-3.0089275,55.9517507],
  heading: 0.502178,
  description: 'The Prestongrange mining museum: the low dark-red rendered visitor centre with a brown canopy over its glazed entrance and picnic tables, and the long brick powerhouse with red round-arched openings to the south.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a34a52', wall2: '7d6152', trim: '8a3e46', roof: '5c5654', base: '6a4a40', glass: '26302f', door: '3a4440' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'slate', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [3.54,-0.15,10.12,11.9,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      base: { h: 0.3, out: 0.05 },
      cornice: 'band',
      corniceColor: '8a3e46',
      roof: { type: 'flat', parapet: 0.35, color: '6a6462' }
    },
    {
      of: { rect: [-4.4,-0.675,5.8,14.95,0] },
      y: 0.02,
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.3, out: 0.05 },
      cornice: 'band',
      corniceColor: '8a3e46',
      roof: { type: 'flat', parapet: 0.25, color: '6a6462' }
    },
    {
      of: { ring: [[-62.46,50.7],[3.39,37.06],[6.1,50.18],[-59.8,63.95]] },
      y: 0.03,
      h: 6.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.5, out: 0.1 },
      cornice: 'band',
      corniceColor: '5a453c',
      roof: { type: 'gable', pitch: 24, dir: -11.702603516614541, over: 0.3, gableColor: '7d6152' }
    }
  ],
  parts: [
    { t: 'box', at: [3.4,0.7,5.84], size: [6.6,2.1,0.12], color: '26302f', deg: 0, slot: 'glass' },
    { t: 'box', at: [1.4,0.7,5.93], size: [0.09,2.1,0.05], color: '141a1a', deg: 0, near: 1 },
    { t: 'box', at: [2.4,0.7,5.93], size: [0.09,2.1,0.05], color: '141a1a', deg: 0, near: 1 },
    { t: 'box', at: [4.6,0.7,5.93], size: [0.09,2.1,0.05], color: '141a1a', deg: 0, near: 1 },
    { t: 'box', at: [5.6,0.7,5.93], size: [0.09,2.1,0.05], color: '141a1a', deg: 0, near: 1 },
    { t: 'box', at: [3.4,2.25,5.93], size: [6.6,0.07,0.05], color: '141a1a', deg: 0, near: 1 },
    { t: 'box', at: [0.4,0,5.88], size: [1.3,2.5,0.14], color: '8aa0a0', deg: 0 },
    { t: 'box', at: [1.7,0.7,6], size: [0.8,1.9,0.05], color: 'eef0ee', deg: 0, near: 1 },
    { t: 'box', at: [3,2.85,6.6], size: [8,0.7,1.6], color: '6a5a52', deg: 0 },
    { t: 'box', at: [3,3.55,6.5], size: [8.2,0.1,1.5], color: '8a7a70', deg: 0 },
    { t: 'box', at: [-4.4,0,7.4], size: [2.4,2.7,1.2], color: '9a444c', deg: 0 },
    { t: 'box', at: [-6.3,0,7], size: [0.6,1.1,0.4], color: '2f6a42', deg: 0, near: 1 },
    { t: 'sign', at: [1.7,6.06], y: 2.1, h: 0.16, w: 0.75, text: 'MUSEUM', color: '24406a' },
    { t: 'box', at: [-2.8,0.68,9.4], size: [1.9,0.1,0.75], color: '3c2c22', deg: 0, near: 1 },
    { t: 'box', at: [-2.8,0.38,8.75], size: [1.9,0.1,0.3], color: '3c2c22', deg: 0, near: 1 },
    { t: 'box', at: [-2.8,0.38,10.05], size: [1.9,0.1,0.3], color: '3c2c22', deg: 0, near: 1 },
    { t: 'box', at: [-3.5,0,9.4], size: [0.12,0.68,1.3], color: '30241c', deg: 0, near: 1 },
    { t: 'box', at: [-2.0999999999999996,0,9.4], size: [0.12,0.68,1.3], color: '30241c', deg: 0, near: 1 },
    { t: 'box', at: [1.4,0.68,9.8], size: [1.9,0.1,0.75], color: '3c2c22', deg: 0, near: 1 },
    { t: 'box', at: [1.4,0.38,9.15], size: [1.9,0.1,0.3], color: '3c2c22', deg: 0, near: 1 },
    { t: 'box', at: [1.4,0.38,10.450000000000001], size: [1.9,0.1,0.3], color: '3c2c22', deg: 0, near: 1 },
    { t: 'box', at: [0.7,0,9.8], size: [0.12,0.68,1.3], color: '30241c', deg: 0, near: 1 },
    { t: 'box', at: [2.0999999999999996,0,9.8], size: [0.12,0.68,1.3], color: '30241c', deg: 0, near: 1 },
    { t: 'box', at: [5.8,0.68,9.2], size: [1.9,0.1,0.75], color: '3c2c22', deg: 0, near: 1 },
    { t: 'box', at: [5.8,0.38,8.549999999999999], size: [1.9,0.1,0.3], color: '3c2c22', deg: 0, near: 1 },
    { t: 'box', at: [5.8,0.38,9.85], size: [1.9,0.1,0.3], color: '3c2c22', deg: 0, near: 1 },
    { t: 'box', at: [5.1,0,9.2], size: [0.12,0.68,1.3], color: '30241c', deg: 0, near: 1 },
    { t: 'box', at: [6.5,0,9.2], size: [0.12,0.68,1.3], color: '30241c', deg: 0, near: 1 },
    {
      t: 'window',
      at: [-57.578,49.617],
      deg: 168.29739648338546,
      y: 1.2,
      w: 2.3,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      trim: '8a5646',
      frame: 'b83a34',
      glass: 'b83a34',
      lights: [2,4]
    },
    {
      t: 'window',
      at: [-50.577,48.167],
      deg: 168.29739648338546,
      y: 1.2,
      w: 2.3,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      trim: '8a5646',
      frame: 'b83a34',
      glass: 'b83a34',
      lights: [2,4]
    },
    {
      t: 'window',
      at: [-43.575,46.717],
      deg: 168.29739648338546,
      y: 1.2,
      w: 2.3,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      trim: '8a5646',
      frame: 'b83a34',
      glass: 'b83a34',
      lights: [2,4]
    },
    {
      t: 'window',
      at: [-36.574,45.267],
      deg: 168.29739648338546,
      y: 1.2,
      w: 2.3,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      trim: '8a5646',
      frame: 'b83a34',
      glass: 'b83a34',
      lights: [2,4]
    },
    {
      t: 'window',
      at: [-29.573,43.816],
      deg: 168.29739648338546,
      y: 1.2,
      w: 2.3,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      trim: '8a5646',
      frame: 'b83a34',
      glass: 'b83a34',
      lights: [2,4]
    },
    {
      t: 'window',
      at: [-22.571,42.366],
      deg: 168.29739648338546,
      y: 1.2,
      w: 2.3,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      trim: '8a5646',
      frame: 'b83a34',
      glass: 'b83a34',
      lights: [2,4]
    },
    {
      t: 'window',
      at: [-15.57,40.916],
      deg: 168.29739648338546,
      y: 1.2,
      w: 2.3,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      trim: '8a5646',
      frame: 'b83a34',
      glass: 'b83a34',
      lights: [2,4]
    },
    {
      t: 'window',
      at: [-8.568,39.466],
      deg: 168.29739648338546,
      y: 1.2,
      w: 2.3,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      trim: '8a5646',
      frame: 'b83a34',
      glass: 'b83a34',
      lights: [2,4]
    },
    {
      t: 'window',
      at: [-1.567,38.015],
      deg: 168.29739648338546,
      y: 1.2,
      w: 2.3,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      trim: '8a5646',
      frame: 'b83a34',
      glass: 'b83a34',
      lights: [2,4]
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

// Red Mosque of Panjunan: The Red Mosque of Panjunan in Cirebon: red brick walls with carved panels, a tall split gate in two stepped halves on the street, and behind it a small prayer hall under dark thatch-like roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'red_mosque_of_panjunan',
  title: 'Red Mosque of Panjunan',
  anchor: [108.56602882,-6.71747002],
  heading: -81.25383774,
  description: 'The Red Mosque of Panjunan in Cirebon: red brick walls with carved panels, a tall split gate in two stepped halves on the street, and behind it a small prayer hall under dark thatch-like roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b8524a', trim: 'c9645a', roof: '3a332e', base: '8e3e38', glass: '2a201c', door: '3a2a22', wall2: 'e6e0d4' },
  mat: { wall: 'brick', roof: 'thatch', trim: 'brick', wall2: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-1.4,0.1,9.4,9,-2] },
      h: 3,
      floors: 1,
      slot: 'wall',
      face: { style: 'shoji', bay: 2.2 },
      base: { h: 0.5, out: 0.2 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 33, over: 0.8 }
    },
    {
      of: { rect: [-2.2,0.1,4.4,4.4,-2] },
      y: 4,
      h: 1.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 44, over: 0.8 }
    },
    {
      of: { rect: [4.6,0.2,1.6,3.6,-2] },
      h: 3,
      floors: 1,
      face: 'blank',
      y: 0.02,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.2 }
    }
  ],
  parts: [
    { t: 'wall', path: [[7.4,-2.4],[7.2,-5.5]], thick: 0.5, h: 2.2 },
    { t: 'box', at: [7.35,0,-1.7], size: [1.3,2.8,1.7], slot: 'wall' },
    { t: 'box', at: [7.35,2.8,-1.5], size: [1.5,0.35,1.5], slot: 'trim' },
    { t: 'box', at: [7.35,3.15,-1.35], size: [1.1,1.3,1.15], slot: 'wall' },
    { t: 'box', at: [7.35,4.45,-1.3], size: [1.35,0.3,1.15], slot: 'trim' },
    { t: 'box', at: [7.35,4.75,-1.2], size: [0.8,0.9,0.9], slot: 'wall' },
    { t: 'prism', of: { rect: [7.35,-1.1500000000000001,1,0.9,0] }, y: 5.65, h: 0.8, inset: 0.38, slot: 'trim' },
    { t: 'finial', at: [7.35,-1.1500000000000001], y: 6.4, h: 0.8, color: 'd8d4c8' },
    { t: 'boxes', color: 'e6e0d4', at: [[7.68,0.8,-3.1999999999999997,0.06,0.55,0.55],[7.66,0.8,-4.6,0.06,0.55,0.55]] },
    { t: 'wall', path: [[7.4,2.8000000000000003],[7.2,5.9]], thick: 0.5, h: 2.2 },
    { t: 'box', at: [7.35,0,2.1], size: [1.3,2.8,1.7], slot: 'wall' },
    { t: 'box', at: [7.35,2.8,1.9], size: [1.5,0.35,1.5], slot: 'trim' },
    { t: 'box', at: [7.35,3.15,1.75], size: [1.1,1.3,1.15], slot: 'wall' },
    { t: 'box', at: [7.35,4.45,1.7], size: [1.35,0.3,1.15], slot: 'trim' },
    { t: 'box', at: [7.35,4.75,1.5999999999999999], size: [0.8,0.9,0.9], slot: 'wall' },
    { t: 'prism', of: { rect: [7.35,1.55,1,0.9,0] }, y: 5.65, h: 0.8, inset: 0.38, slot: 'trim' },
    { t: 'finial', at: [7.35,1.55], y: 6.4, h: 0.8, color: 'd8d4c8' },
    { t: 'boxes', color: 'e6e0d4', at: [[7.68,0.8,3.6,0.06,0.55,0.55],[7.66,0.8,5,0.06,0.55,0.55]] },
    { t: 'wall', path: [[7.2,-5.5],[-7,-5]], thick: 0.4, h: 2 },
    { t: 'wall', path: [[-7,5.8],[7.2,5.9]], thick: 0.4, h: 2 },
    { t: 'wall', path: [[-7,-5],[-7,5.8]], thick: 0.4, h: 2 },
    { t: 'rods', color: 'a8322a', lines: [[[6.8,0,-4.8],[6.8,8,-4.8],0.09]] },
    { t: 'finial', at: [-2.2,0.1], y: 7.7, h: 1, color: 'c9645a' }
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

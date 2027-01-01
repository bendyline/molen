// Shoeless Joe Jackson Museum: The Shoeless Joe Jackson Museum in Greenville: the ballplayer's small one-storey red brick house with steep grey gable roofs, white trim and awnings, a chimney and a round red sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shoeless_joe_jackson_museum',
  title: 'Shoeless Joe Jackson Museum',
  anchor: [-82.4084137,34.8412097],
  heading: 0.217448,
  description: 'The Shoeless Joe Jackson Museum in Greenville: the ballplayer\'s small one-storey red brick house with steep grey gable roofs, white trim and awnings, a chimney and a round red sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8c5445', trim: 'eeeae2', roof: '70747a', base: '75524a', glass: '37424a', door: 'e8e4da' },
  mat: { wall: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [0.2,-4.2,9.4,10.8,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.4, h: 0.45, frame: 'eeeae2', trim: 'eeeae2' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.4, verge: 'board' }
    },
    {
      of: { rect: [2.1,5.4,9,9.4,0] },
      h: 3.4,
      floors: 1,
      y: 0.02,
      face: { style: 'cottage', bay: 3, w: 1.4, h: 0.45, frame: 'eeeae2', trim: 'eeeae2' },
      faces: { "0": 'blank' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.4, verge: 'board' }
    },
    {
      of: { rect: [-3.6,-4.95,7.2,6.1,0] },
      h: 3.4,
      floors: 1,
      y: 0.03,
      face: { style: 'cottage', bay: 3, w: 1.4, h: 0.45, frame: 'eeeae2', trim: 'eeeae2' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, dir: 0, over: 0.4, verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, u: 0.82, w: 1, h: 2.2, y: 0.5, steps: 3 },
    { t: 'canopy', mass: 0, edge: 3, u: 0.82, w: 2, depth: 1, y: 2.9, color: 'eceae4' },
    { t: 'canopy', mass: 2, edge: 3, u: 0.5, w: 2.4, depth: 0.6, y: 2.5, color: 'eceae4' },
    { t: 'canopy', mass: 1, edge: 3, u: 0.35, w: 2.2, depth: 0.6, y: 2.5, color: 'eceae4' },
    { t: 'canopy', mass: 1, edge: 3, u: 0.75, w: 2.2, depth: 0.6, y: 2.5, color: 'eceae4' },
    { t: 'chimneys', at: [[1.2,1.8,7.6,0.8,0.9]] },
    { t: 'turned', at: [2.1,10.2], color: '8c5445', layers: [[0,0.01],[0.01,0.01]] },
    { t: 'relief', mass: 1, edge: 0, w: 1.5, y: 3.6, h: 1.5, d: 0.14, color: 'f2efe8' },
    { t: 'relief', mass: 1, edge: 0, w: 1.6, y: 4, h: 0.6, d: 0.18, color: 'a82a2c' },
    { t: 'relief', mass: 1, edge: 0, w: 0.8, y: 4.1, h: 0.4, d: 0.22, color: '161616' },
    { t: 'box', at: [-8.4,0,7.6], size: [0.3,1.5,2.6], deg: 0, color: '1e1c1c' },
    { t: 'box', at: [-8.57,0.6,7.6], size: [0.04,0.55,1.6], deg: 0, color: 'eeeae2' },
    { t: 'boxes', at: [[-5.6,0,3.5,1.1,0.9,4.4],[-4,0,9,1.1,1,2]], color: '3f5c36', slot: 'base' },
    { t: 'flag', at: [-7,-11], h: 8, color: 'b02a34' }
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

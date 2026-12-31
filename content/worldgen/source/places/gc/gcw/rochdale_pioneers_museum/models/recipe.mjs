// Rochdale Pioneers Museum: The Rochdale Pioneers Museum at 31 Toad Lane: a three-storey red brick warehouse with two small-paned shop bows, green doors, a painted tea advertisement on its side wall, and a round timber-clad glass tower beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rochdale_pioneers_museum',
  title: 'Rochdale Pioneers Museum',
  anchor: [-2.15939243,53.61862364],
  heading: 75.964,
  description: 'The Rochdale Pioneers Museum at 31 Toad Lane: a three-storey red brick warehouse with two small-paned shop bows, green doors, a painted tea advertisement on its side wall, and a round timber-clad glass tower beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8f5443', trim: 'd6ccb6', roof: '50504e', base: '7a7066', glass: '2c3438', door: '2f5a3c' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-7.8,7.8],[0.2,7.8],[0.2,-7.9],[-7.8,-7.9]] },
      h: 9.2,
      floors: [3.4,2.9,2.9],
      face: { bay: 2.6, w: 1.3, h: 0.62, lights: [3,4], surround: 'lintel', trim: 'd6ccb6', rows: { "0": 'blank' } },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.4 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { circle: [4.2,1,3.3,20,0] },
      h: 10.4,
      floors: [3.4,3.4,3.6],
      y: 0.02,
      color: '7e6450',
      face: { style: 'ribbon', h: 0.62 },
      base: false,
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { ring: [[-0.1,3.6],[2.4,3.6],[2.4,-2],[-0.1,-2]] },
      h: 9,
      floors: 3,
      y: 0.02,
      face: { style: 'curtain', bay: 1 },
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'bay',
      mass: 0,
      edge: 2,
      x: 1.9,
      w: 2.3,
      depth: 0.45,
      y: 0.7,
      h: 2.3,
      shape: 'box',
      roof: 'flat',
      color: 'e6e2d6'
    },
    {
      t: 'bay',
      mass: 0,
      edge: 2,
      x: 6,
      w: 2.3,
      depth: 0.45,
      y: 0.7,
      h: 2.3,
      shape: 'box',
      roof: 'flat',
      color: 'e6e2d6'
    },
    { t: 'door', mass: 0, edge: 2, x: 3.95, w: 1, h: 2.5 },
    { t: 'door', mass: 0, edge: 2, x: 7.5, w: 0.8, h: 2.4 },
    { t: 'box', at: [-3.85,3.05,-7.98], size: [1.6,0.5,0.12], color: '24382a' },
    { t: 'box', at: [0.25,3.6,-4.8], size: [0.06,4.8,4.6], color: 'b06a3c', near: 1 },
    { t: 'box', at: [0.3,6.6,-5.2], size: [0.06,0.65,2.6], color: 'd9b552', near: 1 },
    { t: 'box', at: [0.3,5.6,-4.6], size: [0.06,0.65,3.2], color: 'd9b552', near: 1 },
    { t: 'box', at: [0.3,4.6,-5.1], size: [0.06,0.65,2.8], color: 'd9b552', near: 1 },
    { t: 'bands', mass: 1, ys: [1.6,3.6,5.2,7,8.6], h: 0.5, out: 0.06, color: '3a464c' },
    { t: 'balustrade', mass: 1, edges: 'all', y: 10.6, h: 1, kind: 'iron' },
    { t: 'chimneys', at: [[-6.8,2,12.6,0.8,1.4]], color: '8f5443' }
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

// Cửa Ông Temple: Cua Ong Temple on its hill above Bai Tu Long Bay: red-posted halls under upturned dark red tile roofs at the top of stone terraces with balustrades and a long flight of steps, with a red-roofed gate pavilion below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cua_ong_temple',
  title: 'Cửa Ông Temple',
  anchor: [107.3690761,21.02811391],
  heading: -19,
  description: 'Cua Ong Temple on its hill above Bai Tu Long Bay: red-posted halls under upturned dark red tile roofs at the top of stone terraces with balustrades and a long flight of steps, with a red-roofed gate pavilion below.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23,
    z: -19.6,
    step: 6,
    nx: 9,
    h: [-2.1,-1.2,-1,-0.6,-0.1,0.3,0.6,1,1.5,-0.6,0,-0.2,-0.1,0.2,0.5,0.9,1.2,1.6,0.8,0.8,0.4,0.2,0.2,0.3,0.5,0.9,1.4,1.2,0.9,0.6,0.3,0,-0.1,-0.1,0.3,0.8,1.2,0.7,0.2,-0.1,-0.4,-0.6,-0.8,-0.3,0.3,0.9,0.3,-0.2,-0.7,-1,-1.3,-1.4,-0.9,-0.3,0.6,-0.1,-0.7,-1.2,-1.7,-2.1,-2.1,-1.8,-1.4,0.2,-0.5,-1.3,-1.9,-2.4,-2.9,-2.9,-2.8,-2.6,-0.2,-1.1,-1.9,-2.6,-3.2,-3.7,-3.8,-3.9,-3.9,-0.9,-1.7,-2.5,-3.3,-4.1,-4.5,-4.7,-4.9,-5,-1.7,-2.3,-3.2,-4,-4.9,-5.4,-5.7,-6,-6]
  }
};

const design = {
  front: 0,
  eastern: 'vn',
  tone: { wall: 'cdb58c', trim: '9a2f24', roof: '8e4636', base: '9b978c', glass: '2c221e', door: '5a1a14' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,17,8,0] },
      y: 0,
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 1.9, h: 0.66, frame: '9a2f24' },
      cornice: 'band',
      corniceColor: '9a2f24',
      roof: { type: 'flared', rise: 3.4, over: 1.8, lift: 1.1, cap: '6e3428' }
    },
    {
      of: { rect: [0,-10.5,11,6.6,0] },
      y: 0,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.8, w: 1.9, h: 0.66, frame: '9a2f24' },
      cornice: 'band',
      corniceColor: '9a2f24',
      roof: { type: 'flared', rise: 3, over: 1.8, lift: 1.1, cap: '6e3428' }
    },
    {
      of: { rect: [0,31,9.4,4.8,0] },
      y: 3.6,
      h: 0.5,
      floors: 1,
      face: 'blank',
      color: '9a2f24',
      roof: { type: 'flared', rise: 2.4, over: 1.6, lift: 1.1, cap: '6e3428' }
    }
  ],
  parts: [
    { t: 'column', at: [-7.4,5.4], h: 3.6, r: 0.22, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [-4.4,5.4], h: 3.6, r: 0.22, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [-1.5,5.4], h: 3.6, r: 0.22, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [1.5,5.4], h: 3.6, r: 0.22, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [4.4,5.4], h: 3.6, r: 0.22, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [7.4,5.4], h: 3.6, r: 0.22, order: 'doric', color: '9a2f24' },
    { t: 'box', at: [0,3.6,5.4], size: [16,0.3,0.3], color: '9a2f24' },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 3, color: '3a100c' },
    { t: 'ridge', at: [0,0], w: 9.5, y: 7.1, h: 0.45, tail: 1.2, color: '7a8a6a' },
    { t: 'wall', path: [[-15,11],[-3,11]], h: 2.2, thick: 0.9, color: '9b978c' },
    { t: 'wall', path: [[3,11],[15,11]], h: 2.2, thick: 0.9, color: '9b978c' },
    {
      t: 'wall',
      path: [[-15,11],[-3,11]],
      h: 0.9,
      thick: 0.3,
      y: 2.2,
      color: 'bcb8ac',
      crenel: { w: 0.3, gap: 0.5, h: 0.2 }
    },
    {
      t: 'wall',
      path: [[3,11],[15,11]],
      h: 0.9,
      thick: 0.3,
      y: 2.2,
      color: 'bcb8ac',
      crenel: { w: 0.3, gap: 0.5, h: 0.2 }
    },
    { t: 'wall', path: [[-19,20],[-3,20]], h: 2.2, thick: 0.9, color: '9b978c' },
    { t: 'wall', path: [[3,20],[19,20]], h: 2.2, thick: 0.9, color: '9b978c' },
    {
      t: 'wall',
      path: [[-19,20],[-3,20]],
      h: 0.9,
      thick: 0.3,
      y: 2.2,
      color: 'bcb8ac',
      crenel: { w: 0.3, gap: 0.5, h: 0.2 }
    },
    {
      t: 'wall',
      path: [[3,20],[19,20]],
      h: 0.9,
      thick: 0.3,
      y: 2.2,
      color: 'bcb8ac',
      crenel: { w: 0.3, gap: 0.5, h: 0.2 }
    },
    { t: 'box', at: [0,0,10.6], size: [5.6,2.3,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,11.02], size: [5.6,2.0199999999999996,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,11.44], size: [5.6,1.7399999999999998,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,11.86], size: [5.6,1.4599999999999997,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,12.28], size: [5.6,1.1799999999999997,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,12.7], size: [5.6,0.8999999999999997,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,13.12], size: [5.6,0.6199999999999997,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,13.54], size: [5.6,0.33999999999999964,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,19.6], size: [5.6,2.3,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,20.020000000000003], size: [5.6,2.0199999999999996,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,20.44], size: [5.6,1.7399999999999998,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,20.860000000000003], size: [5.6,1.4599999999999997,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,21.28], size: [5.6,1.1799999999999997,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,21.700000000000003], size: [5.6,0.8999999999999997,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,22.12], size: [5.6,0.6199999999999997,0.45], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [0,0,22.540000000000003], size: [5.6,0.33999999999999964,0.45], color: 'bcb8ac', near: 1 },
    { t: 'column', at: [-4,29], h: 3.6, r: 0.24, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [-4,33], h: 3.6, r: 0.24, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [-1.6,29], h: 3.6, r: 0.24, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [-1.6,33], h: 3.6, r: 0.24, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [1.6,29], h: 3.6, r: 0.24, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [1.6,33], h: 3.6, r: 0.24, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [4,29], h: 3.6, r: 0.24, order: 'doric', color: '9a2f24' },
    { t: 'column', at: [4,33], h: 3.6, r: 0.24, order: 'doric', color: '9a2f24' },
    { t: 'flag', at: [-7,4], h: 7, color: 'b8302a' },
    { t: 'flag', at: [7,4], h: 7, color: 'b8302a' },
    { t: 'flag', at: [-13,15], h: 7, color: 'b8302a' },
    { t: 'flag', at: [13,15], h: 7, color: 'b8302a' }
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

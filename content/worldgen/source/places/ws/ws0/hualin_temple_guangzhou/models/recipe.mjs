// Hualin Temple (Guangzhou): The double-eaved Patriarch hall with dark upturned roofs and red plaques on a stone terrace with balustrade, green-tiled side rooms, a stone pagoda and the red entrance wall with its lantern-hung stone gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hualin_temple_guangzhou',
  title: 'Hualin Temple (Guangzhou)',
  anchor: [113.24099144,23.118884],
  heading: 73.30075577,
  description: 'The double-eaved Patriarch hall with dark upturned roofs and red plaques on a stone terrace with balustrade, green-tiled side rooms, a stone pagoda and the red entrance wall with its lantern-hung stone gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: {
    wall: '7a2b24',
    wall2: '8d2f27',
    trim: '5c2620',
    roof: '4f5a55',
    roof2: '4d6e54',
    base: 'a9a59c',
    door: '6a231c',
    glass: '2a2320'
  },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', roof: 'tile_ceramic', roof2: 'tile_glazed', base: 'stone_granite' },
  masses: [
    { of: { rect: [0,-0.3,19,12.4,0] }, h: 0.9, face: 'blank', slot: 'base', roof: { type: 'flat' } },
    {
      of: { rect: [0,-0.8,16,9.6,0] },
      y: 0.9,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.9 },
      roof: { type: 'flared', pitch: 30, over: 1.7, lift: 1.1, top: 7 }
    },
    {
      of: { rect: [0,-0.8,11.4,6.2,0] },
      y: 6.4,
      h: 2.3,
      floors: 1,
      face: { style: 'shoji', bay: 1.9, w: 1.3 },
      roof: { type: 'irimoya', pitch: 33, over: 1.6, lift: 1.3, gablet: 0.6 }
    },
    {
      of: { rect: [-12.6,-0.7,5.8,11.4,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.4 },
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5, slot: 'roof2' }
    },
    {
      of: { rect: [12.6,-0.7,5.8,11.4,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.4 },
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5, slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 0.9, d: -0.15 },
    { t: 'steps', mass: 0, edge: 2, w: 3, n: 4, h: 0.9, out: 1.2 },
    { t: 'ridge', at: [0,-0.8], w: 7.6, y: 10.5, h: 0.9, tail: 1.2, color: '3f7a66', deg: 0 },
    { t: 'box', at: [0,11.2,-0.8], size: [0.7,0.8,0.5], color: 'c24a2e', deg: 0 },
    { t: 'box', at: [0,6.15,4.1], size: [3.6,0.85,0.3], color: '9c241c', deg: 0 },
    { t: 'box', at: [0,6.33,4.28], size: [2.6,0.5,0.05], color: 'd9a942', deg: 0 },
    { t: 'box', at: [0,4,4.15], size: [4.6,0.75,0.2], color: '9c241c', deg: 0 },
    { t: 'box', at: [0,4.15,4.28], size: [3.6,0.45,0.05], color: 'd9a942', deg: 0 },
    { t: 'column', at: [-7.6,4.9], y: 0.9, h: 4.2, r: 0.22, order: 'doric', color: '8a8880' },
    { t: 'column', at: [-4.6,4.9], y: 0.9, h: 4.2, r: 0.22, order: 'doric', color: '8a8880' },
    { t: 'column', at: [-1.7,4.9], y: 0.9, h: 4.2, r: 0.22, order: 'doric', color: '8a8880' },
    { t: 'column', at: [1.7,4.9], y: 0.9, h: 4.2, r: 0.22, order: 'doric', color: '8a8880' },
    { t: 'column', at: [4.6,4.9], y: 0.9, h: 4.2, r: 0.22, order: 'doric', color: '8a8880' },
    { t: 'column', at: [7.6,4.9], y: 0.9, h: 4.2, r: 0.22, order: 'doric', color: '8a8880' },
    { t: 'turned', at: [-3.2,4.7], layers: [[3.6,0.12],[3.75,0.4],[4.15,0.4],[4.3,0.12]], n: 8, color: 'b0342c' },
    { t: 'turned', at: [3.2,4.7], layers: [[3.6,0.12],[3.75,0.4],[4.15,0.4],[4.3,0.12]], n: 8, color: 'b0342c' },
    { t: 'wall', path: [[-15.5,10.6],[-2.3,10.6]], h: 3.4, thick: 0.6, color: '8d2f27' },
    { t: 'wall', path: [[2.3,10.6],[15.5,10.6]], h: 3.4, thick: 0.6, color: '8d2f27' },
    { t: 'box', at: [-8.9,3.4,10.6], size: [13.4,0.35,1], color: '4d7a58', deg: 0 },
    { t: 'box', at: [8.9,3.4,10.6], size: [13.4,0.35,1], color: '4d7a58', deg: 0 },
    { t: 'box', at: [-1.9,0,10.6], size: [0.8,4.3,0.8], color: '8d2f27', deg: 0 },
    { t: 'box', at: [1.9,0,10.6], size: [0.8,4.3,0.8], color: '8d2f27', deg: 0 },
    { t: 'box', at: [-1.3,0,10.6], size: [0.4,3.4,0.9], color: 'b3ada0', deg: 0 },
    { t: 'box', at: [1.3,0,10.6], size: [0.4,3.4,0.9], color: 'b3ada0', deg: 0 },
    { t: 'box', at: [0,3.4,10.6], size: [3,0.9,0.7], color: 'b3ada0', deg: 0 },
    { t: 'box', at: [0,4.3,10.6], size: [5.2,0.3,1.6], color: '4d7a58', deg: 0 },
    { t: 'box', at: [0,4.6,10.6], size: [4.6,0.25,0.9], color: '45684e', deg: 0 },
    { t: 'ridge', at: [0,10.6], w: 4.4, y: 4.85, h: 0.25, tail: 1.2, color: '45684e', deg: 0 },
    {
      t: 'turned',
      at: [-1.2,11.3],
      layers: [[2.7,0.12],[2.85,0.4],[3.25,0.4],[3.4000000000000004,0.12]],
      n: 8,
      color: 'b0342c'
    },
    {
      t: 'turned',
      at: [1.2,11.3],
      layers: [[2.7,0.12],[2.85,0.4],[3.25,0.4],[3.4000000000000004,0.12]],
      n: 8,
      color: 'b0342c'
    },
    { t: 'box', at: [-5.2,1.5,10.93], size: [1.1,1,0.05], color: 'd6a53c', deg: 0 },
    { t: 'box', at: [-7,1.5,10.93], size: [1.1,1,0.05], color: 'd6a53c', deg: 0 },
    { t: 'box', at: [-8.8,1.5,10.93], size: [1.1,1,0.05], color: 'd6a53c', deg: 0 },
    { t: 'box', at: [-10.6,1.5,10.93], size: [1.1,1,0.05], color: 'd6a53c', deg: 0 },
    { t: 'box', at: [-2.9,0,11.3], size: [0.7,0.9,0.7], color: 'a9a59c', deg: 0 },
    { t: 'box', at: [-2.9,0.9,11.3], size: [0.45,0.7,0.55], color: '9a968e', deg: 0 },
    { t: 'box', at: [-2.9,1.6,11.45], size: [0.4,0.4,0.4], color: '9a968e', deg: 0 },
    { t: 'box', at: [2.9,0,11.3], size: [0.7,0.9,0.7], color: 'a9a59c', deg: 0 },
    { t: 'box', at: [2.9,0.9,11.3], size: [0.45,0.7,0.55], color: '9a968e', deg: 0 },
    { t: 'box', at: [2.9,1.6,11.45], size: [0.4,0.4,0.4], color: '9a968e', deg: 0 },
    {
      t: 'turned',
      at: [12,8],
      n: 6,
      layers: [[0,1.1],[0.9,1.1],[0.9,0.55],[2,0.55],[2.1,0.9],[2.3,0.45],[3.3,0.45],[3.4,0.8],[3.6,0.4],[4.5,0.4],[4.6,0.7],[4.8,0.33],[5.6,0.33],[5.7,0.6],[5.9,0.25],[6.5,0.25],[6.6,0.45],[7.8,0.05]],
      color: 'a8a69c'
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

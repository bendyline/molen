// Ducal Palace of Gandia: Ducal Palace of Gandia: apricot stucco ranges with a top row of small arched windows and deep tiled eaves round a courtyard with a balustraded stone stair, a columned gallery and a great round-headed doorway; a taller tower at one corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ducal_palace_of_gandia',
  title: 'Ducal Palace of Gandia',
  anchor: [-0.18006491,38.9657622],
  heading: -74.84593195,
  description: 'Ducal Palace of Gandia: apricot stucco ranges with a top row of small arched windows and deep tiled eaves round a courtyard with a balustraded stone stair, a columned gallery and a great round-headed doorway; a taller tower at one corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.7,
    z: -29.5,
    step: 6,
    nx: 12,
    h: [1.6,1.7,1.7,1.8,1.8,1.8,1.8,1.9,1.9,1.8,1.8,1.8,1.3,1.4,1.4,1.5,1.5,1.5,1.6,1.6,1.6,1.5,1.5,1.4,0.9,1,1.1,1.2,1.2,1.3,1.3,1.2,1.2,1.1,1,1,0.5,0.6,0.7,0.8,0.9,0.9,0.9,0.8,0.8,0.7,0.6,0.5,0.1,0.1,0.3,0.4,0.4,0.4,0.4,0.4,0.3,0.2,0.1,0,-0.3,-0.3,-0.2,-0.1,0,0,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.7,-0.6,-0.6,-0.5,-0.6,-0.6,-0.7,-0.8,-0.9,-0.9,-1,-1.1,-1.1,-1.1,-1.1,-1,-1.1,-1.2,-1.2,-1.3,-1.4,-1.4,-1.5,-1.5,-1.5,-1.5,-1.5,-1.6,-1.6,-1.7,-1.8,-1.8,-1.9,-1.9,-2,-1.9,-2,-2.1,-2.1,-2.1,-2.2,-2.3,-2.3,-2.4,-2.4,-2.4,-2.5,-2.4,-2.5,-2.6,-2.7,-2.7,-2.7,-2.8,-2.9,-2.9,-2.9,-2.9,-3]
  }
};

const design = {
  front: 4,
  tone: { wall: 'd6ab72', trim: 'e8ddc4', base: 'b8a688', roof: '9a5a44', glass: '3c3a36', door: '4a3020' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-25.8,-23.1],[26.5,-24.5],[26.6,-15.1],[-25.9,-14.9]] },
      h: 14,
      floors: [5.4,5.4,3.2],
      face: {
        style: 'palazzo',
        bay: 4.4,
        w: 1.2,
        h: 0.5,
        surround: 'flat',
        trim: 'e8ddc4',
        rows: {
          "0": { h: 0.3, w: 0.9, sillAt: 0.45 },
          "2": { style: 'arched', bay: 2.6, w: 1.1, h: 0.62, surround: 'arch', trim: 'e8ddc4' }
        }
      },
      cornice: 'eaves',
      corniceColor: '6a4a36',
      roof: { type: 'hip', pitch: 17, over: 1 }
    },
    {
      of: { ring: [[13.8,-15.1],[26.6,-15.1],[26.8,24.5],[13.9,22.2]] },
      h: 14,
      floors: [5.4,5.4,3.2],
      face: {
        style: 'palazzo',
        bay: 4.4,
        w: 1.2,
        h: 0.5,
        surround: 'flat',
        trim: 'e8ddc4',
        rows: {
          "0": { h: 0.3, w: 0.9, sillAt: 0.45 },
          "2": { style: 'arched', bay: 2.6, w: 1.1, h: 0.62, surround: 'arch', trim: 'e8ddc4' }
        }
      },
      cornice: 'eaves',
      corniceColor: '6a4a36',
      roof: { type: 'hip', pitch: 17, over: 1 }
    },
    {
      of: { ring: [[-24.5,15.5],[-23.2,3.5],[13.9,6.4],[13.9,22.2]] },
      h: 14,
      floors: [5.4,5.4,3.2],
      face: {
        style: 'palazzo',
        bay: 4.4,
        w: 1.2,
        h: 0.5,
        surround: 'flat',
        trim: 'e8ddc4',
        rows: {
          "0": { h: 0.3, w: 0.9, sillAt: 0.45 },
          "2": { style: 'arched', bay: 2.6, w: 1.1, h: 0.62, surround: 'arch', trim: 'e8ddc4' }
        }
      },
      cornice: 'eaves',
      corniceColor: '6a4a36',
      roof: { type: 'hip', pitch: 17, over: 1 }
    },
    {
      of: { ring: [[-26.4,-15],[-5.8,-15],[-6.8,4.2],[-23.6,3],[-22.4,-7.6],[-26.5,-7.7]] },
      h: 13,
      floors: [5.4,5.4,3.2],
      face: {
        style: 'palazzo',
        bay: 4.4,
        w: 1.2,
        h: 0.5,
        surround: 'flat',
        trim: 'e8ddc4',
        rows: {
          "0": { h: 0.3, w: 0.9, sillAt: 0.45 },
          "2": { style: 'arched', bay: 2.6, w: 1.1, h: 0.62, surround: 'arch', trim: 'e8ddc4' }
        }
      },
      cornice: 'eaves',
      corniceColor: '6a4a36',
      roof: { type: 'hip', pitch: 17, over: 1 }
    },
    {
      of: { rect: [20.6,-18.6,11.4,11,0] },
      y: 0.02,
      h: 19.5,
      floors: [5.4,5.4,4.5,4.2],
      face: {
        style: 'palazzo',
        bay: 4.4,
        w: 1.2,
        h: 0.5,
        surround: 'flat',
        trim: 'e8ddc4',
        rows: { "0": 'blank', "3": { style: 'arched', bay: 2.6, w: 1.1, h: 0.62, surround: 'arch', trim: 'e8ddc4' } }
      },
      cornice: 'eaves',
      corniceColor: '6a4a36',
      roof: { type: 'hip', pitch: 20, over: 0.9 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 1, w: 3.4, h: 5, head: 'round', surround: 'arch', color: '4a3020' },
    { t: 'window', mass: 1, edge: 1, y: 7.4, w: 2.2, h: 2.4, head: 'pointed' },
    { t: 'door', mass: 2, edge: 2, x: 10, w: 3.2, h: 4.8, head: 'round', surround: 'arch', color: '3a2a1e' },
    { t: 'column', at: [-4,4.292], y: 6, h: 4.4, r: 0.17, order: 'doric', color: 'd8d0bc', slot: 'trim' },
    { t: 'column', at: [-0.6,4.768], y: 6, h: 4.4, r: 0.17, order: 'doric', color: 'd8d0bc', slot: 'trim' },
    { t: 'column', at: [2.8,5.244], y: 6, h: 4.4, r: 0.17, order: 'doric', color: 'd8d0bc', slot: 'trim' },
    { t: 'column', at: [6.2,5.720000000000001], y: 6, h: 4.4, r: 0.17, order: 'doric', color: 'd8d0bc', slot: 'trim' },
    { t: 'column', at: [9.6,6.196], y: 6, h: 4.4, r: 0.17, order: 'doric', color: 'd8d0bc', slot: 'trim' },
    { t: 'column', at: [12.9,6.6579999999999995], y: 6, h: 4.4, r: 0.17, order: 'doric', color: 'd8d0bc', slot: 'trim' },
    { t: 'box', at: [4.5,5.55,4.2], size: [20,0.45,2.6], color: 'd8d0bc', deg: 8 },
    { t: 'box', at: [4.5,10.4,4.2], size: [20.6,0.35,3], color: '9a5a44', deg: 8, slot: 'roof' },
    { t: 'box', at: [12.4,0,-11], size: [2.6,0.5,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,-9.8], size: [2.6,1,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,-8.6], size: [2.6,1.5,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,-7.4], size: [2.6,2,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,-6.2], size: [2.6,2.5,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,-5], size: [2.6,3,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,-3.8000000000000007], size: [2.6,3.5,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,-2.5999999999999996], size: [2.6,4,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,-1.4000000000000004], size: [2.6,4.5,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,-0.20000000000000107], size: [2.6,5,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [12.4,0,1], size: [2.6,5.5,1.2], color: 'c9bda2', deg: 0 },
    { t: 'box', at: [11.1,0.5,-10.4], size: [0.22,1.1,0.22], color: 'e8ddc4', deg: 0, near: 1 },
    { t: 'box', at: [11.1,1.5,-8], size: [0.22,1.1,0.22], color: 'e8ddc4', deg: 0, near: 1 },
    { t: 'box', at: [11.1,2.5,-5.6000000000000005], size: [0.22,1.1,0.22], color: 'e8ddc4', deg: 0, near: 1 },
    { t: 'box', at: [11.1,3.5,-3.200000000000001], size: [0.22,1.1,0.22], color: 'e8ddc4', deg: 0, near: 1 },
    { t: 'box', at: [11.1,4.5,-0.8000000000000007], size: [0.22,1.1,0.22], color: 'e8ddc4', deg: 0, near: 1 },
    { t: 'box', at: [11.1,5.5,1.5999999999999996], size: [0.22,1.1,0.22], color: 'e8ddc4', deg: 0, near: 1 },
    { t: 'rods', color: 'e8ddc4', near: 1, lines: [[[11.1,1.6,-11.2],[11.1,7.1,2],0.14]] }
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

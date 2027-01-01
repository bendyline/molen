// Glenfarclas Distillery: Glenfarclas Distillery visitor centre: white-rendered gabled ranges with dark red roof edges and a tall glazed gable, a small pagoda kiln roof, and the great copper pot still on its brick base in the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glenfarclas_distillery',
  title: 'Glenfarclas Distillery',
  anchor: [-3.3178068,57.4270295],
  heading: 83.66,
  description: 'Glenfarclas Distillery visitor centre: white-rendered gabled ranges with dark red roof edges and a tall glazed gable, a small pagoda kiln roof, and the great copper pot still on its brick base in the forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e9e4d2', trim: '8a3b34', roof: '4c4a4c', base: '8c877c', glass: '39434a', door: '7a3028' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { rect: [5,3.6,26,8.4,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.1, h: 0.5, frame: '8a3b34' },
      faces: { "1": 'blank' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.55, gableColor: 'e9e4d2', verge: 'board' }
    },
    {
      of: { rect: [-7.2,-2.6,22.6,8.8,0] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.2, h: 0.5 },
      base: { h: 0.5, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [-12,-2.6,5.2,9.2,0] },
      h: 6,
      face: 'blank',
      color: 'a39b8a',
      cornice: 'eaves',
      roof: { type: 'flared', rise: 2.2, lift: 0.2, over: 1, color: '7a3830' }
    },
    {
      of: { rect: [-12,-2.6,2.6,4,0] },
      y: 7.6,
      h: 1.6,
      face: 'blank',
      color: '7a3830',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2.2, lift: 0.3, over: 1, color: '6f7072' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'wall',
      color: '2f3f44',
      faces: [[[18.1,0.3,6],[18.1,0.3,1.2],[18.1,4.2,1.2],[18.1,5.2,3.6],[18.1,4.6,6]]]
    },
    { t: 'box', at: [18.14,0.3,1.2], size: [0.08,3.9,0.14], color: '8a3b34', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.14,0.3,2.8], size: [0.08,3.9,0.14], color: '8a3b34', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.14,0.3,4.4], size: [0.08,3.9,0.14], color: '8a3b34', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.14,0.3,6], size: [0.08,3.9,0.14], color: '8a3b34', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.14,2.6,3.6], size: [0.08,0.14,4.8], color: '8a3b34', slot: 'wall', deg: 0 },
    { t: 'finial', at: [-12,11.4,-2.6], h: 1.2, kind: 'spire', color: '3a3636' },
    { t: 'turned', at: [12,-7], layers: [[0,3],[1.7,3]], color: 'a4624a', slot: 'wall', n: 16 },
    {
      t: 'turned',
      at: [12,-7],
      layers: [[1.7,2.5],[2.4,2.75],[3.3,2.3],[4,1.2],[4.4,0.75],[4.9,1.15],[5.4,0.8],[6,0.5],[7.6,0.32]],
      color: 'c4744a',
      slot: 'wall',
      n: 14
    },
    {
      t: 'rods',
      lines: [[[12,7.5,-7],[12.5,8.1,-7],0.3],[[12.5,8.1,-7],[13.3,7.7,-7],0.24],[[13.3,7.7,-7],[13.4,6.6,-7],0.2]],
      color: 'b0643e'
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

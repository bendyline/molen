// Sacred Heart Cathedral, Buôn Ma Thuột: Sacred Heart Cathedral in Buon Ma Thuot: a grey stone cross-shaped church with red roofs, a double front gable over an arched porch and a slender gabled bell tower with a cross standing to the left of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sacred_heart_cathedral_buon_ma_thuot',
  title: 'Sacred Heart Cathedral, Buôn Ma Thuột',
  anchor: [108.04515744,12.68072821],
  heading: 28.30075577,
  description: 'Sacred Heart Cathedral in Buon Ma Thuot: a grey stone cross-shaped church with red roofs, a double front gable over an arched porch and a slender gabled bell tower with a cross standing to the left of the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9a9a98', trim: 'd8d6d0', roof: 'a8432f', base: '77756f', glass: '2c333a', door: '4a2a1c', gold: 'd8b24a' },
  mat: { wall: 'stone_ashlar', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0.1,0.4,15.2,42.8,0] },
      h: 6.8,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.5, h: 0.66, sillAt: 0.22, surround: 'hood', trim: 'd8d6d0', frame: 'd8d6d0' },
      faces: { "0": 'blank' },
      base: { h: 1 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.4, gableColor: '9a9a98', verge: 'coped' }
    },
    {
      of: { rect: [0.2,-7.8,36.9,14.6,0] },
      h: 6,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.5, h: 0.66, sillAt: 0.22, surround: 'hood', trim: 'd8d6d0', frame: 'd8d6d0' },
      base: { h: 1 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.4, gableColor: '9a9a98' },
      y: 0.02
    },
    {
      of: { rect: [0.1,23.6,9.6,4,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 2, h: 0.75, surround: 'arch' },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.4, gableColor: '9a9a98', verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-10.4,23.6,3.6,3.6,0] },
      h: 19,
      floors: [7,6,6],
      face: { style: 'slits', bay: 2, w: 0.4, h: 0.7, surround: 'flat', trim: 'd8d6d0' },
      base: { h: 1 },
      cornice: 'band',
      corniceColor: 'd8d6d0',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [-10.4,23.6,3,3,0] },
      y: 19,
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 1.6, h: 0.85, surround: 'arch', glass: '1d2024' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.3, gableColor: '9a9a98' }
    }
  ],
  parts: [
    { t: 'box', at: [-12.2,0,25.45], size: [0.45,19.2,0.2], slot: 'trim', deg: 0 },
    { t: 'box', at: [-8.6,0,25.45], size: [0.45,19.2,0.2], slot: 'trim', deg: 0 },
    { t: 'finial', at: [-10.4,24.6], y: 24.1, h: 2.8, kind: 'cross', slot: 'gold' },
    { t: 'turned', at: [-10.4,23.6], n: 6, slot: 'trim', color: '6a5a40', layers: [[19.6,0.7],[20.6,0.55],[21.1,0.2]] },
    { t: 'door', mass: 2, edge: 0, w: 3, h: 4.2, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 2, edge: 0, n: 5, w: 8, h: 1, out: 2.4 },
    { t: 'box', at: [-5.300000000000001,7.3,21.85], size: [0.45,1.0879999999999999,0.14], slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.1000000000000005,7.3,21.85], size: [0.45,1.424,0.14], slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.9,7.3,21.85], size: [0.45,1.76,0.14], slot: 'trim', deg: 0 },
    { t: 'box', at: [-1.7,7.3,21.85], size: [0.45,2.096,0.14], slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.5,7.3,21.85], size: [0.45,2.432,0.14], slot: 'trim', deg: 0 },
    { t: 'box', at: [0.7,7.3,21.85], size: [0.45,2.432,0.14], slot: 'trim', deg: 0 },
    { t: 'box', at: [1.9000000000000001,7.3,21.85], size: [0.45,2.096,0.14], slot: 'trim', deg: 0 },
    { t: 'box', at: [3.1,7.3,21.85], size: [0.45,1.76,0.14], slot: 'trim', deg: 0 },
    { t: 'box', at: [4.3,7.3,21.85], size: [0.45,1.424,0.14], slot: 'trim', deg: 0 },
    { t: 'box', at: [5.5,7.3,21.85], size: [0.45,1.0879999999999999,0.14], slot: 'trim', deg: 0 },
    { t: 'statue', at: [2,29], h: 3, color: 'f0ece0', pedestal: [1.6,2.4] }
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

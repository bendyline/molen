// Tahara Castle: Sakura gate of Tahara Castle: a black timber two-storey gate with two grey tiled roofs, flanked by white walls on rough stone bases.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tahara_castle',
  title: 'Tahara Castle',
  anchor: [137.2692601,34.673155],
  heading: -0.355649,
  description: 'Sakura gate of Tahara Castle: a black timber two-storey gate with two grey tiled roofs, flanked by white walls on rough stone bases.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.5,
    z: -8,
    step: 6,
    nx: 7,
    h: [0.9,1,0.9,0.9,0.9,0.1,-0.9,0,0.1,0.2,0.3,0.2,-0.5,-1.5,-0.9,-0.6,-0.4,-0.5,-0.7,-1.3,-2.1,-1.4,-1.1,-0.9,-1.1,-1.5,-2.1,-2.8]
  }
};

const design = {
  front: 3,
  tone: { wall: 'eae7de', wall2: '2e2b29', trim: '2e2b29', roof: '50575f', base: '857b6c', glass: '1f1d1b' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall', trim: 'wood_vertical' },
  masses: [
    { of: { rect: [-3.6,0,2.6,4.6,0] }, h: 4, slot: 'wall2', face: 'blank', roof: { type: 'none' } },
    { of: { rect: [3.6,0,2.6,4.6,0] }, h: 4, slot: 'wall2', face: 'blank', roof: { type: 'none' } },
    {
      of: { rect: [0,0,10.4,6,0] },
      y: 4,
      h: 0.4,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'hip', pitch: 27, over: 1, top: 1.1 }
    },
    {
      of: { rect: [0,0,8.6,4.2,0] },
      y: 4.9,
      h: 2.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 0.8, w: 0.3, h: 0.45, sillAt: 0.35, frame: 'd8d4c8' },
      cornice: 'eaves',
      corniceColor: '2e2b29',
      roof: { type: 'irimoya', rise: 2.6, over: 1.4, lift: 0.4, gablet: 0.55, gableColor: 'eae7de' }
    }
  ],
  parts: [
    { t: 'box', at: [-2.45,0,-2.4], size: [0.55,4.1,0.55], color: '2e2b29', deg: 0 },
    { t: 'box', at: [-2.45,0,2.4], size: [0.55,4.1,0.55], color: '2e2b29', deg: 0 },
    { t: 'box', at: [2.45,0,-2.4], size: [0.55,4.1,0.55], color: '2e2b29', deg: 0 },
    { t: 'box', at: [2.45,0,2.4], size: [0.55,4.1,0.55], color: '2e2b29', deg: 0 },
    { t: 'box', at: [0,3.5,2.4], size: [4.4,0.55,0.45], color: '2e2b29', deg: 0 },
    { t: 'box', at: [0,3.5,-2.4], size: [4.4,0.55,0.45], color: '2e2b29', deg: 0 },
    { t: 'box', at: [-3.6,0.9,2.32], size: [1.5,2.6,0.12], color: 'eae7de', deg: 0 },
    { t: 'prism', of: { rect: [-8.6,0.4,7.4,2.8,0] }, h: 2.1, inset: 0.35, slot: 'base', top: '6f675c' },
    { t: 'box', at: [-8.6,2.1,0.4], size: [7,2.1,0.9], color: 'eae7de', deg: 0 },
    { t: 'box', at: [-8.6,4.2,0.4], size: [7.4,0.35,1.6], color: '50575f', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 },
    { t: 'box', at: [-7.3,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 },
    { t: 'box', at: [-8.6,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 },
    { t: 'box', at: [-9.9,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 },
    { t: 'box', at: [-11.2,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 },
    { t: 'box', at: [3.6,0.9,2.32], size: [1.5,2.6,0.12], color: 'eae7de', deg: 0 },
    { t: 'prism', of: { rect: [8.6,0.4,7.4,2.8,0] }, h: 2.1, inset: 0.35, slot: 'base', top: '6f675c' },
    { t: 'box', at: [8.6,2.1,0.4], size: [7,2.1,0.9], color: 'eae7de', deg: 0 },
    { t: 'box', at: [8.6,4.2,0.4], size: [7.4,0.35,1.6], color: '50575f', deg: 0, slot: 'trim' },
    { t: 'box', at: [6,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 },
    { t: 'box', at: [7.3,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 },
    { t: 'box', at: [8.6,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 },
    { t: 'box', at: [9.9,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 },
    { t: 'box', at: [11.2,2.3,0.9], size: [0.7,0.8,0.1], color: '3a3835', deg: 0 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

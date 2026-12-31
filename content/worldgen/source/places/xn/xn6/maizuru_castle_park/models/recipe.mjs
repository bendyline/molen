// Maizuru Castle Park: The Kurogane (iron) gate of Kofu Castle in Maizuru Castle Park: a two-storey gatehouse with a white plastered upper floor under a tiled hip-and-gable roof, a timber gate below, and battered stone walls at both sides above a flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'maizuru_castle_park',
  title: 'Maizuru Castle Park',
  anchor: [138.57077994,35.66504975],
  heading: 23.19859051,
  description: 'The Kurogane (iron) gate of Kofu Castle in Maizuru Castle Park: a two-storey gatehouse with a white plastered upper floor under a tiled hip-and-gable roof, a timber gate below, and battered stone walls at both sides above a flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'edebe3', wall2: '8a5a30', trim: '4a3a2a', roof: '595e66', base: '827d74', glass: '2a2c2c' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', trim: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,-0.2,12.6,6,0] },
      y: 4.6,
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 1.5, h: 0.34 },
      base: false,
      roof: { type: 'irimoya', rise: 2.6, over: 1.1, lift: 0.25, gablet: 0.55, gableColor: 'edebe3' }
    },
    {
      of: { rect: [0,0,8.6,6.6,0] },
      y: 3.75,
      h: 0.3,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, over: 0.9, top: 0.75 }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-7.6,0.4,7.4,8.4,0] }, y: -0.5, h: 5.1, inset: 0.8, slot: 'base', color: '827d74' },
    { t: 'prism', of: { rect: [7.6,0.4,7.4,8.4,0] }, y: -0.5, h: 5.1, inset: 0.8, slot: 'base', color: '827d74' },
    { t: 'box', at: [-4,0,2.6], size: [0.5,3.75,0.55], color: '3c2c1e', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.9,0,2.6], size: [0.5,3.75,0.55], color: '3c2c1e', deg: 0, slot: 'trim' },
    { t: 'box', at: [1.9,0,2.6], size: [0.5,3.75,0.55], color: '3c2c1e', deg: 0, slot: 'trim' },
    { t: 'box', at: [4,0,2.6], size: [0.5,3.75,0.55], color: '3c2c1e', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,3.1,2.6], size: [8.4,0.65,0.5], color: '3c2c1e', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.95,0,2.5], size: [1.6,3.1,0.2], color: '8a5a30', deg: 0, slot: 'trim' },
    { t: 'box', at: [2.95,0,2.5], size: [1.6,3.1,0.2], color: '8a5a30', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.6,0,1.2], size: [0.2,3.1,2.4], color: '8a5a30', deg: 0, slot: 'trim' },
    { t: 'box', at: [1.6,0,1.2], size: [0.2,3.1,2.4], color: '8a5a30', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.1,0,-2.7], size: [0.45,3.75,0.45], color: '3c2c1e', deg: 0, slot: 'trim' },
    { t: 'box', at: [4.1,0,-2.7], size: [0.45,3.75,0.45], color: '3c2c1e', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,3.1,-2.7], size: [8.4,0.65,0.45], color: '3c2c1e', deg: 0, slot: 'trim' },
    { t: 'box', at: [0,-1.5,4.9], size: [7.4,1.5,0.55], color: '9a958a', deg: 0, slot: 'base' },
    { t: 'box', at: [0,-1.5,5.45], size: [7.4,1.26,0.55], color: '9a958a', deg: 0, slot: 'base' },
    { t: 'box', at: [0,-1.5,6], size: [7.4,1.02,0.55], color: '9a958a', deg: 0, slot: 'base' },
    { t: 'box', at: [0,-1.5,6.550000000000001], size: [7.4,0.78,0.55], color: '9a958a', deg: 0, slot: 'base' },
    { t: 'box', at: [0,-1.5,7.1000000000000005], size: [7.4,0.54,0.55], color: '9a958a', deg: 0, slot: 'base' },
    { t: 'box', at: [0,-1.5,7.65], size: [7.4,0.30000000000000004,0.55], color: '9a958a', deg: 0, slot: 'base' },
    { t: 'box', at: [8,4.6,3.8], size: [0.14,1,0.14], color: '6d5a40', deg: 0, slot: 'trim' },
    { t: 'box', at: [9,4.6,3.8], size: [0.14,1,0.14], color: '6d5a40', deg: 0, slot: 'trim' },
    { t: 'box', at: [10,4.6,3.8], size: [0.14,1,0.14], color: '6d5a40', deg: 0, slot: 'trim' },
    { t: 'box', at: [9,5.35,3.8], size: [3,0.14,0.14], color: '6d5a40', deg: 0, slot: 'trim' },
    { t: 'finial', at: [-4.620000000000001,-0.2], y: 10, h: 0.8, kind: 'ball', color: '4a4e55' },
    { t: 'finial', at: [4.620000000000001,-0.2], y: 10, h: 0.8, kind: 'ball', color: '4a4e55' }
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

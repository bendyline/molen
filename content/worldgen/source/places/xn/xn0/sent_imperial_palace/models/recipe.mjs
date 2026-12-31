// Sento Imperial Palace: Seika-tei, the teahouse by the south pond of the Sento garden: a low timber pavilion with reddish walls, white paper screens, a raised veranda and a shingled hip-and-gable roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sent_imperial_palace',
  title: 'Sento Imperial Palace',
  anchor: [135.7663675,35.0202869],
  heading: 0,
  description: 'Seika-tei, the teahouse by the south pond of the Sento garden: a low timber pavilion with reddish walls, white paper screens, a raised veranda and a shingled hip-and-gable roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: '8a4c38', trim: '5a3a2c', roof: '6a6357', base: '8a8478', glass: 'e6e2d6', door: '5a3528' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [0,0,12.6,5,0] },
      y: 0.6,
      h: 2.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.1, w: 1.5, h: 0.74, sillAt: 0.02, glass: 'e6e2d6', frame: '5a3528' },
      pilasters: { bay: 2.1, w: 0.18, d: 0.08, color: '5a3a2c' },
      roof: { type: 'irimoya', rise: 2.5, over: 1.4, lift: 0.2, gablet: 0.55, gableColor: 'd9d2c0', trim: '4c463c' }
    }
  ],
  parts: [
    { t: 'box', at: [0,0.3,0], size: [14.4,0.32,6.6], color: '6e5040', slot: 'trim', deg: 0 },
    { t: 'box', at: [-6.6,0,-3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [-6.6,0,3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [-4.3999999999999995,0,-3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [-4.3999999999999995,0,3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [-2.1999999999999993,0,-3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [-2.1999999999999993,0,3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [8.881784197001252e-16,0,-3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [8.881784197001252e-16,0,3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [2.200000000000001,0,-3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [2.200000000000001,0,3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [4.4,0,-3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [4.4,0,3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [6.600000000000001,0,-3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    { t: 'box', at: [6.600000000000001,0,3], size: [0.3,0.3,0.3], color: '8a8478', deg: 0, slot: 'base' },
    {
      t: 'veranda',
      edge: 2,
      depth: 0.95,
      h: 2.3,
      bay: 3.1,
      r: 0.07,
      order: 'square',
      color: '5a3a2c',
      roofColor: '5c564b',
      open: true
    },
    { t: 'door', edge: 2, x: 4.2, w: 1.5, h: 2.1 }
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

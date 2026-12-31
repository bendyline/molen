// Gangō-ji: Gango-ji in Nara: the long Zenshitsu with white plaster panels and dark timber bays under one great grey tile roof, and at its east end the square Gokurakubo main hall with a railed veranda on posts and a broad hip-and-gable roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gang_ji',
  title: 'Gangō-ji',
  anchor: [135.8313665,34.6775063],
  heading: 358,
  description: 'Gango-ji in Nara: the long Zenshitsu with white plaster panels and dark timber bays under one great grey tile roof, and at its east end the square Gokurakubo main hall with a railed veranda on posts and a broad hip-and-gable roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd8d2c0', trim: '5a4234', roof: '75726e', base: '9c968a', glass: '43342a', door: '3c2a20' },
  mat: { wall: 'plaster_lime', trim: 'wood_painted_lap', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,0.3,26.8,12.6,0] },
      h: 4.3,
      floors: 1,
      face: { style: 'shoji', bay: 3.45, w: 2.3, h: 0.72, sillAt: 0.03, frame: '3c2a20', glass: '43342a' },
      pilasters: { bay: 3.45, w: 0.3, d: 0.14, color: '5a4234' },
      base: { h: 0.6, out: 0.5, color: '9c968a' },
      cornice: 'eaves',
      corniceColor: '5a4234',
      roof: { type: 'gable', pitch: 33, over: 1.6, dir: 0, verge: 'board' }
    },
    {
      of: { rect: [21.4,0.3,14.4,14.4,0] },
      h: 1,
      floors: 1,
      face: 'blank',
      color: '5a4234',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [21.4,0.3,11.2,11.2,0] },
      y: 1,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 1.85, w: 1.45, h: 0.72, sillAt: 0.03, frame: '3c2a20', glass: '43342a' },
      base: false,
      cornice: 'eaves',
      corniceColor: '5a4234',
      roof: { type: 'irimoya', pitch: 33, over: 2.6, lift: 0.5, dir: 0, gablet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [14.9,1,-6.2], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [14.9,1,6.8], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [18,1,-6.2], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [18,1,6.8], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [21.4,1,-6.2], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [21.4,1,6.8], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [24.8,1,-6.2], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [24.8,1,6.8], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [27.9,1,-6.2], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [27.9,1,6.8], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [14.9,1,-2.9], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [14.9,1,0.3], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [14.9,1,3.5], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [27.9,1,-2.9], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [27.9,1,0.3], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [27.9,1,3.5], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [21.4,1.8,-6.6], size: [14.2,0.14,0.14], color: '7a5236', deg: 0, near: 1 },
    { t: 'box', at: [21.4,1.8,7.2], size: [14.2,0.14,0.14], color: '7a5236', deg: 0, near: 1 },
    { t: 'box', at: [28.5,1.8,-3.9], size: [0.14,0.14,5.4], color: '7a5236', deg: 0, near: 1 },
    { t: 'box', at: [28.5,1.8,4.5], size: [0.14,0.14,5.4], color: '7a5236', deg: 0, near: 1 },
    { t: 'steps', mass: 1, edge: 1, w: 3.4, h: 1, n: 5, out: 1.6 }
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

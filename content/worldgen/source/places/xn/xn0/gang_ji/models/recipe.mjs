// Gangō-ji: Gango-ji in Nara: the long Zenshitsu with white plaster panels and dark timber bays under one great grey tile roof, and at its east end the square Gokurakubo main hall with a railed veranda on posts and a broad hip-and-gable roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gang_ji',
  title: 'Gangō-ji',
  anchor: [135.8310388,34.6778207],
  heading: 0,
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
      of: { rect: [0,-0.5,27.4,14.4,0] },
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
      of: { rect: [27.4,1,19.4,19.4,0] },
      h: 1,
      floors: 1,
      face: 'blank',
      color: '5a4234',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [27.4,1,15.8,15.4,0] },
      y: 1,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 1.85, w: 1.45, h: 0.72, sillAt: 0.03, frame: '3c2a20', glass: '43342a' },
      base: false,
      cornice: 'eaves',
      corniceColor: '5a4234',
      roof: { type: 'irimoya', pitch: 33, over: 3.6, lift: 0.5, dir: 0, gablet: 0.12 }
    }
  ],
  parts: [
    { t: 'box', at: [18.56,1,-7.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [18.56,1,9.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [22.78,1,-7.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [22.78,1,9.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [27.4,1,-7.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [27.4,1,9.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [32.02,1,-7.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [32.02,1,9.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [36.24,1,-7.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [36.24,1,9.84], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [18.56,1,-3.35], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [18.56,1,1], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [18.56,1,5.35], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [36.24,1,-3.35], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [36.24,1,1], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [36.24,1,5.35], size: [0.32,4.2,0.32], color: '7a5236', deg: 0 },
    { t: 'box', at: [27.4,1.8,-8.38], size: [19.31,0.14,0.14], color: '7a5236', deg: 0, near: 1 },
    { t: 'box', at: [27.4,1.8,10.38], size: [19.31,0.14,0.14], color: '7a5236', deg: 0, near: 1 },
    { t: 'box', at: [37.06,1.8,-4.71], size: [0.14,0.14,7.34], color: '7a5236', deg: 0, near: 1 },
    { t: 'box', at: [37.06,1.8,6.71], size: [0.14,0.14,7.34], color: '7a5236', deg: 0, near: 1 },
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

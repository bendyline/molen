// Hong Kong Science Museum: Science museum of salmon-pink tiled blocks with blue-grey bands and steel frames, a glass entrance atrium and a pink cone on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hong_kong_science_museum',
  title: 'Hong Kong Science Museum',
  anchor: [114.17759942,22.30099492],
  heading: -41.845,
  description: 'Science museum of salmon-pink tiled blocks with blue-grey bands and steel frames, a glass entrance atrium and a pink cone on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-45.43,20.33],[44.94,20.04],[44.86,-20.45],[-45.5,-20.17]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'c88278', trim: 'bcc8cc', roof: '8c9092', base: '8a6a66', glass: '38525a', door: '33404a', wall2: '6a8490' },
  mat: { wall: 'tile_flat', wall2: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    { of: 'plan', h: 15, floors: 3, face: 'blank', base: { h: 0.8 }, roof: { type: 'flat', parapet: 0.8 } },
    {
      of: { rect: [-16,4.5,48,25,0] },
      y: 15,
      h: 4,
      floors: 1,
      face: { style: 'ribbon', h: 0.45 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [30,-2.5,24,29,0] },
      y: 15,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.5 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-5,-22.25,14,4.5,0] },
      h: 14,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2, glass: '5a7c84', frame: 'ccd6d8' },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', ys: [4.3,9,13.4], h: 1.1, out: 0.12, color: '6a8490' },
    { t: 'window', edge: 2, u: 0.12, y: 5.7, w: 5, h: 3, head: 'flat', surround: 'flat', lights: [4,1], trim: 'bcc8cc' },
    { t: 'window', edge: 2, u: 0.2, y: 5.7, w: 5, h: 3, head: 'flat', surround: 'flat', lights: [4,1], trim: 'bcc8cc' },
    { t: 'window', edge: 2, u: 0.8, y: 5.7, w: 5, h: 3, head: 'flat', surround: 'flat', lights: [4,1], trim: 'bcc8cc' },
    { t: 'window', edge: 2, u: 0.9, y: 5.7, w: 5, h: 3, head: 'flat', surround: 'flat', lights: [4,1], trim: 'bcc8cc' },
    {
      t: 'boxes',
      at: [[-32,0,-24.5,0.5,6,0.5,0],[-27,0,-24.5,0.5,6,0.5,0],[-22,0,-24.5,0.5,6,0.5,0],[12,0,-24.5,0.5,6,0.5,0],[17,0,-24.5,0.5,6,0.5,0],[22,0,-24.5,0.5,6,0.5,0]],
      color: 'dde2e2',
      slot: 'trim'
    },
    { t: 'boxes', at: [[-27,6,-22.5,11,0.6,5,0],[17,6,-22.5,11,0.6,5,0]], color: 'dde2e2', slot: 'trim' },
    {
      t: 'boxes',
      at: [[41.5,0,-21,0.7,21,0.7,0],[45.4,0,-21,0.7,21,0.7,0],[43.45,20.4,-21,4.6,0.7,0.7,0],[43.45,11,-21,4.6,0.5,0.5,0]],
      color: 'dde2e2',
      slot: 'trim'
    },
    { t: 'turned', at: [-30,3], slot: 'wall', color: 'd8928e', n: 24, layers: [[18.9,4.4],[27,0.25]] },
    { t: 'turned', at: [28,-24], slot: 'wall', color: 'c88278', n: 24, layers: [[0,4.6],[11,4.6]] },
    { t: 'turned', at: [28,-24], slot: 'trim', color: 'bcc8cc', n: 24, layers: [[11,5],[12,5]] }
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

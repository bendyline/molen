// Tsukubasan Shrine: Tsukubasan Shrine worship hall: a dark timber hall under a broad green copper hip-and-gable roof, with a humped karahafu porch and a triangular gable above it over the stone steps, a round copper bell and a thick straw rope.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tsukubasan_shrine',
  title: 'Tsukubasan Shrine',
  anchor: [140.10129162,36.21368558],
  heading: -76.75948008,
  description: 'Tsukubasan Shrine worship hall: a dark timber hall under a broad green copper hip-and-gable roof, with a humped karahafu porch and a triangular gable above it over the stone steps, a round copper bell and a thick straw rope.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  ground: false,
  tone: { wall: '6b4a35', trim: 'b89a55', roof: '7c9a8b', base: 'a39a8a', glass: '2e2a26', door: '3a2a20' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    { of: { rect: [0,0.3,19,25.4,0] }, h: 1.2, floors: 1, face: 'blank', slot: 'base', roof: { type: 'flat' } },
    {
      of: { rect: [1,0.3,17,11.4,90] },
      y: 1.2,
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 1.9, h: 0.72, sillAt: 0.04, frame: '9c4a34' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 6, over: 3.2, lift: 0.8, gablet: 0.55, dir: 90, gableColor: '4a3428', cap: '5d776b' }
    }
  ],
  parts: [
    {
      t: 'karahafu',
      mass: 1,
      edge: 0,
      w: 9,
      depth: 4.6,
      y: 3.3,
      rise: 1.7,
      in: 0.4,
      posts: 2,
      post: 0.3,
      color: '7c9a8b',
      trim: 'b89a55',
      wood: '6b4a35',
      fieldColor: '4a3428',
      crest: true
    },
    { t: 'gable', mass: 1, edge: 0, w: 6.6, h: 2.9, rise: 2.9, out: -0.4, window: false },
    { t: 'column', at: [-7.2,-8], y: 1.2, h: 3.8, r: 0.22, order: 'doric', color: '6b4a35' },
    { t: 'column', at: [-7.2,-5], y: 1.2, h: 3.8, r: 0.22, order: 'doric', color: '6b4a35' },
    { t: 'column', at: [-7.2,5.6], y: 1.2, h: 3.8, r: 0.22, order: 'doric', color: '6b4a35' },
    { t: 'column', at: [-7.2,8.6], y: 1.2, h: 3.8, r: 0.22, order: 'doric', color: '6b4a35' },
    { t: 'balustrade', mass: 0, edges: [0,1,2], y: 1.2, h: 0.8, d: -0.2 },
    { t: 'steps', mass: 0, edge: 3, w: 11, h: 1.2, n: 6, out: 2.4, color: '9d968a' },
    { t: 'turned', at: [-10.9,0.3], layers: [[3.7,0.15],[4,0.62],[4.35,0.72],[4.7,0.6],[4.95,0.15]], color: 'b4743c' },
    {
      t: 'rods',
      color: 'd8c89a',
      lines: [
        [[-10.7,3.9,-3.8],[-10.7,3.35,-1.3],0.17],
        [[-10.7,3.35,-1.3],[-10.7,3.35,1.9],0.19],
        [[-10.7,3.35,1.9],[-10.7,3.9,4.4],0.17]
      ]
    },
    { t: 'box', at: [-10.9,2.55,-2.4], size: [0.08,0.75,0.32], color: 'f0eee8', near: 2 },
    { t: 'box', at: [-10.9,2.55,-0.7], size: [0.08,0.75,0.32], color: 'f0eee8', near: 2 },
    { t: 'box', at: [-10.9,2.55,1.2], size: [0.08,0.75,0.32], color: 'f0eee8', near: 2 },
    { t: 'box', at: [-10.9,2.55,3], size: [0.08,0.75,0.32], color: 'f0eee8', near: 2 },
    { t: 'box', at: [-7.62,4.45,0.3], size: [0.2,0.5,8.6], color: 'b89a55', near: 1 }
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

// Nezu Shrine: Nezu Shrine in Tokyo: the red lacquer and gilt worship hall under a swept green copper roof with a triangular gable and a humped porch gable in the middle, joined to the main sanctuary behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nezu_shrine',
  title: 'Nezu Shrine',
  anchor: [139.7607365,35.7201762],
  heading: -17.10272897,
  description: 'Nezu Shrine in Tokyo: the red lacquer and gilt worship hall under a swept green copper roof with a triangular gable and a humped porch gable in the middle, joined to the main sanctuary behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  eastern: 'jp',
  ground: false,
  tone: { wall: '93332a', roof: '6f9a8a', trim: '2b231f', base: '9a9488', glass: '2a1c14', door: '33221a' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,-0.3,22,11.6,0] },
      h: 1.1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.8,19.4,8.6,0] },
      y: 1.1,
      h: 3.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.55, w: 1.9, h: 0.66, sillAt: 0.04, frame: 'b8943e', trim: 'b8943e', glass: '2a1c14' },
      base: false,
      cornice: 'band',
      corniceColor: '2b231f',
      corniceScale: 2,
      roof: {
        type: 'irimoya',
        rise: 5.6,
        over: 2.4,
        lift: 1,
        gableColor: '93332a',
        brackets: 'b8943e',
        rafters: '2f4a40',
        color: '6f9a8a',
        cap: '4f7266'
      }
    },
    {
      of: { rect: [-0.4,-9.1,9,6,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.55, w: 1.9, h: 0.66, sillAt: 0.04, frame: 'b8943e', trim: 'b8943e', glass: '2a1c14' },
      base: { h: 0.8, color: '9a9488' },
      roof: { type: 'gable', dir: 90, rise: 2.6, over: 0.9, gableColor: '93332a', color: '6f9a8a', cap: '4f7266' }
    },
    {
      of: { rect: [-0.4,-17.8,11,10.4,0] },
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 2.55, w: 1.9, h: 0.66, sillAt: 0.04, frame: 'b8943e', trim: 'b8943e', glass: '2a1c14' },
      base: { h: 1.2, color: '9a9488' },
      roof: {
        type: 'irimoya',
        rise: 4.6,
        over: 1.8,
        lift: 0.8,
        gableColor: '93332a',
        brackets: 'b8943e',
        rafters: '2f4a40',
        color: '6f9a8a',
        cap: '4f7266'
      }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 3.3,
      depth: 0.2,
      bay: 2.8,
      r: 0.19,
      beam: 0.35,
      color: '93332a',
      roof: 0
    },
    { t: 'bands', mass: 1, ys: [3], h: 0.28, out: 0.1, color: 'b8943e' },
    { t: 'balustrade', mass: 0, edges: [0,1,3], y: 1.1, h: 0.85, out: -0.15, color: 'b23a2c' },
    { t: 'gable', mass: 1, edge: 0, w: 8.4, h: 0, rise: 3.3, out: 1.9, wall: '93332a', color: '6f9a8a', window: false },
    {
      t: 'karahafu',
      mass: 1,
      edge: 0,
      w: 7.6,
      depth: 4,
      y: 3.6,
      rise: 1.1,
      posts: 2,
      post: 0.22,
      color: '6f9a8a',
      trim: 'b8943e',
      wood: '93332a',
      fieldColor: '2b231f',
      crest: 'b8943e'
    },
    { t: 'door', mass: 1, edge: 0, w: 3.6, h: 3, color: '2a1a12', surround: 'flat' },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 5.4, h: 1.1, out: 0.4 }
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

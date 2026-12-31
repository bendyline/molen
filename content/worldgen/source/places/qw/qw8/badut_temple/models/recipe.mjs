// Badut Temple: Candi Badut near Malang: an andesite temple with a square chamber on a broad plain plinth, a stair and projecting doorway on the west, framed niches and a heavy cornice where the roof is lost.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'badut_temple',
  title: 'Badut Temple',
  anchor: [112.59859449,-7.95781031],
  heading: 107.10272897,
  description: 'Candi Badut near Malang: an andesite temple with a square chamber on a broad plain plinth, a stair and projecting doorway on the west, framed niches and a heavy cornice where the roof is lost.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8b877a', trim: 'a29d8e', roof: '6e6a60', base: '6e6a60', glass: '26241f', door: '26241f' },
  mat: { wall: 'stone_ashlar', roof: 'stone_ashlar', trim: 'stone_ashlar', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,-1.6,15,14.6,0] },
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.7, out: 0.45 },
      courses: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.55 },
      y: 0.02
    },
    {
      of: { ring: [[-4,1.7999999999999998],[4,1.7999999999999998],[4,-6.2],[-4,-6.2]] },
      y: 2.4,
      h: 1.1,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-3.5,1.2999999999999998],[3.5,1.2999999999999998],[3.5,-5.7],[-3.5,-5.7]] },
      y: 3.5,
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.8,
      quoins: true,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,2,3.6,1.6,0] },
      y: 2.4,
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-4.1,1.8999999999999995],[4.1,1.8999999999999995],[4.1,-6.3],[-4.1,-6.3]] },
      y: 7.9,
      h: 0.5
    },
    {
      t: 'prism',
      of: { ring: [[-3.6,1.4],[3.6,1.4],[3.6,-5.800000000000001],[-3.6,-5.800000000000001]] },
      y: 8.4,
      h: 0.55
    },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-3.7,8.9,-5.9,0.9,0.8,0.9],[3.7,8.9,-5.9,0.9,0.8,0.9],[-3.7,8.9,1.5,0.9,0.8,0.9],[3.7,8.9,1.5,0.9,0.8,0.9],[0.4,8.9,-2.2,2.6,0.7,2.2],[-1.6,8.9,-1.0000000000000002,1.2,0.4,1.2]]
    },
    { t: 'box', at: [-3.62,4.2,-2.2], size: [1.7,2.3,0.3], color: 'a29d8e', slot: 'trim', deg: 90 },
    { t: 'box', at: [-3.7648,4.45,-2.2], size: [1,1.7,0.14], color: '3a362e', slot: 'trim', deg: 90 },
    { t: 'box', at: [-3.6924,6.5,-2.2], size: [2.1,0.6,0.4], color: '6e6a60', slot: 'trim', deg: 90 },
    { t: 'box', at: [3.62,4.2,-2.2], size: [1.7,2.3,0.3], color: 'a29d8e', slot: 'trim', deg: 90 },
    { t: 'box', at: [3.7648,4.45,-2.2], size: [1,1.7,0.14], color: '3a362e', slot: 'trim', deg: 90 },
    { t: 'box', at: [3.6924,6.5,-2.2], size: [2.1,0.6,0.4], color: '6e6a60', slot: 'trim', deg: 90 },
    { t: 'box', at: [0,4.2,-5.82], size: [1.7,2.3,0.3], color: 'a29d8e', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,4.45,-5.96], size: [1,1.7,0.14], color: '3a362e', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,6.5,-5.9], size: [2.1,0.6,0.4], color: '6e6a60', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,2.45,2.8499999999999996], size: [1.5,2.8,0.14], color: '201e1a', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,5.3,2.8499999999999996], size: [2.5,0.8,0.35], color: 'a29d8e', slot: 'trim', deg: 0 },
    { t: 'box', at: [-1,2.4,2.8999999999999995], size: [0.45,2.9,0.3], color: 'a29d8e', slot: 'trim', deg: 0 },
    { t: 'box', at: [1,2.4,2.8999999999999995], size: [0.45,2.9,0.3], color: 'a29d8e', slot: 'trim', deg: 0 },
    { t: 'steps', mass: 0, edge: 0, w: 2.6, n: 10, h: 2.4, out: 3.4 },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-1.6,0,6.6,0.55,2.1,1.6],[-1.6,0,7.9,0.55,1.3,1],[-1.6,0,8.9,0.6,0.8,1],[1.6,0,6.6,0.55,2.1,1.6],[1.6,0,7.9,0.55,1.3,1],[1.6,0,8.9,0.6,0.8,1]]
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

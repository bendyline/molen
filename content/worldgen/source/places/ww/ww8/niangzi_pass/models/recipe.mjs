// Niangzi Pass: The south gate of Niangzi Pass in the Taihang mountains, a brick gate block with an arched way and a two-storey timber tower, and the start of the fortress wall that climbs the slope beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'niangzi_pass',
  title: 'Niangzi Pass',
  anchor: [113.8775638,37.9670129],
  heading: 0.236259,
  description: 'The south gate of Niangzi Pass in the Taihang mountains, a brick gate block with an arched way and a two-storey timber tower, and the start of the fortress wall that climbs the slope beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.5,
    z: -32.1,
    step: 6,
    nx: 12,
    h: [-8.7,-6.6,-4.5,-2.5,-1.1,0,1,1.9,2.8,4.3,6.3,8.2,-9.3,-7.2,-5,-2.9,-1.5,-0.3,0.9,1.9,3,4.6,6.4,8.4,-9.7,-7.5,-5.3,-3.3,-1.8,-0.4,0.8,2,3.2,5,6.9,8.9,-9.9,-7.8,-5.6,-3.6,-1.8,-0.2,1.3,2.7,4,5.7,7.4,9.7,-10.5,-8.1,-5.8,-3.7,-1.7,0.2,2,3.6,5.3,7.2,9,11.3,-11,-8.3,-5.8,-3.4,-1.2,0.9,2.8,4.6,6.7,8.7,10.7,13.1,-11.3,-8.3,-5.5,-2.9,-0.4,1.7,3.6,5.4,7.9,10.2,12.6,15,-11.7,-8.6,-5.6,-2.7,0.1,2.5,4.4,6.4,9.2,11.9,14.5,17.1,-12.1,-8.8,-5.8,-2.9,0,2.5,4.8,7.4,10.6,13.6,16.5,19.2,-12.3,-9.1,-6,-3,-0.1,2.6,5.2,8.3,11.8,15.2,18.2,21.1]
  }
};

const design = {
  front: 3,
  bury: 3,
  tone: {
    wall: '9c9387',
    wall2: '7a3d2e',
    trim: '8f867a',
    roof: '5f6264',
    base: '8c8478',
    glass: '3a2e26',
    door: '6b3527',
    gold: 'b08a48'
  },
  mat: {
    wall: 'brick',
    wall2: 'wood_painted_lap',
    trim: 'stone_ashlar',
    base: 'stone_ashlar',
    roof: 'tile_ceramic',
    door: 'wood_painted_lap'
  },
  masses: [
    {
      of: { rect: [0,0,9.3,4.7,0] },
      y: 7.6,
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      color: '8a4634',
      face: { style: 'shoji', bay: 2.4, w: 1.5, h: 0.62 },
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0,10.9,6.300000000000001,0] },
      y: 10.8,
      h: 0.3,
      floors: 1,
      slot: 'door',
      color: '6b4030',
      face: 'blank',
      roof: { type: 'flared', rise: 1.5, top: 1, over: 1.1, lift: 0.5 }
    },
    {
      of: { rect: [0,0,8.7,4.1000000000000005,0] },
      y: 11.899999999999999,
      h: 2.5,
      floors: 1,
      slot: 'wall2',
      color: '8a4634',
      face: { style: 'shoji', bay: 2.2, w: 1.4, h: 0.5 },
      roof: { type: 'irimoya', rise: 2.9, over: 1.6, lift: 0.7, gablet: 0.55, gableColor: '7c4a36' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0,0],
      deg: 0,
      w: 16,
      thick: 10.2,
      h: 7.6,
      arches: [{"w":3.6,"h":4.7}],
      crenel: { w: 1, gap: 0.55, h: 0.95 },
      cornice: 'none'
    },
    { t: 'box', at: [0,5.6,5.12], size: [3.4,0.95,0.14], slot: 'trim', color: 'c9c2b2', near: 1 },
    { t: 'box', at: [0,5.6,-5.12], size: [3.4,0.95,0.14], slot: 'trim', color: 'c9c2b2', near: 1 },
    { t: 'wall', path: [[7.8,1],[17.4,4],[27.4,8.2]], thick: 3, h: 4.6, crenel: { w: 1.1, gap: 0.6, h: 0.95, t: 0.45 } },
    {
      t: 'tower',
      at: [28.6,8.7],
      w: 5.6,
      d: 5.6,
      h: 7.2,
      stages: [1],
      belfry: false,
      face: { style: 'slits', bay: 2.4, w: 0.6, h: 0.14, sillAt: 0.72, head: 'round' },
      crenel: { w: 1, gap: 0.55, h: 0.9 },
      top: 'crenel',
      deg: -24
    },
    {
      t: 'wall',
      path: [[-19,-5.5],[-14,-2],[-7.8,1.2]],
      thick: 3.01,
      h: 4.6,
      crenel: { w: 1.1, gap: 0.6, h: 0.95, t: 0.45 }
    },
    {
      t: 'wall',
      path: [[-21,-28],[-20.5,-16],[-19,-5.5]],
      thick: 3.02,
      h: 4.2,
      crenel: { w: 1.1, gap: 0.6, h: 0.95, t: 0.45 }
    }
  ],
  eastern: 'cn'
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

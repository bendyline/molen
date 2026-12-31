// Nagahama Castle: Nagahama Castle: a keep rebuilt in concrete in the early style of Japanese castles, now the city history museum. A small lookout storey with a railed balcony stands on the ridge of a very large hip-and-gable roof over two broad white storeys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nagahama_castle',
  title: 'Nagahama Castle',
  anchor: [136.2612256,35.3776426],
  heading: 0.37117,
  description: 'Nagahama Castle: a keep rebuilt in concrete in the early style of Japanese castles, now the city history museum. A small lookout storey with a railed balcony stands on the ridge of a very large hip-and-gable roof over two broad white storeys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-11.68,12.57],[11.6,12.49],[11.68,-12.56],[-11.59,-12.48]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'e9e8e3',
    wall2: 'e9e8e3',
    trim: 'e4e3dd',
    base: '9a948a',
    roof: '9a9d9b',
    roof2: '9a9d9b',
    glass: '3a3b3c',
    door: '4a3a30'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'plaster_lime',
    trim: 'plaster_lime',
    base: 'stone_drywall',
    roof: 'tile_ceramic',
    roof2: 'tile_ceramic'
  },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { style: 'slits', n: 5, w: 1.1, h: 0.34, sillAt: 0.4, lights: [2,1] },
      base: { h: 1.1, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flared', rise: 7, over: 1.4, top: 2.5, lift: 0.4 }
    },
    {
      of: { rect: [0,0,18.4,20.2,0] },
      y: 5.6,
      h: 4.5,
      floors: 1,
      face: { style: 'slits', n: 3, w: 1.1, h: 0.42, sillAt: 0.3, lights: [1,1] },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 9.2, over: 2, gablet: 0.66, lift: 0.6, verge: 'board' }
    },
    {
      of: { rect: [0,0,8.4,9.2,0] },
      y: 13.6,
      h: 5.1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,7.4,8.2,0] },
      y: 18.7,
      h: 3.7,
      floors: 1,
      face: {
        style: 'slits',
        head: 'ogee',
        n: 3,
        w: 1.15,
        h: 0.5,
        sillAt: 0.2,
        lights: [1,1],
        glass: '26241f',
        surround: 'flat',
        trim: '3a342e'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 4.6, over: 1.9, gablet: 0.55, lift: 0.5, gableColor: '4a4844' }
    },
    {
      of: { rect: [-6.6,0,6.2,6.4,0] },
      y: 11.6,
      h: 3.2,
      floors: 1,
      faces: { "0": 'blank', "2": 'blank' },
      face: { style: 'slits', lights: [4,1], frame: 'f0efe9', glass: '5a5f62', n: 3, w: 1.5, h: 0.52, sillAt: 0.26 },
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', dir: 0, rise: 1.05, over: 0.8 }
    },
    {
      of: { rect: [6.6,0,6.2,6.4,0] },
      y: 11.6,
      h: 3.2,
      floors: 1,
      faces: { "0": 'blank', "2": 'blank' },
      face: { style: 'slits', lights: [4,1], frame: 'f0efe9', glass: '5a5f62', n: 3, w: 1.5, h: 0.52, sillAt: 0.26 },
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', dir: 0, rise: 1.05, over: 0.8 }
    },
    {
      of: { rect: [-9.4,0,4.6,9.6,0] },
      y: 4.6,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 3.6, over: 0.7, verge: 'board', gableColor: 'e9e8e3' }
    },
    {
      of: { rect: [9.4,0,4.6,9.6,0] },
      y: 4.6,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 3.6, over: 0.7, verge: 'board', gableColor: 'e9e8e3' }
    },
    {
      of: { ring: [[12.6,9.2],[37.1,9.4],[36.9,2.5],[18.6,2.4],[18.4,-4.2],[12.8,-4]] },
      h: 3.6,
      floors: 1,
      face: { style: 'slits', bay: 3.6, w: 1.4, h: 0.4, sillAt: 0.34, lights: [3,1] },
      base: { h: 0.6, out: 0.08 },
      cornice: 'none',
      roof: { type: 'hip', rise: 2.6, over: 0.9 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 2.8, lights: [2,2], color: '3a342e' },
    { t: 'canopy', mass: 0, edge: 0, w: 4.4, depth: 1.8, y: 3.1 },
    { t: 'window', mass: 1, edge: 0, y: 1.2, w: 3.8, h: 2, head: 'flat', lights: [8,1], color: 'f0efe9' },
    { t: 'window', mass: 1, edge: 2, y: 1.2, w: 3.8, h: 2, head: 'flat', lights: [8,1], color: 'f0efe9' },
    { t: 'boxes', slot: 'wall2', color: '6c7174', at: [[0,14,7.1,3.4,1.2,0.8]] },
    { t: 'boxes', slot: 'wall2', color: '6c7174', at: [[0,14,-7.1,3.4,1.2,0.8]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall2',
      color: 'f2f1ec',
      at: [[-1.5,13.9,7.54,0.16,1.4,0.14],[-0.9,13.9,7.54,0.16,1.4,0.14],[-0.30000000000000004,13.9,7.54,0.16,1.4,0.14],[0.2999999999999998,13.9,7.54,0.16,1.4,0.14],[0.8999999999999999,13.9,7.54,0.16,1.4,0.14],[1.5,13.9,7.54,0.16,1.4,0.14]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall2',
      color: 'f2f1ec',
      at: [[-1.5,13.9,-7.54,0.16,1.4,0.14],[-0.9,13.9,-7.54,0.16,1.4,0.14],[-0.30000000000000004,13.9,-7.54,0.16,1.4,0.14],[0.2999999999999998,13.9,-7.54,0.16,1.4,0.14],[0.8999999999999999,13.9,-7.54,0.16,1.4,0.14],[1.5,13.9,-7.54,0.16,1.4,0.14]]
    },
    { t: 'boxes', slot: 'trim', color: '6f6a62', at: [[0,18.35,0,10.6,0.34,11.4]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '6f6a62',
      at: [[0,19.55,5.6,11.1,0.13,0.12],[0,19.15,5.6,10.6,0.09,0.12],[0,19.55,-5.6,11.1,0.13,0.12],[0,19.15,-5.6,10.6,0.09,0.12],[5.2,19.55,0,0.62,0.13,11.5],[5.2,19.15,0,0.12,0.09,11],[-5.2,19.55,0,0.62,0.13,11.5],[-5.2,19.15,0,0.12,0.09,11]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '6f6a62',
      at: [[-5.2,18.69,5.6,0.14,0.95,0.14],[-3.7142857142857144,18.69,5.6,0.14,0.95,0.14],[-2.2285714285714286,18.69,5.6,0.14,0.95,0.14],[-0.7428571428571429,18.69,5.6,0.14,0.95,0.14],[0.7428571428571429,18.69,5.6,0.14,0.95,0.14],[2.2285714285714286,18.69,5.6,0.14,0.95,0.14],[3.7142857142857144,18.69,5.6,0.14,0.95,0.14],[5.2,18.69,5.6,0.14,0.95,0.14],[-5.2,18.69,-5.6,0.14,0.95,0.14],[-3.7142857142857144,18.69,-5.6,0.14,0.95,0.14],[-2.2285714285714286,18.69,-5.6,0.14,0.95,0.14],[-0.7428571428571429,18.69,-5.6,0.14,0.95,0.14],[0.7428571428571429,18.69,-5.6,0.14,0.95,0.14],[2.2285714285714286,18.69,-5.6,0.14,0.95,0.14],[3.7142857142857144,18.69,-5.6,0.14,0.95,0.14],[5.2,18.69,-5.6,0.14,0.95,0.14],[5.2,18.69,-4,0.14,0.95,0.14],[5.2,18.69,-2.4,0.14,0.95,0.14],[5.2,18.69,-0.7999999999999998,0.14,0.95,0.14],[5.2,18.69,0.8000000000000007,0.14,0.95,0.14],[5.2,18.69,2.4000000000000004,0.14,0.95,0.14],[5.2,18.69,4,0.14,0.95,0.14],[-5.2,18.69,-4,0.14,0.95,0.14],[-5.2,18.69,-2.4,0.14,0.95,0.14],[-5.2,18.69,-0.7999999999999998,0.14,0.95,0.14],[-5.2,18.69,0.8000000000000007,0.14,0.95,0.14],[-5.2,18.69,2.4000000000000004,0.14,0.95,0.14],[-5.2,18.69,4,0.14,0.95,0.14]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0,-2.75],
      n: 6,
      slot: 'roof2',
      color: '7c7f7e',
      layers: [[26.6,0.32],[27.4,0.28],[27.75,0.12],[28.1,0.24],[28.4,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0,2.75],
      n: 6,
      slot: 'roof2',
      color: '7c7f7e',
      layers: [[26.6,0.32],[27.4,0.28],[27.75,0.12],[28.1,0.24],[28.4,0.04]]
    }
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

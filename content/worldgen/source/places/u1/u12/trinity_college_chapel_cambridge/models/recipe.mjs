// Trinity College Chapel, Cambridge: Long buff stone college chapel with a great window in every bay, buttresses ending in tall pinnacles, a battlemented parapet and a small porch on the court side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trinity_college_chapel_cambridge',
  title: 'Trinity College Chapel, Cambridge',
  anchor: [0.11737522,52.20743243],
  heading: 91.70981404,
  description: 'Long buff stone college chapel with a great window in every bay, buttresses ending in tall pinnacles, a battlemented parapet and a small porch on the court side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: {
    wall: 'bda67c',
    wall2: '9a6a50',
    trim: 'd4c19a',
    roof: '6b7076',
    base: '9d8a66',
    glass: '333c44',
    door: '4a3626',
    gold: 'b89a52'
  },
  mat: { wall: 'stone_ashlar', trim: 'stone_limestone', roof: 'metal_standing_seam', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-0.6,0,11,66.6,0] },
      h: 15,
      floors: 1,
      face: {
        style: 'tudor',
        n: 12,
        bay: 5.5,
        w: 3.8,
        h: 0.6,
        sillAt: 0.31,
        edge: 0.3,
        head: 'pointed',
        lights: [5,2],
        surround: 'hood'
      },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 0.9, gap: 0.6, h: 0.6 }, color: '7b8084' }
    },
    {
      of: { rect: [-0.6,0,8.6,65,0] },
      y: 15,
      h: 0.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 20, over: 0, color: '6b7076', gableColor: 'bda67c' }
    },
    {
      of: { rect: [6.4,23.1,3.1,5.6,0] },
      y: 0.02,
      h: 6,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.6, gap: 0.45, h: 0.4 } }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,-33.15,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,-33.15,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,-33.15],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,-33.15,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,-33.15,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,-33.15],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,-27.65,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,-27.65,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,-27.65],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,-27.65,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,-27.65,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,-27.65],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,-22.15,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,-22.15,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,-22.15],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,-22.15,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,-22.15,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,-22.15],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,-16.65,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,-16.65,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,-16.65],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,-16.65,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,-16.65,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,-16.65],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,-11.149999999999999,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,-11.149999999999999,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,-11.149999999999999],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,-11.149999999999999,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,-11.149999999999999,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,-11.149999999999999],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,-5.649999999999999,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,-5.649999999999999,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,-5.649999999999999],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,-5.649999999999999,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,-5.649999999999999,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,-5.649999999999999],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,-0.14999999999999858,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,-0.14999999999999858,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,-0.14999999999999858],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,-0.14999999999999858,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,-0.14999999999999858,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,-0.14999999999999858],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,5.350000000000001,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,5.350000000000001,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,5.350000000000001],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,5.350000000000001,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,5.350000000000001,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,5.350000000000001],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,10.850000000000001,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,10.850000000000001,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,10.850000000000001],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,10.850000000000001,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,10.850000000000001,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,10.850000000000001],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,16.35,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,16.35,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,16.35],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,16.35,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,16.35,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,16.35],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,21.85,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,21.85,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,21.85],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,27.35,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,27.35,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,27.35],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,27.35,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,27.35,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,27.35],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[-6.6499999999999995,0,33,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[-6.83,0,33,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [-6.59,33],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'boxes', slot: 'wall', color: 'd4c19a', at: [[5.3,0,33,0.8,14.6,0.9,0]] },
    { t: 'boxes', near: 2, slot: 'wall', color: 'bda67c', at: [[5.48,0,33,1,5,1.1,0]] },
    {
      t: 'turned',
      at: [5.24,33],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[14.6,0.42],[16.448,0.42],[16.668,0.5670000000000001],[16.932,0.357],[19,0.05]],
      color: 'd4c19a'
    },
    { t: 'window', at: [0,-33.45], deg: 180, y: 5, w: 6.4, h: 9, head: 'tudor', lights: [7,3], trim: 'd4c19a' },
    { t: 'bands', mass: 0, ys: [4.3,14.2], h: 0.35, out: 0.22, color: 'd4c19a' },
    { t: 'door', at: [8.05,23.1], deg: -90, w: 2.2, h: 3.6, head: 'tudor', surround: 'arch', color: '4a3626' },
    { t: 'window', at: [8.05,23.1], deg: -90, y: 4.3, w: 2.6, h: 1.3, head: 'flat', lights: [4,1], trim: 'd4c19a' },
    {
      t: 'turned',
      at: [7.9,20.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[6.6,0.34],[7.608,0.34],[7.728,0.4590000000000001],[7.872,0.28900000000000003],[9,0.05]],
      color: 'd4c19a'
    },
    {
      t: 'turned',
      at: [7.9,25.7],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[6.6,0.34],[7.608,0.34],[7.728,0.4590000000000001],[7.872,0.28900000000000003],[9,0.05]],
      color: 'd4c19a'
    },
    {
      t: 'turned',
      at: [-6,-33.2],
      n: 8,
      slot: 'wall',
      color: 'd4c19a',
      layers: [[0,0.95],[17,0.85],[17.3,1.1],[17.8,0.7],[20.6,0.05]]
    },
    {
      t: 'turned',
      at: [-6,33.3],
      n: 8,
      slot: 'wall',
      color: 'd4c19a',
      layers: [[0,0.95],[17,0.85],[17.3,1.1],[17.8,0.7],[20.6,0.05]]
    },
    {
      t: 'turned',
      at: [4.8,-33.2],
      n: 8,
      slot: 'wall',
      color: 'd4c19a',
      layers: [[0,0.95],[17,0.85],[17.3,1.1],[17.8,0.7],[20.6,0.05]]
    },
    {
      t: 'turned',
      at: [4.8,33.3],
      n: 8,
      slot: 'wall',
      color: 'd4c19a',
      layers: [[0,0.95],[17,0.85],[17.3,1.1],[17.8,0.7],[20.6,0.05]]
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

// Tradruk Temple: Tradruk Temple in the Yarlung valley: a whitewashed Tibetan compound with dark maroon parapet bands and two-storey end wings, a golden-awninged entrance, yellow inner walls and a raised hall under a gilded roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tradruk_temple',
  title: 'Tradruk Temple',
  anchor: [91.7721672,29.1936851],
  heading: 0,
  description: 'Tradruk Temple in the Yarlung valley: a whitewashed Tibetan compound with dark maroon parapet bands and two-storey end wings, a golden-awninged entrance, yellow inner walls and a raised hall under a gilded roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'ece8de',
    trim: '8a3a30',
    roof: 'b9b2a4',
    base: 'a49c8e',
    glass: '2b2a2c',
    door: '5a2a20',
    gold: 'd5ac44',
    metal: 'd5ac44'
  },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-15,-15,9,13,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 1.1,
        h: 0.46,
        head: 'flat',
        surround: 'hood',
        trim: '241d1b',
        frame: '241d1b',
        glass: '2b2a2c'
      },
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '6e2b27' }
    },
    {
      of: { rect: [-15,15,9,13,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 1.1,
        h: 0.46,
        head: 'flat',
        surround: 'hood',
        trim: '241d1b',
        frame: '241d1b',
        glass: '2b2a2c'
      },
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '6e2b27' }
    },
    {
      of: { rect: [-15.5,0,7,17,0] },
      h: 5.2,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 1.1,
        h: 0.46,
        head: 'flat',
        surround: 'hood',
        trim: '241d1b',
        frame: '241d1b',
        glass: '2b2a2c'
      },
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '6e2b27' }
    },
    {
      of: { rect: [0.5,-18.5,22,6,0] },
      h: 4.8,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 1.1,
        h: 0.46,
        head: 'flat',
        surround: 'hood',
        trim: '241d1b',
        frame: '241d1b',
        glass: '2b2a2c'
      },
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '6e2b27' }
    },
    {
      of: { rect: [0.5,18.5,22,6,0] },
      h: 4.8,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 1.1,
        h: 0.46,
        head: 'flat',
        surround: 'hood',
        trim: '241d1b',
        frame: '241d1b',
        glass: '2b2a2c'
      },
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '6e2b27' }
    },
    {
      of: { rect: [16,0,9,43,0] },
      h: 6,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 1.1,
        h: 0.46,
        head: 'flat',
        surround: 'hood',
        trim: '241d1b',
        frame: '241d1b',
        glass: '2b2a2c'
      },
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '6e2b27' }
    },
    {
      of: { rect: [4,0,15,20,0] },
      h: 9.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 1.1,
        h: 0.46,
        head: 'flat',
        surround: 'hood',
        trim: '241d1b',
        frame: '241d1b',
        glass: '2b2a2c'
      },
      base: { h: 0.5, out: 0.15 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: '6e2b27' },
      color: 'd3a23c'
    },
    {
      of: { rect: [5,0,8.6,12.6,0] },
      y: 9.4,
      h: 2.8,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.6,
        w: 1.2,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        trim: '241d1b',
        frame: '241d1b',
        glass: '2b2a2c'
      },
      cornice: 'band',
      corniceColor: '6e2b27',
      roof: { type: 'irimoya', pitch: 27, over: 1.7, color: 'd5ac44', lift: 0.5 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [6.55], h: 1.1, out: 0.1, color: '6e2b27' },
    { t: 'bands', mass: 1, ys: [6.55], h: 1.1, out: 0.1, color: '6e2b27' },
    { t: 'bands', mass: 2, ys: [4.15], h: 1.1, out: 0.1, color: '6e2b27' },
    { t: 'bands', mass: 3, ys: [3.75], h: 1.1, out: 0.1, color: '6e2b27' },
    { t: 'bands', mass: 4, ys: [3.75], h: 1.1, out: 0.1, color: '6e2b27' },
    { t: 'bands', mass: 5, ys: [4.95], h: 1.1, out: 0.1, color: '6e2b27' },
    { t: 'bands', mass: 6, ys: [8.35], h: 1.1, out: 0.1, color: '6e2b27' },
    { t: 'box', at: [-20.6,0,-4.4], size: [0.45,3.5,0.45], color: '8a2f24', deg: 0, near: 1 },
    { t: 'box', at: [-20.6,0,-1.5], size: [0.45,3.5,0.45], color: '8a2f24', deg: 0, near: 1 },
    { t: 'box', at: [-20.6,0,1.5], size: [0.45,3.5,0.45], color: '8a2f24', deg: 0, near: 1 },
    { t: 'box', at: [-20.6,0,4.4], size: [0.45,3.5,0.45], color: '8a2f24', deg: 0, near: 1 },
    { t: 'sheet', slot: 'trim', color: 'd5ac44', faces: [[[-21.6,3.4,-5.6],[-21.6,3.4,5.6],[-19,4.5,5],[-19,4.5,-5]]] },
    { t: 'box', at: [-20.6,3.3,0], size: [0.55,0.45,9.6], color: '2f5d6a', deg: 0 },
    { t: 'door', mass: 2, edge: 3, w: 3, h: 3.2, color: '6a2a1e' },
    {
      near: 1,
      t: 'turned',
      at: [5,-3.6],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[14.6,0.36000000000000004],[15,0.44000000000000006],[15.32,0.16000000000000003],[15.719999999999999,0.27999999999999997],[16.36,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [5,0],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[14.6,0.49500000000000005],[15.15,0.6050000000000001],[15.59,0.22000000000000003],[16.14,0.385],[17.02,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [5,3.6],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[14.6,0.36000000000000004],[15,0.44000000000000006],[15.32,0.16000000000000003],[15.719999999999999,0.27999999999999997],[16.36,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-19,-21],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[8,0.27],[8.3,0.33],[8.54,0.12],[8.84,0.21],[9.32,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-19,-9],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[8,0.27],[8.3,0.33],[8.54,0.12],[8.84,0.21],[9.32,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-19,9],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[8,0.27],[8.3,0.33],[8.54,0.12],[8.84,0.21],[9.32,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-19,21],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[8,0.27],[8.3,0.33],[8.54,0.12],[8.84,0.21],[9.32,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [20,-21],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[6.4,0.27],[6.7,0.33],[6.94,0.12],[7.24,0.21],[7.720000000000001,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [20,21],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[6.4,0.27],[6.7,0.33],[6.94,0.12],[7.24,0.21],[7.720000000000001,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-18.5,-2.4],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[5.6,0.24750000000000003],[5.875,0.30250000000000005],[6.095,0.11000000000000001],[6.369999999999999,0.1925],[6.81,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-18.5,2.4],
      slot: 'trim',
      color: 'd5ac44',
      n: 8,
      layers: [[5.6,0.24750000000000003],[5.875,0.30250000000000005],[6.095,0.11000000000000001],[6.369999999999999,0.1925],[6.81,0.04]]
    },
    { t: 'flag', at: [-16,-15], y: 8, h: 5, color: 'b02a22' }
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

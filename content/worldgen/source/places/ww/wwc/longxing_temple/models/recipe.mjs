// Longxing Temple: The Pavilion of Great Compassion of Longxing Temple in Zhengding: a very tall red timber pavilion with stacked sweeping dark-green tiled eaves and a balcony, a hip-and-gable roof on top, flanked by two lower attached pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'longxing_temple',
  title: 'Longxing Temple',
  anchor: [114.57641383,38.14417102],
  heading: -2.79270237,
  description: 'The Pavilion of Great Compassion of Longxing Temple in Zhengding: a very tall red timber pavilion with stacked sweeping dark-green tiled eaves and a balcony, a hip-and-gable roof on top, flanked by two lower attached pavilions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-42.54,13.32],[-27.49,13.36],[-27.54,18.99],[24.63,19.42],[24.7,13.31],[42.32,13.47],[42.52,-0.16],[25.36,-0.29],[25.33,-18.87],[-24.48,-19.42],[-24.78,-3.68],[-42.41,-3.83]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '9c3f32', trim: '2f5e58', roof: '56615c', base: 'b0aaa0', glass: '2e1e18', door: '5a241c' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 1.6,
      floors: 1,
      face: 'blank',
      slot: 'base',
      cornice: 'simple',
      corniceColor: 'b0aaa0',
      roof: { type: 'flat', color: 'a8a298' }
    },
    {
      of: { rect: [0,-2,36,27,0] },
      y: 1.6,
      h: 7.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6 },
      cornice: 'corbel',
      corniceColor: '2f5e58',
      roof: { type: 'flared', pitch: 25, over: 2.6, lift: 0.8, top: 11.4 }
    },
    {
      of: { rect: [0,-2,31,22,0] },
      y: 9,
      h: 6.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6 },
      cornice: 'corbel',
      corniceColor: '2f5e58',
      roof: { type: 'flared', pitch: 25, over: 2.6, lift: 0.8, top: 18 }
    },
    {
      of: { rect: [0,-2,28,19.5,0] },
      y: 15.6,
      h: 5.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6 },
      cornice: 'corbel',
      corniceColor: '2f5e58',
      roof: { type: 'flared', pitch: 25, over: 2.6, lift: 0.8, top: 23.599999999999998 }
    },
    {
      of: { rect: [0,-2,25,17,0] },
      y: 21.2,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6 },
      cornice: 'corbel',
      corniceColor: '2f5e58',
      roof: { type: 'flared', pitch: 25, over: 2.6, lift: 0.8, top: 28.199999999999996 }
    },
    {
      of: { rect: [0,-2,23,15,0] },
      y: 25.8,
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6 },
      cornice: 'corbel',
      corniceColor: '2f5e58',
      roof: { type: 'irimoya', pitch: 30, over: 2.6, lift: 1.1, gableColor: '9c3f32' }
    },
    {
      of: { rect: [-31.5,4.5,17,14,0] },
      y: 1.6,
      h: 6.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6 },
      cornice: 'corbel',
      corniceColor: '2f5e58',
      roof: { type: 'flared', pitch: 25, over: 1.8, lift: 0.6, top: 10 }
    },
    {
      of: { rect: [-31.5,4.5,13,10,0] },
      y: 8,
      h: 5.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6 },
      cornice: 'corbel',
      corniceColor: '2f5e58',
      roof: { type: 'irimoya', pitch: 30, over: 2, lift: 0.8, gableColor: '9c3f32' }
    },
    {
      of: { rect: [31.5,4.5,17,14,0] },
      y: 1.6,
      h: 6.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6 },
      cornice: 'corbel',
      corniceColor: '2f5e58',
      roof: { type: 'flared', pitch: 25, over: 1.8, lift: 0.6, top: 10 }
    },
    {
      of: { rect: [31.5,4.5,13,10,0] },
      y: 8,
      h: 5.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.4, h: 0.6 },
      cornice: 'corbel',
      corniceColor: '2f5e58',
      roof: { type: 'irimoya', pitch: 30, over: 2, lift: 0.8, gableColor: '9c3f32' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      depth: 1.6,
      h: 7,
      bay: 4.4,
      r: 0.3,
      order: 'doric',
      beam: 0.4,
      roof: 0,
      color: '9c3f32'
    },
    { t: 'balustrade', mass: 2, edges: 'all', kind: 'iron', y: 6.6, h: 1.2, d: 0.9 },
    { t: 'box', at: [0,32.7,-2], size: [12,0.8,0.6], slot: 'roof' },
    { t: 'box', at: [-6,32.7,-2], size: [0.9,2.2,0.8], slot: 'trim' },
    { t: 'box', at: [6,32.7,-2], size: [0.9,2.2,0.8], slot: 'trim' },
    { t: 'steps', mass: 0, edge: 0, n: 6, w: 12, h: 1.6, out: 2.8, color: 'b0aaa0', slot: 'base' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

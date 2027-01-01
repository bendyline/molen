// Daxiangguo Temple: The octagonal glazed hall of Daxiangguo Temple: an eight-sided gallery with red walls under green glazed tiles around a taller central pavilion with two upturned roofs and a gilded top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'daxiangguo_temple',
  title: 'Daxiangguo Temple',
  anchor: [114.3488451,34.7929754],
  heading: 143,
  description: 'The octagonal glazed hall of Daxiangguo Temple: an eight-sided gallery with red walls under green glazed tiles around a taller central pavilion with two upturned roofs and a gilded top.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-6.97,-16.65],[-17.1,-6.46],[-17.13,7.01],[-7.16,16.99],[6.92,17.46],[17.05,7.29],[16.93,-7.23],[6.95,-17.2]]
    }
  ],
  parts: [],
  ground: {
    x: -21.7,
    z: -22.7,
    step: 6,
    nx: 9,
    h: [-1.7,-1.6,-1.4,-1.1,-0.8,-0.5,-0.4,-0.5,-0.5,-1.5,-1.4,-1.1,-0.9,-0.6,-0.2,0,-0.1,-0.1,-1.1,-1.1,-0.9,-0.6,-0.3,0,0.3,0.3,0.2,-0.8,-0.8,-0.7,-0.4,-0.1,0.3,0.3,0.3,0.3,-0.7,-0.7,-0.5,-0.2,0.2,0.3,0.3,0.3,0.3,-0.3,-0.3,-0.2,0.1,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.3,0.4,0.3,0.3,0.3,0.3,0.3,0.7,0.8,0.9,0.6,0.4,0.3,0.3,0.3,0.3,1.3,1.4,1.1,0.7,0.4,0.3,0.3,0.3,0.3]
  }
};

const design = {
  front: 6,
  eastern: 'cn',
  tone: { wall: 'a64232', trim: '2f6470', roof: '4f8266', base: 'b4ab9c', glass: '2c2622', door: '5a1f18', gold: 'd2a64a' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', trim: 'wood_painted_lap', base: 'stone_marble' },
  masses: [
    { of: 'plan', h: 1.1, floors: 1, face: 'blank', slot: 'base', roof: { type: 'flat' } },
    {
      of: 'plan',
      grow: -1.6,
      y: 1.1,
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2, h: 0.62, frame: '6a2418' },
      cornice: 'band',
      corniceColor: '2f6470',
      roof: { type: 'flared', rise: 3.6, over: 2.2, lift: 1, cap: 'c9a64e', top: 8 }
    },
    {
      of: { circle: [0,0,8.8,8,22.5] },
      y: 1.1,
      h: 9.4,
      floors: [4.5,4.9],
      face: { style: 'shoji', bay: 2.8, w: 1.7, h: 0.55, frame: '6a2418', rows: { "0": 'blank' } },
      cornice: 'band',
      corniceColor: '2f6470',
      roof: { type: 'flared', rise: 3.2, over: 1.9, lift: 1, cap: 'c9a64e', top: 12.4 }
    },
    {
      of: { circle: [0,0,5.6,8,22.5] },
      y: 11.4,
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.1, w: 1.3, h: 0.6, frame: '6a2418' },
      cornice: 'band',
      corniceColor: '2f6470',
      roof: { type: 'flared', rise: 4.8, over: 1.8, lift: 1.3, cap: 'c9a64e' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[19.2,1],[19.9,0.5],[20.4,0.9],[21.2,0.55],[21.7,0.7],[23,0.06]],
      color: 'd2a64a'
    },
    { t: 'door', mass: 1, edge: 6, w: 3.4, h: 3.5, color: '33130f' },
    {
      t: 'window',
      mass: 1,
      edge: 6,
      x: 2.6499999999999995,
      y: 0.8,
      w: 2.2,
      h: 2.2,
      head: 'round',
      frame: 'd8d2c2',
      lights: [4,4]
    },
    { t: 'window', mass: 1, edge: 6, x: 11.45, y: 0.8, w: 2.2, h: 2.2, head: 'round', frame: 'd8d2c2', lights: [4,4] },
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      depth: 1.4,
      h: 4.1,
      bay: 4.4,
      r: 0.22,
      order: 'doric',
      color: 'a64232',
      roof: 0
    },
    { t: 'steps', mass: 0, edge: 6, w: 7, h: 1.1, n: 6, out: 2, color: 'b4ab9c' }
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

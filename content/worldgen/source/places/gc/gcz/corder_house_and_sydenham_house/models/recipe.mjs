// Corder House and Sydenham House: Corder House and Sydenham House in Sunderland: two tall shops of deep red moulded brick and terracotta, Corder House with two bay windows under scrolled gables and a spirelet, Sydenham House with a large round-arched gable over its middle bay, standing in the long shopping block on the east side of Fawcett Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'corder_house_and_sydenham_house',
  title: 'Corder House and Sydenham House',
  anchor: [-1.3814275,54.90627305],
  heading: 81,
  description: 'Corder House and Sydenham House in Sunderland: two tall shops of deep red moulded brick and terracotta, Corder House with two bay windows under scrolled gables and a spirelet, Sydenham House with a large round-arched gable over its middle bay, standing in the long shopping block on the east side of Fawcett Street.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.5,
    z: -25.1,
    step: 6,
    nx: 21,
    h: [0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-0.9,-1,-1.1,-1.2,-1.3,-1.4,-1.5,-1.6,-1.7,-1.8,0.1,0,-0.1,-0.2,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.2,-1.3,-1.3,-1.4,-1.5,-1.6,-1.7,0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-0.9,-1,-1.1,-1.2,-1.3,-1.4,-1.5,-1.6,-1.6,0.2,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.1,-1.2,-1.3,-1.4,-1.5,-1.6,0.2,0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.8,-0.9,-1,-1.1,-1.2,-1.2,-1.3,-1.4,-1.5,0.2,0.2,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-0.9,-1,-1.1,-1.2,-1.3,-1.3,-1.4,0.2,0.2,0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-0.9,-1,-1,-1.1,-1.2,-1.3,-1.3]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: 'a8452f',
    wall2: 'd9d2c2',
    trim: 'b55a41',
    roof: '9a5140',
    roof2: '6d6f70',
    base: '4b4a48',
    glass: '39424a',
    door: '4a4e52'
  },
  mat: { wall: 'brick', wall2: 'stucco', trim: 'brick', roof: 'tile_flat', roof2: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.8,-3.3,10.4,13.6,0] },
      h: 13.4,
      floors: [4.9,4.4,4.1],
      face: { style: 'arched', n: 4, bay: 2.4, w: 0.95, h: 0.62, lights: [1,2], surround: 'arch', frame: 'e6e0d2' },
      faces: {
        "0": {
          style: 'arched',
          n: 3,
          bay: 3.5,
          w: 0.95,
          h: 0.62,
          lights: [1,2],
          surround: 'arch',
          frame: 'e6e0d2',
          rows: { "0": { style: 'shop', n: 2, bay: 4.6, w: 4, h: 0.6, sillAt: 0.06, surround: 'none' } }
        },
        "2": 'cottage'
      },
      base: false,
      cornice: 'corbel',
      courses: [1,2],
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [9.8,-3.3,10.8,13.6,0] },
      h: 13.4,
      floors: [4.9,4.4,4.1],
      face: 'blank',
      faces: {
        "0": {
          style: 'arched',
          n: 2,
          bay: 7.4,
          w: 1.8,
          h: 0.62,
          lights: [2,2],
          surround: 'arch',
          frame: 'e6e0d2',
          rows: {
            "0": { style: 'shop', n: 3, bay: 3.4, w: 2.9, h: 0.6, sillAt: 0.04, surround: 'none', glass: '6d7072' },
            "1": null,
            "2": null
          }
        },
        "2": 'cottage'
      },
      base: false,
      cornice: 'corbel',
      courses: [1,2],
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [9.8,3.7,4.6,0.9,0] },
      y: 4.9,
      h: 9.4,
      floors: [4.4,5],
      face: 'blank',
      base: false,
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-9.1,-3.0999999999999996,6,13.2,0] },
      h: 11.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.2,
        trim: 'e6dfd0',
        frame: 'f0ece2',
        rows: { "0": { style: 'shop', bay: 5, w: 4.2, h: 0.66 } }
      },
      faces: { "2": 'cottage' },
      cornice: 'simple',
      corniceColor: 'ddd5c4',
      roof: { type: 'gable', pitch: 28, dir: 0, slot: 'roof2' },
      slot: 'wall2'
    },
    {
      of: { rect: [18.75,-3.0999999999999996,6.9,13.2,0] },
      h: 10.8,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.2,
        trim: 'e6dfd0',
        frame: 'f0ece2',
        rows: { "0": { style: 'shop', bay: 5, w: 4.2, h: 0.66 } }
      },
      faces: { "2": 'cottage' },
      cornice: 'simple',
      corniceColor: 'ddd5c4',
      roof: { type: 'gable', pitch: 30, dir: 0, slot: 'roof2' },
      slot: 'wall2',
      color: 'e8e7e2'
    },
    {
      of: { rect: [28.15,-3.0999999999999996,11.7,13.2,0] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.2,
        trim: 'e6dfd0',
        frame: 'f0ece2',
        rows: { "0": { style: 'shop', bay: 5, w: 4.2, h: 0.66 } }
      },
      faces: { "2": 'cottage' },
      cornice: 'classical',
      corniceColor: 'ddd5c4',
      roof: { type: 'hip', pitch: 30, slot: 'roof2' },
      slot: 'wall2',
      color: 'cbb894'
    },
    {
      of: { rect: [39.55,-3.0999999999999996,10.9,13.2,0] },
      h: 11.2,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.2,
        trim: 'e6dfd0',
        frame: 'f0ece2',
        rows: { "0": { style: 'shop', bay: 5, w: 4.2, h: 0.66 } }
      },
      faces: { "2": 'cottage' },
      cornice: 'classical',
      corniceColor: 'ddd5c4',
      roof: { type: 'gable', pitch: 32, dir: 0, slot: 'roof2' },
      color: '96563f'
    },
    {
      of: { rect: [52.55,-3.0999999999999996,14.9,13.2,0] },
      h: 13.4,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.2,
        trim: 'e6dfd0',
        frame: 'f0ece2',
        rows: { "0": { style: 'shop', bay: 5, w: 4.2, h: 0.66 } }
      },
      faces: { "2": 'cottage' },
      cornice: 'classical',
      corniceColor: 'ddd5c4',
      roof: { type: 'flat', parapet: 0.8 },
      slot: 'wall2',
      color: 'd3c6a8'
    },
    {
      of: { rect: [68.55,-3.0999999999999996,16.9,13.2,0] },
      h: 11,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.2,
        trim: 'e6dfd0',
        frame: 'f0ece2',
        rows: { "0": { style: 'shop', bay: 5, w: 4.2, h: 0.66 } }
      },
      faces: { "2": 'cottage' },
      cornice: 'classical',
      corniceColor: 'ddd5c4',
      roof: { type: 'gable', pitch: 30, dir: 0, slot: 'roof2' },
      color: '8f5743'
    },
    {
      of: { rect: [85.75,-3.0999999999999996,17.3,13.2,0] },
      h: 12.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.2,
        trim: 'e6dfd0',
        frame: 'f0ece2',
        rows: { "0": { style: 'shop', bay: 5, w: 4.2, h: 0.66 } }
      },
      faces: { "2": 'cottage' },
      cornice: 'classical',
      corniceColor: 'ddd5c4',
      roof: { type: 'hip', pitch: 28, slot: 'roof2' },
      slot: 'wall2',
      color: 'd8cdb4'
    },
    {
      of: { ring: [[-11.8,-9.4],[94.4,-9.4],[95.1,-19.9],[-11.6,-20.4]] },
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 4.4, w: 1.2 },
      color: '99624e',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 0, x: 2.55, w: 3.7, depth: 1, y: 4.9, h: 8.6, shape: 'cant', floors: 2, roof: 'flat' },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      x: 2.55,
      w: 3.6,
      h: 5.8,
      y: 13.2,
      out: 0.5,
      thick: 0.6,
      shape: [[0,1],[0.16,1],[0.2,0.86],[0.42,0.66],[0.5,0.42],[0.86,0.3],[1,0.24],[1,0]],
      trim: 'b55a41',
      holes: [{"x":0,"y":0.7,"w":1.2,"h":1.9}]
    },
    { t: 'bay', mass: 0, edge: 0, x: 7.85, w: 3.7, depth: 1, y: 4.9, h: 8.6, shape: 'cant', floors: 2, roof: 'flat' },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      x: 7.85,
      w: 3.6,
      h: 5.8,
      y: 13.2,
      out: 0.5,
      thick: 0.6,
      shape: [[0,1],[0.16,1],[0.2,0.86],[0.42,0.66],[0.5,0.42],[0.86,0.3],[1,0.24],[1,0]],
      trim: 'b55a41',
      holes: [{"x":0,"y":0.7,"w":1.2,"h":1.9}]
    },
    {
      t: 'tower',
      at: [-0.9,0.2],
      n: 8,
      w: 1.7,
      y: 15.6,
      h: 2.6,
      stages: 1,
      belfry: false,
      faces: [null],
      top: 'cone',
      topH: 3.6,
      topColor: 'a0503e',
      finial: 'ball',
      finialH: 1
    },
    {
      t: 'front',
      mass: 1,
      edge: 0,
      w: 6.6,
      h: 6.4,
      y: 13.6,
      out: 0.7,
      thick: 0.7,
      trim: 'b55a41',
      shape: [[0,1],[0.16,0.98],[0.3,0.92],[0.34,0.84],[0.36,0.7],[0.5,0.56],[0.68,0.4],[0.74,0.18],[1,0.1],[1,0]],
      holes: [{"x":0,"y":0.7,"w":3,"h":2.6}]
    },
    { t: 'balustrade', mass: 1, edge: 0, edges: [0], kind: 'stone', y: 4.95, d: 0.3 },
    { t: 'relief', mass: 2, edge: 0, x: 0.1499999999999999, w: 0.26, y: 0.3, h: 8.6, d: 0.16, color: '8f3a2a' },
    { t: 'relief', mass: 2, edge: 0, x: 1.5599999999999998, w: 0.26, y: 0.3, h: 8.6, d: 0.16, color: '8f3a2a' },
    { t: 'relief', mass: 2, edge: 0, x: 3.04, w: 0.26, y: 0.3, h: 8.6, d: 0.16, color: '8f3a2a' },
    { t: 'relief', mass: 2, edge: 0, x: 4.449999999999999, w: 0.26, y: 0.3, h: 8.6, d: 0.16, color: '8f3a2a' },
    {
      t: 'window',
      near: 1,
      mass: 2,
      edge: 0,
      x: 0.85,
      y: 0.65,
      w: 0.9,
      h: 3,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 2,
      edge: 0,
      x: 0.85,
      y: 5.1,
      w: 0.9,
      h: 3,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 2,
      edge: 0,
      x: 2.3,
      y: 0.65,
      w: 0.9,
      h: 3,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 2,
      edge: 0,
      x: 2.3,
      y: 5.1,
      w: 0.9,
      h: 3,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 2,
      edge: 0,
      x: 3.75,
      y: 0.65,
      w: 0.9,
      h: 3,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 2,
      edge: 0,
      x: 3.75,
      y: 5.1,
      w: 0.9,
      h: 3,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 0.85,
      y: 5.6,
      w: 0.9,
      h: 2.9,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 0.85,
      y: 9.95,
      w: 0.9,
      h: 2.9,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 2.25,
      y: 5.6,
      w: 0.9,
      h: 2.9,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 2.25,
      y: 9.95,
      w: 0.9,
      h: 2.9,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 8.55,
      y: 5.6,
      w: 0.9,
      h: 2.9,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 8.55,
      y: 9.95,
      w: 0.9,
      h: 2.9,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 9.95,
      y: 5.6,
      w: 0.9,
      h: 2.9,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    {
      t: 'window',
      near: 1,
      mass: 1,
      edge: 0,
      x: 9.95,
      y: 9.95,
      w: 0.9,
      h: 2.9,
      head: 'round',
      lights: [1,3],
      surround: 'arch',
      frame: 'e6e0d2'
    },
    { t: 'dormers', mass: 1, edge: 0, us: [0.88], n: 1, w: 1.1, h: 1.3, roof: 'hip', in: 1.4 },
    {
      t: 'boxes',
      at: [[15,0,-3.3,0.5,19,5.4],[15,19,-3.3,1,3,2.4],[4.5,13,-2.4,0.9,7,1.7]],
      slot: 'wall',
      color: 'a8452f'
    },
    { t: 'relief', mass: 0, edge: 0, w: 10.2, y: 3.75, h: 0.95, d: 0.24, slot: 'wall2', color: 'd9dadb' },
    { t: 'relief', mass: 1, edge: 0, w: 10.6, y: 3.75, h: 0.95, d: 0.24, slot: 'wall2', color: 'eceae6' },
    { t: 'relief', mass: 0, edge: 0, w: 10.3, y: 4.75, h: 0.4, d: 0.36, color: '8f3a2a' },
    { t: 'relief', mass: 1, edge: 0, w: 10.7, y: 4.75, h: 0.4, d: 0.36, color: '8f3a2a' },
    {
      t: 'bay',
      mass: 4,
      edge: 0,
      w: 2.9,
      depth: 1,
      y: 4.2,
      h: 3.1,
      shape: 'cant',
      color: 'f0efea',
      trim: 'f0efea',
      roof: 'hip',
      roofColor: '6d6f70'
    },
    {
      t: 'chimneys',
      at: [[-9,-3,17,1.6,0.8],[22,-3,16,1.6,0.8],[34,-3,17,1.6,0.8],[60,-3,17.4,1.6,0.8],[77,-3,16.4,1.6,0.8]],
      color: '9a5a45'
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

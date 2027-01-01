// Gifu Castle: Gifu Castle: the keep on the top of Mount Kinka, rebuilt in concrete in 1956 on a sloping stone base. A white lower block with a band of black boards, a second white storey under a broad hip-and-gable roof with a large triangular gable, and a small lookout tower with a gallery on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gifu_castle',
  title: 'Gifu Castle',
  anchor: [136.7820518,35.43391736],
  heading: 23.62937773,
  description: 'Gifu Castle: the keep on the top of Mount Kinka, rebuilt in concrete in 1956 on a sloping stone base. A white lower block with a band of black boards, a second white storey under a broad hip-and-gable roof with a large triangular gable, and a small lookout tower with a gallery on top.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.9,
    z: -12.6,
    step: 6,
    nx: 7,
    h: [-7.8,-6.1,-5.2,-4.7,-4.7,-5.8,-7.5,-4.8,-3.1,-2.1,-1.9,-2.7,-4.3,-6,-1.8,-0.3,0.2,-0.6,-1.7,-3.1,-4.7,0,0.7,1.4,0.8,-0.4,-2,-3.8,1.2,1.9,2.5,2.3,0.3,-1.6,-3.4,2.1,2.7,2.5,2.1,0.4,-1.3,-3]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'f1efe8',
    wall2: '2f3236',
    trim: 'e4e1d8',
    roof: '4d5258',
    base: 'b29b7c',
    glass: '4a504f',
    door: '3a2f28',
    gold: 'd3a94e'
  },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.05,0,16.9,12.4,0] },
      y: 4.4,
      h: 2.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      grow: 0.12,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.05,0,16.9,12.4,0] },
      y: 4.4,
      h: 4.5,
      floors: [2.55,1.95],
      face: {
        bay: 99,
        n: 3,
        w: 2.3,
        h: 0.62,
        sillAt: 0.2,
        lights: [7,1],
        surround: 'flat',
        frame: 'f1efe8',
        trim: 'dedbd0',
        glass: '59605f',
        sill: false,
        rows: { "0": null }
      },
      faces: {
        "1": {
          bay: 99,
          n: 2,
          w: 2.1,
          h: 0.62,
          sillAt: 0.2,
          lights: [7,1],
          surround: 'flat',
          frame: 'f1efe8',
          trim: 'dedbd0',
          glass: '59605f',
          sill: false,
          rows: { "0": null }
        },
        "3": {
          bay: 99,
          n: 2,
          w: 2.1,
          h: 0.62,
          sillAt: 0.2,
          lights: [7,1],
          surround: 'flat',
          frame: 'f1efe8',
          trim: 'dedbd0',
          glass: '59605f',
          sill: false,
          rows: { "0": null }
        }
      },
      cornice: 'none',
      roof: { type: 'flared', top: 1.15, over: 1.5, lift: 0.45, trim: 'e9e6dd' }
    },
    {
      of: { rect: [-0.05,0,15.1,10.6,0] },
      y: 9.6,
      h: 3,
      floors: 1,
      face: {
        bay: 99,
        n: 3,
        w: 2.2,
        h: 0.46,
        sillAt: 0.2,
        lights: [7,1],
        surround: 'flat',
        frame: 'f1efe8',
        trim: 'dedbd0',
        glass: '59605f',
        sill: false
      },
      faces: {
        "1": {
          bay: 99,
          n: 2,
          w: 2,
          h: 0.46,
          sillAt: 0.2,
          lights: [7,1],
          surround: 'flat',
          frame: 'f1efe8',
          trim: 'dedbd0',
          glass: '59605f',
          sill: false
        },
        "3": {
          bay: 99,
          n: 2,
          w: 2,
          h: 0.46,
          sillAt: 0.2,
          lights: [7,1],
          surround: 'flat',
          frame: 'f1efe8',
          trim: 'dedbd0',
          glass: '59605f',
          sill: false
        }
      },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5.4, over: 1.7, lift: 0.6, gablet: 0.5, trim: 'e9e6dd', gableColor: 'f1efe8' }
    },
    {
      of: { rect: [-0.05,0,6.9,5,0] },
      y: 13.4,
      h: 2.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.05,0,8.7,6.7,0] },
      y: 16.1,
      h: 0.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.05,0,6.7,4.8,0] },
      y: 16.4,
      h: 2.7,
      floors: 1,
      face: { bay: 1.4, w: 1, h: 0.62, sillAt: 0.16, lights: [2,2], surround: 'flat', frame: 'f1efe8', trim: 'dedbd0' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.3, over: 1.5, lift: 0.5, gablet: 0.5, trim: 'e9e6dd', gableColor: 'f1efe8' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-0.05,0,20.9,16.4,0] }, h: 4.4, inset: 1.95, slot: 'base', top: 'a08c70' },
    {
      t: 'dormers',
      mass: 2,
      edges: [0,2],
      n: 1,
      w: 7,
      h: 0.12,
      in: 0.5,
      rise: 3.1,
      roof: 'gable',
      face: 'blank',
      over: 0.5
    },
    { t: 'balustrade', mass: 4, edges: 'all', y: 0.4, d: -0.12, kind: 2, color: 'eceae2' },
    {
      near: 2,
      t: 'turned',
      at: [-2.55,0],
      n: 6,
      slot: 'trim',
      color: 'd9d5c8',
      layers: [[21.1,0.24],[21.6,0.2],[22,0.1],[22.3,0.24],[22.42,0.02]]
    },
    {
      near: 2,
      t: 'turned',
      at: [2.45,0],
      n: 6,
      slot: 'trim',
      color: 'd9d5c8',
      layers: [[21.1,0.24],[21.6,0.2],[22,0.1],[22.3,0.24],[22.42,0.02]]
    },
    { t: 'door', mass: 1, edge: 1, y: 0.02, w: 1.7, h: 2.2, color: '3a2f28' },
    {
      t: 'boxes',
      slot: 'base',
      color: 'a8957a',
      at: [[8.9,0,0,0.64,4.3,2.6,0],[9.52,0,0,0.64,3.82,2.6,0],[10.14,0,0,0.64,3.34,2.6,0],[10.76,0,0,0.64,2.86,2.6,0],[11.38,0,0,0.64,2.38,2.6,0],[12,0,0,0.64,1.9,2.6,0],[12.620000000000001,0,0,0.64,1.42,2.6,0],[13.24,0,0,0.64,0.94,2.6,0],[13.86,0,0,0.64,0.45999999999999996,2.6,0]]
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

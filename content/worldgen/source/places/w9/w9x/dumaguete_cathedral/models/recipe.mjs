// Dumaguete Cathedral: Dumaguete Cathedral: a long church with a cream baroque front of paired columns, a round window and a pediment with side scrolls, and beside it the old round-staged bell tower of dark coral stone on a flared base.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dumaguete_cathedral',
  title: 'Dumaguete Cathedral',
  anchor: [123.30705341,9.30537877],
  heading: 83.99099404,
  description: 'Dumaguete Cathedral: a long church with a cream baroque front of paired columns, a round window and a pediment with side scrolls, and beside it the old round-staged bell tower of dark coral stone on a flared base.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[8.37,40.15],[8.76,28.04],[15.24,28.43],[16.04,9.55],[9.26,9.14],[11.1,-39.26],[-5.72,-39.85],[-7.92,9.1],[-15.6,8.89],[-16.4,27.77],[-8.72,27.98],[-9.08,39.8]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c4b49a', trim: 'd9cfba', roof: '96604a', base: '847c70', glass: '3a4048', door: '4a3022' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.55, sillAt: 0.22, frame: 'd8cdb8', surround: 'arch', trim: 'c4b49a' },
      faces: { "5": 'blank' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [2.7,-39.6,17.4,2.2,0] },
      h: 12.4,
      floors: [6.4,6],
      face: {
        style: 'arched',
        bay: 5.4,
        w: 1.6,
        h: 0.55,
        sillAt: 0.22,
        frame: 'd8cdb8',
        surround: 'arch',
        trim: 'c4b49a',
        rows: { "0": 'blank' }
      },
      faces: { "0": 'blank' },
      cornice: 'classical',
      courses: [1],
      roof: { type: 'flat' }
    },
    {
      of: { rect: [2.7,-39.6,10.4,2,0] },
      y: 12.4,
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.25, gableColor: 'c4b49a', verge: 'coped' }
    },
    {
      of: { circle: [54.5,-59.6,4.4,8,22.5] },
      h: 12,
      floors: 2,
      color: '847c70',
      face: { style: 'arched', bay: 4, w: 0.8, h: 1.3, frame: '6e675c', n: 1, rows: { "0": 'blank' } },
      base: false,
      cornice: 'band',
      corniceColor: '6e675c',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [54.5,-59.6,3.5,8,22.5] },
      y: 12,
      h: 6,
      floors: 1,
      color: '847c70',
      face: { style: 'arched', bay: 3, w: 1.1, h: 2.4, frame: '6e675c', n: 1, glass: '14100c' },
      base: false,
      cornice: 'band',
      corniceColor: '6e675c',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [54.5,-59.6,2.6,8,22.5] },
      y: 18,
      h: 4.2,
      floors: 1,
      color: 'c0b39c',
      face: { style: 'arched', bay: 2, w: 0.85, h: 2.2, frame: 'c4b49a', n: 1, glass: '14100c' },
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 2, over: 0.2, color: '8a5c4a' }
    }
  ],
  parts: [
    { t: 'column', at: [-5.3999999999999995,-41.1], h: 6, r: 0.36, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [-5.3999999999999995,-41.1], y: 6.4, h: 5.4, r: 0.3, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [-4.2,-41.1], h: 6, r: 0.36, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [-4.2,-41.1], y: 6.4, h: 5.4, r: 0.3, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [-0.8999999999999999,-41.1], h: 6, r: 0.36, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [-0.8999999999999999,-41.1], y: 6.4, h: 5.4, r: 0.3, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [0.30000000000000027,-41.1], h: 6, r: 0.36, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [0.30000000000000027,-41.1], y: 6.4, h: 5.4, r: 0.3, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [5.1,-41.1], h: 6, r: 0.36, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [5.1,-41.1], y: 6.4, h: 5.4, r: 0.3, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [6.300000000000001,-41.1], h: 6, r: 0.36, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [6.300000000000001,-41.1], y: 6.4, h: 5.4, r: 0.3, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [9.600000000000001,-41.1], h: 6, r: 0.36, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [9.600000000000001,-41.1], y: 6.4, h: 5.4, r: 0.3, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [10.8,-41.1], h: 6, r: 0.36, order: 'corinthian', color: 'd9cfba' },
    { t: 'column', at: [10.8,-41.1], y: 6.4, h: 5.4, r: 0.3, order: 'corinthian', color: 'd9cfba' },
    { t: 'box', at: [-2.5,0.4,-40.76], size: [2,5.6,0.1], color: 'a06e5c' },
    { t: 'box', at: [7.9,0.4,-40.76], size: [2,5.6,0.1], color: 'a06e5c' },
    { t: 'box', at: [-2.5,6.6,-40.76], size: [2,4.8,0.1], color: 'a06e5c' },
    { t: 'box', at: [7.9,6.6,-40.76], size: [2,4.8,0.1], color: 'a06e5c' },
    { t: 'box', at: [2.7,6.02,-41], size: [17.9,0.5,0.9], color: 'd9cfba' },
    { t: 'door', mass: 1, edge: 2, w: 3.4, h: 5, head: 'round', surround: 'arch', steps: 3 },
    { t: 'door', mass: 1, edge: 2, u: 0.19, w: 1.6, h: 3, head: 'round', surround: 'arch' },
    { t: 'door', mass: 1, edge: 2, u: 0.81, w: 1.6, h: 3, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 1, edge: 2, y: 9.2, r: 1.7, petals: 8 },
    {
      t: 'rods',
      lines: [
        [[-5.6000000000000005,12.6,-39.9],[-4.5,13.6,-39.9],0.35],
        [[-4.5,13.6,-39.9],[-3.2,14.3,-39.9],0.3],
        [[-3.2,14.3,-39.9],[-2.5,16.4,-39.9],0.28]
      ],
      color: 'd9cfba'
    },
    {
      t: 'rods',
      lines: [
        [[11,12.6,-39.9],[9.9,13.6,-39.9],0.35],
        [[9.9,13.6,-39.9],[8.600000000000001,14.3,-39.9],0.3],
        [[8.600000000000001,14.3,-39.9],[7.9,16.4,-39.9],0.28]
      ],
      color: 'd9cfba'
    },
    {
      t: 'statue',
      at: [-5.499999999999999,-39.9],
      y: 12.4,
      h: 1.9,
      deg: 180,
      pedestal: [0.9,1],
      wear: 'robe',
      color: 'b9b4aa'
    },
    {
      t: 'statue',
      at: [10.899999999999999,-39.9],
      y: 12.4,
      h: 1.9,
      deg: 180,
      pedestal: [0.9,1],
      wear: 'robe',
      color: 'b9b4aa'
    },
    { t: 'finial', at: [2.7,-39.6], y: 19, kind: 'cross', h: 1.8 },
    { t: 'turned', at: [54.5,-59.6], layers: [[0,7.6],[2,6.4],[6.5,4.7],[7,4.4]], color: '847c70', n: 8 },
    { t: 'box', at: [47.6,0,-59.6], size: [1,3.2,2.6], color: '5d584e' },
    {
      t: 'statue',
      at: [46.8,-59.6],
      h: 1.7,
      deg: 90,
      pedestal: [1,0.7],
      wear: 'robe',
      hat: 'veil',
      arms: 'pray',
      color: 'e8e6de'
    },
    { t: 'finial', at: [54.5,-59.6], y: 24.2, kind: 'cross' }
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

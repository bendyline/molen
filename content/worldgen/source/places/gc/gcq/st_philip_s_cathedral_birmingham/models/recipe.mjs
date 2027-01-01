// St Philip's Cathedral, Birmingham: St Philip's Cathedral in Birmingham: an English Baroque church of buff stone with tall round-headed windows between pilasters, a balustrade set with urns, and a west tower carrying a clock stage, a ribbed lead dome and an open lantern with a ball and cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_philip_s_cathedral_birmingham',
  title: 'St Philip\'s Cathedral, Birmingham',
  anchor: [-1.8988952,52.481191],
  heading: 80,
  description: 'St Philip\'s Cathedral in Birmingham: an English Baroque church of buff stone with tall round-headed windows between pilasters, a balustrade set with urns, and a west tower carrying a clock stage, a ribbed lead dome and an open lantern with a ball and cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c4ac84', trim: 'd2bd97', roof: '8d949c', base: 'a58f6c', glass: '30363e', door: '46342a' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.6,3.6,21.4,35.4,0] },
      h: 13,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2.2,
        h: 0.68,
        sillAt: 0.16,
        surround: 'arch',
        trim: 'd2bd97',
        frame: '6c665a',
        lights: [4,7]
      },
      base: { h: 1.4, out: 0.25 },
      pilasters: { bay: 4.4, w: 0.8, d: 0.3, color: 'd2bd97' },
      cornice: 'classical',
      corniceColor: 'd2bd97',
      roof: { type: 'flat', parapet: 0.4, color: '8d949c' }
    },
    {
      of: { rect: [0.6,3.6,12,34,0] },
      y: 13,
      h: 0.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.3, gableColor: 'c4ac84' }
    },
    {
      of: { rect: [0.6,-19,10.6,10,0] },
      y: 0.02,
      h: 12.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4,
        w: 2,
        h: 0.68,
        sillAt: 0.16,
        surround: 'arch',
        trim: 'd2bd97',
        frame: '6c665a',
        lights: [4,7]
      },
      base: { h: 1.4, out: 0.2 },
      cornice: 'classical',
      corniceColor: 'd2bd97',
      roof: { type: 'flat', parapet: 0.5, color: '8d949c' }
    },
    {
      of: { rect: [0.7,18,9.6,9.6,0] },
      y: 0.03,
      h: 24,
      floors: [13,11],
      face: 'blank',
      quoins: 'd2bd97',
      courses: true,
      cornice: 'classical',
      corniceColor: 'd2bd97',
      roof: { type: 'flat' }
    },
    {
      of: { apse: [0.7,22.4,4.4,90,8,0.3] },
      y: 0.04,
      h: 13,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.6,
        h: 0.68,
        sillAt: 0.16,
        surround: 'arch',
        trim: 'd2bd97',
        frame: '6c665a',
        lights: [4,7]
      },
      base: { h: 1.4, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, color: '8d949c' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 13.5, h: 1.3, kind: 'stone' },
    {
      t: 'turned',
      at: [-10,-13.8],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-10,-7],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-10,0],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-10,7],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-10,14],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-10,21],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [11.2,-13.8],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [11.2,-7],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [11.2,0],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [11.2,7],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [11.2,14],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [11.2,21],
      layers: [[14.8,0.22],[15.100000000000001,0.16],[15.350000000000001,0.42],[15.75,0.22],[16.150000000000002,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    { t: 'window', mass: 3, edge: 0, y: 16, w: 2.4, h: 5.8, head: 'round', surround: 'arch', trim: 'd2bd97' },
    { t: 'window', mass: 3, edge: 1, y: 16, w: 2.4, h: 5.8, head: 'round', surround: 'arch', trim: 'd2bd97' },
    { t: 'window', mass: 3, edge: 2, y: 16, w: 2.4, h: 5.8, head: 'round', surround: 'arch', trim: 'd2bd97' },
    { t: 'window', mass: 3, edge: 3, y: 16, w: 2.4, h: 5.8, head: 'round', surround: 'arch', trim: 'd2bd97' },
    { t: 'balustrade', mass: 3, edges: 'all', y: 24.3, h: 1.2, kind: 'stone' },
    {
      t: 'turned',
      at: [-3.7,13.6],
      layers: [[25.4,0.22],[25.7,0.16],[25.95,0.42],[26.349999999999998,0.22],[26.75,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.7,22.4],
      layers: [[25.4,0.22],[25.7,0.16],[25.95,0.42],[26.349999999999998,0.22],[26.75,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [5.1000000000000005,13.6],
      layers: [[25.4,0.22],[25.7,0.16],[25.95,0.42],[26.349999999999998,0.22],[26.75,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [5.1000000000000005,22.4],
      layers: [[25.4,0.22],[25.7,0.16],[25.95,0.42],[26.349999999999998,0.22],[26.75,0.05]],
      color: 'd2bd97',
      n: 6,
      near: 1
    },
    { t: 'turned', at: [0.7,18], layers: [[24,4.1],[30.6,4],[31,4.5],[31.6,3.9]], color: 'c4ac84', n: 8 },
    { t: 'clock', at: [0.7,22], deg: 0, y: 27.6, r: 1.25 },
    { t: 'clock', at: [-3.3,18], deg: 90, y: 27.6, r: 1.25 },
    { t: 'clock', at: [0.6999999999999995,14], deg: 180, y: 27.6, r: 1.25 },
    { t: 'clock', at: [4.7,18], deg: 270, y: 27.6, r: 1.25 },
    {
      t: 'turned',
      at: [0.7,18],
      layers: [[31.4,3.9],[33.4,3.85],[35.6,3.4],[37.4,2.5],[38.6,1.6],[39,1.7]],
      color: '8d949c',
      n: 16
    },
    { t: 'turned', at: [0.7,18], layers: [[38.8,0.9],[41.8,0.9]], color: '3c4046', n: 8 },
    { t: 'turned', at: [2.05,18], layers: [[38.8,0.17],[41.8,0.15]], color: 'd2bd97', n: 4, near: 1 },
    {
      t: 'turned',
      at: [1.6545941546018392,18.95459415460184],
      layers: [[38.8,0.17],[41.8,0.15]],
      color: 'd2bd97',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [0.7000000000000001,19.35], layers: [[38.8,0.17],[41.8,0.15]], color: 'd2bd97', n: 4, near: 1 },
    {
      t: 'turned',
      at: [-0.2545941546018392,18.95459415460184],
      layers: [[38.8,0.17],[41.8,0.15]],
      color: 'd2bd97',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [-0.6500000000000001,18], layers: [[38.8,0.17],[41.8,0.15]], color: 'd2bd97', n: 4, near: 1 },
    {
      t: 'turned',
      at: [-0.25459415460183943,17.04540584539816],
      layers: [[38.8,0.17],[41.8,0.15]],
      color: 'd2bd97',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [0.6999999999999997,16.65], layers: [[38.8,0.17],[41.8,0.15]], color: 'd2bd97', n: 4, near: 1 },
    {
      t: 'turned',
      at: [1.6545941546018388,17.04540584539816],
      layers: [[38.8,0.17],[41.8,0.15]],
      color: 'd2bd97',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [0.7,18],
      layers: [[41.6,1.7],[42.1,1.6],[43.4,0.9],[44.2,0.25],[45.2,0.18]],
      color: '8d949c',
      n: 8
    },
    { t: 'turned', at: [0.7,18], layers: [[45,0.15],[45.5,0.5],[46,0.1]], color: 'b59a4a', n: 8 },
    { t: 'finial', at: [0.7,18], y: 45.9, kind: 'cross', h: 1.8, color: 'b59a4a' },
    { t: 'door', mass: 4, edge: 6, w: 2, h: 3.4, head: 'round' },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      y: 3,
      w: 3.4,
      h: 7.6,
      head: 'round',
      lights: [4,6],
      surround: 'arch',
      trim: 'd2bd97'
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

// Palazzo della Ragione, Padua: The Palazzo della Ragione in Padua: a long medieval hall under an immense keel-shaped lead roof, with two tiers of open arcades along both long sides, broad arches below and close-set slender arches above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palazzo_della_ragione_padua',
  title: 'Palazzo della Ragione, Padua',
  anchor: [11.87523134,45.40726096],
  heading: -4.08561678,
  description: 'The Palazzo della Ragione in Padua: a long medieval hall under an immense keel-shaped lead roof, with two tiers of open arcades along both long sides, broad arches below and close-set slender arches above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c59a78', trim: 'd9ccb0', roof: '8b9298', base: 'b7a688', glass: '3a3634', door: '4a3424' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [1,-0.5,78,27,0] },
      h: 24,
      floors: [8,8,8],
      face: { style: 'arched', bay: 6.5, w: 1.5, h: 0.4, rows: { "0": 'blank', "1": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'barrel', rise: 13.5, dir: 0, color: '8b9298', gableColor: 'c59a78' }
    },
    {
      of: { rect: [0,16.6,76,7.4,0] },
      h: 8,
      floors: 1,
      color: '8d7460',
      face: { style: 'arched', bay: 6, w: 1.6, h: 0.5 },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,16.200000000000003,75.6,6.6000000000000005,0] },
      y: 8,
      h: 7.6,
      floors: 1,
      color: 'b98a6e',
      face: { style: 'arched', bay: 4, w: 1.4, h: 0.6 },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 90, pitch: 14, color: '9a6a52' }
    },
    {
      of: { rect: [0,-17.6,76,7.4,0] },
      h: 8,
      floors: 1,
      color: '8d7460',
      face: { style: 'arched', bay: 6, w: 1.6, h: 0.5 },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-17.200000000000003,75.6,6.6000000000000005,0] },
      y: 8,
      h: 7.6,
      floors: 1,
      color: 'b98a6e',
      face: { style: 'arched', bay: 4, w: 1.4, h: 0.6 },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 270, pitch: 14, color: '9a6a52' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 0,
      depth: 3.4,
      h: 7.4,
      bay: 6,
      w: 5,
      thick: 0.6,
      head: 'round',
      color: 'd9ccb0',
      roofColor: 'b9a890'
    },
    {
      t: 'arcade',
      mass: 2,
      edge: 0,
      depth: 3.4,
      h: 6.4,
      bay: 3.1,
      w: 2.4,
      thick: 0.45,
      head: 'round',
      color: 'd9ccb0',
      roofColor: '9a6a52'
    },
    { t: 'balustrade', mass: 2, edge: 0, y: 0.2, d: 2.9 },
    {
      t: 'arcade',
      mass: 3,
      edge: 2,
      depth: 3.4,
      h: 7.4,
      bay: 6,
      w: 5,
      thick: 0.6,
      head: 'round',
      color: 'd9ccb0',
      roofColor: 'b9a890'
    },
    {
      t: 'arcade',
      mass: 4,
      edge: 2,
      depth: 3.4,
      h: 6.4,
      bay: 3.1,
      w: 2.4,
      thick: 0.45,
      head: 'round',
      color: 'd9ccb0',
      roofColor: '9a6a52'
    },
    { t: 'balustrade', mass: 4, edge: 2, y: 0.2, d: 2.9 },
    {
      t: 'boxes',
      near: 1,
      at: [[-37,24.2,13.2,0.7,1.5,0.7,0],[-37,24.2,-14.2,0.7,1.5,0.7,0],[-34.6,24.2,13.2,0.7,1.5,0.7,0],[-34.6,24.2,-14.2,0.7,1.5,0.7,0],[-32.2,24.2,13.2,0.7,1.5,0.7,0],[-32.2,24.2,-14.2,0.7,1.5,0.7,0],[-29.800000000000004,24.2,13.2,0.7,1.5,0.7,0],[-29.800000000000004,24.2,-14.2,0.7,1.5,0.7,0],[-27.400000000000006,24.2,13.2,0.7,1.5,0.7,0],[-27.400000000000006,24.2,-14.2,0.7,1.5,0.7,0],[-25.000000000000007,24.2,13.2,0.7,1.5,0.7,0],[-25.000000000000007,24.2,-14.2,0.7,1.5,0.7,0],[-22.60000000000001,24.2,13.2,0.7,1.5,0.7,0],[-22.60000000000001,24.2,-14.2,0.7,1.5,0.7,0],[-20.20000000000001,24.2,13.2,0.7,1.5,0.7,0],[-20.20000000000001,24.2,-14.2,0.7,1.5,0.7,0],[-17.80000000000001,24.2,13.2,0.7,1.5,0.7,0],[-17.80000000000001,24.2,-14.2,0.7,1.5,0.7,0],[-15.400000000000011,24.2,13.2,0.7,1.5,0.7,0],[-15.400000000000011,24.2,-14.2,0.7,1.5,0.7,0],[-13.00000000000001,24.2,13.2,0.7,1.5,0.7,0],[-13.00000000000001,24.2,-14.2,0.7,1.5,0.7,0],[-10.60000000000001,24.2,13.2,0.7,1.5,0.7,0],[-10.60000000000001,24.2,-14.2,0.7,1.5,0.7,0],[-8.20000000000001,24.2,13.2,0.7,1.5,0.7,0],[-8.20000000000001,24.2,-14.2,0.7,1.5,0.7,0],[-5.80000000000001,24.2,13.2,0.7,1.5,0.7,0],[-5.80000000000001,24.2,-14.2,0.7,1.5,0.7,0],[-3.4000000000000097,24.2,13.2,0.7,1.5,0.7,0],[-3.4000000000000097,24.2,-14.2,0.7,1.5,0.7,0],[-1.0000000000000098,24.2,13.2,0.7,1.5,0.7,0],[-1.0000000000000098,24.2,-14.2,0.7,1.5,0.7,0],[1.3999999999999901,24.2,13.2,0.7,1.5,0.7,0],[1.3999999999999901,24.2,-14.2,0.7,1.5,0.7,0],[3.79999999999999,24.2,13.2,0.7,1.5,0.7,0],[3.79999999999999,24.2,-14.2,0.7,1.5,0.7,0],[6.19999999999999,24.2,13.2,0.7,1.5,0.7,0],[6.19999999999999,24.2,-14.2,0.7,1.5,0.7,0],[8.59999999999999,24.2,13.2,0.7,1.5,0.7,0],[8.59999999999999,24.2,-14.2,0.7,1.5,0.7,0],[10.999999999999991,24.2,13.2,0.7,1.5,0.7,0],[10.999999999999991,24.2,-14.2,0.7,1.5,0.7,0],[13.399999999999991,24.2,13.2,0.7,1.5,0.7,0],[13.399999999999991,24.2,-14.2,0.7,1.5,0.7,0],[15.799999999999992,24.2,13.2,0.7,1.5,0.7,0],[15.799999999999992,24.2,-14.2,0.7,1.5,0.7,0],[18.199999999999992,24.2,13.2,0.7,1.5,0.7,0],[18.199999999999992,24.2,-14.2,0.7,1.5,0.7,0],[20.59999999999999,24.2,13.2,0.7,1.5,0.7,0],[20.59999999999999,24.2,-14.2,0.7,1.5,0.7,0],[22.99999999999999,24.2,13.2,0.7,1.5,0.7,0],[22.99999999999999,24.2,-14.2,0.7,1.5,0.7,0],[25.399999999999988,24.2,13.2,0.7,1.5,0.7,0],[25.399999999999988,24.2,-14.2,0.7,1.5,0.7,0],[27.799999999999986,24.2,13.2,0.7,1.5,0.7,0],[27.799999999999986,24.2,-14.2,0.7,1.5,0.7,0],[30.199999999999985,24.2,13.2,0.7,1.5,0.7,0],[30.199999999999985,24.2,-14.2,0.7,1.5,0.7,0],[32.59999999999999,24.2,13.2,0.7,1.5,0.7,0],[32.59999999999999,24.2,-14.2,0.7,1.5,0.7,0],[34.999999999999986,24.2,13.2,0.7,1.5,0.7,0],[34.999999999999986,24.2,-14.2,0.7,1.5,0.7,0],[37.399999999999984,24.2,13.2,0.7,1.5,0.7,0],[37.399999999999984,24.2,-14.2,0.7,1.5,0.7,0]],
      slot: 'trim',
      color: 'd9ccb0'
    },
    {
      t: 'boxes',
      near: 1,
      at: [[-30,30.6,8.7,2,2.2,2.2,0],[-30,30.6,-9.7,2,2.2,2.2,0],[-19.7,30.6,8.7,2,2.2,2.2,0],[-19.7,30.6,-9.7,2,2.2,2.2,0],[-9.399999999999999,30.6,8.7,2,2.2,2.2,0],[-9.399999999999999,30.6,-9.7,2,2.2,2.2,0],[0.9000000000000021,30.6,8.7,2,2.2,2.2,0],[0.9000000000000021,30.6,-9.7,2,2.2,2.2,0],[11.200000000000003,30.6,8.7,2,2.2,2.2,0],[11.200000000000003,30.6,-9.7,2,2.2,2.2,0],[21.500000000000004,30.6,8.7,2,2.2,2.2,0],[21.500000000000004,30.6,-9.7,2,2.2,2.2,0],[31.800000000000004,30.6,8.7,2,2.2,2.2,0],[31.800000000000004,30.6,-9.7,2,2.2,2.2,0]],
      slot: 'roof',
      color: '767d83'
    },
    { t: 'rose', mass: 0, edge: 1, y: 20, r: 1.8 },
    { t: 'rose', mass: 0, edge: 3, y: 20, r: 1.8 }
  ],
  bury: 1.08
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

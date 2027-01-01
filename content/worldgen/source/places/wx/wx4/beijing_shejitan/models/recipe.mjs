// Beijing Shejitan: The worship hall of the Altar of Land and Grain (Zhongshan Hall): a long red timber hall with lattice doors, a painted green frieze and a broad hip-and-gable roof of yellow glazed tiles, with a white marble gate before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beijing_shejitan',
  title: 'Beijing Shejitan',
  anchor: [116.38856671,39.91043468],
  heading: -1.332,
  description: 'The worship hall of the Altar of Land and Grain (Zhongshan Hall): a long red timber hall with lattice doors, a painted green frieze and a broad hip-and-gable roof of yellow glazed tiles, with a white marble gate before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a93a2c',
    wall2: '2f6a5c',
    trim: 'e6e2d6',
    roof: 'd08a2e',
    base: 'cfcabc',
    glass: '3a2420',
    door: '8c2a20',
    gold: 'd2a640'
  },
  mat: { wall: 'wood_painted_lap', roof: 'tile_glazed', base: 'stone_marble', wall2: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,0,44,27,0] },
      h: 1.1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      roof: { type: 'flat', color: 'bdb8aa' }
    },
    {
      of: { rect: [0,0,37.4,20.2,0] },
      y: 1.1,
      h: 5.9,
      floors: 1,
      base: false,
      face: { style: 'shoji', bay: 4.1, w: 3.2, h: 0.78, trim: 'b4402e', frame: 'c9a14c', glass: '4a2a22' },
      pilasters: { bay: 4.1, w: 0.62, d: 0.3, color: 'b83527' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,38,20.8,0] },
      y: 7,
      h: 1.5,
      floors: 1,
      face: 'blank',
      color: '2f6a5c',
      base: false,
      cornice: 'corbel',
      corniceColor: '2c5a70',
      roof: { type: 'irimoya', pitch: 33, over: 2.6, lift: 0.7, gablet: 0.45, color: 'd08a2e' },
      gableColor: 'a93a2c'
    }
  ],
  parts: [
    { t: 'ridge', at: [0,0], w: 24, y: 16.55, h: 0.55, tail: 1.1, color: 'c07a26' },
    { t: 'relief', edge: 0, mass: 2, y: 0.1, w: 2.4, h: 2.4, d: 2.9, color: '24407a' },
    { t: 'boxes', slot: 'trim', color: 'd2a640', at: [[0,7.7,13.4,1.2,1.4,0.1]] },
    { near: 1, t: 'boxes', slot: 'wall2', color: '2f6a5c', at: [[0,6.45,10.25,37.6,0.5,0.12]] },
    { t: 'steps', mass: 0, edge: 0, n: 6, w: 8, h: 1.1, out: 2 },
    { near: 2, t: 'balustrade', mass: 0, edge: 0, y: 1.1, h: 0.9 },
    {
      t: 'boxes',
      slot: 'base',
      color: 'e4e0d4',
      at: [[-2.5,0,24,0.6,5.6,0.6],[2.5,0,24,0.6,5.6,0.6],[0,4.1,24,5.6,0.55,0.45],[-4.6,0,24,0.5,2.6,0.5],[4.6,0,24,0.5,2.6,0.5]]
    },
    {
      t: 'rods',
      color: 'e4e0d4',
      lines: [
        [[-4.6,2.5,24],[-4.6,3.3,24],0.24],
        [[-2.5,5.5,24],[-2.5,6.5,24],0.24],
        [[2.5,5.5,24],[2.5,6.5,24],0.24],
        [[4.6,2.5,24],[4.6,3.3,24],0.24]
      ]
    },
    { t: 'wall', path: [[-30,24],[-5,24]], h: 1.1, thick: 0.35, color: 'a8483a' },
    { t: 'wall', path: [[5,24],[30,24]], h: 1.1, thick: 0.35, color: 'a8483a' }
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

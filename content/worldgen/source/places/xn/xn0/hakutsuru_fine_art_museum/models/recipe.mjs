// Hakutsuru Fine Art Museum: Hakutsuru museum of 1934 in Kobe: a two-storey Japanese hall with sweeping green copper roofs and a central gable, a railed balcony, darker tiled wings and a bronze lantern in the pine garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hakutsuru_fine_art_museum',
  title: 'Hakutsuru Fine Art Museum',
  anchor: [135.25810026,34.73085764],
  heading: -75.964,
  description: 'Hakutsuru museum of 1934 in Kobe: a two-storey Japanese hall with sweeping green copper roofs and a central gable, a railed balcony, darker tiled wings and a bronze lantern in the pine garden.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 18,
  ground: false,
  tone: {
    wall: 'dcd5c2',
    wall2: 'd3ccba',
    trim: 'e8e2d0',
    roof: '76a392',
    roof2: '5f646a',
    base: '8e8678',
    glass: '2c3336',
    door: '3a2e24',
    gold: '9a8a52'
  },
  mat: { wall: 'plaster_lime', roof: 'metal_copper', roof2: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [19.5,4.75,16,21.5,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.6 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [19.5,4.7,13,18.6,0] },
      y: 4.2,
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 2.1, w: 1.4, h: 0.66, sillAt: 0.16 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 33, over: 1.8, lift: 0.7, gablet: 0.45, dir: 90 }
    },
    {
      of: { rect: [-20.5,1.1,15,27.8,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 2.6, w: 1.4 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.2, dir: 90, slot: 'roof2', color: '5f646a' }
    },
    {
      of: { rect: [-0.75,-8.75,24.5,6.5,0] },
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 2.6 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, over: 0.9, slot: 'roof2', color: '5f646a' }
    },
    {
      of: { rect: [26,-10.8,6,9.6,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'slits', bay: 3 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, over: 0.6, color: '76a392' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof2',
      color: '6a7072',
      faces: [
        [[9.6,3.9,-7.9],[29.4,3.9,-7.9],[26,5,-4.6],[13,5,-4.6]],
        [[29.4,3.9,-7.9],[29.4,3.9,17.4],[26,5,14],[26,5,-4.6]],
        [[29.4,3.9,17.4],[9.6,3.9,17.4],[13,5,14],[26,5,14]],
        [[9.6,3.9,17.4],[9.6,3.9,-7.9],[13,5,-4.6],[13,5,14]]
      ]
    },
    {
      t: 'rods',
      color: '3a342c',
      lines: [
        [[11.8,6.2,-5],[11.8,6.2,14.4],0.09],
        [[11.8,5.6,-5],[11.8,5.6,14.4],0.06],
        [[11.8,4.7,-5],[11.8,6.2,-5],0.05],
        [[11.8,4.7,-4.2],[11.8,6.2,-4.2],0.05],
        [[11.8,4.7,-3.4],[11.8,6.2,-3.4],0.05],
        [[11.8,4.7,-2.5999999999999996],[11.8,6.2,-2.5999999999999996],0.05],
        [[11.8,4.7,-1.7999999999999998],[11.8,6.2,-1.7999999999999998],0.05],
        [[11.8,4.7,-1],[11.8,6.2,-1],0.05],
        [[11.8,4.7,-0.1999999999999993],[11.8,6.2,-0.1999999999999993],0.05],
        [[11.8,4.7,0.6000000000000005],[11.8,6.2,0.6000000000000005],0.05],
        [[11.8,4.7,1.4000000000000004],[11.8,6.2,1.4000000000000004],0.05],
        [[11.8,4.7,2.2],[11.8,6.2,2.2],0.05],
        [[11.8,4.7,3],[11.8,6.2,3],0.05],
        [[11.8,4.7,3.8000000000000007],[11.8,6.2,3.8000000000000007],0.05],
        [[11.8,4.7,4.600000000000001],[11.8,6.2,4.600000000000001],0.05],
        [[11.8,4.7,5.4],[11.8,6.2,5.4],0.05],
        [[11.8,4.7,6.200000000000001],[11.8,6.2,6.200000000000001],0.05],
        [[11.8,4.7,7],[11.8,6.2,7],0.05],
        [[11.8,4.7,7.800000000000001],[11.8,6.2,7.800000000000001],0.05],
        [[11.8,4.7,8.600000000000001],[11.8,6.2,8.600000000000001],0.05],
        [[11.8,4.7,9.4],[11.8,6.2,9.4],0.05],
        [[11.8,4.7,10.200000000000001],[11.8,6.2,10.200000000000001],0.05],
        [[11.8,4.7,11],[11.8,6.2,11],0.05],
        [[11.8,4.7,11.8],[11.8,6.2,11.8],0.05],
        [[11.8,4.7,12.600000000000001],[11.8,6.2,12.600000000000001],0.05],
        [[11.8,4.7,13.400000000000002],[11.8,6.2,13.400000000000002],0.05],
        [[11.8,4.7,14.200000000000003],[11.8,6.2,14.200000000000003],0.05]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e8e2d0',
      faces: [[[11.200000000000001,8.2,0.7000000000000002],[11.200000000000001,11,4.7],[11.200000000000001,8.2,8.7]]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '76a392',
      faces: [
        [[10.6,8.3,9.7],[10.6,11.5,4.7],[16,11.5,4.7],[16,8.3,9.7]],
        [[10.6,8.3,-0.2999999999999998],[10.6,11.5,4.7],[16,11.5,4.7],[16,8.3,-0.2999999999999998]]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e8e2d0',
      lines: [[[10.55,8.2,9.7],[10.55,11.45,4.7],0.17],[[10.55,8.2,-0.2999999999999998],[10.55,11.45,4.7],0.17]]
    },
    { t: 'finial', at: [10.9,11.5,4.7], h: 1, kind: 'ball', color: '9a8a52' },
    { t: 'turned', at: [-1,6], n: 6, slot: 'base', layers: [[0,1.3],[0.6,1.1],[0.8,0.35],[2,0.3],[2.2,0.9]] },
    {
      t: 'turned',
      at: [-1,6],
      n: 6,
      slot: 'trim',
      color: '4d5a48',
      layers: [[2.2,0.65],[3.4,0.65],[3.5,1.3],[4.1,0.5],[4.6,0.15],[5,0.02]]
    },
    { t: 'rock', at: [-7,2], w: 3.4, d: 3.4, h: 2.21, shape: 'boulder', rough: 0.1, seed: 10, color: '47603a', near: 1 },
    { t: 'rock', at: [-6,10], w: 4, d: 4, h: 2.6, shape: 'boulder', rough: 0.1, seed: 14, color: '47603a', near: 1 },
    {
      t: 'rock',
      at: [5,11],
      w: 3.6,
      d: 3.6,
      h: 2.3400000000000003,
      shape: 'boulder',
      rough: 0.1,
      seed: 23,
      color: '47603a',
      near: 1
    },
    {
      t: 'rock',
      at: [4,1],
      w: 2.8,
      d: 2.8,
      h: 1.8199999999999998,
      shape: 'boulder',
      rough: 0.1,
      seed: 18,
      color: '47603a',
      near: 1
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

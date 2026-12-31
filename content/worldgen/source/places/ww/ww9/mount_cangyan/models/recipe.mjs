// Mount Cangyan: The Bridge-Tower Hall of Fuqing Temple: a two-storey hall with double eaves of green glazed tiles that stands on a single stone arch across the ravine of Mount Cangyan.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_cangyan',
  title: 'Mount Cangyan',
  anchor: [114.1365189,37.829474],
  heading: -0.095028,
  description: 'The Bridge-Tower Hall of Fuqing Temple: a two-storey hall with double eaves of green glazed tiles that stands on a single stone arch across the ravine of Mount Cangyan.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: {
    wall: 'c9b08c',
    trim: '9c3a2a',
    roof: '3f7a62',
    roof2: 'c79a3a',
    base: 'a89a86',
    glass: '5a3a30',
    door: '7a2d24',
    gold: 'd2a63f'
  },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'tile_glazed', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,0,15,9.9,0] },
      y: 4.5,
      h: 0.5,
      floors: 1,
      slot: 'base',
      color: 'b3a692',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', color: 'b3a692' }
    },
    {
      of: { rect: [0,0,11.4,6.6,0] },
      y: 5,
      h: 3.5,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.75, h: 0.76, glass: '5a3a30', frame: '9c3a2a' },
      pilasters: { bay: 2.28, w: 0.32, d: 0.18, color: '9c3a2a' },
      roof: { type: 'flared', rise: 2, top: 1.35, over: 2.3, lift: 0.55, trim: 'c79a3a' }
    },
    {
      of: { rect: [0,0,9.6,5,0] },
      y: 8.9,
      h: 2.3,
      floors: 1,
      face: { style: 'shoji', bay: 1.9, w: 1.5, h: 0.66, glass: '5a3a30', frame: '9c3a2a' },
      pilasters: { bay: 1.92, w: 0.28, d: 0.16, color: '9c3a2a' },
      roof: {
        type: 'irimoya',
        rise: 3.5,
        over: 1.9,
        lift: 0.75,
        gablet: 0.55,
        trim: 'c79a3a',
        gableColor: '9c3a2a',
        crest: true
      }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0,0],
      w: 15.4,
      h: 10.5,
      thick: 9.6,
      y: -6,
      arches: [{"w":10.4,"h":8.9,"head":"round"}],
      color: 'a89a86',
      slot: 'base',
      trim: 'b3a692',
      cornice: 'simple'
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 2.75,
      depth: 1.35,
      r: 0.16,
      bay: 2.3,
      beam: 0.35,
      color: 'a8382c',
      roof: 0,
      rail: 1,
      extend: true
    },
    { t: 'finial', at: [-2.9,14.6,0], h: 1, kind: 'spire', color: 'c79a3a' },
    { t: 'finial', at: [2.9,14.6,0], h: 1, kind: 'spire', color: 'c79a3a' },
    {
      t: 'rock',
      at: [14.6,0.5],
      w: 14.4,
      d: 25,
      y: -15,
      h: 19.4,
      shape: [[0,1.12],[0.3,1.04],[0.62,0.97],[0.86,0.88],[1,0.66]],
      color: 'a99a84',
      seed: 3,
      rough: 0.14
    },
    {
      t: 'rock',
      at: [20,-8],
      w: 17,
      d: 25,
      y: -15,
      h: 25,
      shape: [[0,1.14],[0.26,1],[0.5,0.84],[0.76,0.6],[1,0.2]],
      color: 'a2927c',
      seed: 8,
      rough: 0.12,
      lean: [1.4,-1]
    }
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

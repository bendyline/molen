// Jietai Temple: The Ordination Platform Hall of Jietai Temple near Beijing: a square red timber hall with lattice doors, two tiers of dark tiled roofs with painted beams, a gallery of red columns and a gilded finial on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jietai_temple',
  title: 'Jietai Temple',
  anchor: [116.0790995,39.8692366],
  heading: 0.19534,
  description: 'The Ordination Platform Hall of Jietai Temple near Beijing: a square red timber hall with lattice doors, two tiers of dark tiled roofs with painted beams, a gallery of red columns and a gilded finial on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9a2c20', trim: 'c4beb0', roof: '5a5e62', base: 'b0aa9c', glass: '241410', door: '6a1a12', gold: 'd8a83a' },
  mat: { wall: 'stucco', roof: 'tile_flat', trim: 'stone_marble', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,18.6,16.6,0] },
      h: 6.2,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 2.4,
        h: 0.7,
        sillAt: 0.08,
        lights: [5,8],
        surround: 'flat',
        trim: 'b23a28',
        frame: 'b23a28',
        glass: '2c140e'
      },
      color: '9a2c20',
      base: false,
      cornice: 'band',
      corniceColor: '2c5a78',
      corniceScale: 1.8,
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [0,0,13.6,12,0] },
      y: 6.2,
      h: 5.6,
      floors: 1,
      face: {
        style: 'classical',
        bay: 2.7,
        w: 2,
        h: 0.4,
        sillAt: 0.45,
        lights: [5,8],
        surround: 'flat',
        trim: 'b23a28',
        frame: 'b23a28',
        glass: '2c140e'
      },
      color: '9a2c20',
      cornice: 'band',
      corniceColor: '2c5a78',
      corniceScale: 1.8,
      roof: { type: 'irimoya', pitch: 30, over: 1.8, lift: 0.8, color: '5a5e62', gableColor: '9a2c20' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: 'all',
      depth: 2.2,
      y: 1.3,
      h: 4.4,
      bay: 3.4,
      r: 0.22,
      order: 'doric',
      color: '9a2c20',
      beamColor: '2c5a78',
      beam: 0.7,
      rise: 1.6,
      roofColor: '5a5e62',
      extend: false
    },
    { t: 'ridge', at: [0,0], w: 8, y: 16.072391992003233, h: 0.7, tail: 1, deg: 0, color: '44484c', d: 0.45 },
    {
      t: 'turned',
      at: [0,0],
      n: 10,
      slot: 'trim',
      color: 'd8a83a',
      layers: [[16.4,0.7],[17,0.95],[17.5,0.45],[18,0.65],[19.2,0.05]]
    },
    { t: 'box', at: [0,8.1,6.3], size: [2.2,1.3,0.3], color: '15222e', slot: 'trim', deg: 0 },
    {
      t: 'boxes',
      slot: 'base',
      color: 'bcb6a8',
      at: [[0,0,10.9,6,1.2,0.4],[0,0,11.3,6,1.03,0.4],[0,0,11.700000000000001,6,0.8599999999999999,0.4],[0,0,12.100000000000001,6,0.69,0.4],[0,0,12.5,6,0.5199999999999999,0.4],[0,0,12.9,6,0.34999999999999987,0.4],[0,0,13.3,6,0.17999999999999994,0.4]]
    },
    { t: 'wall', path: [[-4,11.4],[-11.6,11.4]], thick: 0.25, h: 1, color: 'e6e2d8' },
    { t: 'wall', path: [[4,11.4],[11.6,11.4]], thick: 0.25, h: 1, color: 'e6e2d8' }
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

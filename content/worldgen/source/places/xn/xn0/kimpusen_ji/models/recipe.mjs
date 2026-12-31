// Kimpusen-ji: Zao Hall of the mountain temple Kimpusen-ji at Yoshino, one of the largest old timber halls of Japan: about 36 meters square and 34 meters high, with two deep upswept roofs of cypress bark.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kimpusen_ji',
  title: 'Kimpusen-ji',
  anchor: [135.8588527,34.3683789],
  heading: 0.445001,
  description: 'Zao Hall of the mountain temple Kimpusen-ji at Yoshino, one of the largest old timber halls of Japan: about 36 meters square and 34 meters high, with two deep upswept roofs of cypress bark.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: '6e5544',
    wall2: 'e6dfd0',
    roof: '6f5c4e',
    trim: '59422f',
    base: 'a7a297',
    glass: '3a2f27',
    door: '4a3527',
    gold: '9a8452'
  },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_ashlar' },
  deg: 0,
  masses: [
    {
      of: { rect: [-0.2,0.2,36.2,36,0] },
      h: 1.5,
      floors: 1,
      slot: 'base',
      color: 'a7a297',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.2,0.2,30.6,30.6,0] },
      y: 1.5,
      h: 7.4,
      floors: [5,2.4],
      face: {
        style: 'shoji',
        bay: 3.8,
        w: 3,
        h: 0.82,
        glass: '5d4838',
        frame: '4f3a2b',
        rows: { "1": { w: 3, h: 0.6, glass: 'e6dfd0', lights: [1,1] } }
      },
      cornice: 'corbel',
      corniceColor: '59422f',
      pilasters: { bay: 3.8, w: 0.62, d: 0.3, color: '59422f', caps: false, under: 0 },
      roof: { type: 'flared', rise: 5.6, top: 4.1, over: 4.2, lift: 1.3, trim: '59422f' }
    },
    {
      of: { rect: [-0.2,0.2,23,22.4,0] },
      y: 12.6,
      h: 5.2,
      floors: [3,2.2],
      face: { style: 'shoji', bay: 3.8, w: 2.9, h: 0.74, glass: 'e6dfd0', frame: '4f3a2b', lights: [1,1] },
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: '59422f',
      pilasters: { bay: 3.8, w: 0.55, d: 0.3, color: '59422f', caps: false, under: 0 },
      roof: { type: 'irimoya', dir: 0, rise: 14.6, over: 5.4, lift: 1.9, gablet: 0.56, trim: '59422f', gableColor: '6e5544' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 5.8,
      depth: 1.7,
      inset: 0,
      bay: 3.8,
      r: 0.3,
      beam: 0.5,
      color: '59422f',
      roof: 0,
      rail: 1
    },
    { t: 'steps', mass: 0, edge: 0, n: 7, w: 12, h: 1.5, out: 2.4, color: 'a7a297' },
    {
      t: 'door',
      mass: 1,
      edge: 0,
      x: 7.700000000000001,
      w: 2.9,
      h: 4.4,
      lights: [2,3],
      surround: 'none',
      color: '4a3527'
    },
    { t: 'door', mass: 1, edge: 0, x: 11.5, w: 2.9, h: 4.4, lights: [2,3], surround: 'none', color: '4a3527' },
    { t: 'door', mass: 1, edge: 0, x: 15.3, w: 2.9, h: 4.4, lights: [2,3], surround: 'none', color: '4a3527' },
    { t: 'door', mass: 1, edge: 0, x: 19.1, w: 2.9, h: 4.4, lights: [2,3], surround: 'none', color: '4a3527' },
    { t: 'door', mass: 1, edge: 0, x: 22.9, w: 2.9, h: 4.4, lights: [2,3], surround: 'none', color: '4a3527' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4d443c',
      at: [[-7.2,31.2,0.2,0.9,2.6,1.3],[6.8,31.2,0.2,0.9,2.6,1.3],[-0.2,32.1,0.2,13.4,0.8,0.8]]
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

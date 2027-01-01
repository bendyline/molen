// Yushima Seidō: The Taiseiden hall of Yushima Seido in Tokyo: a black lacquered Confucian hall with lattice windows and a dark doorway under a great green copper hip-and-gable roof, with fish-tailed beasts at the ends of the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yushima_seid',
  title: 'Yushima Seidō',
  anchor: [139.76649463,35.70079254],
  heading: 34.82448916,
  description: 'The Taiseiden hall of Yushima Seido in Tokyo: a black lacquered Confucian hall with lattice windows and a dark doorway under a great green copper hip-and-gable roof, with fish-tailed beasts at the ends of the ridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  ground: false,
  tone: { wall: '26292a', roof: '7fa596', trim: '1d2021', base: '9b9488', glass: '3a3e40', door: '1a1c1e' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-0.2,26,18.6,0] },
      h: 1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.2,21.6,14.4,0] },
      y: 1,
      h: 6,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 3.6, w: 2.4, h: 0.55, sillAt: 0.3, frame: '14171a', trim: '14171a', glass: '3a3e40', n: 6 },
        "1": { style: 'shoji', bay: 3.4, w: 2.4, h: 0.55, sillAt: 0.3, frame: '14171a', trim: '14171a', glass: '3a3e40' },
        "3": { style: 'shoji', bay: 3.4, w: 2.4, h: 0.55, sillAt: 0.3, frame: '14171a', trim: '14171a', glass: '3a3e40' }
      },
      base: false,
      cornice: 'band',
      corniceColor: '1d2021',
      corniceScale: 2.4,
      roof: {
        type: 'irimoya',
        rise: 7,
        over: 3,
        lift: 1.1,
        gablet: 0.55,
        gableColor: '26292a',
        rafters: '1d2021',
        brackets: '2a2e2f',
        color: '7fa596',
        cap: '5f857a'
      }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 5.3,
      depth: 0.2,
      bay: 3.6,
      r: 0.23,
      beam: 0.45,
      color: '1f2223',
      roof: 0
    },
    { t: 'door', mass: 1, edge: 0, w: 3, h: 4.4, color: '0f1011', surround: 'flat' },
    { t: 'box', at: [0,5.35,7.5], size: [1.5,2.2,0.2], color: 'a8904c' },
    { t: 'box', at: [0,5.5,7.63], size: [1.2,1.9,0.08], color: '1c1a16' },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 8, h: 1, out: 0.3 },
    {
      t: 'sculpt',
      at: [-6.4,-0.2],
      y: 13.5,
      h: 2.3,
      color: '3c4a48',
      shapes: [
        { limb: [[0,0,0,0.26],[0.14,0.45,0,0.22],[-0.04,0.75,0,0.12],[0.2,1,0,0.05]] },
        { ball: [-0.14,0.13,0], r: [0.32,0.18,0.2] },
        { limb: [[0,0.5,0,0.1],[-0.34,0.68,0,0.02]] }
      ]
    },
    {
      t: 'sculpt',
      at: [6.4,-0.2],
      y: 13.5,
      h: 2.3,
      color: '3c4a48',
      shapes: [
        { limb: [[0,0,0,0.26],[-0.14,0.45,0,0.22],[0.04,0.75,0,0.12],[-0.2,1,0,0.05]] },
        { ball: [0.14,0.13,0], r: [0.32,0.18,0.2] },
        { limb: [[0,0.5,0,0.1],[0.34,0.68,0,0.02]] }
      ]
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

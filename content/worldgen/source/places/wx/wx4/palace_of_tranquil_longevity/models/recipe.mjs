// Palace of Tranquil Longevity: The Palace of Tranquil Longevity in the Forbidden City: a wide hall of red columns and lattice doors under a single yellow-tiled hip-and-gable roof with painted blue-green beams, on a white marble platform with balustrades and steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_tranquil_longevity',
  title: 'Palace of Tranquil Longevity',
  anchor: [116.3941117,39.91887],
  heading: -1,
  description: 'The Palace of Tranquil Longevity in the Forbidden City: a wide hall of red columns and lattice doors under a single yellow-tiled hip-and-gable roof with painted blue-green beams, on a white marble platform with balustrades and steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-23.69,-8.48],[-23.55,9.84],[24.78,9.3],[24.42,-9.02]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9c3b2c', trim: '2f6058', roof: 'c98f36', base: 'd8d4c8', glass: '40201a', door: '6a2218' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_glazed', trim: 'wood_painted_lap', base: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 2.2,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: 'd8d4c8',
      base: { h: 0.5, out: 0.35 },
      cornice: 'classical',
      corniceColor: 'd8d4c8',
      roof: { type: 'flat', color: 'aaa69a', coping: 'd8d4c8' }
    },
    {
      of: { rect: [0.4,-0.4,39,11,0] },
      y: 2.2,
      h: 6,
      floors: 1,
      face: { style: 'shoji', bay: 4.8, w: 3.6, h: 0.74 },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0.4,-0.4,43,15,0] },
      y: 8.2,
      h: 1.3,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: '2f6058',
      cornice: 'corbel',
      roof: { type: 'irimoya', pitch: 31, over: 2, lift: 0.9, gableColor: '9c3b2c', gablet: 0.45 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      depth: 1.85,
      h: 5.85,
      bay: 4.8,
      r: 0.3,
      order: 'doric',
      beam: 0.5,
      roof: 0,
      color: '9c3b2c'
    },
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 2.2, h: 1.1, d: -0.2, color: 'e2ded2', slot: 'base' },
    { t: 'steps', mass: 0, edge: 0, n: 9, w: 8, h: 2.2, out: 3.4, color: 'd8d4c8', slot: 'base' },
    { t: 'box', at: [0.4,13.5,-0.4], size: [20,0.7,0.6], slot: 'roof', color: 'b07a2c' },
    { t: 'box', at: [-9.6,13.3,-0.4], size: [0.8,2,0.8], slot: 'roof', color: '5a7a4a' },
    { t: 'box', at: [10.4,13.3,-0.4], size: [0.8,2,0.8], slot: 'roof', color: '5a7a4a' }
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

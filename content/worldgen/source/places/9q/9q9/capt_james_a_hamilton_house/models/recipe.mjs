// Capt. James A. Hamilton House: Two-storey Victorian house of cream boards with mauve trim, named for Captain James A. Hamilton, on South Bascom Avenue in Campbell, California. A shingled front gable, a wide bay window and a round window in a lattice square identify it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'capt_james_a_hamilton_house',
  title: 'Capt. James A. Hamilton House',
  anchor: [-121.9320779,37.2815515],
  heading: 0.029069,
  description: 'Two-storey Victorian house of cream boards with mauve trim, named for Captain James A. Hamilton, on South Bascom Avenue in Campbell, California. A shingled front gable, a wide bay window and a round window in a lattice square identify it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'ebe3c9',
    wall2: 'd6cda6',
    trim: 'f3efe6',
    roof: '86817a',
    base: 'b9a9a0',
    glass: '3b444b',
    door: '6f3d34',
    metal: 'a86a78'
  },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'wood_painted_shingle',
    trim: 'plaster_lime',
    roof: 'shingle_asphalt',
    base: 'brick'
  },
  masses: [
    {
      of: { rect: [4,-1.45,8.6,9.2,-90] },
      h: 7,
      floors: [0.9,3.2,2.9],
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1,
        h: 0.62,
        head: 'flat',
        lights: [1,2],
        surround: 'flat',
        trim: 'c08c95',
        rows: { "0": { none: true } }
      },
      faces: { "0": 'blank' },
      base: { h: 0.8 },
      pilasters: { bay: 99, w: 0.2, d: 0.07, caps: false, under: 0.3 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.5 }
    },
    {
      of: { rect: [7.9,0.3,6.2,3,-90] },
      h: 7,
      floors: 1,
      face: 'blank',
      base: { h: 0.8 },
      pilasters: { bay: 99, w: 0.2, d: 0.07, caps: false, under: 0.3 },
      cornice: 'eaves',
      roof: {
        type: 'gable',
        pitch: 40,
        dir: 0,
        over: 0.55,
        verge: 'board',
        trim: 'f3efe6',
        gableColor: 'd6cda6',
        gableSlot: 'wall2'
      }
    },
    {
      of: { rect: [-5.55,-0.07499999999999996,10.299999999999999,6.85,0] },
      h: 4,
      floors: [0.9,3.1],
      face: {
        style: 'victorian',
        bay: 3,
        w: 0.9,
        h: 0.55,
        head: 'flat',
        lights: [1,2],
        surround: 'flat',
        trim: 'c08c95',
        rows: { "0": { none: true } }
      },
      base: { h: 0.8 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    { of: { rect: [8.6,-1.25,3.3,1.6,-90] }, h: 4, hidden: true },
    {
      of: { rect: [-6.8,4.425000000000001,4.4,2.45,0] },
      h: 3.3,
      floors: [0.9,2.4],
      face: {
        style: 'victorian',
        bay: 2.2,
        w: 0.8,
        h: 0.55,
        head: 'flat',
        lights: [1,2],
        surround: 'flat',
        trim: 'c08c95',
        rows: { "0": { none: true } }
      },
      base: { h: 0.8 },
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 14, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'bay',
      mass: 1,
      edge: 0,
      x: 1.75,
      w: 3,
      depth: 0.95,
      h: 3.7,
      floors: [0.9,2.8],
      shape: 'cant',
      face: {
        style: 'victorian',
        bay: 99,
        n: 1,
        w: 1.3,
        h: 0.72,
        edge: 0.12,
        head: 'flat',
        lights: [1,2],
        surround: 'flat',
        trim: 'c08c95',
        rows: { "0": { none: true } }
      },
      roof: { type: 'hip', pitch: 38, over: 0.3 }
    },
    { t: 'window', mass: 1, edge: 0, x: 1.4, y: 4.55, w: 0.82, h: 1.8, head: 'flat', lights: [1,2], trim: 'c08c95' },
    { t: 'window', mass: 1, edge: 0, x: 2.35, y: 4.55, w: 0.82, h: 1.8, head: 'flat', lights: [1,2], trim: 'c08c95' },
    { t: 'relief', mass: 1, edge: 0, x: 4.75, w: 2.2, y: 4.25, h: 2.35, d: 0.035, color: 'f3efe6' },
    { t: 'rose', mass: 1, edge: 0, x: 4.75, y: 5.43, r: 0.7, petals: 4, trim: 'a86a78' },
    { t: 'relief', mass: 1, edge: 0, w: 1.5, y: 7.75, h: 0.16, d: 0.1, color: 'c08c95' },
    { t: 'window', mass: 1, edge: 0, y: 7.95, w: 0.8, h: 0.42, head: 'segment', lights: [3,1], trim: 'f3efe6' },
    { t: 'relief', mass: 1, edge: 0, w: 6.1, y: 3.95, h: 0.16, d: 0.06, color: 'c08c95' },
    { t: 'door', mass: 1, edge: 0, x: 4.4, y: 0.9, w: 1.1, h: 2.35, lights: [1,2], color: '6f3d34' },
    {
      t: 'colonnade',
      mass: 3,
      edge: 0,
      y: 0.9,
      h: 2.6,
      depth: 1.7,
      n: 1,
      inset: 0.15,
      r: 0.075,
      order: 'square',
      beam: 0.26,
      color: 'f3efe6',
      beamColor: 'c08c95',
      rise: 0.4,
      rail: 0
    },
    { t: 'steps', mass: 1, edge: 0, x: 4.4, n: 5, w: 1.5, h: 0.86, out: 1.9, color: 'c9939b' },
    { t: 'relief', mass: 0, edge: 0, x: 7.5, w: 0.7, y: 4.8, h: 1.3, d: 0.03, color: 'e9e4d2' },
    { t: 'chimneys', at: [[2.4,-2.6,10.1,0.75,0.6,90]], color: '9c5a48', pots: 0 },
    { t: 'box', at: [13.6,0,-5.2], size: [0.6,1.3,1.5], color: '9c5a48', slot: 'base' }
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

// Sasayama Castle: Great study hall of Sasayama Castle, rebuilt in 2000 inside the stone walls of 1609: a large single-storey timber hall with white plaster, sliding screens, a veranda and a high shingled hip-and-gable roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sasayama_castle',
  title: 'Sasayama Castle',
  anchor: [135.2174413,35.0734019],
  heading: 0.088565,
  description: 'Great study hall of Sasayama Castle, rebuilt in 2000 inside the stone walls of 1609: a large single-storey timber hall with white plaster, sliding screens, a veranda and a high shingled hip-and-gable roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.8,
    z: -21.5,
    step: 6,
    nx: 9,
    h: [-1.5,-2,-2.5,-2.7,-2.8,-2.9,-2.9,-2.9,-2.7,-1.2,-1.5,-1.7,-1.8,-1.9,-1.9,-2,-2.1,-1.8,-1,-1,-1,-1.1,-1.1,-1.1,-1,-0.9,-0.8,-0.7,-0.4,-0.2,-0.3,-0.4,-0.2,0.1,0.3,0.3,-0.3,0,0.2,0.2,0.2,0.4,0.8,1.1,1.1,0.1,0.5,0.6,0.6,0.6,0.9,1.2,1.5,1.5,0.3,0.7,0.9,0.9,0.9,1.3,1.7,1.9,1.9,0.4,0.8,0.9,0.9,0.9,1.4,1.8,2,2.1]
  }
};

const design = {
  front: 3,
  tone: {
    wall: 'ece8dd',
    wall2: '5d4a3a',
    roof: '7c7871',
    trim: '5d4a3a',
    base: '9c978c',
    glass: 'e9e4d6',
    door: '54412f',
    gold: '8a8578'
  },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-0.75,0.09999999999999964,27.3,23,0] },
      y: 0.9,
      h: 4.6,
      floors: [3.2,1.4],
      face: { style: 'shoji', bay: 2, w: 1.7, h: 0.84, glass: 'ece6d8', frame: '5d4a3a', lights: [2,3], rows: { "1": 'blank' } },
      cornice: 'none',
      pilasters: { bay: 2, w: 0.2, d: 0.08, color: '5d4a3a', caps: false, under: 0 },
      roof: { type: 'irimoya', dir: 0, rise: 7.6, over: 2.4, lift: 0.55, gablet: 0.5, trim: '5d4a3a', gableColor: 'ece8dd' }
    },
    {
      of: { rect: [-0.75,0.10000000000000053,29.7,25.4,0] },
      h: 0.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.5, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall2', color: '6b5644' }
    },
    {
      of: { rect: [11.7,-14.299999999999999,5,4.199999999999999,0] },
      y: 3.3,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 2.3, over: 1.1, lift: 0.3, gablet: 0.6, trim: '5d4a3a', gableColor: 'ece8dd' }
    },
    {
      of: { rect: [15.05,-9.7,4.5,6.200000000000001,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'shoji', bay: 1.9, w: 1.5, h: 0.66, frame: '5d4a3a' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      pilasters: { bay: 1.9, w: 0.2, d: 0.08, color: '5d4a3a', caps: false, under: 0 },
      roof: { type: 'gable', dir: 90, pitch: 26, over: 0.8, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0.9,
      h: 3.1,
      depth: 0.3,
      inset: 0.3,
      bay: 2,
      r: 0.13,
      beam: 0.22,
      color: '5d4a3a',
      roof: 0
    },
    { t: 'balustrade', mass: 1, edges: [0,3], y: 0.9, d: -0.12, kind: 'wood', color: '5d4a3a' },
    { t: 'column', at: [9.6,-16], h: 3.3, r: 0.19, order: 'square', color: '5d4a3a' },
    { t: 'column', at: [13.8,-16], h: 3.3, r: 0.19, order: 'square', color: '5d4a3a' },
    { t: 'column', at: [9.6,-13], h: 3.3, r: 0.19, order: 'square', color: '5d4a3a' },
    { t: 'column', at: [13.8,-13], h: 3.3, r: 0.19, order: 'square', color: '5d4a3a' },
    { t: 'door', mass: 0, edge: 2, x: 1.6, y: 0.1, w: 3, h: 2.6, lights: [2,2], surround: 'flat', color: '54412f' },
    { t: 'boxes', slot: 'base', color: '9c978c', at: [[11.7,0,-14.3,5.4,0.22,5]] },
    { t: 'boxes', slot: 'trim', color: '6d6962', at: [[-0.75,13,0.1,15.6,0.55,0.6]] }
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

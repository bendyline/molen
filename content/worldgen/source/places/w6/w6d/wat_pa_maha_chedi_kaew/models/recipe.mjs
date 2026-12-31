// Wat Pa Maha Chedi Kaew: The Temple of a Million Bottles in Sisaket: a small hall of dark bottle walls on a platform over a pond, with steep tiered green bottle-glass gables and a slender green spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wat_pa_maha_chedi_kaew',
  title: 'Wat Pa Maha Chedi Kaew',
  anchor: [104.41894567,14.61849373],
  heading: 0,
  description: 'The Temple of a Million Bottles in Sisaket: a small hall of dark bottle walls on a platform over a pond, with steep tiered green bottle-glass gables and a slender green spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '4a3424', trim: 'cfc9a0', roof: '2f6a3c', base: '8d8a7e', glass: '1e3426', door: '24402c' },
  mat: { wall: 'brick', roof: 'tile_glazed', trim: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [0,0,9,9.2,0] },
      y: 1.7,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 2.9, w: 2, h: 0.72, glass: '1e3426', frame: '3f7a48' },
      base: false,
      cornice: 'band',
      corniceColor: '4f8a4a',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,12,9.6,0] },
      y: 6.7,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2, top: 1.6, over: 1, lift: 0.6, trim: 'cfc9a0' }
    },
    {
      of: { rect: [0,0,7.6,10.6,0] },
      y: 8.3,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 43.452, dir: 90, over: 0.7, trim: 'cfc9a0', gableColor: '3d5a3a' }
    },
    {
      of: { rect: [0,0,5.6,7.4,0] },
      y: 10.3,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50.528, dir: 90, over: 0.7, trim: 'cfc9a0', gableColor: '3d5a3a' }
    },
    {
      of: { rect: [0,0,10.6,4.2,0] },
      y: 8.35,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.5, trim: 'cfc9a0', gableColor: '3d5a3a' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      layers: [[13.6,2.1],[14.4,2.1],[14.5,1.7],[15.3,1.7],[15.4,1.35],[16.2,1.3],[16.3,1.02],[17.2,0.98],[17.3,0.72],[18.4,0.66],[18.5,0.48],[20,0.34],[21.2,0.2],[23.5,0.04]],
      color: '2f6a3c',
      slot: 'trim',
      near: 0
    },
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      layers: [[23.3,0.1],[23.7,0.22],[24,0.08],[25,0.02]],
      color: 'cfc9a0',
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: 'cfc9a0',
      lines: [
        [[0,11.2,5.5],[0,12.1,6],0.14],
        [[0,12.1,6],[0,12.9,5.7],0.08],
        [[0,13,3.9],[0,13.9,4.4],0.14],
        [[0,13.9,4.4],[0,14.7,4.1],0.08],
        [[0,11.2,-5.5],[0,12.1,-6],0.14],
        [[0,12.1,-6],[0,12.9,-5.7],0.08],
        [[0,13,-3.9],[0,13.9,-4.4],0.14],
        [[0,13.9,-4.4],[0,14.7,-4.1],0.08]
      ],
      near: 1
    },
    { t: 'boxes', at: [[-5.6,0,0,0.3,2.2,14],[-5.6,2.4,0,0.34,0.2,14]], color: '2f6a3c', slot: 'trim', near: 1 },
    { t: 'boxes', at: [[5.6,0,0,0.3,2.2,14],[5.6,2.4,0,0.34,0.2,14]], color: '2f6a3c', slot: 'trim', near: 1 },
    { t: 'boxes', at: [[0,1.2,0,11.6,0.5,14]], color: '8d8a7e', slot: 'base' },
    {
      t: 'boxes',
      at: [[-4.6,0,-6.4,0.45,1.25,0.45],[-4.6,0,0,0.45,1.25,0.45],[-4.6,0,6.4,0.45,1.25,0.45],[-2.3,0,-6.4,0.45,1.25,0.45],[-2.3,0,0,0.45,1.25,0.45],[-2.3,0,6.4,0.45,1.25,0.45],[0,0,-6.4,0.45,1.25,0.45],[0,0,0,0.45,1.25,0.45],[0,0,6.4,0.45,1.25,0.45],[2.3,0,-6.4,0.45,1.25,0.45],[2.3,0,0,0.45,1.25,0.45],[2.3,0,6.4,0.45,1.25,0.45],[4.6,0,-6.4,0.45,1.25,0.45],[4.6,0,0,0.45,1.25,0.45],[4.6,0,6.4,0.45,1.25,0.45]],
      color: '6d6a60',
      slot: 'base',
      near: 1
    },
    {
      t: 'sheet',
      faces: [[[-3.5,3.2,4.66],[-2.3,3.2,4.66],[-2.3,4.6,4.66],[-2.9,5.6,4.66],[-3.5,4.6,4.66]]],
      color: 'e4e0d0',
      slot: 'trim'
    },
    {
      t: 'sheet',
      faces: [[[2.3,3.2,4.66],[3.5,3.2,4.66],[3.5,4.6,4.66],[2.9,5.6,4.66],[2.3,4.6,4.66]]],
      color: 'e4e0d0',
      slot: 'trim'
    },
    {
      t: 'sheet',
      faces: [[[-0.8,9.4,5.36],[0.8,9.4,5.36],[0.8,10.6,5.36],[-0.8,10.6,5.36]]],
      color: 'e4e0d0',
      slot: 'trim'
    },
    {
      t: 'colonnade',
      mass: 0,
      edges: 'all',
      y: 0,
      h: 4.6,
      depth: 0.55,
      inset: 0.25,
      bay: 2.4,
      r: 0.24,
      color: '4a3424',
      roof: 0,
      near: 1
    }
  ],
  eastern: 'vn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;

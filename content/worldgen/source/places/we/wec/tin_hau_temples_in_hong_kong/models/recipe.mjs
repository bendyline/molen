// Tin Hau Temples in Hong Kong: The Tin Hau temple of Shau Kei Wan, standing for the Tin Hau temples of Hong Kong: two dark grey-brick halls with green tiled roofs, white granite door frames with stone lions, red railings and lanterns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tin_hau_temples_in_hong_kong',
  title: 'Tin Hau Temples in Hong Kong',
  anchor: [114.23052352,22.28007757],
  heading: 37.87498365,
  description: 'The Tin Hau temple of Shau Kei Wan, standing for the Tin Hau temples of Hong Kong: two dark grey-brick halls with green tiled roofs, white granite door frames with stone lions, red railings and lanterns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '75797a', trim: 'c9c6bd', roof: '3f7a62', base: '9a958a', glass: '2a2420', door: '7a1a12' },
  mat: { wall: 'brick', roof: 'tile_glazed', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-4.95,0.2,8.6,11.8,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.6, verge: 'coped', gableColor: '75797a', color: '3f7a62' },
      y: 0.02
    },
    {
      of: { rect: [5.25,0.15,7.4,12.5,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.6, verge: 'coped', gableColor: '75797a', color: '3f7a62' },
      y: 0.02
    },
    {
      of: { rect: [0.45,0.4,3,5.2,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 3.4,
      h: 3.5,
      d: 0.45,
      rise: 0.3,
      doorW: 1.7,
      doorH: 2.6,
      roofColor: 'c9c6bd',
      color: 'c9c6bd'
    },
    { t: 'box', at: [-4.95,2.75,6.55], size: [1.9,0.55,0.12], color: 'e0d6bc', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      near: 1,
      at: [-6.25,6.95],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.1,0.171],[2.29,0.38],[2.5940000000000003,0.38],[2.7840000000000003,0.171]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.6500000000000004,6.95],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.1,0.171],[2.29,0.38],[2.5940000000000003,0.38],[2.7840000000000003,0.171]]
    },
    { t: 'box', at: [-4.95,3.8,6.05], size: [7,0.55,0.1], color: '3a6a80', slot: 'trim', deg: 0 },
    { t: 'statue', at: [-3.45,6.55], y: 3.5, h: 0.6, pedestal: [0.01,0.01], color: 'e4e0d4' },
    {
      t: 'portal',
      mass: 1,
      edge: 0,
      w: 3.4,
      h: 3.5,
      d: 0.45,
      rise: 0.3,
      doorW: 1.7,
      doorH: 2.6,
      roofColor: 'c9c6bd',
      color: 'c9c6bd'
    },
    { t: 'box', at: [5.25,2.75,6.85], size: [1.9,0.55,0.12], color: 'e0d6bc', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      near: 1,
      at: [3.95,7.25],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.1,0.171],[2.29,0.38],[2.5940000000000003,0.38],[2.7840000000000003,0.171]]
    },
    {
      t: 'turned',
      near: 1,
      at: [6.55,7.25],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.1,0.171],[2.29,0.38],[2.5940000000000003,0.38],[2.7840000000000003,0.171]]
    },
    { t: 'box', at: [5.25,3.8,6.35], size: [7,0.55,0.1], color: '3a6a80', slot: 'trim', deg: 0 },
    { t: 'statue', at: [6.75,6.85], y: 3.5, h: 0.6, pedestal: [0.01,0.01], color: 'e4e0d4' },
    { t: 'ridge', at: [-4.95,0.2], w: 8.6, y: 8.006366588218793, h: 0.7, tail: 0.9, deg: 0, color: '2f7a5c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-8.55,8.606366588218792,0.2,0.45,0.35,0.3,0],[-2.55,8.606366588218792,0.2,0.45,0.6499999999999999,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-7.3500000000000005,8.606366588218792,0.2,0.45,0.5,0.3,0],[-1.35,8.606366588218792,0.2,0.45,0.35,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-6.15,8.606366588218792,0.2,0.45,0.6499999999999999,0.3,0]]
    },
    { t: 'boxes', near: 1, color: 'b8402c', slot: 'trim', at: [[-4.95,8.606366588218792,0.2,0.45,1.1,0.3,0]] },
    {
      t: 'boxes',
      near: 1,
      color: 'e8e0cc',
      slot: 'trim',
      at: [[-3.7500000000000004,8.606366588218792,0.2,0.45,0.5,0.3,0]]
    },
    { t: 'ridge', at: [5.25,0.15], w: 7.4, y: 8.20843918243516, h: 0.7, tail: 0.9, deg: 0, color: '2f7a5c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[2.1899999999999995,8.80843918243516,0.15,0.45,0.35,0.3,0],[8.31,8.80843918243516,0.15,0.45,0.6499999999999999,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[3.4139999999999997,8.80843918243516,0.15,0.45,0.5,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[4.638,8.80843918243516,0.15,0.45,0.6499999999999999,0.3,0]]
    },
    { t: 'boxes', near: 1, color: 'b8402c', slot: 'trim', at: [[5.862,8.80843918243516,0.15,0.45,1.1,0.3,0]] },
    { t: 'boxes', near: 1, color: 'e8e0cc', slot: 'trim', at: [[7.086,8.80843918243516,0.15,0.45,0.5,0.3,0]] },
    { t: 'wall', path: [[-9.2,7.4],[-6.6,7.4]], thick: 0.12, h: 1.6, color: '96261c' },
    { t: 'wall', path: [[-3.3,7.4],[3.6,7.4]], thick: 0.12, h: 1.6, color: '96261c' },
    { t: 'wall', path: [[6.9,7.4],[9,7.4]], thick: 0.12, h: 1.6, color: '96261c' }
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

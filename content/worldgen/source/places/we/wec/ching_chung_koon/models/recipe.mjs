// Ching Chung Koon: Ching Chung Koon in Tuen Mun: a two-storey red temple hall with two tiers of orange glazed roofs, green ridge trim, red columns and a balcony, up a flight of steps with a bronze burner before it, and a lower hall behind. Which mapped building carries the two-storey hall is estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ching_chung_koon',
  title: 'Ching Chung Koon',
  anchor: [113.97332032,22.40622156],
  heading: 18.43494882,
  description: 'Ching Chung Koon in Tuen Mun: a two-storey red temple hall with two tiers of orange glazed roofs, green ridge trim, red columns and a balcony, up a flight of steps with a bronze burner before it, and a lower hall behind. Which mapped building carries the two-storey hall is estimated.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  eastern: 'cn',
  ground: false,
  tone: {
    wall: 'a84434',
    wall2: 'd8d2c2',
    trim: '3e7460',
    roof: 'bc7c34',
    base: 'b8b0a0',
    glass: '32241c',
    door: '6a2a1e',
    gold: 'd0a640'
  },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [6.1,15.2,15.4,11,0] },
      y: 1,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2, h: 0.62, sillAt: 0.14, frame: 'c87838' },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 1.8 }
    },
    {
      of: { rect: [6.1,15,13,8.6,0] },
      y: 5.6,
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2, h: 0.62, sillAt: 0.14, frame: 'c87838' },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.8, gablet: 0.5, gableColor: 'a84434' }
    },
    {
      of: { rect: [6.1,15.2,18.4,14.6,0] },
      h: 1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-2.3,22,8,0] },
      y: 0.04,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6, w: 2, h: 0.62, sillAt: 0.14, frame: 'c87838' },
      base: { h: 0.5, out: 0.2 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 1.2, gablet: 0.55, gableColor: 'a84434' }
    },
    {
      of: { rect: [0,4,28.6,3.8,0] },
      y: 0.06,
      h: 3.4,
      floors: 1,
      color: 'd8d2c2',
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.5 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.6, color: '4a7c66', cap: '3e7460' }
    }
  ],
  parts: [
    { t: 'box', at: [-1.5,1,21.799999999999997], size: [0.32,4.4,0.32], color: 'a84434' },
    { t: 'box', at: [1.5,1,21.799999999999997], size: [0.32,4.4,0.32], color: 'a84434' },
    { t: 'box', at: [4.5,1,21.799999999999997], size: [0.32,4.4,0.32], color: 'a84434' },
    { t: 'box', at: [7.699999999999999,1,21.799999999999997], size: [0.32,4.4,0.32], color: 'a84434' },
    { t: 'box', at: [10.7,1,21.799999999999997], size: [0.32,4.4,0.32], color: 'a84434' },
    { t: 'box', at: [13.7,1,21.799999999999997], size: [0.32,4.4,0.32], color: 'a84434' },
    { t: 'box', at: [6.1,4.85,21.799999999999997], size: [15.6,0.4,0.22], color: '3e7460' },
    { t: 'door', mass: 0, edge: 0, w: 3.6, h: 3.6, color: '2e1c16' },
    { t: 'box', at: [6.1,4.2,20.82], size: [3.4,0.6,0.14], color: '2e4a3c' },
    { t: 'box', at: [6.1,8.9,19.32], size: [1.2,0.8,0.14], color: 'd0a640', near: 1 },
    {
      t: 'turned',
      at: [6.1,15],
      layers: [[12.3,0.3],[12.9,0.45],[13.3,0.2],[13.8,0.28],[14.1,0.04]],
      color: 'd0a640',
      n: 8,
      near: 1
    },
    { t: 'steps', at: [6.1,23.6], deg: 0, w: 5.4, h: 1, n: 6, out: 0.4, color: 'b8b0a0' },
    {
      t: 'turned',
      at: [6.1,26],
      layers: [[0,0.8],[0.3,0.45],[0.9,0.5],[1.1,0.95],[1.8,1],[1.9,0.7],[2.1,1.15],[2.3,0.9],[2.8,0.1]],
      color: '4e483a',
      n: 8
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

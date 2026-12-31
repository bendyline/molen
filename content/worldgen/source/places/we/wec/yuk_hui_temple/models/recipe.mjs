// Yuk Hui Temple: Yuk Hui Temple, the Pak Tai temple of Cheung Chau: grey brick halls with orange tiled roofs, a columned porch with red doors, black curled gable walls, ridges crowded with coloured figures and a broad flight of stone steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yuk_hui_temple',
  title: 'Yuk Hui Temple',
  anchor: [114.02788402,22.21238559],
  heading: 63.43494882,
  description: 'Yuk Hui Temple, the Pak Tai temple of Cheung Chau: grey brick halls with orange tiled roofs, a columned porch with red doors, black curled gable walls, ridges crowded with coloured figures and a broad flight of stone steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8f928e', trim: 'd8d2c4', roof: 'c8643a', base: 'b3ada0', glass: '26201c', door: 'b02a1e', gold: 'd0a84a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.2,-2,11,13,0] },
      h: 5.8,
      floors: 1,
      face: 'blank',
      base: { h: 1.2, color: 'b3ada0' },
      cornice: 'band',
      corniceColor: '5d7a70',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6, verge: 'coped', gableColor: '8f928e' },
      y: 0.02
    },
    {
      of: { rect: [-9.6,-0.2,7.6,16.8,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.2, color: 'b3ada0' },
      cornice: 'band',
      corniceColor: '5d7a70',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6, verge: 'coped', gableColor: '8f928e' },
      y: 0.02
    },
    {
      of: { rect: [8.6,-1.8,6.4,14,0] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.2, color: 'b3ada0' },
      cornice: 'band',
      corniceColor: '5d7a70',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6, verge: 'coped', gableColor: '8f928e' },
      y: 0.02
    },
    {
      of: { rect: [12.6,1.6,1.9,13.4,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.2, color: 'b3ada0' },
      cornice: 'band',
      corniceColor: '5d7a70',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6, verge: 'coped', gableColor: '8f928e' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-0.2,1.2,4.75], size: [9.8,3.6,0.1], slot: 'wall', color: '70726c', deg: 0 },
    {
      t: 'colonnade',
      mass: 0,
      edge: 0,
      depth: 2.4,
      h: 4.4,
      bay: 3.4,
      r: 0.2,
      order: 'square',
      roof: 'c8643a',
      beam: '5d7a70'
    },
    { t: 'door', mass: 0, edge: 0, w: 2, h: 3.4, color: '1c1410', y: 1.2 },
    { t: 'door', mass: 0, edge: 0, x: 1.9, w: 1.7, h: 2.8, y: 1.2 },
    { t: 'door', mass: 0, edge: 0, x: 9.1, w: 1.7, h: 2.8, y: 1.2 },
    { t: 'box', at: [-0.2,4.9,4.85], size: [2.6,0.8,0.14], slot: 'trim', color: 'a8201a', deg: 0 },
    { t: 'box', near: 1, at: [-9.6,3.5,8.3], size: [4.8,0.75,0.12], slot: 'trim', color: '4a8a9a', deg: 0 },
    { t: 'box', near: 1, at: [8.6,3.5,5.3], size: [4.8,0.75,0.12], slot: 'trim', color: '4a8a9a', deg: 0 },
    { t: 'door', mass: 1, edge: 0, w: 1.2, h: 2.4, y: 1.2, color: '2a1a14' },
    { t: 'door', mass: 2, edge: 0, w: 1.2, h: 2.4, y: 1.2, color: '2a1a14' },
    { t: 'ridge', at: [-0.2,-2], w: 11, y: 8.693986454505485, h: 0.7, tail: 0.8, color: '3f7f70' },
    {
      t: 'box',
      near: 1,
      at: [-4.0769230769230775,9.393986454505484,-2],
      size: [0.3553846153846154,0.45,0.35],
      slot: 'trim',
      color: '3f8a6a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-3.430769230769231,9.393986454505484,-2],
      size: [0.3553846153846154,0.73,0.35],
      slot: 'trim',
      color: 'd0a030',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-2.784615384615385,9.393986454505484,-2],
      size: [0.3553846153846154,1.01,0.35],
      slot: 'trim',
      color: 'b83a2a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-2.138461538461539,9.393986454505484,-2],
      size: [0.3553846153846154,0.5900000000000001,0.35],
      slot: 'trim',
      color: '3a6aa0',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-1.4923076923076923,9.393986454505484,-2],
      size: [0.3553846153846154,0.8700000000000001,0.35],
      slot: 'trim',
      color: 'e8e0d0',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-0.8461538461538463,9.393986454505484,-2],
      size: [0.3553846153846154,0.45,0.35],
      slot: 'trim',
      color: '3f8a6a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-0.20000000000000018,9.393986454505484,-2],
      size: [0.3553846153846154,0.73,0.35],
      slot: 'trim',
      color: 'd0a030',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [0.44615384615384546,9.393986454505484,-2],
      size: [0.3553846153846154,1.01,0.35],
      slot: 'trim',
      color: 'b83a2a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [1.092307692307692,9.393986454505484,-2],
      size: [0.3553846153846154,0.5900000000000001,0.35],
      slot: 'trim',
      color: '3a6aa0',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [1.7384615384615376,9.393986454505484,-2],
      size: [0.3553846153846154,0.8700000000000001,0.35],
      slot: 'trim',
      color: 'e8e0d0',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [2.384615384615384,9.393986454505484,-2],
      size: [0.3553846153846154,0.45,0.35],
      slot: 'trim',
      color: '3f8a6a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [3.0307692307692307,9.393986454505484,-2],
      size: [0.3553846153846154,0.73,0.35],
      slot: 'trim',
      color: 'd0a030',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [3.6769230769230763,9.393986454505484,-2],
      size: [0.3553846153846154,1.01,0.35],
      slot: 'trim',
      color: 'b83a2a',
      deg: 0
    },
    { t: 'ridge', at: [-9.6,-0.2], w: 7.4, y: 8.339920956591703, h: 0.5, tail: 0.5, color: '3f7f70' },
    { t: 'ridge', at: [8.6,-1.8], w: 6.2, y: 7.716600797159752, h: 0.5, tail: 0.5, color: '3f7f70' },
    {
      t: 'box',
      near: 1,
      at: [-12,8.839920956591703,-0.2],
      size: [0.44000000000000006,0.45,0.35],
      slot: 'trim',
      color: '3f8a6a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-11.200000000000001,8.839920956591703,-0.2],
      size: [0.44000000000000006,0.73,0.35],
      slot: 'trim',
      color: 'd0a030',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-10.4,8.839920956591703,-0.2],
      size: [0.44000000000000006,1.01,0.35],
      slot: 'trim',
      color: 'b83a2a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-9.6,8.839920956591703,-0.2],
      size: [0.44000000000000006,0.5900000000000001,0.35],
      slot: 'trim',
      color: '3a6aa0',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-8.8,8.839920956591703,-0.2],
      size: [0.44000000000000006,0.8700000000000001,0.35],
      slot: 'trim',
      color: 'e8e0d0',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-8,8.839920956591703,-0.2],
      size: [0.44000000000000006,0.45,0.35],
      slot: 'trim',
      color: '3f8a6a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [-7.199999999999999,8.839920956591703,-0.2],
      size: [0.44000000000000006,0.73,0.35],
      slot: 'trim',
      color: 'd0a030',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [6.840000000000001,8.216600797159753,-1.8],
      size: [0.4840000000000001,0.45,0.35],
      slot: 'trim',
      color: '3f8a6a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [7.720000000000001,8.216600797159753,-1.8],
      size: [0.4840000000000001,0.73,0.35],
      slot: 'trim',
      color: 'd0a030',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [8.600000000000001,8.216600797159753,-1.8],
      size: [0.4840000000000001,1.01,0.35],
      slot: 'trim',
      color: 'b83a2a',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [9.48,8.216600797159753,-1.8],
      size: [0.4840000000000001,0.5900000000000001,0.35],
      slot: 'trim',
      color: '3a6aa0',
      deg: 0
    },
    {
      t: 'box',
      near: 1,
      at: [10.36,8.216600797159753,-1.8],
      size: [0.4840000000000001,0.8700000000000001,0.35],
      slot: 'trim',
      color: 'e8e0d0',
      deg: 0
    },
    {
      t: 'rods',
      color: '23211f',
      lines: [
        [[-5.75,6.05,5],[-5.75,9.143986454505484,-2],0.26],
        [[-5.75,9.143986454505484,-2],[-5.75,6.05,-9],0.26],
        [[-5.75,6.05,5],[-5.75,7.15,5.6],0.22],
        [[-5.75,9.143986454505484,-2],[-5.75,10.193986454505485,-2],0.3]
      ]
    },
    {
      t: 'rods',
      color: '23211f',
      lines: [
        [[5.35,6.05,5],[5.35,9.143986454505484,-2],0.26],
        [[5.35,9.143986454505484,-2],[5.35,6.05,-9],0.26],
        [[5.35,6.05,5],[5.35,7.15,5.6],0.22],
        [[5.35,9.143986454505484,-2],[5.35,10.193986454505485,-2],0.3]
      ]
    },
    {
      t: 'rods',
      color: '23211f',
      lines: [
        [[-13.45,4.85,8.7],[-13.45,8.789920956591702,-0.20000000000000018],0.26],
        [[-13.45,8.789920956591702,-0.20000000000000018],[-13.45,4.85,-9.1],0.26],
        [[-13.45,4.85,8.7],[-13.45,5.949999999999999,9.299999999999999],0.22],
        [[-13.45,8.789920956591702,-0.20000000000000018],[-13.45,9.839920956591703,-0.20000000000000018],0.3]
      ]
    },
    {
      t: 'rods',
      color: '23211f',
      lines: [
        [[11.85,4.85,5.7],[11.85,8.166600797159752,-1.8000000000000003],0.26],
        [[11.85,8.166600797159752,-1.8000000000000003],[11.85,4.85,-9.3],0.26],
        [[11.85,4.85,5.7],[11.85,5.949999999999999,6.300000000000001],0.22],
        [[11.85,8.166600797159752,-1.8000000000000003],[11.85,9.216600797159753,-1.8000000000000003],0.3]
      ]
    },
    { t: 'steps', mass: 0, edge: 0, n: 8, w: 11, h: 1.2, out: 5 },
    { t: 'statue', at: [-4.8,7.2], y: 0, h: 1.1, color: 'c8c4b8', pedestal: [0.9,1.2] },
    { t: 'statue', at: [4.4,7.2], y: 0, h: 1.1, color: 'c8c4b8', pedestal: [0.9,1.2] }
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

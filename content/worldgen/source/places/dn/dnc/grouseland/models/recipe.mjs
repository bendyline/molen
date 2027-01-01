// Grouseland: Grouseland in Vincennes, William Henry Harrison house: a red brick Federal mansion with a two-level white portico and pediment, dark green shutters, tall chimneys, dormers and a gabled one-storey wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grouseland',
  title: 'Grouseland',
  anchor: [-87.5258738,38.68558234],
  heading: -38.66,
  description: 'Grouseland in Vincennes, William Henry Harrison house: a red brick Federal mansion with a two-level white portico and pediment, dark green shutters, tall chimneys, dormers and a gabled one-storey wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a0503a', trim: 'f2f0ea', roof: '55463c', base: '9a9488', glass: '2a3036', door: 'f2f0ea' },
  mat: { wall: 'brick', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-4.75,-1.1999999999999997,14.5,14,0] },
      h: 7.8,
      floors: [1,3.5,3.3],
      face: 'blank',
      base: { h: 1, color: 'b8b2a4' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 32, over: 0.35 }
    },
    {
      of: { rect: [7.25,-0.25,9.7,12.5,0] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      base: { h: 1, color: 'b8b2a4' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 30, dir: 0, gableColor: 'a0503a', over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [-2.05,-9,9.3,2,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 1.1, shutters: { color: '26402f', kind: 'louvre' } },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      u: 0.66,
      w: 8.6,
      depth: 3.8,
      y: 1,
      h: 6.9,
      n: 4,
      r: 0.22,
      order: 'doric',
      ped: 2.4,
      rows: 1,
      steps: 5
    },
    { t: 'boxes', color: 'f2f0ea', at: [[-2.45,4.3,7.7,9,0.3,3.8,0]] },
    {
      t: 'rods',
      color: 'f2f0ea',
      lines: [
        [[-6.7,4.6,9.55],[-6.7,5.4,9.55],0.035],
        [[-6.23,4.6,9.55],[-6.23,5.4,9.55],0.035],
        [[-5.76,4.6,9.55],[-5.76,5.4,9.55],0.035],
        [[-5.29,4.6,9.55],[-5.29,5.4,9.55],0.035],
        [[-4.82,4.6,9.55],[-4.82,5.4,9.55],0.035],
        [[-4.3500000000000005,4.6,9.55],[-4.3500000000000005,5.4,9.55],0.035],
        [[-3.8800000000000003,4.6,9.55],[-3.8800000000000003,5.4,9.55],0.035],
        [[-3.41,4.6,9.55],[-3.41,5.4,9.55],0.035],
        [[-2.9400000000000004,4.6,9.55],[-2.9400000000000004,5.4,9.55],0.035],
        [[-2.4700000000000006,4.6,9.55],[-2.4700000000000006,5.4,9.55],0.035],
        [[-2.000000000000001,4.6,9.55],[-2.000000000000001,5.4,9.55],0.035],
        [[-1.5300000000000002,4.6,9.55],[-1.5300000000000002,5.4,9.55],0.035],
        [[-1.0600000000000005,4.6,9.55],[-1.0600000000000005,5.4,9.55],0.035],
        [[-0.5900000000000007,4.6,9.55],[-0.5900000000000007,5.4,9.55],0.035],
        [[-0.1200000000000001,4.6,9.55],[-0.1200000000000001,5.4,9.55],0.035],
        [[0.34999999999999964,4.6,9.55],[0.34999999999999964,5.4,9.55],0.035],
        [[0.8199999999999994,4.6,9.55],[0.8199999999999994,5.4,9.55],0.035],
        [[1.2899999999999991,4.6,9.55],[1.2899999999999991,5.4,9.55],0.035],
        [[1.759999999999999,4.6,9.55],[1.759999999999999,5.4,9.55],0.035],
        [[-6.8,5.45,9.55],[1.9,5.45,9.55],0.07]
      ]
    },
    { t: 'window', mass: 0, edge: 0, x: 2.2, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 0, x: 1.2600000000000002, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 0, x: 3.14, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 0, x: 2.2, y: 5.1, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 0, x: 1.2600000000000002, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 0, x: 3.14, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 0, x: 7.4, y: 5.1, w: 1.1, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 0, x: 6.51, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 0, x: 8.290000000000001, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 0, x: 12, y: 5.1, w: 1.1, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 0, x: 11.11, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 0, x: 12.89, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 0, x: 12.2, y: 1.7, w: 1.1, h: 1.9, head: 'flat' },
    { t: 'door', mass: 0, edge: 0, u: 0.66, y: 1, w: 1.4, h: 2.8, hood: true },
    { t: 'window', mass: 0, edge: 3, x: 2.6, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 3, x: 1.6600000000000001, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 3, x: 3.54, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 3, x: 2.6, y: 5.1, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 3, x: 1.6600000000000001, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 3, x: 3.54, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 3, x: 7, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 3, x: 6.0600000000000005, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 3, x: 7.9399999999999995, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 3, x: 7, y: 5.1, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 3, x: 6.0600000000000005, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 3, x: 7.9399999999999995, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 3, x: 11.4, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 3, x: 10.46, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 3, x: 12.34, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 3, x: 11.4, y: 5.1, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 3, x: 10.46, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 3, x: 12.34, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 2, x: 2.4, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 2, x: 1.46, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 2, x: 3.34, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 2, x: 2.4, y: 5.1, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 2, x: 1.46, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 2, x: 3.34, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 2, x: 7.2, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 2, x: 6.26, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 2, x: 8.14, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 2, x: 7.2, y: 5.1, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 2, x: 6.26, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 2, x: 8.14, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 2, x: 12, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 2, x: 11.06, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 2, x: 12.94, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 0, edge: 2, x: 12, y: 5.1, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 0, edge: 2, x: 11.06, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 0, edge: 2, x: 12.94, y: 5.1, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 1, edge: 0, x: 2.4, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 1, edge: 0, x: 1.46, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 1, edge: 0, x: 3.34, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 1, edge: 0, x: 7.3, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'relief', mass: 1, edge: 0, x: 6.359999999999999, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'relief', mass: 1, edge: 0, x: 8.24, y: 1.7, w: 0.5, h: 1.9, d: 0.12, color: '24382e' },
    { t: 'window', mass: 1, edge: 1, y: 1.7, w: 1.2, h: 1.9, head: 'flat' },
    { t: 'rose', mass: 1, edge: 1, y: 5.6, r: 0.75, petals: 6 },
    { t: 'dormers', mass: 0, edge: 3, n: 1, w: 1.3, h: 1.3, roof: 'gable' },
    { t: 'dormers', mass: 0, edge: 0, u: 0.25, n: 1, w: 1.3, h: 1.3, roof: 'gable' },
    { t: 'chimneys', at: [[-9.5,-2,13.2,1,0.7,0],[0,-2,13.2,1,0.7,0],[10.8,0,8.6,0.8,0.6,0]] }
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

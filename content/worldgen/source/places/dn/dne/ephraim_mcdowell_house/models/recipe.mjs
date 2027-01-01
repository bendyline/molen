// Ephraim McDowell House: The McDowell House in Danville, Kentucky: a two-storey white clapboard front of five bays with dark green shutters, a fanlit green door up stone steps, end chimneys, and a low red brick office wing beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ephraim_mcdowell_house',
  title: 'Ephraim McDowell House',
  anchor: [-84.77108668,37.64509502],
  heading: -84.806,
  description: 'The McDowell House in Danville, Kentucky: a two-storey white clapboard front of five bays with dark green shutters, a fanlit green door up stone steps, end chimneys, and a low red brick office wing beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e6e5df', wall2: '8f5444', trim: 'f1efe8', roof: '55575a', base: '94897a', glass: '2c353c', door: '255c41' },
  mat: { wall: 'wood_painted_lap', wall2: 'brick', roof: 'shingle_cedar', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-1.5999999999999996,3.6500000000000004,16,9.3,0] },
      h: 7.3,
      floors: 2,
      face: 'blank',
      faces: { "2": { style: 'georgian', bay: 3.1, w: 1.05, h: 0.55, shutters: { color: '26402f', kind: 'louvre' } } },
      base: { h: 0.9, out: 0.08 },
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.25, gableColor: 'e6e5df' }
    },
    {
      of: { rect: [9.95,2.85,7.1,9.3,0] },
      y: 0.02,
      h: 4.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "2": { style: 'georgian', bay: 2.6, w: 1, h: 0.5 } },
      base: { h: 0.7, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28, over: 0.25 }
    },
    {
      of: { rect: [-11.399999999999999,0.30000000000000027,3.5999999999999996,8.2,0] },
      y: 0.04,
      h: 3.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 2.6, w: 0.95, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 28, gableColor: '8f5444' }
    },
    {
      of: { rect: [1.65,-4.7,7.8999999999999995,7.4,0] },
      y: 0.06,
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 1, h: 0.5, shutters: { color: '26402f', kind: 'louvre' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 28, dir: 90, gableColor: 'e6e5df' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2,
      y: 4.6,
      w: 1.05,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5,
      y: 4.6,
      w: 1.05,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8,
      y: 4.6,
      w: 1.05,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 11,
      y: 4.6,
      w: 1.05,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 14,
      y: 4.6,
      w: 1.05,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 1.1124999999999998,
      y: 4.58,
      w: 0.525,
      h: 1.99,
      d: 0.07,
      color: '1f3d2f',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 0, x: 2.8875, y: 4.58, w: 0.525, h: 1.99, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 4.1125, y: 4.58, w: 0.525, h: 1.99, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 5.8875, y: 4.58, w: 0.525, h: 1.99, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 7.1125, y: 4.58, w: 0.525, h: 1.99, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 8.8875, y: 4.58, w: 0.525, h: 1.99, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 10.1125, y: 4.58, w: 0.525, h: 1.99, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 11.8875, y: 4.58, w: 0.525, h: 1.99, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 13.1125, y: 4.58, w: 0.525, h: 1.99, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 14.8875, y: 4.58, w: 0.525, h: 1.99, d: 0.07, color: '1f3d2f', near: 1 },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2,
      y: 1.55,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5,
      y: 1.55,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 11,
      y: 1.55,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 14,
      y: 1.55,
      w: 1.05,
      h: 2.05,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 1.1124999999999998,
      y: 1.53,
      w: 0.525,
      h: 2.09,
      d: 0.07,
      color: '1f3d2f',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 0, x: 2.8875, y: 1.53, w: 0.525, h: 2.09, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 4.1125, y: 1.53, w: 0.525, h: 2.09, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 5.8875, y: 1.53, w: 0.525, h: 2.09, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 10.1125, y: 1.53, w: 0.525, h: 2.09, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 11.8875, y: 1.53, w: 0.525, h: 2.09, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 13.1125, y: 1.53, w: 0.525, h: 2.09, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 14.8875, y: 1.53, w: 0.525, h: 2.09, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 8, y: 0.9, w: 1.35, h: 2.55, color: '255c41', head: 'round' },
    { t: 'relief', mass: 0, edge: 0, x: 8, y: 3.75, w: 2.2, h: 0.16, d: 0.2, color: 'f1efe8' },
    { t: 'steps', mass: 0, edge: 0, x: 8, w: 2.4, n: 5, h: 0.9, out: 0.32 },
    {
      t: 'rods',
      color: '26282a',
      lines: [
        [[-2.85,1.95,8.45],[-3.475,0.9,10],0.04],
        [[-2.85,0.9,8.45],[-2.85,1.95,8.45],0.04],
        [[-3.475,0,10],[-3.475,0.9,10],0.04],
        [[-0.3500000000000001,1.95,8.45],[0.2749999999999999,0.9,10],0.04],
        [[-0.3500000000000001,0.9,8.45],[-0.3500000000000001,1.95,8.45],0.04],
        [[0.2749999999999999,0,10],[0.2749999999999999,0.9,10],0.04]
      ]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 1.5,
      y: 1.25,
      w: 1,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [3,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 5.6,
      y: 1.25,
      w: 1,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [3,3],
      frame: 'eeeae0'
    },
    { t: 'relief', mass: 1, edge: 0, x: 0.65, y: 1.23, w: 0.5, h: 1.79, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 2.35, y: 1.23, w: 0.5, h: 1.79, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 4.75, y: 1.23, w: 0.5, h: 1.79, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 6.449999999999999, y: 1.23, w: 0.5, h: 1.79, d: 0.07, color: '1f3d2f', near: 1 },
    { t: 'door', mass: 1, edge: 0, x: 3.55, y: 0.7, w: 1.05, h: 2.45, color: '255c41' },
    { t: 'steps', mass: 1, edge: 0, x: 3.55, w: 1.6, n: 4, h: 0.7, out: 0.3 },
    { t: 'chimneys', at: [[-9.1,3.65,11.3,0.6,1.2],[5.9,3.65,11.3,0.6,1.2],[10,1,7.2,0.8,0.7]], color: '8f5444' }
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

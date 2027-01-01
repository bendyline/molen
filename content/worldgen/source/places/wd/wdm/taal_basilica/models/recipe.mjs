// Taal Basilica: Taal Basilica: a very wide weathered stone front of two storeys with paired columns and heavy cornices, crowned by three pediments and a domed turret at the left end, before a long high nave with a rounded apse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taal_basilica',
  title: 'Taal Basilica',
  anchor: [120.9247497,13.8806638],
  heading: 90,
  description: 'Taal Basilica: a very wide weathered stone front of two storeys with paired columns and heavy cornices, crowned by three pediments and a domed turret at the left end, before a long high nave with a rounded apse.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a99576', trim: 'bfae8e', roof: '7e5a48', base: '8c7a60', glass: '39322a', door: '54341f' },
  mat: { wall: 'stone_sandstone', roof: 'metal_painted', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [18.98,37.03,43,7,-23] },
      h: 24,
      floors: [12,12],
      face: { style: 'arched', bay: 7.2, w: 2.4, h: 0.55, surround: 'arch' },
      faces: { "2": 'blank' },
      base: { h: 2, out: 0.5 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 2,
      dentils: true,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [4.13,2.05,25,70,-23] },
      h: 21,
      floors: [12,9],
      face: { style: 'arched', bay: 6.4, w: 2, h: 0.45, surround: 'arch', rows: { "0": 'blank' } },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 28, dir: 67, color: '7e5a48', gableColor: 'a99576', maxGable: 34, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-12.9,9.28,12,70,-23] },
      h: 12,
      floors: 1,
      face: { style: 'arched', bay: 6.4, w: 2, h: 0.45, surround: 'arch' },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'shed', down: 157, pitch: 18, color: '7e5a48' },
      y: 0.02
    },
    {
      of: { rect: [18.86,-4.2,12,70,-23] },
      h: 12,
      floors: 1,
      face: { style: 'arched', bay: 6.4, w: 2, h: 0.45, surround: 'arch' },
      base: { h: 1.2 },
      cornice: 'simple',
      roof: { type: 'shed', down: 337, pitch: 18, color: '7e5a48' },
      y: 0.02
    },
    {
      of: { rect: [-25.72,-4.29,16,18,-23] },
      h: 15,
      floors: [8,7],
      face: { style: 'arched', bay: 6.4, w: 2, h: 0.45, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 25, color: '7e5a48' },
      y: 0.02
    },
    {
      of: { apse: [-9.35,-29.71,12.4,247,8,0.2] },
      h: 17,
      floors: [9,8],
      face: { style: 'arched', bay: 6.4, w: 2, h: 0.45, surround: 'arch' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, color: '7e5a48' },
      y: 0.02
    },
    {
      of: { circle: [3.51,43.59,4.4,8,45.5] },
      y: 24,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 1 },
      cornice: 'classical',
      roof: { type: 'dome', rise: 5.6, color: '857458', finial: 'ball' }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, w: 14, h: 5.6, shape: 'arch', thick: 0.8, out: 0.2 },
    { t: 'front', mass: 0, edge: 0, x: 35.5, w: 11, h: 5, shape: 'triangle', thick: 0.8, out: 0.2 },
    { t: 'finial', at: [20.34,29.6,40.25], h: 3, kind: 'cross' },
    { t: 'column', near: 1, at: [3.32,48.13], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [3.32,48.13], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [4.7,47.54], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [4.7,47.54], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [10.13,45.24], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [10.13,45.24], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [11.51,44.65], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [11.51,44.65], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [16.39,42.58], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [16.39,42.58], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [17.77,41.99], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [17.77,41.99], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [23.38,39.61], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [23.38,39.61], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [24.77,39.03], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [24.77,39.03], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [29.64,36.95], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [29.64,36.95], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [31.03,36.37], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [31.03,36.37], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [36.46,34.06], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [36.46,34.06], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'column', near: 1, at: [37.84,33.48], y: 2, h: 9.6, r: 0.5, order: 'ionic', color: 'bfae8e' },
    { t: 'column', near: 1, at: [37.84,33.48], y: 13.4, h: 8.6, r: 0.44, order: 'corinthian', color: 'bfae8e' },
    { t: 'door', mass: 0, edge: 0, x: 14.3, w: 3, h: 5.6, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 0, x: 21.5, w: 3, h: 5.6, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 0, x: 28.7, w: 3, h: 5.6, head: 'round', surround: 'arch' }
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

// Mercado Adolpho Lisboa: Manaus municipal market: a red and ochre neoclassical front with two-storey corner pavilions and an arched middle gate on Rua dos Bares, dark cast-iron market halls with red roofs behind, and a gabled iron pavilion toward the river.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mercado_adolpho_lisboa',
  title: 'Mercado Adolpho Lisboa',
  anchor: [-60.02377259,-3.13992284],
  heading: 25.253,
  description: 'Manaus municipal market: a red and ochre neoclassical front with two-storey corner pavilions and an arched middle gate on Rua dos Bares, dark cast-iron market halls with red roofs behind, and a gabled iron pavilion toward the river.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b8402a', wall2: '45423f', trim: 'e0ac3a', roof: 'a8432f', base: '8c6a52', glass: '2e383c', door: '5a3a28' },
  mat: { wall: 'stucco', wall2: 'metal_painted', roof: 'metal_painted', trim: 'stucco' },
  ground: false,
  masses: [
    {
      of: { rect: [0,-23.2,36,9,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 2, h: 0.72, surround: 'arch', trim: 'e0ac3a' },
      courses: true,
      cornice: 'classical',
      corniceColor: 'e0ac3a',
      pilasters: { bay: 3.6, w: 0.55, d: 0.18, color: 'e0ac3a' },
      roof: { type: 'flat', parapet: 0.9, coping: 'e0ac3a' }
    },
    {
      of: { rect: [-23.7,-22.8,11.6,10.4,0] },
      h: 11,
      floors: [5.4,5],
      face: { style: 'arched', bay: 3, w: 1.4, surround: 'pediment', trim: 'e0ac3a' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e0ac3a',
      corniceScale: 1.3,
      quoins: 'e0ac3a',
      pilasters: { bay: 3.8, w: 0.6, d: 0.22, color: 'e0ac3a' },
      roof: { type: 'flat', parapet: 1.1, coping: 'e0ac3a' }
    },
    {
      of: { rect: [23.7,-22.8,11.6,10.4,0] },
      h: 11,
      floors: [5.4,5],
      face: { style: 'arched', bay: 3, w: 1.4, surround: 'pediment', trim: 'e0ac3a' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e0ac3a',
      corniceScale: 1.3,
      quoins: 'e0ac3a',
      pilasters: { bay: 3.8, w: 0.6, d: 0.22, color: 'e0ac3a' },
      roof: { type: 'flat', parapet: 1.1, coping: 'e0ac3a' }
    },
    {
      of: { rect: [0,-23.2,9.4,10,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      quoins: 'e0ac3a',
      cornice: 'classical',
      corniceColor: 'e0ac3a',
      roof: { type: 'flat', parapet: 0.7, coping: 'e0ac3a' },
      y: 0.02
    },
    {
      of: { rect: [0,1,22,36,0] },
      h: 7.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 2.1, h: 0.65, surround: 'none', frame: '6a6660' },
      cornice: 'eaves',
      corniceColor: 'a8432f',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [-27.5,4,27,34,0] },
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 2.1, h: 0.65, surround: 'none', frame: '6a6660' },
      cornice: 'eaves',
      corniceColor: 'a8432f',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [27.5,4,27,34,0] },
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 2.1, h: 0.65, surround: 'none', frame: '6a6660' },
      cornice: 'eaves',
      corniceColor: 'a8432f',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [-14,36,13.6,16,0] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 2.7, w: 1.9, h: 0.65, frame: 'd8d4c8' },
      cornice: 'eaves',
      corniceColor: 'a8432f',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.7 },
      y: 0.02
    },
    {
      of: { rect: [0,36,13.6,18,0] },
      h: 5.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 2.7, w: 1.9, h: 0.65, frame: 'd8d4c8' },
      cornice: 'eaves',
      corniceColor: 'a8432f',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.7 },
      y: 0.02
    },
    {
      of: { rect: [14,36,13.6,16,0] },
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 2.7, w: 1.9, h: 0.65, frame: 'd8d4c8' },
      cornice: 'eaves',
      corniceColor: 'a8432f',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.7 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 2, shape: 'baroque', w: 6.4, h: 3, thick: 0.5, urns: true, color: 'b8402a' },
    { t: 'front', mass: 2, edge: 2, shape: 'baroque', w: 6.4, h: 3, thick: 0.5, urns: true, color: 'b8402a' },
    { t: 'front', mass: 3, edge: 2, shape: 'baroque', w: 8.4, h: 2.8, thick: 0.5, urns: true },
    { t: 'relief', near: 1, mass: 0, edge: 2, y: 5.7, w: 35.7, h: 0.45, d: 0.5, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 0.4, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 4, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 7.6000000000000005, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 11.200000000000001, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 14.8, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 18.4, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 22, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 25.599999999999998, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 29.2, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 32.8, y: 0.1, w: 0.4, h: 5.4, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 1, edge: 2, y: 10.4, w: 11.299999999999999, h: 0.45, d: 0.5, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 1, edge: 2, x: 0.4, y: 0.1, w: 0.4, h: 10.1, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 1, edge: 2, x: 4, y: 0.1, w: 0.4, h: 10.1, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 1, edge: 2, x: 7.6000000000000005, y: 0.1, w: 0.4, h: 10.1, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 1, edge: 2, x: 11.200000000000001, y: 0.1, w: 0.4, h: 10.1, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 2, edge: 2, y: 10.4, w: 11.299999999999999, h: 0.45, d: 0.5, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 2, edge: 2, x: 0.4, y: 0.1, w: 0.4, h: 10.1, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 2, edge: 2, x: 4, y: 0.1, w: 0.4, h: 10.1, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 2, edge: 2, x: 7.6000000000000005, y: 0.1, w: 0.4, h: 10.1, d: 0.26, color: 'e0ac3a' },
    { t: 'relief', near: 1, mass: 2, edge: 2, x: 11.200000000000001, y: 0.1, w: 0.4, h: 10.1, d: 0.26, color: 'e0ac3a' },
    { t: 'window', mass: 3, edge: 2, y: 0.2, w: 5.2, h: 7.4, head: 'round' },
    { t: 'relief', mass: 3, edge: 2, y: 8.1, w: 6, h: 1.1, d: 0.3, color: 'efe6cc' },
    { t: 'clock', mass: 3, edge: 0, y: 8.4, r: 0.8 },
    { t: 'rose', mass: 7, edge: 0, y: 5.5, r: 1.4, petals: 10 },
    { t: 'rose', mass: 8, edge: 0, y: 6.4, r: 1.4, petals: 10 },
    { t: 'rose', mass: 9, edge: 0, y: 5.5, r: 1.4, petals: 10 },
    { t: 'boxes', slot: 'trim', color: 'e8e2d0', near: 1, at: [[0,4.6,45.25,9,0.9,0.2,0]] }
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

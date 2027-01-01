// Johannesburg Art Gallery: The Johannesburg Art Gallery by Edwin Lutyens: low sandstone wings with tall arched windows and tiled roofs, and a deep portico with a broad pediment at the top of a long flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'johannesburg_art_gallery',
  title: 'Johannesburg Art Gallery',
  anchor: [28.04705331,-26.19699035],
  heading: -7.667,
  description: 'The Johannesburg Art Gallery by Edwin Lutyens: low sandstone wings with tall arched windows and tiled roofs, and a deep portico with a broad pediment at the top of a long flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c8ae8a', trim: 'd9c3a0', roof: '9a5a44', base: 'a89070', glass: '333c46', door: '8a3a2a' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,-26.25,105,16.5,0] },
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 7, w: 2.6, h: 0.68, sillAt: 0.14, surround: 'arch' },
      base: { h: 1.4 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 20, over: 0.5 }
    },
    {
      of: { rect: [0,1,42,40,0] },
      h: 9.6,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 2.6, h: 0.68, sillAt: 0.14, surround: 'arch' },
      base: { h: 1.4 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18 },
      y: 0.02
    },
    {
      of: { rect: [-39.25,-11.5,26.5,15,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 2.6, h: 0.68, sillAt: 0.14, surround: 'arch' },
      base: { h: 1.4 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [39.2,-11.5,26.4,15,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 2.6, h: 0.68, sillAt: 0.14, surround: 'arch' },
      base: { h: 1.4 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-39.25,21.200000000000003,26.5,14.8,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 2.6, h: 0.68, sillAt: 0.14, surround: 'arch' },
      base: { h: 1.4 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [39.2,21.200000000000003,26.4,14.8,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 2.6, h: 0.68, sillAt: 0.14, surround: 'arch' },
      base: { h: 1.4 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-25,5,10,20,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 2.6, h: 0.68, sillAt: 0.14, surround: 'arch' },
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [25,5,10,20,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 2.6, h: 0.68, sillAt: 0.14, surround: 'arch' },
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [0,23.5,18,7,0] },
      h: 11,
      floors: 1,
      face: 'blank',
      base: { h: 1.6 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 20, dir: 90, gableColor: 'c8ae8a' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 8,
      edge: 0,
      w: 14,
      depth: 6.4,
      y: 2.2,
      h: 8.8,
      n: 4,
      r: 0.55,
      order: 'doric',
      ped: 3.2,
      rows: 2,
      steps: 10
    },
    { t: 'boxes', color: 'd9c3a0', at: [[-6.7,2.2,32.6,1.6,7.6,1.6,0]] },
    { t: 'boxes', color: 'd9c3a0', at: [[6.7,2.2,32.6,1.6,7.6,1.6,0]] },
    { t: 'door', mass: 8, edge: 0, y: 2.2, w: 2.2, h: 4.6, color: '8a3a2a' },
    { t: 'window', mass: 8, edge: 0, x: 4.7, y: 3.6, w: 1.3, h: 2.6, head: 'round' },
    { t: 'window', mass: 8, edge: 0, x: 13.3, y: 3.6, w: 1.3, h: 2.6, head: 'round' }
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

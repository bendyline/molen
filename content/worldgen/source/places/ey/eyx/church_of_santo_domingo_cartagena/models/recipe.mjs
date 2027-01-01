// Church of Santo Domingo, Cartagena: The church of Santo Domingo in Cartagena, Spain: a plain cream street front with two arched doorways and round windows on the Calle Mayor, a long tiled nave and a domed chapel behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_santo_domingo_cartagena',
  title: 'Church of Santo Domingo, Cartagena',
  anchor: [-0.98618928,37.60064671],
  heading: 65.69545073,
  description: 'The church of Santo Domingo in Cartagena, Spain: a plain cream street front with two arched doorways and round windows on the Calle Mayor, a long tiled nave and a domed chapel behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-22.28,-16.29],[-20.58,5.23],[-15.3,5.03],[-4.09,2.05],[-6.43,-19.78]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e6dcc4', trim: 'cfc3a6', roof: '9a5c44', base: 'a89c88', glass: '39414a', door: '5a3a24' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-2.2,21.4,18,8.6,0] },
      h: 13,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.14 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [10.6,21.8,7.6,9.4,0] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3 },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.7 },
      y: 0.02
    },
    {
      of: { rect: [-2.2,3.5,19,27.4,0] },
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1.2, h: 0.3, sillAt: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [3.6,-19,20,16.5,0] },
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 4 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20 },
      y: 0.02
    },
    {
      of: 'plan',
      h: 9.5,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.2, h: 0.4, sillAt: 0.45 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 0,
      thick: 0.55,
      h: 8,
      n: 1,
      w: 4.6,
      open: 7,
      head: 'round',
      color: 'e6dcc4',
      u0: 2,
      u1: 9
    },
    { t: 'door', mass: 0, edge: 0, x: 5.5, w: 3, h: 4.6, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 0, x: 13.2, w: 2.2, h: 3.6, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 0, edge: 0, x: 5.5, y: 10.4, r: 1, petals: 6 },
    { t: 'rose', mass: 0, edge: 0, x: 13.2, y: 8.4, r: 0.75, petals: 6 },
    { t: 'relief', mass: 0, edge: 0, x: 9.4, y: 6.5, w: 0.9, h: 1.5, color: '3a342c', depth: 0.12 },
    {
      t: 'dome',
      at: [-2.2,13],
      y: 11,
      r: 5,
      drum: 5,
      rise: 4.4,
      n: 8,
      wins: 8,
      lantern: 2.4,
      lanternR: 0.9,
      dome: 'c98a58',
      roofSlot: 'roof',
      finial: 'cross'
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

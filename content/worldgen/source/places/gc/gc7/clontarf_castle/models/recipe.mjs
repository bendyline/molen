// Clontarf Castle: Clontarf Castle in Dublin: a grey stone Victorian house with tall gables, bay windows and chimneys beside a massive square crenellated tower, a glass hotel entrance and long stone hotel wings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clontarf_castle',
  title: 'Clontarf Castle',
  anchor: [-6.20691019,53.36483105],
  heading: 15.12400731,
  description: 'Clontarf Castle in Dublin: a grey stone Victorian house with tall gables, bay windows and chimneys beside a massive square crenellated tower, a glass hotel entrance and long stone hotel wings behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8b857a', trim: 'b5ad9c', roof: '4c5056', base: '6e695f', glass: '34404a', door: '3a2e24' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-35,-4.6,23.6,15.6,0] },
      h: 9.2,
      floors: [4.6,4.6],
      face: { style: 'tudor', bay: 3.2, w: 1.5, h: 0.56, head: 'flat', surround: 'hood', trim: 'b5ad9c', frame: 'd8d2c4' },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 46, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-42.5,0.6,7.4,6.8,0] },
      y: 0.02,
      h: 9.6,
      floors: [4.8,4.8],
      face: { style: 'tudor', bay: 3.2, w: 1.6, h: 0.56, head: 'flat', surround: 'hood', trim: 'b5ad9c', frame: 'd8d2c4', n: 1 },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 52, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-31.5,0.6,7,6.8,0] },
      y: 0.03,
      h: 10.2,
      floors: [5.1,5.1],
      face: { style: 'tudor', bay: 3.2, w: 1.6, h: 0.56, head: 'flat', surround: 'hood', trim: 'b5ad9c', frame: 'd8d2c4', n: 1 },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 54, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [-18,1,10.4,10.4,0] },
      y: 0.04,
      h: 22.5,
      floors: [5.6,5.6,5.6,5.7],
      face: { style: 'tudor', bay: 3.2, w: 1.1, h: 0.45, head: 'round', surround: 'hood', trim: 'b5ad9c', frame: 'd8d2c4', n: 2 },
      base: { h: 1 },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1.4, gap: 1.1, h: 1.3 } }
    },
    {
      of: { rect: [20.4,-0.3,52,37,0] },
      h: 10.8,
      floors: [3.8,3.5,3.5],
      face: { style: 'classical', bay: 3.6, w: 1.4, h: 0.52, surround: 'flat', trim: 'b5ad9c', frame: 'c8c4ba', lights: [2,2] },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, top: 3.6, over: 0.3 }
    },
    {
      of: { rect: [-14,-8,17,16,0] },
      y: 0.01,
      h: 11.4,
      floors: [3.8,3.8,3.8],
      face: { style: 'classical', bay: 3.6, w: 1.4, h: 0.52, surround: 'flat', trim: 'b5ad9c', frame: 'c8c4ba', lights: [2,2] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [-7.6,8.8,9,6,0] },
      y: 0.05,
      h: 7.6,
      floors: 2,
      slot: 'wall',
      color: 'b8bcbc',
      face: { style: 'curtain' },
      base: false,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'bay', mass: 1, edge: 0, w: 4.2, depth: 1.3, h: 7.2, floors: 2, shape: 'cant', roof: 'flat' },
    { t: 'window', mass: 1, edge: 0, y: 10.4, w: 1.6, h: 2, head: 'pointed' },
    { t: 'bay', mass: 2, edge: 0, w: 4.2, depth: 1.3, h: 7.2, floors: 2, shape: 'cant', roof: 'flat' },
    { t: 'window', mass: 2, edge: 0, y: 10.4, w: 1.6, h: 2, head: 'pointed' },
    { t: 'door', mass: 0, edge: 0, x: 16.6, w: 2, h: 3, head: 'pointed' },
    { t: 'door', mass: 6, edge: 0, w: 3, h: 3.2 },
    { t: 'canopy', mass: 6, edge: 0, w: 6, depth: 2.4, y: 3.8 },
    { t: 'turret', at: [-22.6,-3.6], w: 3, y: 18, h: 8.8, corbel: true, top: 'crenel' },
    { t: 'chimneys', at: [[-45,-4.6,18.6,1.6,1],[-37,-4.6,18.4,2,1],[-26,-4.6,18.4,1.6,1]], color: '8b857a' },
    { t: 'ivy', path: [[-23,6.3],[-14.2,6.3]], w: 8.4, h: 12.6, thick: 0.5, color: '46552c', seed: 6 },
    { t: 'flag', at: [-13,15], h: 9 },
    { t: 'flag', at: [-11.4,15], h: 9 },
    { t: 'flag', at: [-9.8,15], h: 9 }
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

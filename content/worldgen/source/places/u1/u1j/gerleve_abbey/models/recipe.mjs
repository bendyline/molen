// Gerleve Abbey: Gerleve Abbey near Coesfeld: a neo-Romanesque church of rough grey-brown stone with two square west towers under pyramid roofs and an arched porch, joined to long pale convent ranges with dark slate roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gerleve_abbey',
  title: 'Gerleve Abbey',
  anchor: [7.2373074,51.9461988],
  heading: 82,
  description: 'Gerleve Abbey near Coesfeld: a neo-Romanesque church of rough grey-brown stone with two square west towers under pyramid roofs and an arched porch, joined to long pale convent ranges with dark slate roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8f8676', trim: 'b8ad96', roof: '4e535a', base: '75695a', glass: '2c3036', door: '5a3626' },
  mat: { wall: 'stone_granite', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-3.3,-18,12,36,0] },
      h: 17,
      floors: [9,8],
      face: { style: 'romanesque', bay: 4, w: 1.2, h: 0.5, surround: 'arch' },
      faces: { "0": 'blank' },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3, gableColor: '8f8676' }
    },
    {
      of: { rect: [-11.8,-20,5.4,29,0] },
      h: 9,
      floors: 1,
      face: { style: 'romanesque', bay: 4, w: 1.2, h: 0.5, surround: 'arch' },
      base: { h: 1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30 },
      y: 0.02
    },
    {
      of: { rect: [5.4,-20,5.4,29,0] },
      h: 9,
      floors: 1,
      face: { style: 'romanesque', bay: 4, w: 1.2, h: 0.5, surround: 'arch' },
      base: { h: 1 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30 },
      y: 0.02
    },
    {
      of: { rect: [-0.8,-25,29,9,0] },
      h: 15,
      floors: 2,
      face: { style: 'romanesque', bay: 4, w: 1.2, h: 0.5, surround: 'arch' },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, gableColor: '8f8676' },
      y: 0.02
    },
    {
      of: { apse: [-3.3,-35.5,4.6,180,12,0.5] },
      h: 12,
      floors: 1,
      face: { style: 'romanesque', bay: 2.8, w: 1.2, h: 0.5, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 3.6, color: '4e535a' },
      y: 0.02
    },
    {
      of: { rect: [-11.2,-1.6,7.6,8,0] },
      h: 28,
      floors: [9,7,6,6],
      face: { style: 'arched', bay: 2, w: 0.9, h: 0.55, surround: 'arch', n: 2, rows: { "0": 'blank', "1": { n: 1, w: 0.5 } } },
      base: { h: 1 },
      courses: [1,3],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'pyramid', rise: 5.6, over: 0.4, color: '4e535a', finial: 'ball' },
      y: 0.02
    },
    {
      of: { rect: [4.6,-1.6,7.6,8,0] },
      h: 28,
      floors: [9,7,6,6],
      face: { style: 'arched', bay: 2, w: 0.9, h: 0.55, surround: 'arch', n: 2, rows: { "0": 'blank', "1": { n: 1, w: 0.5 } } },
      base: { h: 1 },
      courses: [1,3],
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'pyramid', rise: 5.6, over: 0.4, color: '4e535a', finial: 'ball' },
      y: 0.02
    },
    {
      of: { rect: [33,-7.6,42,14.6,0] },
      h: 12.5,
      floors: 4,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55, surround: 'flat', frame: 'e8e4da' },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      color: 'cfc3a0',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3, gableColor: 'cfc3a0', color: '4e535a' },
      y: 0.02
    },
    {
      of: { rect: [52.5,-4.6,11,11,0] },
      h: 12,
      floors: 4,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55, surround: 'flat', frame: 'e8e4da' },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      color: 'cfc3a0',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, gableColor: 'cfc3a0', color: '4e535a' },
      y: 0.02
    },
    {
      of: { rect: [40.8,19,13.6,37,0] },
      h: 12.5,
      floors: 4,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55, surround: 'flat', frame: 'e8e4da' },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      color: 'cfc3a0',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, gableColor: 'cfc3a0', color: '4e535a' },
      y: 0.02
    },
    {
      of: { rect: [14,-9,8,19,0] },
      h: 15,
      floors: 4,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55, surround: 'flat', frame: 'e8e4da' },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      color: 'cfc3a0',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, gableColor: 'cfc3a0', color: '4e535a' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: [[0,1],[1,1]], w: 8.4, h: 1.2, thick: 0.6, out: 0.3 },
    { t: 'portal', mass: 0, edge: 0, w: 6.4, h: 6.8, d: 2.2, rise: 1.6, doorW: 2.8, doorH: 4.4, roofColor: '4e535a' },
    { t: 'window', mass: 0, edge: 0, x: 3, y: 10.4, w: 0.95, h: 3.4, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 4.5, y: 10.4, w: 0.95, h: 3.4, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 6, y: 10.4, w: 0.95, h: 3.4, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 7.5, y: 10.4, w: 0.95, h: 3.4, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 9, y: 10.4, w: 0.95, h: 3.4, head: 'round' },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 7, h: 0.9, out: 3.4 },
    { t: 'dormers', near: 1, mass: 7, edge: 0, n: 9, w: 1.2, h: 1.3, in: 0.6, roof: 'gable', color: 'cfc3a0' },
    { t: 'dormers', near: 1, mass: 7, edge: 2, n: 9, w: 1.2, h: 1.3, in: 0.6, roof: 'gable', color: 'cfc3a0' },
    { t: 'dormers', near: 1, mass: 9, edge: 1, n: 8, w: 1.2, h: 1.3, in: 0.6, roof: 'gable', color: 'cfc3a0' },
    { t: 'dormers', near: 1, mass: 9, edge: 3, n: 8, w: 1.2, h: 1.3, in: 0.6, roof: 'gable', color: 'cfc3a0' },
    { t: 'turned', at: [52.5,-4.6], n: 8, slot: 'roof', color: '4e535a', layers: [[15,2],[19,1.2],[22,0.08]] }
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

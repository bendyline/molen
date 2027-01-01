// Church of the Holy Apostles, Athens: Church of the Holy Apostles in the Ancient Agora of Athens: a small Byzantine cross church of banded stone and brick with red tiled roofs at stepped heights, rounded arms, triple arched windows and an octagonal drum with a tiled cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_the_holy_apostles_athens',
  title: 'Church of the Holy Apostles, Athens',
  anchor: [23.7239342,37.9740898],
  heading: 90,
  description: 'Church of the Holy Apostles in the Ancient Agora of Athens: a small Byzantine cross church of banded stone and brick with red tiled roofs at stepped heights, rounded arms, triple arched windows and an octagonal drum with a tiled cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b59e82', trim: 'd2c6b0', roof: 'b0684c', base: 'a8a090', glass: '2a241e', door: '4a3626' },
  mat: { wall: 'stone_ashlar', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,-0.2,9.6,6,0] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 0.9,
        h: 0.5,
        sillAt: 0.3,
        frame: 'd8ccb6',
        surround: 'arch',
        trim: '9a5f48',
        glass: '2a241e'
      },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.35, gableColor: 'b59e82' }
    },
    {
      of: { rect: [0,-0.2,5.8,13.2,0] },
      y: 0.02,
      h: 5.55,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 0.9,
        h: 0.5,
        sillAt: 0.3,
        frame: 'd8ccb6',
        surround: 'arch',
        trim: '9a5f48',
        glass: '2a241e'
      },
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.35, gableColor: 'b59e82' }
    },
    {
      of: { apse: [-4.7,-0.2,2.4,180,6,0.4] },
      y: 0.02,
      h: 4.7,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'pyramid', rise: 1.1, over: 0.3 }
    },
    {
      of: { apse: [4.5,-0.2,2.1,0,6,0.4] },
      y: 0.02,
      h: 4.7,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'pyramid', rise: 1.1, over: 0.3 }
    },
    {
      of: { rect: [-0.6,5.6,9.6,4.8,0] },
      y: 0.02,
      h: 3.9,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 0.9,
        h: 0.5,
        sillAt: 0.3,
        frame: 'd8ccb6',
        surround: 'arch',
        trim: '9a5f48',
        glass: '2a241e'
      },
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.3, gableColor: 'b59e82' }
    },
    {
      of: { rect: [-3.9,-4.3,2.4,2.4,0] },
      y: 0.02,
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'hip', pitch: 22, over: 0.25 }
    },
    {
      of: { rect: [3.9,-4.3,2.4,2.4,0] },
      y: 0.02,
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'hip', pitch: 22, over: 0.25 }
    },
    {
      of: { rect: [-3.9,3,2.4,2.4,0] },
      y: 0.02,
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'hip', pitch: 22, over: 0.25 }
    },
    {
      of: { rect: [3.9,3,2.4,2.4,0] },
      y: 0.02,
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'hip', pitch: 22, over: 0.25 }
    },
    {
      of: { circle: [0,-0.2,2.4,8,22.5] },
      y: 5.6,
      h: 3.1,
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.5,
        w: 0.55,
        h: 0.68,
        sillAt: 0.14,
        frame: 'e0d6c0',
        surround: 'arch',
        trim: '9a5f48',
        glass: '2a241e',
        edge: 0.1
      },
      base: false,
      cornice: 'corbel',
      corniceColor: '9a5f48',
      roof: { type: 'dome', rise: 1.7, over: 0.35, ribs: true, color: '8c5240' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [0.9], h: 0.16, out: 0.04, edges: [0,2], color: '9a5f48' },
    { t: 'bands', mass: 0, ys: [1.9], h: 0.16, out: 0.04, edges: [0,2], color: '9a5f48' },
    { t: 'bands', mass: 0, ys: [2.9], h: 0.16, out: 0.04, edges: [0,2], color: '9a5f48' },
    { t: 'bands', mass: 0, ys: [3.9], h: 0.16, out: 0.04, edges: [0,2], color: '9a5f48' },
    { t: 'bands', mass: 4, ys: [0.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 4, ys: [1.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 4, ys: [2.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 2, ys: [0.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 3, ys: [0.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 2, ys: [1.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 3, ys: [1.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 2, ys: [2.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 3, ys: [2.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 2, ys: [3.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'bands', mass: 3, ys: [3.9], h: 0.16, out: 0.04, color: '9a5f48' },
    { t: 'window', mass: 2, edge: 2, x: 0.38, y: 1.7, w: 0.34, h: 1.8, head: 'round' },
    { t: 'window', mass: 2, edge: 2, x: 0.82, y: 1.7, w: 0.34, h: 1.8, head: 'round' },
    { t: 'window', mass: 2, edge: 4, x: 0.38, y: 1.7, w: 0.34, h: 1.8, head: 'round' },
    { t: 'window', mass: 2, edge: 4, x: 0.82, y: 1.7, w: 0.34, h: 1.8, head: 'round' },
    { t: 'window', mass: 3, edge: 2, x: 0.33000000000000007, y: 1.7, w: 0.34, h: 1.8, head: 'round' },
    { t: 'window', mass: 3, edge: 2, x: 0.77, y: 1.7, w: 0.34, h: 1.8, head: 'round' },
    { t: 'window', mass: 3, edge: 4, x: 0.33000000000000007, y: 1.7, w: 0.34, h: 1.8, head: 'round' },
    { t: 'window', mass: 3, edge: 4, x: 0.77, y: 1.7, w: 0.34, h: 1.8, head: 'round' },
    { t: 'window', mass: 1, edge: 2, x: 2.28, y: 1.7, w: 0.42, h: 1.9, head: 'round' },
    { t: 'window', mass: 1, edge: 2, x: 2.9, y: 1.7, w: 0.42, h: 2.35, head: 'round' },
    { t: 'window', mass: 1, edge: 2, x: 3.52, y: 1.7, w: 0.42, h: 1.9, head: 'round' },
    { t: 'door', mass: 4, edge: 0, w: 1.3, h: 2.4, head: 'round', surround: 'arch', steps: 1 },
    { t: 'finial', at: [0,-0.2], y: 10.4, kind: 'cross', h: 1.1 }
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

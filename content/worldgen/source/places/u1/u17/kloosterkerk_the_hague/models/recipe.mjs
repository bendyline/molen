// Kloosterkerk, The Hague: The Kloosterkerk in The Hague: a Gothic church of brown brick banded with pale stone, whose three equal gabled naves stand side by side toward the Lange Voorhout, each with a very tall traceried window above a red door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kloosterkerk_the_hague',
  title: 'Kloosterkerk, The Hague',
  anchor: [4.30960987,52.08197523],
  heading: 57.52880771,
  description: 'The Kloosterkerk in The Hague: a Gothic church of brown brick banded with pale stone, whose three equal gabled naves stand side by side toward the Lange Voorhout, each with a very tall traceried window above a red door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '8e7256', trim: 'cdbf9e', roof: '474b53', base: '76665a', glass: '39444e', door: '8c2a22' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,-9.3,37.2,13.1,0] },
      h: 14.5,
      floors: 1,
      faces: { "1": 'blank' },
      face: { style: 'lancet', bay: 6.4, w: 2.6, h: 0.72, sillAt: 0.16, lights: [3,5], frame: 'cdbf9e' },
      base: { h: 1, out: 0.18 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 56, dir: 0, over: 0.25, gableColor: '8e7256', verge: 'coped' }
    },
    {
      of: { rect: [0,3.8,37.2,13.1,0] },
      h: 14.5,
      floors: 1,
      faces: { "1": 'blank' },
      face: { style: 'lancet', bay: 6.4, w: 2.6, h: 0.72, sillAt: 0.16, lights: [3,5], frame: 'cdbf9e' },
      base: { h: 1, out: 0.18 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 57, dir: 0, over: 0.25, gableColor: '8e7256', verge: 'coped' }
    },
    {
      of: { rect: [0,16.9,37.2,13.1,0] },
      h: 14.5,
      floors: 1,
      faces: { "1": 'blank' },
      face: { style: 'lancet', bay: 6.4, w: 2.6, h: 0.72, sillAt: 0.16, lights: [3,5], frame: 'cdbf9e' },
      base: { h: 1, out: 0.18 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 56, dir: 0, over: 0.25, gableColor: '8e7256', verge: 'coped' }
    },
    {
      of: { ring: [[-12.2,-15.7],[-11,-20],[-8,-22.8],[-4.4,-23.2],[-0.6,-20],[-0.6,-15.7]] },
      h: 11,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.8, h: 0.72, sillAt: 0.16, lights: [3,5], frame: 'cdbf9e' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 46 }
    },
    {
      of: { rect: [12,-19.6,13.4,7.6,0] },
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55 },
      roof: { type: 'hip', pitch: 40 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 1, y: 6.6, w: 7.4, h: 12.6, head: 'pointed', lights: [5,6], frame: 'cdbf9e' },
    {
      t: 'boxes',
      at: [[18.72,6.6,-11.200000000000001,0.14,11,0.2],[18.72,6.6,-9.3,0.14,12.4,0.2],[18.72,6.6,-7.4,0.14,11,0.2],[18.72,11.6,-9.3,0.13,0.24,7.2],[18.72,15.2,-9.3,0.13,0.24,6]],
      color: 'cdbf9e',
      near: 1
    },
    { t: 'door', mass: 0, edge: 1, w: 2.8, h: 4.4, head: 'round', color: '8c2a22' },
    { t: 'window', mass: 0, edge: 1, y: 20.2, w: 1, h: 2.2, head: 'pointed', frame: 'cdbf9e' },
    { t: 'finial', at: [18.6,-9.3], y: 24.4, kind: 'cross', h: 1.6, near: 1 },
    { t: 'window', mass: 1, edge: 1, y: 6.6, w: 7.4, h: 12.6, head: 'pointed', lights: [5,6], frame: 'cdbf9e' },
    {
      t: 'boxes',
      at: [[18.72,6.6,1.9,0.14,11,0.2],[18.72,6.6,3.8,0.14,12.4,0.2],[18.72,6.6,5.699999999999999,0.14,11,0.2],[18.72,11.6,3.8,0.13,0.24,7.2],[18.72,15.2,3.8,0.13,0.24,6]],
      color: 'cdbf9e',
      near: 1
    },
    { t: 'door', mass: 1, edge: 1, w: 2.8, h: 4.4, head: 'round', color: '8c2a22' },
    { t: 'window', mass: 1, edge: 1, y: 20.2, w: 1, h: 2.2, head: 'pointed', frame: 'cdbf9e' },
    { t: 'finial', at: [18.6,3.8], y: 24.4, kind: 'cross', h: 1.6, near: 1 },
    { t: 'window', mass: 2, edge: 1, y: 6.6, w: 7.4, h: 12.6, head: 'pointed', lights: [5,6], frame: 'cdbf9e' },
    {
      t: 'boxes',
      at: [[18.72,6.6,14.999999999999998,0.14,11,0.2],[18.72,6.6,16.9,0.14,12.4,0.2],[18.72,6.6,18.799999999999997,0.14,11,0.2],[18.72,11.6,16.9,0.13,0.24,7.2],[18.72,15.2,16.9,0.13,0.24,6]],
      color: 'cdbf9e',
      near: 1
    },
    { t: 'door', mass: 2, edge: 1, w: 2.8, h: 4.4, head: 'round', color: '8c2a22' },
    { t: 'window', mass: 2, edge: 1, y: 20.2, w: 1, h: 2.2, head: 'pointed', frame: 'cdbf9e' },
    { t: 'finial', at: [18.6,16.9], y: 24.4, kind: 'cross', h: 1.6, near: 1 },
    { t: 'bands', mass: 0, edges: [1], ys: [2.6,6,10,14.3], h: 0.32, out: 0.05, color: 'cdbf9e' },
    { t: 'bands', mass: 1, edges: [1], ys: [2.6,6,10,14.3], h: 0.32, out: 0.05, color: 'cdbf9e' },
    { t: 'bands', mass: 2, edges: [1], ys: [2.6,6,10,14.3], h: 0.32, out: 0.05, color: 'cdbf9e' },
    { t: 'box', at: [19,0,-15.75], size: [1.4,13,0.9], color: '8e7256' },
    { t: 'box', at: [19,0,-2.75], size: [1.4,13,0.9], color: '8e7256' },
    { t: 'box', at: [19,0,10.35], size: [1.4,13,0.9], color: '8e7256' },
    { t: 'box', at: [19,0,23.3], size: [1.4,13,0.9], color: '8e7256' },
    { t: 'box', at: [18.8,13,-15.75], size: [0.9,3.4,0.7], color: 'cdbf9e', near: 1 },
    { t: 'box', at: [18.8,13,-2.75], size: [0.9,3.4,0.7], color: 'cdbf9e', near: 1 },
    { t: 'box', at: [18.8,13,10.35], size: [0.9,3.4,0.7], color: 'cdbf9e', near: 1 },
    { t: 'box', at: [18.8,13,23.3], size: [0.9,3.4,0.7], color: 'cdbf9e', near: 1 },
    { t: 'buttresses', mass: 2, edges: [0], bay: 6.4, w: 0.9, d: 1, h: 13 },
    { t: 'buttresses', mass: 2, edges: [3], n: 2, w: 0.9, d: 1, h: 13 }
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

// Waterloo Sugar Factory: The sugar refinery at Waterloo, Belgium, begun in April 1836 and finished in 1837: neoclassical ranges of red-purple brick around two equal courts, divided by a wing with the management’s “house of the lions” at its head. It made sugar until 1871 and has held offices since 1989.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'waterloo_sugar_factory',
  title: 'Waterloo Sugar Factory',
  anchor: [4.4087948,50.709691],
  heading: -1.9447,
  description: 'The sugar refinery at Waterloo, Belgium, begun in April 1836 and finished in 1837: neoclassical ranges of red-purple brick around two equal courts, divided by a wing with the management’s “house of the lions” at its head. It made sugar until 1871 and has held offices since 1989.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8f5a55', roof: '4f535b', trim: 'd8d0c0', base: 'a8a299', glass: '3b444c', door: '3f5148' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[7.6,42.9],[82.6,42.9],[82.6,25.4],[7.6,25.4]] },
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.9, w: 1.25, h: 0.56, head: 'segment', lights: [2,4], frame: 'eceae2', surround: 'arch' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    },
    {
      of: { ring: [[-83.4,40.8],[-19.8,40.8],[-19.8,23],[-83.4,23]] },
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.9, w: 1.25, h: 0.56, head: 'segment', lights: [2,4], frame: 'eceae2', surround: 'arch' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    },
    {
      of: { ring: [[89.2,43.2],[106.1,43.2],[106.1,-38.6],[89.2,-38.6]] },
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.9, w: 1.25, h: 0.56, head: 'segment', lights: [2,4], frame: 'eceae2', surround: 'arch' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    },
    {
      of: { ring: [[-105.8,39.4],[-83.4,39.4],[-83.4,-43.2],[-105.8,-43.2]] },
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.9, w: 1.25, h: 0.56, head: 'segment', lights: [2,4], frame: 'eceae2', surround: 'arch' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    },
    {
      of: { ring: [[-16.4,-21.1],[83.5,-21.1],[83.5,-38.6],[-16.4,-38.6]] },
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.9, w: 1.25, h: 0.56, head: 'segment', lights: [2,4], frame: 'eceae2', surround: 'arch' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    },
    {
      of: { ring: [[-83.4,-20.2],[-16.4,-20.2],[-16.4,-40.6],[-83.4,-40.6]] },
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.9, w: 1.25, h: 0.56, head: 'segment', lights: [2,4], frame: 'eceae2', surround: 'arch' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    },
    {
      of: { ring: [[-16.4,3.6],[1.8,3.6],[1.8,-21.1],[-16.4,-21.1]] },
      h: 7.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.9, w: 1.25, h: 0.56, head: 'segment', lights: [2,4], frame: 'eceae2', surround: 'arch' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    },
    {
      of: { ring: [[-19,18.6],[4.4,18.6],[4.4,3.6],[-19,3.6]] },
      h: 12.2,
      floors: 3,
      face: { style: 'georgian', bay: 3.9, w: 1.25, h: 0.56, head: 'segment', lights: [2,4], frame: 'eceae2', surround: 'arch' },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.4 },
      quoins: 'd8d0c0'
    }
  ],
  parts: [
    { t: 'gable', mass: 7, edge: 0, x: 11.7, w: 9, h: 0.5, rise: 2.5, out: 0.35, window: true },
    { t: 'bands', mass: 7, ys: [4.5,8.3], h: 0.24, d: 0.07, slot: 'trim', near: 1 },
    {
      t: 'door',
      mass: 7,
      edge: 0,
      x: 11.7,
      y: 0.7,
      w: 1.7,
      h: 2.9,
      head: 'round',
      surround: 'arch',
      steps: 4,
      lights: true
    },
    { t: 'balcony', mass: 7, edge: 0, x: 11.7, w: 4.2, y: 4.5, depth: 1.1 },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'lie',
      at: [-10.4,21.6],
      y: 0,
      h: 1.05,
      pedestal: [1.2,1.1],
      color: 'd8d0c0',
      detail: 0.5,
      near: 1
    },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'lie',
      at: [-4.2,21.6],
      y: 0,
      h: 1.05,
      pedestal: [1.2,1.1],
      color: 'd8d0c0',
      detail: 0.5,
      near: 1
    },
    { t: 'gable', mass: 0, edge: 0, x: 37.5, w: 12, h: 0.4, rise: 3, out: 0.5, window: true },
    { t: 'door', mass: 0, edge: 0, x: 37.5, y: 0, w: 3.4, h: 4.2, head: 'round', surround: 'arch' },
    { t: 'gable', mass: 1, edge: 0, x: 31.8, w: 12, h: 0.4, rise: 3, out: 0.5, window: true },
    { t: 'door', mass: 1, edge: 0, x: 31.8, y: 0, w: 3.4, h: 4.2, head: 'round', surround: 'arch' },
    { t: 'bands', mass: 0, ys: [4.35], h: 0.22, d: 0.06, slot: 'trim', near: 1 },
    { t: 'bands', mass: 1, ys: [4.35], h: 0.22, d: 0.06, slot: 'trim', near: 1 },
    { t: 'bands', mass: 2, ys: [4.35], h: 0.22, d: 0.06, slot: 'trim', near: 1 },
    { t: 'bands', mass: 3, ys: [4.35], h: 0.22, d: 0.06, slot: 'trim', near: 1 },
    { t: 'bands', mass: 4, ys: [4.35], h: 0.22, d: 0.06, slot: 'trim', near: 1 },
    { t: 'bands', mass: 5, ys: [4.35], h: 0.22, d: 0.06, slot: 'trim', near: 1 },
    {
      t: 'chimneys',
      at: [[-16,11,17.6,1.5,0.8,0],[1.4,11,17.6,1.5,0.8,0],[30,34,14.6,1.3,0.75,0],[62,34,14.6,1.3,0.75,0],[-36,32,14.6,1.3,0.75,0],[-66,32,14.6,1.3,0.75,0],[97.6,20,14.6,0.75,1.3,0],[97.6,-14,14.6,0.75,1.3,0],[-94.6,18,15.4,0.75,1.3,0],[-94.6,-18,15.4,0.75,1.3,0]],
      color: '8f5a55'
    },
    { t: 'dormers', mass: 0, edge: 0, bay: 10.8, w: 1.4, h: 1.5, roof: 'gable', near: 1 },
    { t: 'dormers', mass: 1, edge: 0, bay: 10.8, w: 1.4, h: 1.5, roof: 'gable', near: 1 }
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

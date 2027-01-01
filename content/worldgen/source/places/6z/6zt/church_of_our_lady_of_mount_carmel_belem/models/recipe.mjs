// Church of Our Lady of Mount Carmel (Belém): The Carmo church in Belém: a Portuguese Baroque front of pale weathered stone with two bell towers under bulbous stone domes with round openings and urn pinnacles, and a curved pediment with a round window between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_our_lady_of_mount_carmel_belem',
  title: 'Church of Our Lady of Mount Carmel (Belém)',
  anchor: [-48.50591874,-1.45876079],
  heading: 2.6025622,
  description: 'The Carmo church in Belém: a Portuguese Baroque front of pale weathered stone with two bell towers under bulbous stone domes with round openings and urn pinnacles, and a curved pediment with a round window between them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c4bfb0', trim: 'd8d3c4', roof: 'a4583e', base: '9a958a', glass: '333a40', door: '5a3a26' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0,-4.4,18.4,35.6,0] },
      h: 14.5,
      floors: 2,
      face: { style: 'classical', bay: 5, w: 1.5, h: 0.55, surround: 'pediment', sillAt: 0.24 },
      faces: { "0": 'blank' },
      cornice: 'classical',
      corniceColor: 'd8d3c4',
      roof: { type: 'gable', pitch: 24, over: 0.4, dir: 90, maxGable: 20 }
    },
    {
      of: { rect: [0,-18.6,29.6,7.3,0] },
      h: 9,
      floors: 2,
      face: { style: 'classical', bay: 3.6, w: 1.5, h: 0.55, surround: 'pediment', sillAt: 0.24 },
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [0,17.6,16,8.4,0] },
      h: 15.6,
      floors: [6,6,3],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.55,
        surround: 'pediment',
        sillAt: 0.24,
        rows: { "0": 'blank', "2": 'blank' }
      },
      faces: { "1": 'blank', "3": 'blank' },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'd8d3c4',
      corniceScale: 1.4,
      base: { h: 0.6, out: 0.15 },
      pilasters: { bay: 5.2, w: 0.6, d: 0.2, edges: [0] },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-11.4,17.6,7.4,7.4,0] },
      y: 0,
      h: 22.5,
      floors: [6,6,3,7.5],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.55,
        surround: 'pediment',
        sillAt: 0.24,
        n: 1,
        rows: { "0": { surround: 'lintel', h: 0.5 }, "2": 'blank', "3": 'blank' }
      },
      courses: [1,2,3],
      cornice: 'classical',
      corniceColor: 'd8d3c4',
      corniceScale: 1.4,
      base: { h: 0.9, out: 0.18 },
      pilasters: { bay: 6.6, w: 0.7, d: 0.22 },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [11.4,17.6,7.4,7.4,0] },
      y: 0,
      h: 22.5,
      floors: [6,6,3,7.5],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.55,
        surround: 'pediment',
        sillAt: 0.24,
        n: 1,
        rows: { "0": { surround: 'lintel', h: 0.5 }, "2": 'blank', "3": 'blank' }
      },
      courses: [1,2,3],
      cornice: 'classical',
      corniceColor: 'd8d3c4',
      corniceScale: 1.4,
      base: { h: 0.9, out: 0.18 },
      pilasters: { bay: 6.6, w: 0.7, d: 0.22 },
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 0, y: 16.2, w: 2.2, h: 4.8, head: 'round' },
    { t: 'window', mass: 3, edge: 1, y: 16.2, w: 2.2, h: 4.8, head: 'round' },
    { t: 'window', mass: 3, edge: 2, y: 16.2, w: 2.2, h: 4.8, head: 'round' },
    { t: 'window', mass: 3, edge: 3, y: 16.2, w: 2.2, h: 4.8, head: 'round' },
    { t: 'window', mass: 4, edge: 0, y: 16.2, w: 2.2, h: 4.8, head: 'round' },
    { t: 'window', mass: 4, edge: 1, y: 16.2, w: 2.2, h: 4.8, head: 'round' },
    { t: 'window', mass: 4, edge: 2, y: 16.2, w: 2.2, h: 4.8, head: 'round' },
    { t: 'window', mass: 4, edge: 3, y: 16.2, w: 2.2, h: 4.8, head: 'round' },
    { t: 'door', mass: 2, edge: 0, x: 2.8, w: 2.6, h: 4.8, head: 'round', hood: true, color: '3a2e26' },
    { t: 'door', mass: 2, edge: 0, x: 8, w: 2.6, h: 4.8, head: 'round', hood: true, color: '3a2e26' },
    { t: 'door', mass: 2, edge: 0, x: 13.2, w: 2.6, h: 4.8, head: 'round', hood: true, color: '3a2e26' },
    {
      t: 'front',
      mass: 2,
      edge: 0,
      shape: 'baroque',
      h: 6.6,
      w: 15.6,
      thick: 0.9,
      urns: true,
      finial: 'cross',
      holes: [{"x":0,"y":2.6,"w":2.2,"h":2.2,"head":"round"}]
    },
    {
      t: 'turned',
      at: [-11.4,17.6],
      layers: [[22.9,3.2],[23.6,3.45],[25,3.05],[26.4,2],[27.2,0.8],[27.6,0.45]],
      n: 8,
      deg: 22.5,
      color: '8d8a80'
    },
    { t: 'turned', near: 1, at: [-11.4,20.8], layers: [[23.5,0.55],[24.3,0.9],[25.1,0.55]], n: 8, color: 'd8d3c4' },
    { t: 'turned', near: 1, at: [-8.2,17.6], layers: [[23.5,0.55],[24.3,0.9],[25.1,0.55]], n: 8, color: 'd8d3c4' },
    {
      t: 'turned',
      near: 1,
      at: [-11.4,14.400000000000002],
      layers: [[23.5,0.55],[24.3,0.9],[25.1,0.55]],
      n: 8,
      color: 'd8d3c4'
    },
    {
      t: 'turned',
      near: 1,
      at: [-14.600000000000001,17.6],
      layers: [[23.5,0.55],[24.3,0.9],[25.1,0.55]],
      n: 8,
      color: 'd8d3c4'
    },
    { t: 'box', at: [-11.4,23.9,21.5], size: [0.7,0.8,0.3], color: '3a3830', deg: 0, near: 1 },
    { t: 'box', at: [-7.5,23.9,17.6], size: [0.7,0.8,0.3], color: '3a3830', deg: 90, near: 1 },
    { t: 'box', at: [-11.4,23.9,13.700000000000001], size: [0.7,0.8,0.3], color: '3a3830', deg: 180, near: 1 },
    { t: 'box', at: [-15.3,23.9,17.6], size: [0.7,0.8,0.3], color: '3a3830', deg: 270, near: 1 },
    {
      t: 'turned',
      near: 1,
      at: [-14.7,14.3],
      layers: [[22.8,0.3],[23.7,0.5],[24.3,0.2],[25.1,0.05]],
      n: 6,
      color: 'd8d3c4'
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.100000000000001,14.3],
      layers: [[22.8,0.3],[23.7,0.5],[24.3,0.2],[25.1,0.05]],
      n: 6,
      color: 'd8d3c4'
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.100000000000001,20.900000000000002],
      layers: [[22.8,0.3],[23.7,0.5],[24.3,0.2],[25.1,0.05]],
      n: 6,
      color: 'd8d3c4'
    },
    {
      t: 'turned',
      near: 1,
      at: [-14.7,20.900000000000002],
      layers: [[22.8,0.3],[23.7,0.5],[24.3,0.2],[25.1,0.05]],
      n: 6,
      color: 'd8d3c4'
    },
    { t: 'turned', near: 1, at: [-11.4,17.6], layers: [[27.6,0.3],[28.2,0.65],[28.8,0.2]], n: 8, color: 'd8d3c4' },
    { t: 'finial', at: [-11.4,17.6], y: 28.6, h: 1.8, kind: 'cross' },
    {
      t: 'turned',
      at: [11.4,17.6],
      layers: [[22.9,3.2],[23.6,3.45],[25,3.05],[26.4,2],[27.2,0.8],[27.6,0.45]],
      n: 8,
      deg: 22.5,
      color: '8d8a80'
    },
    { t: 'turned', near: 1, at: [11.4,20.8], layers: [[23.5,0.55],[24.3,0.9],[25.1,0.55]], n: 8, color: 'd8d3c4' },
    {
      t: 'turned',
      near: 1,
      at: [14.600000000000001,17.6],
      layers: [[23.5,0.55],[24.3,0.9],[25.1,0.55]],
      n: 8,
      color: 'd8d3c4'
    },
    {
      t: 'turned',
      near: 1,
      at: [11.4,14.400000000000002],
      layers: [[23.5,0.55],[24.3,0.9],[25.1,0.55]],
      n: 8,
      color: 'd8d3c4'
    },
    { t: 'turned', near: 1, at: [8.2,17.6], layers: [[23.5,0.55],[24.3,0.9],[25.1,0.55]], n: 8, color: 'd8d3c4' },
    { t: 'box', at: [11.4,23.9,21.5], size: [0.7,0.8,0.3], color: '3a3830', deg: 0, near: 1 },
    { t: 'box', at: [15.3,23.9,17.6], size: [0.7,0.8,0.3], color: '3a3830', deg: 90, near: 1 },
    { t: 'box', at: [11.4,23.9,13.700000000000001], size: [0.7,0.8,0.3], color: '3a3830', deg: 180, near: 1 },
    { t: 'box', at: [7.5,23.9,17.6], size: [0.7,0.8,0.3], color: '3a3830', deg: 270, near: 1 },
    {
      t: 'turned',
      near: 1,
      at: [8.100000000000001,14.3],
      layers: [[22.8,0.3],[23.7,0.5],[24.3,0.2],[25.1,0.05]],
      n: 6,
      color: 'd8d3c4'
    },
    {
      t: 'turned',
      near: 1,
      at: [14.7,14.3],
      layers: [[22.8,0.3],[23.7,0.5],[24.3,0.2],[25.1,0.05]],
      n: 6,
      color: 'd8d3c4'
    },
    {
      t: 'turned',
      near: 1,
      at: [14.7,20.900000000000002],
      layers: [[22.8,0.3],[23.7,0.5],[24.3,0.2],[25.1,0.05]],
      n: 6,
      color: 'd8d3c4'
    },
    {
      t: 'turned',
      near: 1,
      at: [8.100000000000001,20.900000000000002],
      layers: [[22.8,0.3],[23.7,0.5],[24.3,0.2],[25.1,0.05]],
      n: 6,
      color: 'd8d3c4'
    },
    { t: 'turned', near: 1, at: [11.4,17.6], layers: [[27.6,0.3],[28.2,0.65],[28.8,0.2]], n: 8, color: 'd8d3c4' },
    { t: 'finial', at: [11.4,17.6], y: 28.6, h: 1.8, kind: 'cross' }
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
